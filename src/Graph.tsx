import {useState} from 'react';
import {label} from './nav';
type R = Record<string,any>;
function links(records:R[]) {
  const byName = new Map(records.map(r => [String(r.name).toLowerCase(), r.id]));
  const byId = new Set(records.map(r => r.id));
  const out: {a:string; b:string; t:string}[] = [];
  for (const r of records) {
    if (byId.has(r.campaignId)) out.push({a:r.id,b:r.campaignId,t:'pertence a'});
    for (const v of Object.values(r)) if (typeof v === 'string')
      for (const m of v.matchAll(/\[\[(.+?)\]\]/g)) { const to = byName.get(m[1].toLowerCase()); if (to && to !== r.id) out.push({a:r.id,b:to,t:'menciona'}); }
  }
  return out;
}
export function Graph({relations,records,open}:{relations:R[]; records:R[]; open:(r:any)=>void}) {
  const [focus,setFocus] = useState(''), [q,setQ] = useState('');
  const has = (id:string) => records.some(r => r.id===id);
  const edges = [...relations.filter(r => has(r.a) && has(r.b)).map(r => ({a:r.a as string,b:r.b as string,t:String(r.type).toLowerCase()})), ...links(records)];
  const degree = (id:string) => edges.filter(e => e.a===id || e.b===id).length;
  const center = records.find(r => r.id===focus) ?? [...records].sort((a,b) => degree(b.id)-degree(a.id))[0];
  if (!center) return <main className="work"><h1>Grafo</h1><p>Crie registros e ligue-os escrevendo [[Nome]] no texto.</p></main>;
  const mine = edges.filter(e => e.a===center.id || e.b===center.id);
  const all = records.filter(r => r.id!==center.id && mine.some(e => e.a===r.id || e.b===r.id));
  const near = all.slice(0,16);
  const pos = (i:number) => { const a = i/near.length*2*Math.PI - Math.PI/2; return [400+270*Math.cos(a), 260+190*Math.sin(a)]; };
  const node = (r:R,x:number,y:number,main=false) => <g key={r.id} className="node" transform={`translate(${x} ${y})`} tabIndex={0} role="button" aria-label={r.name}
    onClick={() => main ? open(r) : setFocus(r.id)} onKeyDown={e => e.key==='Enter' && (main ? open(r) : setFocus(r.id))}>
    <circle r={main?24:13}/><text y={main?44:31}>{String(r.name).slice(0,24)}</text><title>{label(r.k)}: {r.name}</title></g>;
  return <main className="work">
    <h1>Grafo de conexões</h1>
    <p>Clique num vizinho para explorar; clique no centro para abrir a ficha.</p>
    <input list="gn" placeholder="Centralizar em um registro" aria-label="Centralizar em um registro" value={q}
      onChange={e => { setQ(e.target.value); const r = records.find(x => x.name===e.target.value); if (r) { setFocus(r.id); setQ(''); } }}/>
    <datalist id="gn">{records.map(r => <option key={r.id} value={r.name}/>)}</datalist>
    <svg viewBox="0 0 800 520" key={center.id}>
      {near.map((r,i) => { const [x,y] = pos(i), e = mine.find(e => e.a===r.id || e.b===r.id)!; return <g key={r.id}><line x1="400" y1="260" x2={x} y2={y}/><text className="edge" x={(400+x)/2} y={(260+y)/2}>{e.t}</text></g>; })}
      {near.map((r,i) => node(r,...(pos(i) as [number,number])))}
      {node(center,400,260,true)}
    </svg>
    {!all.length && <p>Este registro ainda não tem conexões.</p>}
    {all.length > near.length && <p>Mostrando {near.length} de {all.length} conexões.</p>}
  </main>;
}
