# Tạm thời: chấm từng đoạn bản thu với các tiếng gần đó trong danh sách (CTC, wav2vec2 tiếng Việt) để xếp cho đúng.
import json, subprocess, math, unicodedata
import numpy as np, torch
from transformers import Wav2Vec2Processor, Wav2Vec2ForCTC
subprocess.run(['ffmpeg','-v','error','-y','-i','thu-am-goc/ban-am.m4a','-ac','1','-ar','16000','-f','f32le','/tmp/a.raw'],check=True)
x = np.fromfile('/tmp/a.raw', dtype=np.float32)
ten = 'nguyenvulebinh/wav2vec2-base-vietnamese-250h'
P = Wav2Vec2Processor.from_pretrained(ten); M = Wav2Vec2ForCTC.from_pretrained(ten).eval()
segs = json.load(open('thu-am-goc/segs.json')); items = json.load(open('thu-am-goc/items.json'))
voc = P.tokenizer.get_vocab(); blank = P.tokenizer.pad_token_id
def ids(t):
    t = unicodedata.normalize('NFC', t.lower())
    return [voc[c] for c in t.replace(' ', '|') if c in voc]
ra = {'doan': []}
for j,(a,b,p) in enumerate(segs):
    s = x[int(max(0,a-0.15)*16000):int((b+0.15)*16000)]
    with torch.no_grad():
        lp = torch.log_softmax(M(P(s, sampling_rate=16000, return_tensors='pt').input_values).logits, -1)[0]
    doan = P.decode(lp.argmax(-1))
    diem = {}
    lo, hi = max(0, j-6), min(len(items), j+7)
    cand = [(str(i), items[i]) for i in range(lo, hi)] + [(f'{i}+{i+1}', items[i]+' '+items[i+1]) for i in range(lo, hi-1)]
    for k, t in cand:
        tg = ids(t)
        if not tg: continue
        L = torch.nn.functional.ctc_loss(lp.unsqueeze(1), torch.tensor([tg]), torch.tensor([lp.shape[0]]), torch.tensor([len(tg)]), blank=blank, reduction='sum', zero_infinity=True)
        diem[k] = round(-float(L), 2)
    ra['doan'].append({'so': j+1, 'bd': a, 'dai': round(b-a,2), 'nghe': doan, 'diem': diem})
    print(j+1, doan, sorted(diem.items(), key=lambda z: -z[1])[:3], flush=True)
json.dump(ra, open('thu-am-goc/ket-qua.json','w'), ensure_ascii=False)
