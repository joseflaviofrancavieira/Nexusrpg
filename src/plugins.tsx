/* Cada ferramenta se registra aqui: página e como desenhá-la. */
import {lazy,type ReactNode} from 'react';
import {Workspace} from './Workspace';
import {Graph} from './Graph';
import {Preparation} from './Prep';
import {Atlas} from './Atlas';
import Table from './Table';
import Outline from './Outline';
import Files from './Files';
import Settings,{type Prefs} from './Settings';
import Templates from './Templates';
import Backup from './Backup';
import {List,type Target} from './Records';
import {schema} from './schema';
const Story = lazy(() => import('./Story')), Forge = lazy(() => import('./Forge')), Bestiary = lazy(() => import('./Bestiary')), Maps = lazy(() => import('./Maps')), Publish = lazy(() => import('./Publish')), Tree = lazy(() => import('./Tree'));
type R = Record<string,any>;
export type Ctx = {db:R; records:any[]; camp:string; open:(r:any)=>void; update:(fn:(d:R)=>void)=>void; go:(p:string)=>void; show:(t:Target)=>void; creature:string; setCreature:(id:string)=>void; prefs:Prefs};
const inCamp = (c:Ctx) => c.camp==='all' ? c.records : c.records.filter(r => r.k==='campaigns' ? r.id===c.camp : !r.campaignId || r.campaignId===c.camp);
export const plugins: Record<string,(c:Ctx)=>ReactNode> = {
  inicio: c => <Workspace records={inCamp(c)} open={c.open} create={k => c.show({k,edit:true})} go={c.go} name={c.prefs.name} motto={c.prefs.motto} db={c.db}/>,
  estrutura: c => <Outline records={c.records} camp={c.camp} open={c.open} update={c.update}/>,
  modelos: c => <Templates db={c.db} update={c.update}/>,
  arquivos: c => <Files db={c.db} update={c.update}/>,
  config: c => <Settings p={c.prefs} go={c.go}/>,
  grafo: c => <Graph relations={c.db.relations ?? []} records={c.records} open={c.open}/>,
  preparo: c => <Preparation db={c.db} records={c.records} open={c.open} update={c.update} start={() => c.go('mestre')}/>,
  mestre: c => <div className="stack"><Preparation table db={c.db} records={c.records} open={c.open} update={c.update}/><Table db={c.db} update={c.update}/></div>,
  dados: c => <Backup db={c.db} update={c.update}/>,
  atlas: c => <Atlas records={c.records} camp={c.camp} open={c.open} update={c.update}/>,
  historia: c => <Story db={c.db} records={c.records} update={c.update}/>,
  forja: c => <Forge db={c.db} update={c.update}/>,
  creatures: c => <Bestiary records={c.records} camp={c.camp} selected={c.creature} select={c.setCreature} update={c.update}/>,
  studio: c => <Maps records={c.records} camp={c.camp} open={c.open} update={c.update}/>,
  publicar: c => <Publish db={c.db} records={c.records} update={c.update}/>,
  arvore: c => <Tree db={c.db} update={c.update}/>,
  ...Object.fromEntries(Object.keys(schema).map(k => [k, (c:Ctx) => <List key={k} k={k} records={c.records} camp={c.camp} show={c.show}/>]))
};
