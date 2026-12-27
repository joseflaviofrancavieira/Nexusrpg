import {useEffect,useRef,useState} from 'react';
type R = Record<string,any>;
export default function Table({db,update}:{db:R; update:(fn:(d:R)=>void)=>void}) {
  const [expr,setExpr] = useState('1d20'), [rolls,setRolls] = useState<string[]>([]), [last,setLast] = useState<{t:number;n:number}|null>(null), [error,setError] = useState('');
  const c = db.combat ?? {list:[],turn:0,round:1};
  const notes = useRef<string|null>(null), timer = useRef(0);
  const flush = () => { clearTimeout(timer.current); const v = notes.current; if (v!==null) { notes.current = null; update(d => { d.gmNotes = v; }); } };
  useEffect(() => flush, []);
  const roll = (f:string) => {
    const m = f.replace(/\s/g,'').match(/^(\d{0,2})d(\d{1,4})([+-]\d{1,4})?(kh|kl)?$/i);
    if (!m || +m[2]<2) return setError('Use algo como 2d6+3, d20 ou 2d20kh.');
    const r = Array.from({length:+m[1] || 1},() => 1+Math.floor(Math.random()*+m[2]));
    const used = m[4] ? [m[4].toLowerCase()==='kh' ? Math.max(...r) : Math.min(...r)] : r, t = used.reduce((a,b) => a+b,+m[3] || 0);
    setError(''); setRolls([`${f}: ${t} [${r.join(', ')}]`,...rolls].slice(0,10)); setLast({t,n:Date.now()});
  };
  const fight = (fn:(x:R)=>void) => update(d => { const x = d.combat ??= {list:[],turn:0,round:1}; fn(x); });
  const add = (e:React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const form = e.currentTarget, v = Object.fromEntries(new FormData(form)) as R;
    fight(x => { const now = x.list[x.turn]; x.list.push({n:v.n,i:+v.i,hp:v.hp,cond:''}); x.list.sort((a:R,b:R) => b.i-a.i); x.turn = now ? x.list.indexOf(now) : 0; }); form.reset(); };
  return <main className="work table">
    <h1>Mesa do mestre</h1>
    <div className="forge-cols">
      <section><h2>Dados</h2><div className="bar">{[4,6,8,10,12,20,100].map(n => <button key={n} onClick={() => roll(`d${n}`)}>d{n}</button>)}</div>
        <form className="bar" onSubmit={e => { e.preventDefault(); roll(expr); }}><input aria-label="Expressão" value={expr} onChange={e => setExpr(e.target.value)}/><button className="cta">Rolar</button></form>
        {error && <p role="alert">{error}</p>}{last && <div className="d20" key={last.n} aria-hidden="true">{last.t}</div>}<div role="status">{rolls.map((r,i) => <code className="roll" key={rolls.length-i}>{r}</code>)}</div></section>
      <section><h2>Combate, rodada {c.round}</h2>
        <form className="bar" onSubmit={add}><input name="n" aria-label="Nome" placeholder="Nome" required/><input name="i" type="number" aria-label="Iniciativa" placeholder="Iniciativa" required/><input name="hp" type="number" aria-label="PV" placeholder="PV"/><button>Adicionar</button></form>
        {c.list.map((f:R,i:number) => <div className={'fighter'+(i===c.turn?' on':'')} key={i+f.n+f.i}><b>{f.n} ({f.i})</b>
          <input type="number" aria-label={`PV de ${f.n}`} key={'h'+f.hp} defaultValue={f.hp} onBlur={e => { const v = e.target.value; if (v!==String(f.hp)) fight(x => { x.list[i].hp = v; }); }}/>
          <input aria-label={`Condições de ${f.n}`} placeholder="Condições" key={'c'+f.cond} defaultValue={f.cond} onBlur={e => { const v = e.target.value; if (v!==f.cond) fight(x => { x.list[i].cond = v; }); }}/>
          <button onClick={() => fight(x => { x.list.splice(i,1); if (i<x.turn) x.turn--; if (x.turn>=x.list.length) x.turn = 0; })}>Remover</button></div>)}
        <div className="bar"><button className="cta" disabled={!c.list.length} onClick={() => fight(x => { x.turn = (x.turn+1)%x.list.length; if (!x.turn) x.round++; })}>Próximo turno</button>
          <button onClick={() => confirm('Encerrar e limpar o combate?') && update(d => { delete d.combat; })}>Encerrar combate</button></div></section>
    </div>
    <h2>Notas privadas</h2><textarea aria-label="Notas privadas" rows={10} defaultValue={db.gmNotes ?? ''} onChange={e => { notes.current = e.target.value; clearTimeout(timer.current); timer.current = window.setTimeout(flush,600); }} onBlur={flush}/>
  </main>;
}
