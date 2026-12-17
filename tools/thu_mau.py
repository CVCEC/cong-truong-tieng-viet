#!/usr/bin/env python3
"""Thử hai cách đọc tiếng đứng riêng bằng VieNeu cho CVCEC nghe so sánh (17-12-2026). Không dùng cho trang.
A: cách hiện tại (chuỗi âm tiếng Việt của tiếng đó, kéo chậm).
B: đặt trong khung "vần, X." để giọng ở chế độ tiếng Việt, rồi cắt lấy riêng X, kéo chậm.
Ghi ra thu-mau/<tiếng>-A.mp3, -B.mp3."""
import os, sys, pathlib, shutil, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import giong_vieneu as G
import am_tieng_viet as A
import numpy as np

TIENG = os.environ.get('TIENG', 'e,i,o,u,am,an,et,iu,im,on,un,oen,uy,uyu').split(',')
OUTD = G.ROOT / 'thu-mau'
OUTD.mkdir(exist_ok=True)
G.FF = G.tim_ffmpeg()
tts = G.nap_mo_hinh()
tmp = pathlib.Path(tempfile.mkdtemp())
KHUNG = 'vˈə2n, '


def mot_lan(ph, khung):
    am = tts.infer((KHUNG if khung else '') + ph, voice=G.GIONG['ngoc-huyen'], skip_phonemize=True)
    am = np.asarray(am, dtype=np.float32).reshape(-1)
    wav = tmp / 'a.wav'
    tts.save(am, str(wav))
    if khung:   # cắt lấy đoạn cuối (X), bỏ "vần,"
        tho = tmp / 'tho.wav'
        G.ff('-loglevel', 'error', '-i', str(wav), '-af',
             'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
             'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse', str(tho))
        d = G.cac_doan(tho)
        if len(d) < 2:
            return None
        dau = max(0.0, d[-1][0] - 0.03)
        G.ff('-loglevel', 'error', '-i', str(tho), '-af', f'atrim=start={dau:.3f}', str(wav))
    out = tmp / 'a.mp3'
    G.xuat_mp3(wav, out, cham=True)
    return out


for t in TIENG:
    doc = G.chu_cho_may(t, 'van')
    tieng = A.tieng_rieng(doc)
    ph = A.am_mot_tieng(doc) + '.'
    for ten, khung in (('A', False), ('B', True)):
        tot = None
        for lan in range(6):
            out = mot_lan(ph, khung)
            if not out:
                continue
            raw = G.subprocess.run([G.FF, '-v', 'error', '-i', str(out), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                   capture_output=True).stdout
            ok, diem = A.hop_thanh(tieng, A.dac_trung(np.frombuffer(raw, dtype=np.float32), 16000)) if tieng else (True, 0)
            hang = (G.so_doan(out) == 1, ok, diem)
            if tot is None or hang > tot:
                tot = hang
                shutil.copy(out, OUTD / f'{t}-{ten}.mp3')
            if hang[0] and hang[1]:
                break
        print(t, ten, ph, tot, flush=True)
