import {useState} from 'react';
import {ImportPdf} from './ImportPdf';
type R = Record<string,any>;
type Props = {records:R[]; camp:string; selected:string; select:(id:string)=>void; update:(fn:(d:R)=>void)=>void};
const short = [['category','Categoria'],['size','Tamanho'],['threat','Nível de ameaça'],['hp','Pontos de vida'],['defense','Defesa'],['speed','Deslocamento'],['habitat','Habitat']];
const long = [['description','Descrição'],['attributes','Atributos e perícias'],['attacks','Ataques e dano'],['abilities','Habilidades'],['resistances','Resistências, vulnerabilidades e imunidades'],['behavior','Comportamento']];

export default function Bestiary({records,camp,selected,select,update}:Props) {
  const all = records.filter(r => r.k==='creatures' && (camp==='all' || !r.campaignId || r.campaignId===camp));
  const [q,setQ] = useState(''), [qty,setQty] = useState(1), [msg,setMsg] = useState('');
  const list = all.filter(r => `${r.name} ${r.category ?? ''} ${r.habitat ?? ''}`.toLowerCase().includes(q.toLowerCase())).sort((a,b) => String(a.name).localeCompare(b.name,'pt'));
  const c = all.find(r => r.id===selected) ?? list[0];
  const change = (id:string, patch:R) => update(d => { const x = d.creatures.find((y:R) => y.id===id); if (x) Object.assign(x,patch,{updatedAt:new Date().toISOString()}); });
  const create = (base:R = {name:'Nova criatura'}) => { const id = crypto.randomUUID(); update(d => { d.creatures = [...(d.creatures ?? []), {...base,id,campaignId:camp==='all'?'':camp,createdAt:new Date().toISOString(),updatedAt:''}]; }); select(id); setQ(''); };
  const importer = <ImportPdf add={found => { update(d => { d.creatures = [...(d.creatures ?? []), ...found.map(f => ({...f,id:crypto.randomUUID(),campaignId:camp==='all'?'':camp,createdAt:new Date().toISOString()}))]; }); setQ(''); }}/>;
  if (!c) return <main className="work"><h1>Bestiário</h1><p>Crie criaturas e envie para o combate quando precisar.</p><button className="cta" onClick={() => create()}>Criar criatura</button>{importer}</main>;
  const {k:_k, ...copy} = c;
  const fight = () => { update(d => { const f = d.combat ??= {list:[],turn:0,round:1}; const now = f.list[f.turn];
    for (let i=0;i<qty;i++) { let n = 1; while (f.list.some((x:R) => x.n===`${c.name} ${n}`)) n++; f.list.push({n:`${c.name} ${n}`,i:1+Math.floor(Math.random()*20),hp:parseInt(c.hp) || '',cond:''}); }
    f.list.sort((a:R,b:R) => b.i-a.i); f.turn = now ? f.list.indexOf(now) : 0; }); setMsg(`${qty} no combate.`); };
  const picture = (file?:File) => { if (!file) return; if (file.size > 5242880 || !file.type.startsWith('image/')) return setMsg('Use uma imagem de até 5 MB.');
    const rd = new FileReader(); rd.onload = () => change(c.id,{image:rd.result}); rd.readAsDataURL(file); };
  const save = (f:string) => (e:React.FocusEvent<HTMLInputElement|HTMLTextAreaElement>) => { const v = e.target.value; if (v !== (c[f] ?? '') && (f!=='name' || v.trim())) change(c.id,{[f]:v}); };

  return <main className="work"><div className="atlas">
    <aside><button className="cta" onClick={() => create()}>Nova criatura</button><input className="find" aria-label="Buscar criatura" placeholder="Buscar" value={q} onChange={e => setQ(e.target.value)}/>{importer}
      {list.map(r => <button key={r.id} aria-current={r.id===c.id?'true':undefined} onClick={() => {select(r.id); setMsg('');}}>{r.name}<small>{r.threat}</small></button>)}</aside>
    <article className="place beast" key={c.id}>
      <input className="title" aria-label="Nome da criatura" key={c.name} defaultValue={c.name} onBlur={save('name')}/>
      {String(c.image).startsWith('data:image/') && <img src={c.image} alt={c.name}/>}
      <div className="bar"><input aria-label="Quantidade" type="number" min="1" max="20" value={qty} onChange={e => setQty(Math.max(1,Math.min(20,+e.target.value || 1)))}/>
        <button className="cta" onClick={fight}>Enviar ao combate</button>
        <label className="file">Imagem<input type="file" accept="image/*" hidden onChange={e => picture(e.target.files?.[0])}/></label>
        <button onClick={() => create({...copy,name:`${c.name} (cópia)`})}>Duplicar</button>
        <button onClick={() => confirm('Mover para a lixeira? Você pode restaurar na Biblioteca.') && update(d => { const x = d.creatures.find((y:R) => y.id===c.id); if (!x) return; d.creatures = d.creatures.filter((y:R) => y!==x); d.trash = [{k:'creatures',x},...(d.trash ?? [])].slice(0,20); })}>Excluir</button></div>
      <p role="status">{msg}</p>
      <div className="facts">{short.map(([f,l]) => <label key={f+c[f]}>{l}<input defaultValue={c[f] ?? ''} onBlur={save(f)}/></label>)}</div>
      {long.map(([f,l]) => <label key={f+c[f]}>{l}<textarea defaultValue={c[f] ?? ''} onBlur={save(f)}/></label>)}
    </article></div></main>;
}
