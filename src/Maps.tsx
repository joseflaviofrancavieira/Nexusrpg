import {useEffect,useRef,useState} from 'react';
type R = Record<string,any>;
type Props = {records:R[]; camp:string; open:(r:any)=>void; update:(fn:(d:R)=>void)=>void};
const layers = ['Geografia','Cidades','Personagens','Rotas','Privado'];
export default function Maps({records,camp,open,update}:Props) {
  const maps = records.filter(r => r.k==='maps' && (camp==='all' || !r.campaignId || r.campaignId===camp));
  const [picked,setPicked] = useState(''), [mode,setMode] = useState('Mover'), [layer,setLayer] = useState('Cidades');
  const [off,setOff] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('nexus_ui_layers') ?? '[]'); } catch { return []; } }), [grid,setGrid] = useState(false), [view,setView] = useState({z:1,x:0,y:0});
  const [span,setSpan] = useState(0), [km,setKm] = useState('');
  const [name,setName] = useState(''), [link,setLink] = useState(''), [draft,setDraft] = useState<number[][]>([]), [sel,setSel] = useState<number|null>(null), [msg,setMsg] = useState('');
  const box = useRef<HTMLDivElement>(null), drag = useRef<{x:number;y:number;moved:boolean}|null>(null);
  const map = maps.find(m => m.id===picked) ?? maps[0];
  const zoom = (f:number) => setView(v => { const z = Math.min(8,Math.max(.5,v.z*f)); return {z,x:v.x*z/v.z,y:v.y*z/v.z}; });
  useEffect(() => { const el = box.current; if (!el) return; const h = (e:WheelEvent) => { e.preventDefault(); zoom(e.deltaY<0?1.15:1/1.15); }; el.addEventListener('wheel',h,{passive:false}); return () => el.removeEventListener('wheel',h); }, [map?.id]);
  const edit = (fn:(m:R)=>void) => update(d => { const m = d.maps.find((x:R) => x.id===map!.id); if (m) { fn(m); m.updatedAt = new Date().toISOString(); } });
  const reset = () => { setView({z:1,x:0,y:0}); setDraft([]); setSel(null); };
  const upload = (file?:File) => { if (!file) return; if (file.size>10485760 || !file.type.startsWith('image/')) return setMsg('Use uma imagem de até 10 MB.');
    const rd = new FileReader(); rd.onload = () => { const id = crypto.randomUUID(); update(d => { d.maps = [...(d.maps ?? []), {id,name:file.name.replace(/\.[^.]+$/,''),image:rd.result,pins:[],routes:[],campaignId:camp==='all'?'':camp,createdAt:new Date().toISOString()}]; }); setPicked(id); reset(); setMsg(''); }; rd.readAsDataURL(file); };
  const uploader = <label className="file">Novo mapa<input type="file" accept="image/*" hidden onChange={e => { upload(e.target.files?.[0]); e.target.value=''; }}/></label>;
  if (!map) return <main className="work"><h1>Map Studio</h1><p>Envie uma imagem para marcar lugares e desenhar rotas.</p>{uploader}<p role="status">{msg}</p></main>;
  const pins:R[] = map.pins ?? [], routes:R[] = map.routes ?? [];
  const visible = (x:R) => !off.includes(x.layer ?? 'Cidades');
  const pin = sel===null ? undefined : pins[sel];
  const target = pin && records.find(r => r.id===pin.ref);
  const click = (e:React.MouseEvent<HTMLDivElement>) => {
    if (drag.current?.moved || mode==='Mover') return;
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX-r.left)/r.width*100, y = (e.clientY-r.top)/r.height*100;
    if (mode==='Rota' || mode==='Região') return setDraft([...draft,[x,y]]);
    if (mode==='Medir') { const pts = draft.length>1 ? [[x,y]] : [...draft,[x,y]]; setDraft(pts); if (pts.length===2) setSpan(Math.hypot(pts[1][0]-pts[0][0],(pts[1][1]-pts[0][1])*r.height/r.width)); return; }
    const ref = link, n = name.trim() || records.find(q => q.id===ref)?.name || 'Ponto';
    edit(m => { m.pins = [...(m.pins ?? []),{n,x,y,ref,layer}]; }); setName(''); setLink('');
  };
  const saveRoute = () => { const pts = draft, closed = mode==='Região', n = name.trim() || `${closed?'Região':'Rota'} ${routes.length+1}`; edit(m => { m.routes = [...(m.routes ?? []),{id:crypto.randomUUID(),n,pts,layer,closed}]; }); setDraft([]); setName(''); };

  return <main className="work maps">
    <div className="bar"><select aria-label="Mapa" value={map.id} onChange={e => { setPicked(e.target.value); reset(); }}>{maps.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>{uploader}
      {['Mover','Marcador','Rota','Região','Medir'].map(m => <button key={m} aria-pressed={mode===m} onClick={() => { setMode(m); setDraft([]); }}>{m}</button>)}
      <button aria-label="Aproximar" onClick={() => zoom(1.3)}>+</button><button aria-label="Afastar" onClick={() => zoom(1/1.3)}>−</button><button onClick={() => setView({z:1,x:0,y:0})}>Centralizar</button>
      <button aria-pressed={grid} onClick={() => setGrid(!grid)}>Grade</button></div>
    {mode==='Medir' && <div className="bar">{draft.length<2 ? <span>Clique em dois pontos do mapa.</span> : <><b>{map.scale ? `${(span*map.scale).toFixed(1)} km` : 'Sem escala definida'}</b><input aria-label="Distância real em km" type="number" min="0" placeholder="Distância real (km)" value={km} onChange={e => setKm(e.target.value)}/><button disabled={!(+km>0) || !span} onClick={() => { const s = +km/span; edit(m => { m.scale = s; }); setKm(''); }}>Definir escala</button></>}</div>}
    {mode!=='Mover' && mode!=='Medir' && <div className="bar"><input aria-label="Nome" placeholder="Nome" value={name} onChange={e => setName(e.target.value)}/>
      <select aria-label="Camada" value={layer} onChange={e => setLayer(e.target.value)}>{layers.map(l => <option key={l}>{l}</option>)}</select>
      {mode==='Marcador' ? <select aria-label="Ligar a registro" value={link} onChange={e => setLink(e.target.value)}><option value="">Sem ligação</option>{records.filter(r => r.k!=='maps').map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
      : <><button disabled={draft.length<(mode==='Região'?3:2)} onClick={saveRoute}>Salvar {mode==='Região'?'região':'rota'} ({draft.length} pontos)</button><button onClick={() => setDraft(draft.slice(0,-1))}>Desfazer ponto</button></>}</div>}
    <div className="bar">{layers.map(l => <label key={l}><input type="checkbox" checked={!off.includes(l)} onChange={() => { const next = off.includes(l)?off.filter(x => x!==l):[...off,l]; setOff(next); try { localStorage.setItem('nexus_ui_layers',JSON.stringify(next)); } catch {} }}/> {l}</label>)}</div>
    <div ref={box} className={'stage '+(mode==='Mover'?'grab':'mark')}
      onPointerDown={e => { drag.current = {x:e.clientX,y:e.clientY,moved:false}; }}
      onPointerMove={e => { const d = drag.current; if (!d || !e.buttons) return; const dx = e.clientX-d.x, dy = e.clientY-d.y; if (!d.moved && Math.hypot(dx,dy)<5) return; drag.current = {x:e.clientX,y:e.clientY,moved:true}; setView(v => ({...v,x:v.x+dx,y:v.y+dy})); }}>
      <div className="canvas" style={{transform:`translate(${view.x}px,${view.y}px) scale(${view.z})`}} onClick={click}>
        <img src={String(map.image).startsWith('data:image/')?map.image:undefined} alt={map.name} draggable={false}/>
        {grid && <i className="gridlines"/>}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">{routes.filter(visible).map(r => { const Shape = r.closed ? 'polygon' : 'polyline'; return <Shape key={r.id} points={r.pts.map((p:number[]) => p.join(',')).join(' ')}><title>{r.n}</title></Shape>; })}<polyline points={draft.map(p => p.join(',')).join(' ')}/></svg>
        {pins.map((p,i) => visible(p) && <button key={i} className="marker" style={{left:`${+p.x}%`,top:`${+p.y}%`,transform:`translate(-50%,-100%) scale(${1/view.z})`}} onClick={e => { e.stopPropagation(); setSel(i); }}>{p.n}</button>)}
      </div>
    </div>
    {pin && <div className="bar"><b>{pin.n}</b><small>{pin.layer ?? 'Cidades'}</small>{target && <button onClick={() => open(target)}>Abrir {target.name}</button>}<button onClick={() => { const i = sel!; edit(m => { m.pins.splice(i,1); }); setSel(null); }}>Remover marcador</button><button onClick={() => setSel(null)}>Fechar</button></div>}
    {routes.filter(visible).map(r => <div className="bar" key={r.id}><span>{r.n}</span><button onClick={() => confirm(`Remover ${r.n}?`) && edit(m => { m.routes = m.routes.filter((x:R) => x.id!==r.id); })}>Remover</button></div>)}
    <p role="status">{msg}</p>
  </main>;
}
