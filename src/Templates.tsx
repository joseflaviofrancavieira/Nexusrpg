import {useState} from 'react';
import {schema} from './schema';
import {label} from './nav';
type R = Record<string,any>;
export default function Templates({db,update}:{db:R; update:(fn:(d:R)=>void)=>void}) {
  const list:R[] = db.templates ?? [];
  const [msg,setMsg] = useState('');
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({nexusTemplates:1,list},null,2)],{type:'application/json'})); a.download = 'nexus-modelos.json'; a.click(); URL.revokeObjectURL(a.href); };
  const load = async (file?:File) => { if (!file) return;
    try { const data = JSON.parse(await file.text());
      if (data.nexusTemplates!==1 || !data.list.every((t:R) => Object.hasOwn(schema,t.k) && typeof t.name==='string' && t.values && Object.values(t.values).every(v => typeof v==='string'))) throw 0;
      update(d => { d.templates = [...(d.templates ?? []),...data.list.map((t:R) => ({...t,id:crypto.randomUUID()}))]; }); setMsg(`${data.list.length} modelo(s) importado(s).`);
    } catch { setMsg('Arquivo de modelos inválido. Nada foi alterado.'); } };
  return <main className="work"><h1>Modelos</h1><p>Abra uma ficha e clique em "Salvar como modelo". Ao criar um registro do mesmo tipo, escolha o modelo.</p>
    <div className="bar"><button className="cta" disabled={!list.length} onClick={download}>Exportar modelos</button><label className="file">Importar modelos<input id="tpl" type="file" accept=".json" hidden onChange={e => { load(e.target.files?.[0]); e.target.value=''; }}/></label></div>
    <p role="status">{msg}</p>
    {list.map(t => <div className="bar" key={t.id}><b>{t.name}</b><span>{label(t.k)}</span><button onClick={() => confirm(`Excluir o modelo ${t.name}?`) && update(d => { d.templates = d.templates.filter((x:R) => x.id!==t.id); })}>Excluir</button></div>)}
  </main>;
}
