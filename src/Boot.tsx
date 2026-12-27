import {useEffect,useRef,useState} from 'react';
export function Boot({name,motto,lines,done}:{name:string; motto:string; lines:string[]; done:()=>void}) {
  const canvas = useRef<HTMLCanvasElement>(null), [leaving,setLeaving] = useState(false), left = useRef(false);
  const still = read('calm','')==='calm' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enter = () => { if (left.current) return; left.current = true; if (still) return done(); setLeaving(true); setTimeout(done,900); };
  useEffect(() => {
    const t = still ? 0 : window.setTimeout(enter,6500);
    const key = (e:KeyboardEvent) => { if (e.key==='Escape' || e.key==='Enter') { e.preventDefault(); enter(); } }; addEventListener('keydown',key);
    const c = canvas.current!, g = c.getContext('2d')!; let w = 0, h = 0, frame = 0;
    const size = () => { const d = Math.min(devicePixelRatio,2); w = c.clientWidth; h = c.clientHeight; c.width = w*d; c.height = h*d; g.setTransform(d,0,0,d,0,0); }; size(); addEventListener('resize',size);
    const stars = Array.from({length:90},() => ({x:Math.random(),y:Math.random(),vx:(Math.random()-.5)*.0006,vy:(Math.random()-.5)*.0006}));
    const p = (1+Math.sqrt(5))/2, v = [[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]];
    const edges = v.flatMap((a,i) => v.map((b,j) => j>i && Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<2.1 ? [i,j] : null).filter(Boolean)) as number[][];
    const solid = (cx:number,cy:number,r:number,t:number,alpha:number) => { const pts = v.map(([x,y,z]) => { const X = x*Math.cos(t)-z*Math.sin(t), Z = x*Math.sin(t)+z*Math.cos(t), Y = y*Math.cos(t*.7)-Z*Math.sin(t*.7); return [cx+X*r/2, cy+Y*r/2]; });
      g.strokeStyle = `rgba(167,139,250,${alpha})`; g.beginPath(); for (const [i,j] of edges) { g.moveTo(pts[i][0],pts[i][1]); g.lineTo(pts[j][0],pts[j][1]); } g.stroke(); };
    const draw = (ms:number) => { const t = ms/1000; g.clearRect(0,0,w,h); g.lineWidth = 1;
      for (const s of stars) { s.x = (s.x+s.vx+1)%1; s.y = (s.y+s.vy+1)%1; g.fillStyle = '#cfd6ff'; g.fillRect(s.x*w,s.y*h,1.6,1.6); }
      for (let i=0;i<stars.length;i++) for (let j=i+1;j<stars.length;j++) { const d = Math.hypot((stars[i].x-stars[j].x)*w,(stars[i].y-stars[j].y)*h); if (d<110) { g.strokeStyle = `rgba(85,197,216,${(1-d/110)*.35})`; g.beginPath(); g.moveTo(stars[i].x*w,stars[i].y*h); g.lineTo(stars[j].x*w,stars[j].y*h); g.stroke(); } }
      const R = Math.min(w,h);
      for (let i=1;i<=3;i++) { g.strokeStyle = 'rgba(130,153,255,.18)'; g.setLineDash(i===2?[4,10]:[]); g.beginPath(); g.arc(w/2,h/2,R*.16*i+Math.sin(t+i)*5,t*(i%2?.3:-.2),t*(i%2?.3:-.2)+Math.PI*1.7); g.stroke(); } g.setLineDash([]);
      g.strokeStyle = 'rgba(200,167,107,.5)'; g.beginPath(); g.moveTo(w/2,h/2); g.lineTo(w/2+Math.cos(t*1.4)*R*.48,h/2+Math.sin(t*1.4)*R*.48); g.stroke();
      solid(w/2,h/2,R*.34,t*.5,.28); solid(w*.12,h*.22,R*.08,-t,.5); solid(w*.88,h*.76,R*.11,t*.8,.45);
      if (!still) frame = requestAnimationFrame(draw); };
    frame = requestAnimationFrame(draw);
    return () => { clearTimeout(t); cancelAnimationFrame(frame); removeEventListener('keydown',key); removeEventListener('resize',size); };
  }, []);
  return <div className={'boot'+(leaving?' leaving':'')} role="dialog" aria-modal="true" aria-label="Abertura do centro de comando">
    <i className="door"/><i className="door right"/><canvas ref={canvas} aria-hidden="true"/>
    <div className="greet"><small>NEXUS RPG · CENTRO DE COMANDO</small><h1>Bem-vindo, {name}!</h1>{motto && <p>{motto}</p>}
      <ul>{lines.map((l,i) => <li key={l} style={{animationDelay:`${1+i*.45}s`}}>{l}</li>)}</ul>
      <button className="cta" autoFocus onClick={enter}>Abrir centro de comando</button></div>
  </div>;
}
import {read} from './me';
