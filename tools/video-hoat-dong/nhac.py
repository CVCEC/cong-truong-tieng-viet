#!/usr/bin/env python3
"""Nhạc nền tự soạn cho video hoạt hình trang Hoạt động (CVCEC tự soạn, tổng hợp bằng mã, không dùng mẫu nhạc).

Giai điệu ngũ cung Sol – La – Si – Rê – Mi, nhịp chậm vui (84 nhịp/phút):
  đàn tranh (gảy dây Karplus–Strong) chơi giai điệu, sáo trúc (sóng sin có rung nhẹ) ngân câu dài,
  bè trầm gảy nốt gốc, mõ gõ nhẹ đầu phách. Mỗi hoạt động một giai điệu (hạt ngẫu nhiên theo tên).
Có giọng đọc thì nhạc tự hạ khoảng 16 dB trong lúc có lời (ramp 0,3 giây) rồi trộn giọng vào.

Dùng:  python3 nhac.py --giay 70.5 --hat tim-nguoi --ra am.wav [--giong giong.json]
  giong.json = [[giây bắt đầu, "đường/dẫn.wav"], …] (wav mono 44,1 kHz, ffmpeg đã giải mã sẵn)
"""
import argparse, json, wave, zlib
import numpy as np

SR = 44100


def ks(freq, dur, rng, sang=0.996):
    """Gảy dây kiểu đàn tranh (Karplus–Strong)."""
    n = int(dur * SR)
    p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = sang * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    # luyến nhẹ cuối nốt (ngón nhấn của đàn tranh)
    env = np.exp(-np.linspace(0, 3.2, n))
    return out * env


def sao(freq, dur):
    t = np.arange(int(dur * SR)) / SR
    rung = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.4, 0, 1)
    pha = 2 * np.pi * np.cumsum(freq * rung) / SR
    s = np.sin(pha) + 0.18 * np.sin(2 * pha) + 0.06 * np.sin(3 * pha)
    env = np.clip(t / 0.12, 0, 1) * np.clip((dur - t) / 0.25, 0, 1)
    return s * env


def mo(dur=0.12):
    t = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * np.pi * 1180 * t) + 0.5 * np.sin(2 * np.pi * 1730 * t)) * np.exp(-t * 55)


def them(dst, src, at, gain):
    i = int(at * SR)
    if i >= len(dst):
        return
    j = min(len(dst), i + len(src))
    dst[i:j] += src[: j - i] * gain


def soan(giay, hat):
    rng = np.random.default_rng(zlib.crc32(hat.encode('utf-8')))
    # Sol La Si Rê Mi (G3 … E5)
    thang = [196.0, 220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25]
    phach = 60 / 84
    n = int((giay + 2) * SR)
    giai, tram, sao_b, go = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)
    # một câu nhạc 4 ô nhịp (16 phách), lặp có biến tấu
    def cau_moi():
        vt, ds = 5, []
        tong = 0
        while tong < 16:
            d = rng.choice([1, 1, 1, 2, 0.5]) if tong < 14 else 16 - tong
            d = min(d, 16 - tong)
            vt = int(np.clip(vt + rng.choice([-2, -1, -1, 0, 1, 1, 2]), 2, 9))
            ds.append((tong, vt, d))
            tong += d
        ds[-1] = (ds[-1][0], 5 if rng.random() < .6 else 3, ds[-1][2])  # kết về Sol / Rê
        return ds
    cau = [cau_moi(), cau_moi()]
    t0, so = 0.0, 0
    while t0 < giay + 1:
        c = cau[so % 2]
        for (b, vt, d) in c:
            at = t0 + b * phach
            if at > giay:
                break
            them(giai, ks(thang[vt], max(0.6, d * phach * 1.6), rng), at, 0.55)
        if so % 2 == 1:   # sáo ngân theo câu thứ hai
            for (b, vt, d) in c:
                if d >= 2:
                    them(sao_b, sao(thang[vt] * 2 if vt < 5 else thang[vt], d * phach), t0 + b * phach, 0.16)
        for o in range(4):   # bè trầm: Sol – Rê luân phiên
            them(tram, ks([98.0, 146.83][o % 2], phach * 3, rng, 0.998), t0 + o * 4 * phach, 0.5)
            them(go, mo(), t0 + o * 4 * phach, 0.22)
            them(go, mo(), t0 + (o * 4 + 2) * phach, 0.12)
        t0 += 16 * phach
        so += 1
    am = giai + tram * 0.8 + sao_b + go
    am = am[: int(giay * SR)]
    t = np.arange(len(am)) / SR
    am *= np.clip(t / 1.5, 0, 1) * np.clip((giay - t) / 2.5, 0, 1)   # vào / ra êm
    return am / (np.max(np.abs(am)) + 1e-9)


def doc_wav(p):
    with wave.open(p, 'rb') as w:
        assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2, p
        return np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--giay', type=float, required=True)
    ap.add_argument('--hat', default='cvcec')
    ap.add_argument('--giong', default='')
    ap.add_argument('--ra', required=True)
    a = ap.parse_args()
    nhac = soan(a.giay, a.hat)
    giong = json.load(open(a.giong, encoding='utf-8')) if a.giong else []
    loi = np.zeros_like(nhac)
    co_loi = np.zeros_like(nhac)
    for at, p in giong:
        s = doc_wav(p)
        them(loi, s, at, 1.0)
        i, j = int(at * SR), min(len(nhac), int(at * SR) + len(s))
        co_loi[max(0, i - int(.3 * SR)):min(len(nhac), j + int(.4 * SR))] = 1
    if giong:
        # hạ nhạc khoảng 16 dB khi có lời, chuyển mượt 0,3 giây
        k = int(.3 * SR)
        mem = np.convolve(co_loi, np.ones(k) / k, mode='same')
        g = 0.30 * (1 - mem) + 0.30 * 10 ** (-16 / 20) * mem
        ra = nhac * g + loi * 0.92
    else:
        ra = nhac * 0.8
    ra = np.clip(ra, -0.98, 0.98)
    with wave.open(a.ra, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((ra * 32767).astype('<i2').tobytes())


if __name__ == '__main__':
    main()
