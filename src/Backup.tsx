import {useState} from 'react';
import {migrate} from './migrate';
type R = Record<string,any>;
export default function Backup({db,update}:{db:R; update:(fn:(d:R)=>void)=>void}) {
  const [msg,setMsg] = useState('');
  const trash:R[] = db.trash ?? [], sheets:R[] = (db.characters ?? []).filter((c:R) => String(c.document).startsWith('data:'));
  const replace = (next:R) => update(d => { Object.keys(d).forEach(k => delete d[k]); Object.assign(d,next); });
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'})); a.download = `nexus-backup-${new Date().toLocaleDateString('sv')}.json`; a.click(); URL.revokeObjectURL(a.href); update(d => { d.lastBackup = Date.now(); }); };
  const load = async (file?:File) => { if (!file) return;
    try { const d = JSON.parse(await file.text());
      if (!d || Array.isArray(d) || !['characters','campaigns','sessions','places','quests'].some(k => Array.isArray(d[k]))) throw 0;
      if (Object.values(d).some(v => Array.isArray(v) && v.some(x => !x || typeof x!=='object'))) throw 0;
      if (confirm('Substituir os dados atuais pelo backup?')) { replace(migrate(d)); setMsg('Backup importado.'); }
    } catch { setMsg('Arquivo de backup inválido. Nada foi alterado.'); } };
  return <main className="work">
    <h1>Arquivos e backup</h1>
    <div className="bar"><button className="cta" onClick={download}>Exportar backup</button><label className="file">Importar backup<input id="imp" type="file" accept=".json" hidden onChange={e => { load(e.target.files?.[0]); e.target.value=''; }}/></label>
      <button onClick={() => confirm('Apagar todos os dados deste navegador?') && replace({})}>Apagar tudo</button></div>
    <p role="status">{msg}</p>
    <p>Espaço usado: {(JSON.stringify(db).length/1048576).toFixed(2)} MB. Último backup: {db.lastBackup ? new Date(db.lastBackup).toLocaleDateString('pt-BR') : 'nunca'}.</p>
    <h2>Lixeira</h2>{trash.map(t => <div className="bar" key={t.x.id}><span>{t.x.name}</span><button onClick={() => update(d => { const x = d.trash.find((o:R) => o.x.id===t.x.id); if (!x) return; d[x.k] = [x.x,...(d[x.k] ?? [])]; d.trash = d.trash.filter((o:R) => o!==x); })}>Restaurar</button></div>)}
    {!trash.length && <p>Vazia.</p>}{trash.length>0 && <button onClick={() => confirm('Excluir definitivamente os itens da lixeira?') && update(d => { d.trash = []; })}>Esvaziar lixeira</button>}
    <h2>Fichas anexadas</h2>{sheets.map(c => <p key={c.id}><a href={c.document} download={c.documentName}>{c.name}: {c.documentName}</a></p>)}{!sheets.length && <p>Nenhuma ficha anexada.</p>}
  </main>;
}
