"""Đọc đúng âm tiếng Việt cho chữ, vần, tiếng đứng riêng – phần dùng chung của robot giọng VieNeu (tools/giong_vieneu.py).

CVCEC duyệt 17-12-2026 (góp ý của cô giáo khi nghe Luyện nói, Bảng âm, Bài 1):
1. Chữ, vần, tiếng đứng riêng: bộ đổi chữ ra âm của VieNeu (sea-g2p) tưởng là tiếng Anh, ví dụ e → "i", i → "ai",
   u → "iu", im → "am", me → "mi", ât → "a circumflex t"; chữ o đứng riêng bị đổi thành ô; uô, ươ, iê, yê bị tách
   thành hai tiếng. Ở đây mỗi tiếng được đổi ra âm trong ngữ cảnh tiếng Việt ("tiếng …"), vần tắc không dấu đọc theo
   thanh sắc (ât → ất), nguyên âm đôi lấy âm của vần có -n (uô ← uôn). Robot gửi thẳng chuỗi âm cho VieNeu.
2. Thanh điệu của tiếng đứng riêng (bố nghe thành "bồ"…): robot đọc nhiều lần, đo đường cao độ (F0) và giữ lần có
   dáng thanh đúng: ngang đi ngang, sắc/ngã đi lên, huyền đi xuống vừa, hỏi xuống sâu, nặng xuống ngắn. Ngưỡng đo trên
   tệp VieNeu sẵn có của Luyện nói (giọng Ngọc Huyền, Hải Đăng). Lần nào cũng chưa đạt thì ghi vào danh sách cần người nghe.
Giọng máy vẫn là giọng tạm; bản thu người thật luôn được ưu tiên (quy tắc 7).
"""
import re
import unicodedata

PHIEN_BAN = 'am-tv-4'   # am-tv-4 (17-12-2026, bỏ tiếng "tách" cuối tệp): tiếng đứng riêng luôn đọc theo âm tiếng Việt, kéo chậm cho rõ (am-tv-2 đọc phẳng thanh sắc, ngã – bỏ)
# (am-tv-1: 17-12-2026 sáng, chỉ đổi câu bị đọc sang tiếng Anh.) Đổi PHIEN_BAN khi đổi cách đọc: robot tạo lại các tiếng đứng riêng.

NGUYEN_AM = 'aăâeêioôơuưy'
SAC = {'a': 'á', 'ă': 'ắ', 'â': 'ấ', 'e': 'é', 'ê': 'ế', 'i': 'í', 'o': 'ó', 'ô': 'ố', 'ơ': 'ớ', 'u': 'ú', 'ư': 'ứ', 'y': 'ý'}
DOI = {'iê', 'yê', 'uô', 'ươ'}                      # nguyên âm đôi không có âm cuối
DAU_THANH = {'\u0301': 'sac', '\u0300': 'huyen', '\u0309': 'hoi', '\u0303': 'nga', '\u0323': 'nang'}
# Dấu hiệu bộ đổi âm đang đọc kiểu tiếng Anh (âm tiếng Việt của sea-g2p không có các ký hiệu này)
TIENG_ANH = re.compile(r'(?<!ə)ɪ|aɪ|oʊ|jˈuː|iː|æ|ʌ|ɑ|eɪ|ɔɪ|θ|ð|ɜː|dʒ')
_BO = '[' + NGUYEN_AM + ']'
TIENG_VIET = re.compile(r'^(ngh|ng|gh|gi|kh|nh|ph|qu|th|tr|ch|[bcdđghklmnprstvx])?([' + NGUYEN_AM + ']{1,3})(ch|ng|nh|[cmnpt])?$')
TAC = re.compile(r'^([^' + NGUYEN_AM + r']*)([' + NGUYEN_AM + r']+)(p|t|c|ch)$')
CHIA = re.compile(r'[^\s,.!?;:…–—-]+|[,;:–—-]+|[.!?…]+|\s+')

_g2p = None


def nfc(s):
    return unicodedata.normalize('NFC', s or '')


def bo_dau_thanh(t):
    d = unicodedata.normalize('NFD', t)
    return unicodedata.normalize('NFC', ''.join(c for c in d if c not in DAU_THANH))


def thanh_cua(t):
    d = unicodedata.normalize('NFD', t)
    for c in d:
        if c in DAU_THANH:
            return DAU_THANH[c]
    return 'ngang'


def la_tieng_viet(t):
    """Một âm tiết viết đúng chính tả tiếng Việt (bỏ dấu thanh rồi xét)."""
    return bool(TIENG_VIET.match(bo_dau_thanh(nfc(t).lower())))


def la_tac(t):
    return bool(TAC.match(bo_dau_thanh(nfc(t).lower())))


def them_sac(van):
    """Vần tắc không dấu (ap, ât, ach, uyp…) đọc theo thanh sắc như cô giáo đọc: áp, ất, ách, uýp."""
    m = TAC.fullmatch(van)
    if not m or thanh_cua(van) != 'ngang':
        return van
    dau, nguyen, cuoi = m.groups()
    vt = next((i for i, ch in enumerate(nguyen) if ch in 'ăâêôơư'), None)
    if 'ươ' in nguyen:
        vt = nguyen.index('ươ') + 1
    if vt is None:
        vt = len(nguyen) - 1
    return dau + nguyen[:vt] + SAC[nguyen[vt]] + nguyen[vt + 1:] + cuoi


def g2p():
    global _g2p
    if _g2p is None:
        from sea_g2p import G2P
        _g2p = G2P(lang='vi')
    return _g2p


def am_mot_tieng(tieng):
    """Chuỗi âm (theo kiểu sea-g2p) của một tiếng, đổi trong ngữ cảnh tiếng Việt."""
    t = them_sac(nfc(tieng).lower())
    if t in DOI:                                   # uô ← uôn, iê ← iên…
        ra = g2p().convert('tiếng ' + t + 'n').split()[-1].rstrip('.')
        return ra[:-1] if ra.endswith('n') else ra
    phan = g2p().convert('tiếng ' + t).split()
    ra = ' '.join(phan[1:]).rstrip('.')
    m = TIENG_VIET.match(bo_dau_thanh(t))
    if TIENG_ANH.search(ra) and m:
        # "doe", "noe", "guy" vẫn ra tiếng Anh: ghép âm đầu (đọc trong "da", "na"…) với vần (đọc trong "toe", "tuy"…)
        d0 = m.group(1) or ''
        dau = g2p().convert('tiếng ' + d0 + 'a').split()[-1].rstrip('.').split('ˈ')[0] if d0 else ''
        van = g2p().convert('tiếng t' + t[len(d0):]).split()[-1].rstrip('.')
        if van.startswith('t̪'):
            ra = dau + van[2:]
    m0 = TIENG_VIET.match(bo_dau_thanh(t))
    if m0 and m0.group(2) in ('o', 'oo') and 'ɔ' not in ra:   # "on" bị đổi thành "ơn": trả lại o (ɔ)
        ra = ra.replace('əː', 'ɔ').replace('ˈo', 'ˈɔ')
    if thanh_cua(t) == 'ngang':                    # "tiếng un" → ˈu2n: bỏ dấu thanh lạc
        ra = re.sub('[2456ɜ]', '', ra)
    return ra


def can_doi(doc, am_mac_dinh):
    """Câu ngắn (≤ 4 tiếng, toàn tiếng Việt viết đúng) mà bộ đổi âm mặc định đọc sai."""
    tieng = [x for x in CHIA.findall(doc) if x.strip() and not re.fullmatch(r'[,;:–—.!?…-]+', x)]
    if not tieng or any(not la_tieng_viet(x) for x in tieng):
        return False
    if len(tieng) == 1:                            # tiếng đứng riêng: luôn dựng âm tiếng Việt (CVCEC 17-12-2026)
        return True
    if TIENG_ANH.search(am_mac_dinh or ''):        # câu tiếng Việt (dài ngắn gì) bị đọc lẫn tiếng Anh: "vần ât" → "a circumflex"
        return True
    if len(tieng) > 4:
        return False
    for x in tieng:
        k = nfc(x).lower()
        if k == 'o' or k in DOI or (la_tac(k) and thanh_cua(k) == 'ngang'):
            return True
    return False


def phien_am(doc, am_mac_dinh):
    """Trả về chuỗi âm tự dựng cho VieNeu (skip_phonemize) nếu cần đổi, không thì None."""
    if not can_doi(doc, am_mac_dinh):
        return None
    ra, cuoi = [], '.'
    for x in CHIA.findall(doc):
        if x.isspace():
            ra.append(' ')
        elif re.fullmatch(r'[,;:–—-]+', x):
            ra.append(', ')
        elif re.fullmatch(r'[.!?…]+', x):
            cuoi = '?' if '?' in x else ('!' if '!' in x else '.')
            ra.append(' ')
        else:
            ra.append(am_mot_tieng(x))
    s = re.sub(r'\s*,\s*', ', ', re.sub(r'\s+', ' ', ''.join(ra))).strip(' ,')
    s = s + cuoi
    if TIENG_ANH.search(s) or any(not re.search('[aeiouyɛɔəɤɨ]', w) for w in s.rstrip('.!?').replace(',', ' ').split()):
        return None                               # còn âm tiếng Anh, hoặc có tiếng mất nguyên âm ("gi" → z)
    return s


def tieng_rieng(doc):
    """Câu chỉ có MỘT tiếng tiếng Việt: trả về tiếng đó để kiểm tra thanh, không thì None."""
    tieng = [x for x in CHIA.findall(doc) if x.strip() and not re.fullmatch(r'[,;:–—.!?…-]+', x)]
    if len(tieng) == 1 and la_tieng_viet(tieng[0]):
        return nfc(tieng[0]).lower()
    return None


# ---------- kiểm tra thanh bằng đường cao độ ----------
def dac_trung(y, sr):
    """Đường cao độ của một tiếng: đầu, cuối, độ dốc (nửa cung), chỗ trũng, độ dài phần hữu thanh."""
    import numpy as np
    import librosa
    y = np.asarray(y, dtype=np.float32).reshape(-1)
    if sr != 16000:
        y = librosa.resample(y, orig_sr=sr, target_sr=16000)
    f0, vf, _ = librosa.pyin(y, fmin=70, fmax=500, sr=16000, frame_length=1024, hop_length=160)
    v = np.where(vf & ~np.isnan(f0))[0]
    if len(v) < 6:
        return None
    st = 12 * np.log2(f0[v] / 100.0)
    n = len(st)
    q = max(2, n // 4)
    dau, cuoi = float(np.median(st[:q])), float(np.median(st[-q:]))
    giua = st[q:n - q] if n - 2 * q >= 2 else st
    return {'dau': dau, 'cuoi': cuoi, 'doc': cuoi - dau, 'thap': float(np.min(giua)) - max(dau, cuoi),
            'cao': float(np.max(st)) - dau, 'dai': n * 0.01}


def hop_thanh(tieng, d):
    """(đạt?, điểm) – dáng đường cao độ có hợp với thanh của tiếng không. Điểm cao hơn là rõ thanh hơn."""
    if not d:
        return False, -99.0
    th, doc = thanh_cua(tieng), d['doc']
    if th == 'ngang':
        return -3.5 <= doc <= 3.5, -abs(doc)   # VieNeu đọc thanh ngang hơi chùng cuối câu
    if th == 'sac':
        if la_tac(tieng):
            return doc >= -0.5, doc
        return doc >= 1.0, doc
    if th == 'nga':
        return doc >= 1.0 or d['cao'] >= 3.0, max(doc, d['cao'])
    if th == 'huyen':
        return -8.5 <= doc <= -1.0, -abs(doc + 4.0)
    if th == 'hoi':
        return doc <= -2.5 or d['thap'] <= -4.0, -min(doc, d['thap'])
    if th == 'nang':
        return doc <= 0.5, -doc
    return True, 0.0


def con_tieng_anh(doc, am):
    """Câu viết toàn tiếng Việt mà chuỗi âm sẽ đọc vẫn còn âm tiếng Anh: robot ghi lại để người nghe."""
    tieng = [x for x in CHIA.findall(doc) if x.strip() and not re.fullmatch(r'[,;:–—.!?…-]+', x)]
    return bool(tieng) and all(la_tieng_viet(x) for x in tieng) and bool(TIENG_ANH.search(am or ''))
