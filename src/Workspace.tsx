import {useEffect,useState} from 'react';
import {UserPlus,MapPin,CalendarPlus,Swords,Check} from 'lucide-react';
import {Avatar} from './Avatar';
import {label} from './nav';
type R = Record<string,any>;
export function Workspace({records,open,create,go,name,motto,db}:{name:string; motto:string; db:R; records:R[]; open:(r:any)=>void; create:(k:string)=>void; go:(p:string)=>void}) {
  const [now,setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()),1000); return () => clearInterval(t); }, []);
  const count = (k:string) => records.filter(r => r.k===k).length, today = now.toLocaleDateString('sv'), h = now.getHours();
  const has = (k:string) => records.some(r => r.k===k);
  const recent = [...records].sort((a,b) => String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt))).slice(0,6);
  const camps = records.filter(r => r.k==='campaigns');
  const next = records.filter(r => r.k==='sessions' && /^\d{4}-/.test(r.date ?? '') && r.date>=today).sort((a,b) => a.date.localeCompare(b.date))[0];
  const steps:[string,string][] = [['campaigns','Dê um nome à sua campanha'],['characters','Crie o primeiro personagem'],['places','Marque um lugar importante'],['sessions','Planeje a primeira sessão']];
  const done = steps.filter(([k]) => has(k)).length;
  const actions = [[UserPlus,'Personagem','Quem entra em cena',() => create('characters')],[MapPin,'Lugar','Onde acontece',() => create('places')],[CalendarPlus,'Sessão','Quando vão jogar',() => create('sessions')],[Swords,'Abrir a mesa','Dados e combate',() => go('mestre')]] as const;
  return <main className="work home">
    <header className="hero"><p>{now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</p>
      <h1>{h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'}, {name}.</h1>
      <div className="clock" aria-hidden="true">{now.toLocaleTimeString('pt-BR')}</div>{motto && <blockquote>{motto}</blockquote>}
      {next && <button className="cta" onClick={() => open(next)}>Próxima sessão: {next.name}, {next.date.split('-').reverse().join('/')}</button>}</header>
    <dl className="status">{([['Campanhas',count('campaigns'),'campaigns'],['Personagens',count('characters'),'characters'],['Lugares',count('places'),'places'],['Missões ativas',records.filter(r => r.k==='quests' && !/conclu|pausad/i.test(r.status ?? '')).length,'quests'],['Criaturas',count('creatures'),'creatures'],['Backup',db.lastBackup ? new Date(db.lastBackup).toLocaleDateString('pt-BR') : 'pendente','dados']] as const).map(([t,v,p]) => <button key={t} onClick={() => go(p)}><dt>{t}</dt><dd>{v}</dd></button>)}</dl>
    <div className="actions">{actions.map(([Icon,t,s,run]) => <button key={t} onClick={run}><Icon size={22}/><b>{t}</b><small>{s}</small></button>)}</div>
    <div className="cols">
      <section>{done<steps.length && <><h2>Primeiros passos</h2><progress max={steps.length} value={done} aria-label={`${done} de ${steps.length} passos`}/>
          {steps.map(([k,t]) => <button className={'step'+(has(k)?' done':'')} key={k} onClick={() => has(k) ? go(k) : create(k)}><i>{has(k) && <Check size={14}/>}</i>{t}</button>)}</>}
        <h2>Campanhas</h2>{camps.map(c => <button className="campaign" key={c.id} onClick={() => open(c)}><Avatar r={c} big/><span><b>{c.name}</b><small>{c.genre || 'Sem gênero'} · {records.filter(r => r.campaignId===c.id).length} registros</small></span></button>)}
        <button className="ghost" onClick={() => create('campaigns')}>Criar campanha</button></section>
      <section><h2>Continue de onde parou</h2>{recent.map(r => <button className="line" key={r.id} onClick={() => open(r)}><Avatar r={r}/><span><b>{r.name}</b><small>{label(r.k)}</small></span></button>)}
        {!recent.length && <p>Seus últimos trabalhos aparecem aqui para você retomar com um clique.</p>}</section>
    </div>
  </main>;
}
