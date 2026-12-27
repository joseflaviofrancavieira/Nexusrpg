import {useState} from 'react';
import {label} from './nav';
type R = Record<string,any>;
export default function Outline({records,camp,open,update}:{records:R[]; camp:string; open:(r:any)=>void; update:(fn:(d:R)=>void)=>void}) {
  const camps = records.filter(r => r.k==='campaigns');
  const [picked,setPicked] = useState('');
  const c = camps.find(x => x.id===(picked || camp)) ?? camps[0];
  if (!c) return <main className="work"><h1>Estrutura</h1><p>Crie uma campanha primeiro, na aba Campanhas.</p></main>;
  const arcs:R[] = c.arcs ?? [];
  const edit = (fn:(a:R[])=>void) => update(d => { const x = d.campaigns.find((y:R) => y.id===c.id); if (x) { fn(x.arcs ??= []); x.updatedAt = new Date().toISOString(); } });
  const name = (text:string, aria:string, save:(a:R[],v:string)=>void) => <input key={text} aria-label={aria} defaultValue={text} onBlur={e => { const v = e.target.value.trim(); if (v && v!==text) edit(a => save(a,v)); }}/>;
  const swap = (l:R[], i:number) => { [l[i-1],l[i]] = [l[i],l[i-1]]; };
  const options = records.filter(r => r.k!=='campaigns' && (!r.campaignId || r.campaignId===c.id));
  return <main className="work outline">
    <div className="bar"><select aria-label="Campanha" value={c.id} onChange={e => setPicked(e.target.value)}>{camps.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
      <button className="cta" onClick={() => edit(a => { a.push({id:crypto.randomUUID(),title:`Arco ${a.length+1}`,chapters:[]}); })}>Novo arco</button></div>
    {!arcs.length && <p>Organize a campanha em arcos e capítulos, e ligue sessões, missões e personagens a cada um.</p>}
    {arcs.map((arc,i) => <section key={arc.id}>
      <div className="bar">{name(arc.title,'Título do arco',(a,v) => { a[i].title = v; })}<button disabled={!i} onClick={() => edit(a => swap(a,i))}>Subir</button>
        <button onClick={() => edit(a => { a[i].chapters.push({id:crypto.randomUUID(),title:`Capítulo ${a[i].chapters.length+1}`,items:[]}); })}>Novo capítulo</button>
        <button onClick={() => confirm('Remover o arco e seus capítulos? Os registros não são apagados.') && edit(a => { a.splice(i,1); })}>Remover arco</button></div>
      {arc.chapters.map((ch:R,j:number) => <div className="chapter" key={ch.id}>
        <div className="bar">{name(ch.title,'Título do capítulo',(a,v) => { a[i].chapters[j].title = v; })}<button disabled={!j} onClick={() => edit(a => swap(a[i].chapters,j))}>Subir</button>
          <select aria-label="Ligar registro" value="" onChange={e => { const v = e.target.value; edit(a => { a[i].chapters[j].items.push(v); }); }}><option value="">Ligar registro</option>{options.filter(r => !ch.items.includes(r.id)).map(r => <option key={r.id} value={r.id}>{label(r.k)}: {r.name}</option>)}</select>
          <button onClick={() => confirm('Remover o capítulo?') && edit(a => { a[i].chapters.splice(j,1); })}>Remover</button></div>
        <div className="bar">{ch.items.map((id:string) => { const r = records.find(x => x.id===id); return r ? <span className="chip" key={id}><button onClick={() => open(r)}>{r.name}</button><button aria-label={`Desligar ${r.name}`} onClick={() => edit(a => { a[i].chapters[j].items = ch.items.filter((x:string) => x!==id); })}>✕</button></span> : null; })}</div>
      </div>)}
    </section>)}
  </main>;
}
