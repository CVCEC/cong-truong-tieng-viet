#!/usr/bin/env python3
"""Robot tạo ảnh minh hoạ bằng Gemini (chị Trang – CVCEC duyệt 16-12-2026, thay Canva).

Chạy trên GitHub Actions (.github/workflows/anh-gemini.yml), khoá ở secret GEMINI_API_KEY.
Đọc tools/anh-gemini/viec.tsv; mục nào chưa có ảnh thì tạo, có rồi thì bỏ qua (chạy lại được nhiều lần):
  loai tu-dien → tu-dien/hinh/<ma>.webp (vừa khung 320×320, nền trắng, ≤ 30 KB) + dòng trong tools/tu-dien-hinh.tsv
  loai mon     → tools/anh-gemini/mon/<ma>.jpg (1200×900) để chép sang venhaem img/dish/sap-co/
  loai the-tu  → tools/anh-gemini/the-tu/<ma>.jpg (1024×1024) để chép sang venhaem vao-bep/img/words/ (gan-anh.py)
Mỗi ảnh ghi một dòng vào tools/anh-gemini/ket-qua.tsv (mã, mô hình, ngày).
Sau khi chạy: node tools/tao-tu-dien.js --goc <thư mục chứa các kho> --ref origin/main để gắn hình vào Từ điển.

  python3 tools/anh-gemini/tao-anh.py [--loai tu-dien|mon] [--chi ma1,ma2] [--toi-da N] [--mo-hinh TEN]
"""
import argparse, base64, datetime, io, json, os, sys, time, unicodedata
import urllib.request, urllib.error
from PIL import Image

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
VIEC = os.path.join(GOC, "tools/anh-gemini/viec.tsv")
KQ = os.path.join(GOC, "tools/anh-gemini/ket-qua.tsv")
TSV_HINH = os.path.join(GOC, "tools/tu-dien-hinh.tsv")
API = "https://generativelanguage.googleapis.com/v1beta/"
UU_TIEN = ["gemini-2.5-flash-image", "gemini-2.5-flash-image-preview", "gemini-3-pro-image-preview"]


class HetTien(Exception):
    pass


def goi(duong, du_lieu=None):
    req = urllib.request.Request(API + duong, data=None if du_lieu is None else json.dumps(du_lieu).encode(),
                                 headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"], "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.load(r)


def chon_mo_hinh(ten):
    if ten:
        return ten
    co = [m["name"].split("/", 1)[1] for m in goi("models?pageSize=1000").get("models", [])
          if "generateContent" in m.get("supportedGenerationMethods", [])]
    for t in UU_TIEN:
        if t in co:
            return t
    anh = [t for t in co if "image" in t and "imagen" not in t]
    if not anh:
        sys.exit("Không thấy mô hình Gemini tạo ảnh nào cho khoá này: " + ", ".join(co))
    return anh[0]


def tao(mo_hinh, prompt, ti_le):
    for lan in range(6):
        try:
            d = goi("models/%s:generateContent" % mo_hinh, {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": ti_le}}})
            for c in d.get("candidates", []):
                for p in c.get("content", {}).get("parts", []):
                    if "inlineData" in p:
                        return Image.open(io.BytesIO(base64.b64decode(p["inlineData"]["data"]))).convert("RGB")
            print("  không có ảnh trả về:", json.dumps(d)[:300])
            return None
        except urllib.error.HTTPError as e:
            loi = e.read().decode()[:300]
            if e.code == 402:  # hết tiền trả trước: dừng ngay, quy trình báo lỗi để người làm nhắc CVCEC nạp thêm
                raise HetTien(loi)
            if e.code in (429, 500, 503) and lan < 5:
                cho = 20 * (lan + 1)
                print("  lỗi %d, chờ %ds rồi thử lại" % (e.code, cho))
                time.sleep(cho)
                continue
            print("  lỗi %d: %s" % (e.code, loi))
            return None


def luu_webp(anh, ra, co=320, kb=30):
    anh.thumbnail((co, co))
    nen = Image.new("RGB", (co, co), "white")
    nen.paste(anh, ((co - anh.width) // 2, (co - anh.height) // 2))
    for q in range(82, 35, -8):
        nen.save(ra, "WEBP", quality=q, method=6)
        if os.path.getsize(ra) <= kb * 1024:
            break


def luu_jpg(anh, ra):
    w, h = anh.size  # cắt giữa về 4:3 rồi đưa về 1200×900
    if w * 3 > h * 4:
        nw = h * 4 // 3; anh = anh.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    elif w * 3 < h * 4:
        nh = w * 3 // 4; anh = anh.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    anh.resize((1200, 900), Image.LANCZOS).save(ra, "JPEG", quality=84, optimize=True, progressive=True)


def them_dong_hinh(tu, tep, nguon):
    dong = open(TSV_HINH, encoding="utf8").read().rstrip("\n").split("\n")
    moi = "\t".join([tu, tep, nguon])
    nfc = lambda s: unicodedata.normalize("NFC", s)
    for i, d in enumerate(dong):
        if nfc(d.split("\t")[0]) == nfc(tu):
            dong[i] = moi
            break
    else:
        dong.append(moi)
    open(TSV_HINH, "w", encoding="utf8").write("\n".join(dong) + "\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--loai", default="")
    ap.add_argument("--chi", default="")
    ap.add_argument("--toi-da", type=int, default=1000)
    ap.add_argument("--mo-hinh", default="")
    a = ap.parse_args()
    chi = set(x.strip() for x in a.chi.split(",") if x.strip())
    viec = []
    for d in open(VIEC, encoding="utf8"):
        if d.startswith("#") or d.startswith("ma\t") or not d.strip():
            continue
        c = d.rstrip("\n").split("\t")
        viec.append(dict(zip(["ma", "loai", "tu", "muc", "cach", "chung", "prompt"], c)))
    viec = [v for v in viec if (not a.loai or v["loai"] == a.loai) and (not chi or v["ma"] in chi)]
    mo_hinh = chon_mo_hinh(a.mo_hinh)
    print("Mô hình:", mo_hinh)
    ngay = datetime.date.today().strftime("%d-%m-%Y")
    nguon = "ảnh AI Gemini %s (CVCEC duyệt 16-12-2026; tools/anh-gemini/viec.tsv)" % mo_hinh
    os.makedirs(os.path.join(GOC, "tu-dien/hinh"), exist_ok=True)
    os.makedirs(os.path.join(GOC, "tools/anh-gemini/mon"), exist_ok=True)
    os.makedirs(os.path.join(GOC, "tools/anh-gemini/the-tu"), exist_ok=True)
    if not os.path.exists(KQ):
        open(KQ, "w", encoding="utf8").write("ma\tloai\ttu\tmo_hinh\tngay\n")
    lam, het_tien = 0, False
    # Mục dùng chung ảnh làm sau, để ảnh gốc đã có.
    for v in sorted(viec, key=lambda v: bool(v["chung"])):
        if v["loai"] == "tu-dien":
            ra = os.path.join(GOC, "tu-dien/hinh", v["ma"] + ".webp")
            if os.path.exists(ra):
                continue
            if v["chung"]:
                goc = os.path.join(GOC, "tu-dien/hinh", v["chung"] + ".webp")
                if os.path.exists(goc):
                    open(ra, "wb").write(open(goc, "rb").read())
                    them_dong_hinh(v["tu"], v["ma"] + ".webp", nguon + ", dùng chung ảnh " + v["chung"])
                    print("chung ", v["ma"], "←", v["chung"])
                continue
        elif v["loai"] == "the-tu":  # thẻ từ Vào Bếp (venhaem vao-bep/img/words/), ảnh vuông
            ra = os.path.join(GOC, "tools/anh-gemini/the-tu", v["ma"] + ".jpg")
            if os.path.exists(ra):
                continue
        else:
            ra = os.path.join(GOC, "tools/anh-gemini/mon", v["ma"] + ".jpg")
            if os.path.exists(ra):
                continue
        if lam >= a.toi_da:
            break
        print("tạo  ", v["ma"], "(" + v["tu"] + ")")
        try:
            anh = tao(mo_hinh, v["prompt"], "4:3" if v["loai"] == "mon" else "1:1")
        except HetTien as e:
            print("::error::HẾT TIỀN Gemini (402) sau %d ảnh: cần nạp thêm tín dụng ở AI Studio. %s" % (lam, e))
            het_tien = True
            break
        if anh is None:
            continue
        if v["loai"] == "tu-dien":
            luu_webp(anh, ra)
            them_dong_hinh(v["tu"], v["ma"] + ".webp", nguon)
        elif v["loai"] == "the-tu":
            anh.resize((1024, 1024), Image.LANCZOS).save(ra, "JPEG", quality=86, optimize=True)
        else:
            luu_jpg(anh, ra)
        open(KQ, "a", encoding="utf8").write("\t".join([v["ma"], v["loai"], v["tu"], mo_hinh, ngay]) + "\n")
        lam += 1
        time.sleep(4)
    print("Đã tạo", lam, "ảnh.")
    if het_tien:
        sys.exit(3)


if __name__ == "__main__":
    main()
