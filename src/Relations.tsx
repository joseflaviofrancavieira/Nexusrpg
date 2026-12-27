import {useState} from 'react';
type R = Record<string,any>;
export const relationTypes = ['Pertence a','Conhece','Governa','Habita','Participou de','Criou','Inimigo de','Aliado de','Está localizado em','Relaciona-se com'];
export function Relations({id,relations,records,update,show}:{id:string; relations:R[]; records:R[]; update:(fn:(d:R)=>void)=>void; show:(r:any)=>void}) {
  const [type,setType] = useState(relationTypes[0]);
  const find = (x:string) => records.find(r => r.id===x);
  const mine = relations.filter(r => (r.a===id && find(r.b)) || (r.b===id && find(r.a)));
  return <><h3>Relações</h3>
    {mine.map(r => <div className="bar" key={r.id}>{r.a!==id && <button type="button" onClick={() => show(find(r.a))}>{find(r.a)!.name}</button>}<span>{r.a===id ? r.type : `${r.type.toLowerCase()} este registro`}</span>{r.a===id && <button type="button" onClick={() => show(find(r.b))}>{find(r.b)!.name}</button>}
      <button type="button" onClick={() => update(d => { d.relations = d.relations.filter((x:R) => x.id!==r.id); })}>Desfazer relação</button></div>)}
    <div className="bar"><select aria-label="Tipo de relação" value={type} onChange={e => setType(e.target.value)}>{relationTypes.map(t => <option key={t}>{t}</option>)}</select>
      <select aria-label="Relacionar com" value="" onChange={e => { const b = e.target.value; update(d => { d.relations = [...(d.relations ?? []),{id:crypto.randomUUID(),a:id,b,type}]; }); }}><option value="">Relacionar com...</option>{records.filter(r => r.id!==id).map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div></>;
}
