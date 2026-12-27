import {useState} from 'react';
type R = Record<string,any>;
export default function Files({db,update}:{db:R; update:(fn:(d:R)=>void)=>void}) {
  const files:R[] = db.files ?? [];
  const [folder,setFolder] = useState(''), [q,setQ] = useState(''), [into,setInto] = useState(''), [msg,setMsg] = useState('');
  const folders = [...new Set(files.map(f => f.folder).filter(Boolean))].sort() as string[];
  const list = files.filter(f => (!folder || f.folder===folder) && f.name.toLowerCase().includes(q.toLowerCase()));
  const add = (picked:FileList|null) => { for (const file of [...(picked ?? [])]) {
    if (file.size>10485760) { setMsg(`${file.name} passa de 10 MB.`); continue; }
    const r = new FileReader(); r.onload = () => update(d => { d.files = [...(d.files ?? []),{id:crypto.randomUUID(),name:file.name,folder:into.trim(),size:file.size,data:r.result}]; }); r.readAsDataURL(file); } };
  return <main className="work"><h1>Biblioteca de arquivos</h1>
    <div className="bar"><input aria-label="Pasta de destino" placeholder="Pasta de destino" value={into} onChange={e => setInto(e.target.value)}/><label className="file">Enviar arquivos<input id="lib" type="file" multiple hidden onChange={e => { add(e.target.files); e.target.value=''; }}/></label>
      <input aria-label="Buscar arquivo" placeholder="Buscar" value={q} onChange={e => setQ(e.target.value)}/><select aria-label="Pasta" value={folder} onChange={e => setFolder(e.target.value)}><option value="">Todas as pastas</option>{folders.map(f => <option key={f}>{f}</option>)}</select></div>
    <p role="status">{msg}</p>
    <div className="entries">{list.map(f => <article key={f.id} className="filecard">{String(f.data).startsWith('data:image/') && <img src={f.data} alt=""/>}<b>{f.name}</b><small>{(f.size/1024).toFixed(0)} KB</small>
      <input aria-label={`Pasta de ${f.name}`} placeholder="Sem pasta" key={f.folder} defaultValue={f.folder} onBlur={e => { const v = e.target.value.trim(); if (v!==f.folder) update(d => { d.files.find((x:R) => x.id===f.id).folder = v; }); }}/>
      <div className="bar">{String(f.data).startsWith('data:') && <a href={f.data} download={f.name}>Baixar</a>}<button onClick={() => confirm(`Excluir ${f.name} definitivamente?`) && update(d => { d.files = d.files.filter((x:R) => x.id!==f.id); })}>Excluir</button></div></article>)}</div>
    {!list.length && <p>Nenhum arquivo aqui.</p>}
  </main>;
}
