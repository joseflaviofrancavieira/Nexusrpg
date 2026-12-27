import {useState} from 'react';
import {label} from './nav';
type R = Record<string,any>;
type Scene = {id:string; title:string; notes:string; items:string[]; shown:string[]};
type Prep = {id:string; title:string; sessionId:string; scenes:Scene[]};
type Props = {db:R; records:R[]; open:(r:any)=>void; update:(fn:(d:R)=>void)=>void; start?:()=>void; table?:boolean};
const uid = () => crypto.randomUUID();
const scene = (n:number): Scene => ({id:uid(),title:`Cena ${n}`,notes:'',items:[],shown:[]});

export function Preparation({db,records,open,update,start,table}:Props) {
  const preps: Prep[] = db.preparations ?? [];
  const [picked,setPicked] = useState(''), [target,setTarget] = useState(''), [q,setQ] = useState('');
  const prep = preps.find(p => p.id===(table ? db.activePrep : picked || db.activePrep)) ?? (table ? undefined : preps[0]);
  const edit = (fn:(p:Prep,d:R)=>void) => update(d => { const p = d.preparations.find((x:Prep) => x.id===prep!.id); if (p) fn(p,d); });
  const editScene = (id:string, fn:(s:Scene)=>void) => edit(p => { const s = p.scenes.find(x => x.id===id); if (s) fn(s); });
  const add = (sid:string, rid:string) => rid && editScene(sid,s => { if (!s.items.includes(rid)) s.items.push(rid); });
  const create = () => { const id = uid(); update(d => { d.preparations = [...(d.preparations ?? []), {id,title:`Preparação ${preps.length+1}`,sessionId:'',scenes:[scene(1)]}]; }); setPicked(id); };
  const fight = (r:R) => update(d => { const c = d.combat ??= {list:[],turn:0,round:1}; const now = c.list[c.turn]; c.list.push({n:r.name,i:1+Math.floor(Math.random()*20),hp:'',cond:''}); c.list.sort((a:R,b:R) => b.i-a.i); c.turn = now ? c.list.indexOf(now) : 0; });
  const log = () => edit((p,d) => {
    const session = d.sessions?.find((s:R) => s.id===p.sessionId); if (!session) return;
    const lines = p.scenes.flatMap(s => s.shown.map(id => records.find(r => r.id===id)?.name).filter(Boolean).map(n => `${s.title}: [[${n}]] revelado`));
    const have = String(session.events ?? '');
    session.events = [have, ...lines.filter(l => !have.includes(l))].filter(Boolean).join('\n');
  });
  if (table && !prep) return null;
  if (!prep) return <main className="work"><h1>Preparar sessão</h1><p>Monte cenas com personagens, locais, mapas e pistas, e leve tudo para a mesa.</p><button className="cta" onClick={create}>Criar preparação</button></main>;
  const sid = prep.scenes.some(s => s.id===target) ? target : prep.scenes[0]?.id;
  const chips = (s:Scene) => s.items.map(id => { const r = records.find(x => x.id===id); if (!r) return null; return <li key={id}>
    <label title="Revelado aos jogadores"><input type="checkbox" checked={s.shown.includes(id)} onChange={e => { const on = e.target.checked; editScene(s.id,x => { x.shown = on ? [...x.shown.filter(i => i!==id),id] : x.shown.filter(i => i!==id); }); }}/></label>
    <button onClick={() => open(r)}>{r.name}</button><small>{label(r.k)}</small>
    {table ? (r.k==='characters' || r.k==='creatures') && <button onClick={() => fight(r)}>Pôr no combate</button> : <button aria-label={`Tirar ${r.name}`} onClick={() => editScene(s.id,x => { x.items = x.items.filter(i => i!==id); })}>Tirar</button>}</li>; });

  if (table) return <section className="table-prep"><b>{prep.title}</b>{prep.scenes.map(s => <details key={s.id}><summary>{s.title} ({s.items.length})</summary>{s.notes && <p>{s.notes}</p>}<ul>{chips(s)}</ul></details>)}
    {prep.sessionId && <button className="cta" onClick={log}>Registrar revelações na sessão</button>}</section>;

  return <main className="work">
    <div className="bar">
      <select aria-label="Preparação" value={prep.id} onChange={e => setPicked(e.target.value)}>{preps.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
      <button onClick={create}>Nova preparação</button>
      <button className="cta" onClick={() => { update(d => { d.activePrep = prep.id; }); start!(); }}>Iniciar sessão</button>
    </div>
    <div className="bar" key={prep.id}>
      <input aria-label="Título da preparação" defaultValue={prep.title} onBlur={e => e.target.value!==prep.title && edit(p => { p.title = e.target.value; })}/>
      <select aria-label="Sessão ligada" value={prep.sessionId} onChange={e => { const v = e.target.value; edit(p => { p.sessionId = v; }); }}><option value="">Sem sessão ligada</option>{records.filter(r => r.k==='sessions').map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
    </div>
    <div className="prep">
      <aside><h2>Acervo</h2><input aria-label="Filtrar acervo" placeholder="Filtrar" value={q} onChange={e => setQ(e.target.value)}/>
        {records.filter(r => !['campaigns','sessions'].includes(r.k) && `${r.name} ${label(r.k)}`.toLowerCase().includes(q.toLowerCase())).map(r =>
          <button className="row" key={r.id} draggable onDragStart={e => e.dataTransfer.setData('text/plain',r.id)} onClick={() => sid && add(sid,r.id)}><b>{r.name}</b><small>{label(r.k)}</small></button>)}
      </aside>
      <div>{prep.scenes.map((s,i) => <section key={s.id} className={s.id===sid?'scene on':'scene'} onFocus={() => setTarget(s.id)} onClick={() => setTarget(s.id)}
          onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (records.some(r => r.id===id)) add(s.id,id); }}>
        <div className="bar"><input aria-label="Título da cena" defaultValue={s.title} onBlur={e => e.target.value!==s.title && editScene(s.id,x => { x.title = e.target.value; })}/>
          <button disabled={!i} onClick={() => edit(p => { [p.scenes[i-1],p.scenes[i]] = [p.scenes[i],p.scenes[i-1]]; })}>Subir</button>
          <button onClick={() => confirm('Remover esta cena?') && edit(p => { p.scenes = p.scenes.filter(x => x.id!==s.id); })}>Remover</button></div>
        <textarea aria-label="Anotações da cena" placeholder="Anotações e pistas" defaultValue={s.notes} onBlur={e => e.target.value!==s.notes && editScene(s.id,x => { x.notes = e.target.value; })}/>
        <ul>{chips(s)}</ul>{!s.items.length && <p>Arraste ou clique em um item do acervo.</p>}
      </section>)}<button className="cta" onClick={() => edit(p => { p.scenes.push(scene(p.scenes.length+1)); })}>Adicionar cena</button></div>
    </div>
  </main>;
}
