import {accentsMine,read,write} from './me';
export type Prefs = {name:string; setName:(v:string)=>void; motto:string; setMotto:(v:string)=>void; accent:string; setAccent:(v:string)=>void; theme:string; setTheme:(v:any)=>void; zoom:string; setZoom:(v:string)=>void; calm:string; setCalm:(v:string)=>void; side:string; setSide:(v:string)=>void};
export default function Settings({p,go}:{p:Prefs; go:(page:string)=>void}) {
  const pick = (label:string, value:string, set:(v:string)=>void, options:string[][]) => <label className="setting">{label}<select value={value} onChange={e => set(e.target.value)}>{options.map(([v,n]) => <option key={v} value={v}>{n}</option>)}</select></label>;
  return <main className="work"><h1>Configurações</h1>
    <label className="setting">Como devo chamar você<input defaultValue={p.name} maxLength={40} onBlur={e => p.setName(e.target.value.trim() || 'José Flávio')}/></label>
    <label className="setting">Seu lema (aparece na abertura e no painel)<input defaultValue={p.motto} maxLength={120} onBlur={e => p.setMotto(e.target.value.trim())}/></label>
    {pick('Sua cor',p.accent,p.setAccent,[['','Uma por ambiente'],...Object.keys(accentsMine).map(a => [a,a])])}
    <label className="setting">Abertura do centro de comando<select defaultValue={read('boot','always')} onChange={e => write('boot',e.target.value)}><option value="always">Sempre</option><option value="once">Uma vez por visita</option><option value="never">Nunca</option></select></label>
    {pick('Tema',p.theme,p.setTheme,[['dark','Escuro'],['light','Claro']])}
    {pick('Tamanho da interface',p.zoom,p.setZoom,[['0.9','Compacta'],['1','Padrão'],['1.15','Ampliada']])}
    {pick('Animações',p.calm,p.setCalm,[['','Ativadas'],['calm','Desativadas']])}
    {pick('Menu lateral',p.side,p.setSide,[['full','Expandido'],['mini','Compacto'],['hidden','Recolhido']])}
    <label className="setting">Apresentação de personagem<select defaultValue={(() => { try { return localStorage.getItem('nexus_ui_intro') ?? 'always'; } catch { return 'always'; } })()} onChange={e => { try { localStorage.setItem('nexus_ui_intro',e.target.value); } catch {} }}><option value="always">Sempre</option><option value="once">Uma vez por visita</option><option value="never">Nunca</option></select></label>
    <button className="cta" onClick={() => go('dados')}>Backup e restauração</button>
  </main>;
}
