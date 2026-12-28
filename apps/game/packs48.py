"""Generate TEST dictionaries from game content only. No account data or remote translation API."""
from pathlib import Path
import tempfile,sys,subprocess,os,json,re,zipfile,urllib.request,shutil,hashlib
work=tempfile.TemporaryDirectory()
root=Path(work.name)
subprocess.run([sys.executable,'-m','pip','install','--only-binary=:all:','--no-deps','--target',str(root),'--disable-pip-version-check','ctranslate2==4.6.0','sentencepiece==0.2.1','numpy==2.2.6','pyyaml==6.0.2','setuptools==79.0.1'],check=True)
sys.path.insert(0,str(root))
import ctranslate2 as ct,sentencepiece as sp
pool=set()
for q in json.loads(Path('public/stories31.json').read_text())[0]:
    pool.update([q['text'],*q['variants'],*[a['text'] for a in q['answers']]])
keys=sorted({s.strip() for key in pool for s in re.split(r'\{\w+\}',key) if re.search('[a-zA-Z]',s)})
for lang,v in [('tr','1_5'),('de','1_0'),('ar','1_0')]:
    print('QA pack',lang,len(keys),flush=True)
    rev='0ef3207d6d277935db52fdb7a77334026a7b1f9c' if lang=='tr' else 'da0645fca7c79794f632f394627a6784528006c9'
    file=root/'model.zip'
    with urllib.request.urlopen(f'https://huggingface.co/TiberiuCristianLeon/Argostranslate/resolve/{rev}/translate-en_{lang}-{v}.argosmodel',timeout=50) as src,file.open('wb') as dst: shutil.copyfileobj(src,dst)
    print('model digest',lang,hashlib.sha256(file.read_bytes()).hexdigest(),flush=True)
    expected={'tr':'2d553a00880a0c21dea5b1c375535659e6bf18c9bf2ce9847c2a2fd2ff50316a','ar':'e2a6e84337f7ebbb55f9dc61dcba3a861c0d786ae5a46fa198fd8d6473f5c775','de':'8d9cd82aedd55a37c3ad98668c7e6d6d806e353435a6d288ab541aa660d11473'}
    if hashlib.sha256(file.read_bytes()).hexdigest()!=expected[lang]:raise ValueError('Model data mismatch')
    folder=root/lang
    with zipfile.ZipFile(file) as z:
        for name in z.namelist():
            if Path(name).name in ['model.bin','sentencepiece.model','config.json','shared_vocabulary.txt','shared_vocabulary.json','source_vocabulary.txt','target_vocabulary.txt','source_vocabulary.json','target_vocabulary.json']:z.extract(name,folder)
    model=next(folder.rglob('model.bin')).parent
    tok=sp.SentencePieceProcessor(model_file=str(next(folder.rglob('sentencepiece.model'))))
    trans=ct.Translator(str(model),device='cpu',compute_type='int8',intra_threads=2)
    output=trans.translate_batch(tok.encode(keys,out_type=str),beam_size=1,max_batch_size=64,max_decoding_length=64)
    values=[tok.decode(r.hypotheses[0]).strip() for r in output]
    data=dict(zip(keys,values))
    def bad(k,x):
        return not x or k.lower().strip('.!?')==x.lower().strip('.!?') or len(x)>max(80,len(k)*3) or re.search(r'(.{3,24})\1{3}',x) or (lang=='ar' and not re.search('[ء-ي]',x))
    retry=[k for k in keys if bad(k,data[k])]
    if retry:
        alternatives=trans.translate_batch(tok.encode([k.rstrip('.!')+'.' for k in retry],out_type=str),beam_size=4,num_hypotheses=4,no_repeat_ngram_size=3,max_batch_size=24,max_decoding_length=42)
        for k,r in zip(retry,alternatives):
            options=[tok.decode(h).strip() for h in r.hypotheses]
            data[k]=next((x for x in options if not bad(k,x)),data[k])
    for k in sorted(pool-set(keys)):
        data[k]=re.sub(r'[^{}]+(?=\{|$)',lambda m:data.get(m[0].strip(),m[0].strip()).join([' ' if m[0].startswith(' ') else '',' ' if m[0].endswith(' ') else '']),k)
    overrides=json.loads(Path('manual48.json').read_text())
    for k,row in overrides.items():data[k]=row[['tr','de','ar'].index(lang)]
    result={k:data[k] for k in sorted(pool) if not bad(k,data[k])}
    print('QA residual',lang,[i for i,k in enumerate(sorted(pool)) if k not in result],flush=True)
    dup=[q['id'] for q in json.loads(Path('public/stories31.json').read_text())[0] if len(set(result.get(a['text'],a['text']).casefold().strip('.!?') for a in q['answers']))<len(q['answers'])]
    print('QA duplicate',lang,dup,flush=True)
    print('QA pack results',lang,len(result),sum(k==x for k,x in result.items()),result.get('I will be there'),flush=True)
    if set(result)!=pool or dup: raise ValueError('Check missing or ambiguous answers')
    for key,value in result.items():
        if re.findall(r'\{\w+\}',key)!=re.findall(r'\{\w+\}',value):raise ValueError('Invalid template')
    Path('dist/inbox48-'+lang+'.json').write_text(json.dumps(result,ensure_ascii=False))
    del trans
