import {useState} from 'react';
type R = Record<string,any>;
export default function Tree({db,update}:{db:R; update:(fn:(d:R)=>void)=>void}) {
  const trees:R[] = db.trees ?? [];
  const [picked,setPicked] = useState(''), [sel,setSel] = useState('');
  const tree = trees.find(t => t.id===picked) ?? trees[0];
  const edit = (fn:(t:R)=>void) => update(d => { const t = d.trees.find((x:R) => x.id===tree!.id); if (t) fn(t); });
  const create = () => { const id = crypto.randomUUID(); update(d => { d.trees = [...(d.trees ?? []),{id,name:'Nova árvore',nodes:[]}]; }); setPicked(id); };
  if (!tree) return <main className="work"><h1>Árvore de habilidades</h1><p>Crie habilidades e defina requisitos.</p><button className="cta" onClick={create}>Criar árvore</button></main>;
  const nodes:R[] = tree.nodes, get = (id:string) => nodes.find(n => n.id===id);
  const depth = (n:R, seen:string[] = []):number => seen.includes(n.id) ? 0 : Math.max(0,...n.req.map((id:string) => get(id) ? 1+depth(get(id)!,[...seen,n.id]) : 0));
  const needs = (id:string, other:string):boolean => (get(id)?.req ?? []).some((r:string) => r===other || needs(r,other));
  const rows:R = {}; const pos:R = {};
  for (const n of nodes) { const d = depth(n), row = rows[d] = (rows[d] ?? -1)+1; pos[n.id] = [20+d*210,20+row*80]; }
  const node = get(sel);
  const add = () => { const id = crypto.randomUUID(); edit(t => { t.nodes.push({id,name:`Habilidade ${t.nodes.length+1}`,desc:'',level:'',req:node?[node.id]:[]}); }); setSel(id); };
  const field = (f:string, l:string) => <input key={node!.id+f+node![f]} aria-label={l} placeholder={l} defaultValue={node![f]} onBlur={e => { const v = e.target.value; if (v!==node![f]) edit(t => { t.nodes.find((n:R) => n.id===sel)[f] = v; }); }}/>;
  const w = Math.max(600,...Object.values(pos).map((p:any) => p[0]+190)), h = Math.max(200,...Object.values(pos).map((p:any) => p[1]+70));
  return <main className="work tree">
    <div className="bar"><select aria-label="Árvore" value={tree.id} onChange={e => { setPicked(e.target.value); setSel(''); }}>{trees.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select><button onClick={create}>Nova árvore</button>
      <input aria-label="Nome da árvore" key={tree.id+tree.name} defaultValue={tree.name} onBlur={e => { const v = e.target.value.trim(); if (v && v!==tree.name) edit(t => { t.name = v; }); }}/>
      <button className="cta" onClick={add}>{node ? `Habilidade após ${node.name}` : 'Nova habilidade'}</button></div>
    <div className="scroll"><svg width={w} height={h}>
      {nodes.flatMap(n => n.req.filter(get).map((r:string) => <line key={r+n.id} x1={pos[r][0]+170} y1={pos[r][1]+22} x2={pos[n.id][0]} y2={pos[n.id][1]+22}/>))}
      {nodes.map(n => <g key={n.id} tabIndex={0} role="button" aria-pressed={n.id===sel} transform={`translate(${pos[n.id]})`} onClick={() => setSel(n.id===sel?'':n.id)} onKeyDown={e => e.key==='Enter' && setSel(n.id)}><rect width="170" height="44" rx="10"/><text x="85" y="27">{n.name.slice(0,20)}</text></g>)}
    </svg></div>
    {node && <section><div className="bar">{field('name','Nome da habilidade')}{field('level','Nível ou custo')}<button onClick={() => confirm('Excluir esta habilidade?') && edit(t => { t.nodes = t.nodes.filter((n:R) => n.id!==sel); t.nodes.forEach((n:R) => n.req = n.req.filter((r:string) => r!==sel)); })}>Excluir</button></div>
      <div className="bar">{field('desc','Efeito')}</div><h2>Requisitos</h2>
      <div className="bar">{nodes.filter(n => n.id!==node.id && !needs(n.id,node.id)).map(n => <label key={n.id}><input type="checkbox" checked={node.req.includes(n.id)} onChange={e => { const on = e.target.checked; edit(t => { const x = t.nodes.find((y:R) => y.id===sel); x.req = on ? [...x.req,n.id] : x.req.filter((r:string) => r!==n.id); }); }}/> {n.name}</label>)}</div></section>}
  </main>;
}
