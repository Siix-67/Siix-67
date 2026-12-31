# python src/transcreve.py voz.mp3 [língua=pt] [modelo=small]   -> palavras.json
# Usa o Whisper no próprio computador, de graça. Precisa de: python -m pip install openai-whisper
import sys,json
import numpy as np
from comum import ff
try:import whisper
except ImportError:raise SystemExit('Falta o Whisper. Corre: python -m pip install openai-whisper')
lingua=sys.argv[2] if len(sys.argv)>2 else 'pt';modelo=sys.argv[3] if len(sys.argv)>3 else 'small'
x=np.frombuffer(ff('-i',sys.argv[1],'-f','f32le','-ar',16000,'-ac',1,'-'),np.float32).copy()
r=whisper.load_model(modelo).transcribe(x,language=lingua,word_timestamps=True,fp16=False)
o=[{'word':w['word'].strip(),'start':round(float(w['start']),3)} for s in r['segments'] for w in s['words']]
json.dump(o,open('palavras.json','w',encoding='utf-8'),ensure_ascii=False,indent=0);print(len(o),'palavras:',' '.join(w['word'] for w in o))
