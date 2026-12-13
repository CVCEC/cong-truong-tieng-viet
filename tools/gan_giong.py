#!/usr/bin/env python3
"""Ghi luyen-noi/giong-elio.js từ các tệp giọng robot đã tạo (luyen-noi/audio/kore/<mã>.mp3).
Robot giọng đọc VieNeu (tools/giong_vieneu.py) chạy tệp này mỗi lần lưu. Thư mục audio/kore/ giữ tên cũ để không đổi đường dẫn; từ 13-12-2026 tệp trong đó là giọng VieNeu. Mỗi câu là một tệp riêng: sprites[mã] = tệp, files[mã] = [mã, 0, độ dài].
(Tên tệp giong-elio.js giữ nguyên để không đổi đường dẫn trang; studio.html đã ngừng dùng từ 25-11-2026.)"""
import json, pathlib, subprocess
ROOT = pathlib.Path(__file__).resolve().parent.parent
THU = ROOT / 'luyen-noi/audio/kore'
sprites, files = {}, {}
for f in sorted(THU.glob('*.mp3')):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)],
                               capture_output=True, text=True, check=True).stdout.strip())
    ma = f.stem
    sprites[ma] = 'audio/kore/' + f.name
    files[ma] = [ma, 0, round(dur + .12, 3)]
(ROOT / 'luyen-noi/giong-elio.js').write_text(
    '/* Gói giọng cho trang Luyện nói – robot giọng đọc VieNeu-TTS (tools/giong_vieneu.py; Hải Đăng cho lời Trâu Con, Ngọc Huyền cho từ, câu, lượt của bạn) tạo, tools/gan_giong.py ghi ra.\n'
    '   Không sửa tay. Câu nào chưa có ở đây thì trang chưa phát giọng mẫu. */\n'
    'window.LUYEN_NOI_GIONG = ' + json.dumps({'sprites': sprites, 'files': files}, ensure_ascii=False) + ';\n', encoding='utf-8')
print('giong-elio.js:', len(files), 'câu')
