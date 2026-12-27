import {valueOf} from './formula';
type R = Record<string,any>;
export function CharSheet({record,systems,save}:{record:R; systems:R[]; save:(sheet:(old:R)=>R)=>void}) {
  const sheet:R = record.sheet ?? {values:{}}, system = systems.find(s => s.id===sheet.systemId);
  const fields:R[] = (system?.fields ?? []).map((f:R) => ({...f,value:sheet.values[f.key] ?? f.value}));
  const set = (key:string, v:string) => save(old => ({...old,values:{...old.values,[key]:v}}));
  const computed = (key:string) => { try { return String(Math.round(valueOf(fields as any,key)*100)/100); } catch (e) { return (e as Error).message; } };
  return <><h3>Ficha do sistema</h3>
    <select aria-label="Sistema da ficha" value={sheet.systemId ?? ''} onChange={e => { const v = e.target.value; save(old => ({...old,systemId:v})); }}><option value="">Sem sistema</option>{systems.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
    {!systems.length && <p>Crie um sistema no System Forge para usar fichas calculadas.</p>}
    {fields.map(f => <label key={system!.id+f.key}>{f.label}
      {f.type==='Fórmula' ? <output>{computed(f.key)}</output>
      : f.type==='Marcação' ? <input type="checkbox" checked={!!f.value} onChange={e => set(f.key,e.target.checked?'1':'')}/>
      : f.type==='Texto longo' ? <textarea key={f.value} defaultValue={f.value} onBlur={e => e.target.value!==(f.value ?? '') && set(f.key,e.target.value)}/>
      : <input key={f.value} type={f.type==='Número'?'number':'text'} defaultValue={f.value} onBlur={e => e.target.value!==(f.value ?? '') && set(f.key,e.target.value)}/>}</label>)}
  </>;
}
