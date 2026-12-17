# Tạm thời: nhận dạng bản thu của chị Trang để xếp từng đoạn cho đúng tiếng (không gộp vào main).
import json, subprocess
from faster_whisper import WhisperModel
subprocess.run(['ffmpeg','-v','error','-y','-i','thu-am-goc/ban-am.m4a','-ac','1','-ar','16000','/tmp/a.wav'],check=True)
m = WhisperModel('large-v3', device='cpu', compute_type='int8')
segs = json.load(open('thu-am-goc/segs.json'))
ra = {'doan': [], 'ca_bai': []}
for i,(a,b,p) in enumerate(segs):
    s=max(0,a-0.25); e=b+0.25
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(s),'-to',str(e),'-i','/tmp/a.wav','/tmp/d.wav'],check=True)
    kq,_ = m.transcribe('/tmp/d.wav', language='vi', beam_size=5, condition_on_previous_text=False, vad_filter=False)
    t=' '.join(x.text.strip() for x in kq)
    ra['doan'].append([i+1,round(a,2),round(b-a,2),t]); print(i+1,round(a,2),t,flush=True)
kq,_ = m.transcribe('/tmp/a.wav', language='vi', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
for s in kq:
    for w in s.words: ra['ca_bai'].append([round(w.start,2),round(w.end,2),w.word.strip()])
json.dump(ra, open('thu-am-goc/ket-qua.json','w'), ensure_ascii=False, indent=0)
