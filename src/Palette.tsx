import {useEffect,useRef,useState} from 'react';
export type Command = {group:string; label:string; text?:string; run:()=>void};
export function Palette({initial,commands,close}:{initial:string; commands:Command[]; close:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [q,setQ] = useState(initial), [sel,setSel] = useState(0);
  useEffect(() => { ref.current?.showModal(); }, []);
  const found = commands.filter(c => (c.group+' '+c.label+' '+(c.text ?? '')).toLowerCase().includes(q.toLowerCase())).slice(0,12);
  const go = (c?:Command) => { if (!c) return; ref.current?.close(); close(); c.run(); };
  return <dialog ref={ref} onClose={close} className="palette">
    <input autoFocus aria-label="Comando" placeholder="Abrir, criar ou buscar" value={q}
      onChange={e => {setQ(e.target.value); setSel(0);}}
      onKeyDown={e => {
        if (e.key==='ArrowDown') {e.preventDefault(); setSel(Math.min(sel+1,found.length-1));}
        if (e.key==='ArrowUp') {e.preventDefault(); setSel(Math.max(sel-1,0));}
        if (e.key==='Enter') go(found[sel]);
      }}/>
    {found.map((c,i) => <button key={c.group+c.label+i} className={i===sel?'sel':''} onClick={() => go(c)}><small>{c.group}</small>{c.label}</button>)}
    {!found.length && <p>Nenhum resultado.</p>}
  </dialog>;
}
