import {useEffect,useRef,useState,type ReactNode} from 'react';
import {schema,fieldsOf,states} from './schema';
import {Relations} from './Relations';
import {CharSheet} from './CharSheet';
import {label} from './nav';
import {Avatar} from './Avatar';
type R = Record<string,any>;
type Update = (fn:(d:R)=>void)=>void;
export type Target = {k:string; id?:string; edit?:boolean};
const uid = () => crypto.randomUUID(), now = () => new Date().toISOString();

export function List({k,records,camp,show}:{k:string; records:R[]; camp:string; show:(t:Target)=>void}) {
  const [layout,setLayout] = useState(() => { try { return localStorage.getItem('nexus_ui_layout') ?? 'cards'; } catch { return 'cards'; } });
  const [vis,setVis] = useState(''), [q,setQ] = useState(''), [sort,setSort] = useState('recentes'), [status,setStatus] = useState('');
  let list = records.filter(r => r.k===k && (camp==='all' || (k==='campaigns' ? r.id===camp : !r.campaignId || r.campaignId===camp)) && Object.entries(r).some(([f,v]) => !['id','document','image','portrait'].includes(f) && String(v).toLowerCase().includes(q.toLowerCase())));
  const statuses = [...new Set(list.map(r => r.status).filter(Boolean))];
  if (k==='quests' && status) list = list.filter(r => r.status===status);
  const by = (a:R,b:R) => k==='events' ? String(a.date).localeCompare(String(b.date),'pt',{numeric:true}) : sort==='nome' ? String(a.name).localeCompare(b.name,'pt') : sort==='editados' ? String(b.updatedAt||b.createdAt).localeCompare(a.updatedAt||a.createdAt) : 0;
  if (vis) list = list.filter(r => r.visibility===vis);
  list.sort((a,b) => Number(!!b.fav)-Number(!!a.fav) || by(a,b));
  return <main className="work">
    <h1>{label(k)}</h1>
    <div className="bar"><input aria-label="Filtrar" placeholder="Filtrar nesta lista" value={q} onChange={e => setQ(e.target.value)}/>
      {k!=='events' && <select aria-label="Ordenar" value={sort} onChange={e => setSort(e.target.value)}>{['recentes','nome','editados'].map(o => <option key={o}>{o}</option>)}</select>}
      {k==='quests' && <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}><option value="">Todos os status</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>}
      <select aria-label="Visibilidade" value={vis} onChange={e => setVis(e.target.value)}><option value="">Toda visibilidade</option>{states.map(s => <option key={s}>{s}</option>)}</select>
      <button onClick={() => { const v = layout==='cards'?'rows':'cards'; setLayout(v); try { localStorage.setItem('nexus_ui_layout',v); } catch {} }}>{layout==='cards'?'Ver em lista':'Ver em cartões'}</button>
      <button className="cta" onClick={() => show({k,edit:true})}>Criar {schema[k][0]}</button></div>
    <div className={'entries '+layout}>{list.map(r => <button key={r.id} onClick={() => show({k,id:r.id})}><Avatar r={r}/><span><b>{r.fav ? '★ ' : ''}{r.name}</b><small>{[r.visibility,r.status || r.type || r.category || r.race || r.genre || r.date].filter(Boolean).join(' · ')}</small><em>{r.description || r.summary || r.content || r.concept || r.backstory || r.goal}</em></span></button>)}</div>
    {!list.length && (q || vis || status ? <p>Nenhum resultado com esses filtros.</p> : <div className="empty"><Avatar r={{name:label(k)}} big/><h2>Ainda não há nada em {label(k)}</h2><p>Comece com um nome. Os detalhes podem vir depois.</p><button className="cta" onClick={() => show({k,edit:true})}>Criar {schema[k][0]}</button></div>)}
  </main>;
}

export function Sheet({systems,templates,relations,target,records,camp,update,show,close,toMap,removed}:{systems:R[]; templates:R[]; relations:R[]; target:Target; records:R[]; camp:string; update:Update; show:(t:Target|R)=>void; close:()=>void; toMap:()=>void; removed:(id:string)=>void}) {
  const ref = useRef<HTMLDialogElement>(null), dirty = useRef(false);
  const [error,setError] = useState(''), [tpl,setTpl] = useState(''), [saved,setSaved] = useState('');
  const {k,id,edit} = target, x:R = records.find(r => r.id===id) ?? {campaignId:camp==='all'?'':camp};
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); const h = (e:BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); }; addEventListener('beforeunload',h); return () => removeEventListener('beforeunload',h); }, []);
  const leave = () => { if (!dirty.current || confirm('Descartar as alterações não salvas?')) close(); };
  const change = (fn:(list:R[],r:R,d:R)=>void) => update(d => { const list = d[k]; const r = list.find((y:R) => y.id===id); if (r) fn(list,r,d); });
  const file = k==='characters' ? ['document','Ficha em PDF ou imagem (obrigatória, até 10 MB)','.pdf,image/*'] : k==='maps' ? ['image','Imagem do mapa (até 10 MB)','image/*'] : null;

  async function save(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data:R = Object.fromEntries(new FormData(e.currentTarget)), up = data._file as File|undefined; delete data._file;
    if (!String(data.name).trim()) return setError('Informe um nome.');
    if (up?.size) {
      if (up.size>10485760) return setError('O arquivo passa de 10 MB.');
      data[file![0]] = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(up); });
      if (k==='characters') data.documentName = up.name;
    }
    const face = data._portrait as File|undefined; delete data._portrait;
    if (face?.size) { if (face.size>2097152 || !face.type.startsWith('image/')) return setError('O retrato deve ser uma imagem de até 2 MB.'); data.portrait = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(face); }); }
    const nid = id ?? uid();
    update(d => { const list:R[] = d[k] ?? []; d[k] = list.some(y => y.id===nid) ? list.map(y => y.id===nid ? {...y,...data,updatedAt:now()} : y) : [{id:nid,createdAt:now(),...data},...list]; });
    dirty.current = false; show({k,id:nid});
  }
  const mine = templates.filter(t => t.k===k), base:R = id ? x : {...x,...mine.find(t => t.id===tpl)?.values};
  const asTemplate = () => { const values:R = {}; [...fieldsOf(k).map(f => f.f),'extra','tags'].forEach(f => { if (x[f]) values[f] = String(x[f]); }); update(d => { d.templates = [...(d.templates ?? []),{id:uid(),k,name:`Modelo de ${x.name}`,values}]; }); setSaved('Modelo salvo.'); };
  let body:ReactNode;
  if (edit) body = <form onSubmit={save} onChange={() => { dirty.current = true; }}>
    <h2>{id?'Editar':'Criar'} {schema[k][0]}</h2>
    {!id && mine.length>0 && <label>Usar modelo<select value={tpl} onChange={e => setTpl(e.target.value)}><option value="">Em branco</option>{mine.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
    <label>Nome<input name="name" required defaultValue={x.name}/></label>
    <div key={tpl}>
    {fieldsOf(k).map(({f,l,long}) => <label key={f}>{l}{f==='status' ? <select name={f} defaultValue={base[f] ?? 'Ativa'}>{[...new Set(['Ativa','Pausada','Concluída',base[f]].filter(Boolean))].map(o => <option key={o}>{o}</option>)}</select> : long ? <textarea name={f} defaultValue={base[f]}/> : <input name={f} defaultValue={base[f]}/>}</label>)}
    <label>Campos extras (um por linha, Nome: valor)<textarea name="extra" defaultValue={base.extra}/></label>
    <label>Tags (separadas por vírgula)<input name="tags" defaultValue={base.tags}/></label></div>
    <label>Visibilidade<select name="visibility" defaultValue={x.visibility ?? ''}><option value="">Não definida</option>{states.map(s => <option key={s}>{s}</option>)}</select></label>
    {k==='characters' && <label>Retrato (opcional, até 2 MB)<input type="file" name="_portrait" accept="image/*"/></label>}
    {k==='characters' && <label>Altura do rosto no retrato (para o close-up)<input type="range" name="portraitY" min="0" max="100" defaultValue={x.portraitY ?? 25}/></label>}
    {file && <label>{file[1]}<input type="file" name="_file" accept={file[2]} required={k==='characters' && !x.document}/></label>}
    {k!=='campaigns' && <label>Campanha<select name="campaignId" defaultValue={x.campaignId ?? ''}><option value="">Sem campanha</option>{records.filter(r => r.k==='campaigns').map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
    <p>Use [[Nome]] no texto para ligar a outro registro.</p>{error && <p role="alert">{error}</p>}
    <div className="bar"><button type="button" onClick={leave}>Cancelar</button><button className="cta">Salvar</button></div>
  </form>;
  else {
    const linked = (text:string) => String(text).split(/(\[\[.+?\]\])/).map((part,i) => { const n = part.match(/^\[\[(.+)\]\]$/)?.[1]; if (!n) return part; const r = records.find(y => String(y.name).toLowerCase()===n.toLowerCase()); return r ? <button key={i} type="button" className="ref" onClick={() => show(r)}>{n}</button> : part; });
    const back = records.filter(r => r.id!==id && Object.values(r).some(v => typeof v==='string' && v.toLowerCase().includes(`[[${String(x.name).toLowerCase()}]]`)));
    body = <><div className="identity"><Avatar r={x} big/><h2>{x.name}</h2></div>{x.visibility && <p><b>{x.visibility}</b></p>}{x.tags && <p>Tags: {x.tags}</p>}
      {fieldsOf(k).map(({f,l}) => x[f] ? <p className="value" key={f}><b>{l}</b><br/>{linked(x[f])}</p> : null)}
      {x.extra && <p className="value">{linked(x.extra)}</p>}
      {(k==='characters') && <CharSheet record={x} systems={systems} save={make => change((_,r) => { r.sheet = make(r.sheet ?? {values:{}}); r.updatedAt = now(); })}/>}
      {String(x.document).startsWith('data:') && <p><a href={x.document} download={x.documentName}>Baixar ficha</a></p>}
      {String(x.image).startsWith('data:image/') && <><img src={x.image} alt={x.name}/><button onClick={toMap}>Abrir o Map Studio</button></>}
      <Relations id={id!} relations={relations} records={records} update={update} show={show}/>
      {back.length>0 && <><h3>Mencionado em</h3><div className="bar">{back.map(r => <button key={r.id} onClick={() => show(r)}>{r.name}</button>)}</div></>}
      <p role="status">{saved}</p><div className="bar"><button onClick={close}>Fechar</button><button onClick={asTemplate}>Salvar como modelo</button>
        <button onClick={() => change((_,r) => { r.fav = !r.fav; })}>{x.fav?'Desafixar':'Fixar no topo'}</button>
        <button onClick={() => { const nid = uid(); change((list,r) => { list.unshift({...r,id:nid,name:`${r.name} (cópia)`,fav:false,createdAt:now(),updatedAt:''}); }); show({k,id:nid}); }}>Duplicar</button>
        <button onClick={() => { change((list,r,d) => { d[k] = list.filter(y => y!==r); d.trash = [{k,x:r},...(d.trash ?? [])].slice(0,20); }); removed(id!); close(); }}>Excluir</button>
        <button className="cta" onClick={() => show({k,id,edit:true})}>Editar</button></div></>;
  }
  return <dialog ref={ref} className="history sheetbox" onCancel={e => { e.preventDefault(); leave(); }}><button type="button" className="x" aria-label="Fechar janela" title="Fechar (Esc)" onClick={leave}>✕</button>{body}</dialog>;
}
