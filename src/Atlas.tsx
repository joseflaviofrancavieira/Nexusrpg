import {useState} from 'react';
import {label} from './nav';
type R = Record<string,any>;
type Props = {records:R[]; camp:string; open:(r:any)=>void; update:(fn:(d:R)=>void)=>void};
export const fields = [['type','Tipo (mundo, reino, cidade...)'],['climate','Clima'],['biome','Bioma'],['population','População'],['government','Governo'],['economy','Economia'],['religion','Religião']];
export const texts = [['description','Descrição'],['culture','Cultura'],['history','História']];

export function Atlas({records,camp,open,update}:Props) {
  const places = records.filter(r => r.k==='places' && (camp==='all' || !r.campaignId || r.campaignId===camp));
  const [sel,setSel] = useState('');
  const place = places.find(p => p.id===sel) ?? places[0];
  const parentOf = (p:R) => places.find(x => x.id===p.parentId);
  const path = (p?:R) => { const out:R[] = [], seen = new Set(); while (p && !seen.has(p.id)) { seen.add(p.id); out.unshift(p); p = parentOf(p); } return out; };
  const inside = (id:string, ancestor:string) => path(places.find(p => p.id===id)).some(p => p.id===ancestor);
  const change = (id:string, patch:R) => update(d => { const p = d.places.find((x:R) => x.id===id); if (p) Object.assign(p,patch,{updatedAt:new Date().toISOString()}); });
  const move = (id:string, to:string) => { if (places.some(p => p.id===id) && !(to && inside(to,id))) change(id,{parentId:to}); };
  const create = (parentId:string) => { const id = crypto.randomUUID(); update(d => { d.places = [...(d.places ?? []), {id,name:'Novo lugar',parentId,campaignId:camp==='all'?'':camp,createdAt:new Date().toISOString()}]; }); setSel(id); };
  const drop = (to:string) => ({onDragOver:(e:React.DragEvent) => e.preventDefault(), onDrop:(e:React.DragEvent) => { e.preventDefault(); e.stopPropagation(); move(e.dataTransfer.getData('text/plain'),to); }});

  const tree = (list:R[]) => <ul>{list.map(p => <li key={p.id} {...drop(p.id)}>
    <button draggable onDragStart={e => e.dataTransfer.setData('text/plain',p.id)} aria-current={p.id===place?.id ? 'true' : undefined} onClick={() => setSel(p.id)}>{p.name}<small>{p.type}</small></button>
    {tree(places.filter(c => c.parentId===p.id))}</li>)}</ul>;

  if (!place) return <main className="work"><h1>Atlas</h1><p>Comece por um mundo, uma região ou uma cidade. A hierarquia é livre.</p><button className="cta" onClick={() => create('')}>Criar primeiro lugar</button></main>;
  const mention = (a:R,b:R) => Object.values(a).some(v => typeof v==='string' && v.toLowerCase().includes(`[[${String(b.name).toLowerCase()}]]`));
  const related = records.filter(r => r.id!==place.id && (mention(r,place) || mention(place,r)));
  const save = (f:string) => (e:React.FocusEvent<HTMLInputElement|HTMLTextAreaElement>) => { const v = e.target.value; if (v !== (place[f] ?? '') && (f!=='name' || v.trim())) change(place.id,{[f]:v}); };

  return <main className="work"><div className="atlas">
    <aside {...drop('')}><button className="cta" onClick={() => create('')}>Novo lugar na raiz</button>{tree(places.filter(p => !parentOf(p)))}</aside>
    <article key={place.id} className="place">
      <nav aria-label="Caminho">{path(place).map(p => <button key={p.id} onClick={() => setSel(p.id)}>{p.name}</button>)}</nav>
      <input className="title" aria-label="Nome do lugar" key={place.name} defaultValue={place.name} onBlur={save('name')}/>
      <div className="bar">
        <button className="cta" onClick={() => create(place.id)}>Criar lugar dentro</button>
        <button onClick={() => open(place)}>Abrir ficha</button>
        <label>Dentro de <select value={parentOf(place)?.id ?? ''} onChange={e => move(place.id,e.target.value)}><option value="">(raiz)</option>{places.filter(p => !inside(p.id,place.id)).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      </div>
      <div className="facts">{fields.map(([f,l]) => <label key={f+place[f]}>{l}<input defaultValue={place[f] ?? ''} onBlur={save(f)}/></label>)}</div>
      {texts.map(([f,l]) => <label key={f+place[f]}>{l}<textarea defaultValue={place[f] ?? ''} onBlur={save(f)}/></label>)}
      <h2>Ligados a este lugar</h2>
      {related.map(r => <button className="row" key={r.id} onClick={() => open(r)}><b>{r.name}</b><small>{label(r.k)}</small></button>)}
      {!related.length && <p>Escreva [[{place.name}]] em um personagem, facção ou evento para ligá-lo aqui.</p>}
    </article>
  </div></main>;
}
