import {useLayoutEffect,useRef,useState} from 'react';
export function Tabs({pages,page,go}:{pages:Record<string,string>; page:string; go:(p:string)=>void}) {
  const ref = useRef<HTMLDivElement>(null), [bar,setBar] = useState({x:0,w:0});
  useLayoutEffect(() => { const measure = () => { const a = ref.current?.querySelector<HTMLElement>('[aria-current]'); if (a) { setBar({x:a.offsetLeft,w:a.offsetWidth}); a.scrollIntoView({block:'nearest',inline:'nearest'}); } };
    measure(); const o = new ResizeObserver(measure); if (ref.current) o.observe(ref.current); document.fonts?.ready.then(measure); return () => o.disconnect(); }, [page,pages]);
  return <div className="tabs" ref={ref}><i className="slider" style={{transform:`translateX(${bar.x}px)`,width:bar.w}}/>{Object.entries(pages).map(([p,n]) => <button key={p} aria-current={p===page?'page':undefined} onClick={() => go(p)}>{n}</button>)}</div>;
}
