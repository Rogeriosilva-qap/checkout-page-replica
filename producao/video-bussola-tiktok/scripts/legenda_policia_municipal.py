# Junta números por extenso em algarismos nas legendas do Reel Polícia Municipal 3D (rodar depois de processa_voz.py).
import json
p='src/data/narracao-policia-municipal.json'; D=json.load(open(p))
M=[('dois mil e vinte e seis','2026'),('cento e quarenta e dois','142'),('três dias','3 dias'),('ésse-tê-éfe','STF')]
for c in D['cenas'].values():
    ws=c['palavras']
    for fr,novo in M:
        t=fr.split(); n=len(t); i=0
        while i+n<=len(ws):
            if [w['text'].strip('.,!?:').lower() for w in ws[i:i+n]]==t:
                u=ws[i+n-1]['text']; tail=u[len(u.rstrip('.,!?:')):]
                ws[i:i+n]=[{'text':novo+tail,'start':ws[i]['start'],'end':ws[i+n-1]['end']}]
            i+=1
json.dump(D,open(p,'w'),ensure_ascii=False)
for k,v in D['cenas'].items(): print(k,round(v['duracao'],2),' '.join(w['text'] for w in v['palavras']))
