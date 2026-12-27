import {useState} from 'react';
import {evaluate,valueOf} from './formula';
type R = Record<string,any>;
const uid = () => crypto.randomUUID();
const types = ['Número','Texto','Texto longo','Marcação','Fórmula'];
const slug = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').replace(/^(\d)/,'c_$1') || 'campo';

export default function Forge({db,update}:{db:R; update:(fn:(d:R)=>void)=>void}) {
  const systems:R[] = db.systems ?? [];
  const [picked,setPicked] = useState(''), [expr,setExpr] = useState('1d20'), [history,setHistory] = useState<string[]>([]), [error,setError] = useState('');
  const sys = systems.find(s => s.id===picked) ?? systems[0];
  const edit = (fn:(s:R)=>void) => update(d => { const s = d.systems.find((x:R) => x.id===sys!.id); if (s) fn(s); });
  const add = (s:R) => { update(d => { d.systems = [...(d.systems ?? []),s]; }); setPicked(s.id); };
  const create = () => add({id:uid(),name:'Novo sistema',premise:'',fields:[]});
  const importFile = async (file?:File) => {
    if (!file) return;
    try { const s = JSON.parse(await file.text());
      if (typeof s.name!=='string' || !Array.isArray(s.fields) || !s.fields.every((f:R) => typeof f.key==='string' && typeof f.label==='string' && types.includes(f.type))) throw 0;
      add({...s,id:uid()}); setError('');
    } catch { setError('Este arquivo não é um modelo de sistema válido.'); }
  };
  const importer = <label className="file">Importar modelo<input type="file" accept=".json" hidden onChange={e => { importFile(e.target.files?.[0]); e.target.value=''; }}/></label>;
  if (!sys) return <main className="work"><h1>System Forge</h1><p>Defina atributos e fórmulas, veja a ficha e teste rolagens.</p><div className="bar"><button className="cta" onClick={create}>Criar sistema</button>{importer}</div>{error && <p role="alert">{error}</p>}</main>;
  const fields:R[] = sys.fields;
  const set = (key:string, prop:string, v:string) => edit(s => { const f = s.fields.find((x:R) => x.key===key); if (f) f[prop] = v; });
  const addField = () => edit(s => { let n = s.fields.length+1; while (s.fields.some((f:R) => f.key===`campo_${n}`)) n++; s.fields.push({key:`campo_${n}`,label:`Campo ${n}`,type:'Número',value:'0'}); });
  const rename = (f:R, label:string) => edit(s => { const x = s.fields.find((y:R) => y.key===f.key); if (!x) return; x.label = label;
    if (/^campo_\d+$/.test(x.key)) { const base = slug(label); let key = base, n = 2; while (s.fields.some((y:R) => y!==x && y.key===key)) key = `${base}_${n++}`; x.key = key; } });
  const computed = (f:R) => { try { return String(Math.round(valueOf(fields as any,f.key)*100)/100); } catch (e) { return (e as Error).message; } };
  const roll = (e:React.FormEvent) => { e.preventDefault(); const log:string[] = [];
    try { const total = evaluate(expr, k => valueOf(fields as any,k), log); setHistory([`${expr} = ${total} (${log.join('; ') || 'constante'})`,...history].slice(0,10)); setError(''); }
    catch (x) { setError((x as Error).message); } };
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(sys,null,2)],{type:'application/json'})); a.download = `modelo-${slug(sys.name)}.json`; a.click(); URL.revokeObjectURL(a.href); };
  const input = (label:string, value:string, save:(v:string)=>void) => <input key={label+value} aria-label={label} placeholder={label} defaultValue={value} onBlur={e => e.target.value!==value && save(e.target.value)}/>;

  return <main className="work forge">
    <div className="bar"><select aria-label="Sistema" value={sys.id} onChange={e => {setPicked(e.target.value); setHistory([]); setError('');}}>{systems.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      <button onClick={create}>Novo sistema</button><button onClick={download}>Exportar modelo</button>{importer}</div>
    <div key={sys.id}>{input('Nome do sistema',sys.name,v => v.trim() && edit(s => { s.name = v; }))}{input('Premissa e mecânica central',sys.premise,v => edit(s => { s.premise = v; }))}</div>
    <div className="forge-cols">
      <section><h2>Campos</h2>{fields.map(f => <div className="field" key={sys.id+f.key}>
          {input('Nome do campo',f.label,v => v.trim() && rename(f,v.trim()))}
          <select aria-label="Tipo" value={f.type} onChange={e => { const v = e.target.value; set(f.key,'type',v); }}>{types.map(t => <option key={t}>{t}</option>)}</select>
          {f.type==='Fórmula' && input('Fórmula',f.formula ?? '',v => set(f.key,'formula',v))}
          <code>{f.key}</code><button onClick={() => confirm(`Remover o campo ${f.label}? Fórmulas que o usam vão acusar erro.`) && edit(s => { s.fields = s.fields.filter((x:R) => x.key!==f.key); })}>Remover</button>
        </div>)}<button className="cta" onClick={addField}>Adicionar campo</button></section>
      <section className="sheet"><h2>Ficha de teste</h2>{fields.map(f => <label key={sys.id+f.key+f.type}>{f.label}
          {f.type==='Fórmula' ? <output>{computed(f)}</output>
          : f.type==='Marcação' ? <input type="checkbox" checked={!!f.value} onChange={e => { const v = e.target.checked ? '1' : ''; set(f.key,'value',v); }}/>
          : f.type==='Texto longo' ? <textarea key={f.value} defaultValue={f.value} onBlur={e => set(f.key,'value',e.target.value)}/>
          : <input key={f.value} type={f.type==='Número'?'number':'text'} defaultValue={f.value} onBlur={e => set(f.key,'value',e.target.value)}/>}</label>)}
        <h2>Simulador</h2><form className="bar" onSubmit={roll}><input aria-label="Expressão de rolagem" value={expr} onChange={e => setExpr(e.target.value)}/><button className="cta">Rolar</button></form>
        {error && <p role="alert">{error}</p>}{history.map((h,i) => <code className="roll" key={history.length-i}>{h}</code>)}
      </section>
    </div>
  </main>;
}
