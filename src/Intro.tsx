import {useEffect,useRef} from 'react';
type R = Record<string,any>;
export function Intro({r,done}:{r:R; done:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null), closed = useRef(false);
  const finish = () => { if (!closed.current) { closed.current = true; done(); } };
  useEffect(() => { ref.current?.showModal(); const t = setTimeout(finish,3000); return () => clearTimeout(t); }, []);
  const hue = [...String(r.name)].reduce((n,c) => n+c.charCodeAt(0)*7,0)%360;
  const phrase = r.motto || r.concept || [r.race,r.class].filter(Boolean).join(' · ');
  return <dialog ref={ref} className="intro" style={{'--hue':hue} as React.CSSProperties} onClick={finish} onCancel={e => { e.preventDefault(); finish(); }} aria-label={`Apresentação de ${r.name}`}>
    {String(r.portrait).startsWith('data:image/') ? <img className="face" src={r.portrait} alt="" style={{objectPosition:`50% ${r.portraitY ?? 25}%`,transformOrigin:`50% ${r.portraitY ?? 25}%`}}/> : <span className="face letter" aria-hidden="true">{String(r.name).slice(0,1).toUpperCase()}</span>}
    <div className="veil"/>
    <div className="words"><h2 aria-label={r.name}>{String(r.name).split('').map((c,i) => <span aria-hidden="true" key={i} style={{animationDelay:`${.45+i*.045}s`}}>{c===' '?'\u00a0':c}</span>)}</h2>
      {phrase && <p>“{phrase}”</p>}<button autoFocus>Pular</button></div>
  </dialog>;
}
