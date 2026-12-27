import {Suspense,useCallback,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Search,PanelLeft,Plus,Dices,Moon,Sun,Bell,History as Clock} from 'lucide-react';
import {envs,envOf,label} from './nav';
import {vars,type Theme} from './design';
import {Palette,type Command} from './Palette';
import {History} from './History';
import {track} from './history';
import {migrate} from './migrate';
import {Safe} from './Safe';
import {plugins} from './plugins';
import {Sheet,type Target} from './Records';
import {schema} from './schema';
import './style.css';
import {Boot} from './Boot';
import {read as mine,write,accentsMine} from './me';
import {Intro} from './Intro';
import {Tabs} from './Tabs';
import {startMotion} from './motion';
import '@fontsource-variable/inter';
import '@fontsource-variable/source-serif-4';

type R = Record<string,any>;
const accents:Record<string,[string,string]> = {world:['#8CC9A0','#27683F'],campaign:['#9B83FF','#5B3FD0'],system:['#55C5D8','#0B6B7D'],gm:['#E9B76A','#8A5300'],maps:['#C9B58C','#6E5826'],files:['#B5BFD0','#465269'],story:['#D9B8A0','#7A4A2E'],beasts:['#E59A7A','#94401F'],graph:['#55C5D8','#0B6B7D']};
const parse = (s:string|null):R => migrate(JSON.parse(s ?? '{}') ?? {});
const pref = (k:string, d:string) => { try { return localStorage.getItem('nexus_ui_'+k) ?? d; } catch { return d; } };
const keep = (k:string, v:string) => { try { localStorage.setItem('nexus_ui_'+k,v); } catch {} };
const types = [...Object.keys(schema),'creatures'];
const sizes:Record<string,string> = {full:'mini',mini:'hidden',hidden:'full'};

function App() {
  const [page,setPage] = useState(location.hash.slice(1) || 'inicio');
  const [side,setSide] = useState(pref('side','full'));
  const [theme,setTheme] = useState(pref('theme','dark') as Theme);
  const [palette,setPalette] = useState(false), [history,setHistory] = useState(false);
  const [zoom,setZoom] = useState(pref('zoom','1')), [calm,setCalm] = useState(pref('calm',''));
  const [saved,setSaved] = useState(false), [roll,setRoll] = useState<{v:number;n:number}|null>(null), [query,setQuery] = useState('');
  const savedTimer = useRef(0);
  const [intro,setIntro] = useState<Target|null>(null), previous = useRef(page);
  const [name,setName] = useState(mine('name','José Flávio')), [motto,setMotto] = useState(mine('motto','')), [accent,setAccent] = useState(mine('accent','')), [boot,setBoot] = useState(() => { const m = mine('boot','always'); try { if (m==='once' && sessionStorage.getItem('booted')) return false; } catch {} return m!=='never'; });
  const [camp,setCamp] = useState('all'), [db,setDb] = useState<R>({}), [ready,setReady] = useState(false), [failed,setFailed] = useState(false);
  const [creature,setCreature] = useState(''), [target,setTarget] = useState<Target|null>(null), [undo,setUndo] = useState('');
  const go = useCallback((p:string) => { location.hash = p; }, []);
  const reload = useCallback(() => { NX.load().then(s => { setDb(parse(s)); setReady(true); }).catch(e => { console.error(e); setFailed(true); }); }, []);
  const queue = useRef(Promise.resolve());
  const update = useCallback((fn:(d:R)=>void) => { queue.current = queue.current.then(async () => {
    try { const before = await NX.load(), d = parse(before); fn(d); const json = JSON.stringify(d); await NX.save(json); track(before,json); setDb(d); setSaved(true); clearTimeout(savedTimer.current); savedTimer.current = window.setTimeout(() => setSaved(false),1600); }
    catch (e) { console.error(e); alert('Não foi possível salvar.'); }
  }); }, []);
  const env = envOf(page);
  const records:any[] = types.flatMap(k => ((db[k] ?? []) as R[]).map(r => ({...r,k})));
  const open = (r:{k:string;id:string}) => { if (r.k==='creatures') { setTarget(null); go(r.k); setCreature(r.id); } else present({k:r.k,id:r.id}); };
  const present = (t:Target) => { const still = calm || matchMedia('(prefers-reduced-motion: reduce)').matches; let mode = pref('intro','always'), seen = false;
    try { seen = mode==='once' && !!sessionStorage.getItem('intro_'+t.id); sessionStorage.setItem('intro_'+t.id,'1'); } catch {}
    if (t.k==='characters' && t.id && !t.edit && !still && !seen && mode!=='never') { setTarget(null); setIntro(t); } else setTarget(t); };
  const order = Object.keys(env.pages), direction = order.indexOf(page) < order.indexOf(previous.current) ? 'from-left' : 'from-right';
  useEffect(() => { previous.current = page; }, [page]);

  useEffect(() => { reload(); return NX.on(m => { track(m.before,m.after); setDb(parse(m.after)); }); }, [reload]);
  useEffect(() => { const h = () => setPage(location.hash.slice(1) || 'inicio'); addEventListener('hashchange',h); return () => removeEventListener('hashchange',h); }, []);
  useEffect(() => { const h = (e:KeyboardEvent) => { const k = e.key.toLowerCase(); if (!(e.ctrlKey||e.metaKey) || (k!=='k' && k!=='b')) return; e.preventDefault(); if (k==='k') { setQuery(''); setPalette(true); } else setSide(s => sizes[s]); }; addEventListener('keydown',h); return () => removeEventListener('keydown',h); }, []);
  useEffect(() => keep('side',side), [side]);
  useEffect(() => { keep('zoom',zoom); keep('calm',calm); document.body.className = calm; }, [zoom,calm]);
  useEffect(() => { document.title = `${label(page)} · Nexus RPG`; }, [page]);
  useEffect(() => { keep('theme',theme); const ac = (accentsMine[accent] ?? accents[env.id])?.[theme==='dark'?0:1]; document.documentElement.setAttribute('style',vars(theme)+(ac ? `;--ac:${ac}` : '')); }, [theme,env.id,accent]);
  useEffect(() => { write('name',name); write('motto',motto); write('accent',accent); }, [name,motto,accent]);

  const recent = [...records].sort((a,b) => String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt)));
  const commands:Command[] = [
    ...envs.flatMap(e => Object.entries(e.pages).map(([p,n]) => ({group:'Abrir',label:n as string,run:() => go(p)}))),
    ...Object.keys(schema).map(k => ({group:'Criar',label:'Novo em '+label(k),run:() => { go(k); setTarget({k,edit:true}); }})),
    {group:'Ação',label:'Alternar tema',run:() => setTheme(theme==='dark'?'light':'dark')},
    ...recent.map(r => ({group:label(r.k),label:String(r.name),text:Object.entries(r).filter(([f]) => !['id','image','document','portrait'].includes(f)).map(e => e[1]).join(' '),run:() => open(r)}))
  ];
  const stale = records.length>0 && Date.now()-(db.lastBackup ?? 0) > 7*864e5;
  const favs = records.filter(r => r.fav).slice(0,4);

  return <div className={'shell '+side}>
    <button className="skip" onClick={() => document.getElementById('conteudo')?.focus()}>Ir para o conteúdo</button>
    <nav className="side" aria-label="Ambientes">
      <strong className="brand"><i/><span>Centro de {name}</span></strong>
      <select aria-label="Projeto ativo" value={camp} onChange={e => setCamp(e.target.value)}><option value="all">Todas as campanhas</option>{((db.campaigns ?? []) as R[]).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      {envs.map(e => <button key={e.id} title={e.name} aria-label={e.name} aria-current={env.id===e.id?'page':undefined} onClick={() => go(Object.keys(e.pages)[0])}><e.icon size={18}/><span>{e.name}</span></button>)}
      {([['Favoritos',favs],['Recentes',recent.slice(0,4)]] as const).map(([t,list]) => list.length>0 && <div className="extra" key={t}><h4>{t}</h4>{list.map(r => <button key={r.id} onClick={() => open(r)}><span>{r.name}</span></button>)}</div>)}
    </nav>
    <div className="main" id="conteudo" tabIndex={-1} style={{zoom:Number(zoom)}}>
      <div className="top">
        <button aria-label="Alternar sidebar (Ctrl+B)" onClick={() => setSide(sizes[side])}><PanelLeft size={18}/></button>
        <div className="crumb"><span>{env.name}</span><b>{label(page)}</b></div>
        {stale && <button title="Backup atrasado" aria-label="Backup atrasado: abrir Biblioteca" onClick={() => go('dados')}><Bell size={18}/></button>}
        <button className="find" onClick={() => { setQuery(''); setPalette(true); }}><Search size={16}/> Ctrl+K</button>
        <button aria-label="Histórico de versões" title="Histórico de versões" onClick={() => setHistory(true)}><Clock size={18}/></button>
        <button aria-label="Alternar tema" onClick={() => setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
      </div>
      {order.length>1 && <Tabs key={env.id} pages={env.pages} page={page} go={go}/>}
      <i className="reading" aria-hidden="true"/>
      {failed ? <main className="work"><h1>Não consegui ler os dados</h1><p>Nada será sobrescrito. Recarregue a página ou abra o site fora do modo anônimo.</p></main>
      : !ready ? <main className="work">Abrindo...</main>
      : <div className={'stack '+direction} key={page}><Safe><Suspense fallback={<main className="work">Abrindo...</main>}>{(plugins[page] ?? plugins.inicio)({db,records,camp,open,update,go,show:present,creature,setCreature,prefs:{name,setName,motto,setMotto,accent,setAccent,theme,setTheme,zoom,setZoom,calm,setCalm,side,setSide}})}</Suspense></Safe></div>}
    </div>
    {intro && records.find(r => r.id===intro.id) && <Intro key={intro.id} r={records.find(r => r.id===intro.id)!} done={() => { setTarget(intro); setIntro(null); }}/>}
    {boot && ready && <Boot name={name} motto={motto} lines={[`Campanhas carregadas: ${(db.campaigns ?? []).length}`,`Personagens a postos: ${(db.characters ?? []).length}`,db.lastBackup ? `Último backup: ${new Date(db.lastBackup).toLocaleDateString('pt-BR')}` : 'Nenhum backup feito ainda']} done={() => { try { sessionStorage.setItem('booted','1'); } catch {} setBoot(false); }}/>}
    {history && <History records={records} close={() => setHistory(false)} changed={reload}/>}
    {target && <Sheet systems={db.systems ?? []} templates={db.templates ?? []} relations={db.relations ?? []} key={target.k+target.id+target.edit} target={target} records={records} camp={camp} update={update} close={() => setTarget(null)} removed={setUndo} toMap={() => { setTarget(null); go('studio'); }} show={(t:any) => 'name' in t ? open(t) : setTarget(t)}/>}
    {undo && <div className="undo" role="status">Movido para a lixeira.<button onClick={() => { update(d => { const t = d.trash?.find((t:R) => t.x.id===undo); if (t) { d[t.k] = [t.x,...(d[t.k] ?? [])]; d.trash = d.trash.filter((o:R) => o!==t); } }); setUndo(''); }}>Desfazer</button><button onClick={() => setUndo('')}>Fechar</button></div>}
    <div className="dock">{roll && <button className="result" key={roll.n} onClick={() => setRoll(null)} aria-label={`Resultado ${roll.v}. Fechar`}><b className="d20">{roll.v}</b></button>}
      <button aria-label="Rolar d20" title="Rolar d20" onClick={() => setRoll({v:1+Math.floor(Math.random()*20),n:Date.now()})}><Dices size={22}/></button>
      <button className="add" aria-label="Criar novo" title="Criar novo" onClick={() => { setQuery('Criar'); setPalette(true); }}><Plus size={24}/></button></div>
    <div className={'saved'+(saved?' on':'')} role="status">{saved?'✓ Salvo':''}</div>
    {palette && <Palette initial={query} commands={commands} close={() => setPalette(false)}/>}
  </div>;
}
startMotion();
createRoot(document.getElementById('root')!).render(<Safe><App/></Safe>);
