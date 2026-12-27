import {Home,Globe,Flag,Hammer,Swords,Map,Library,Share2,Feather,Skull} from 'lucide-react';
export const envs = [
  {id:'work',name:'Centro de comando',icon:Home,pages:{inicio:'Painel'}},
  {id:'world',name:'Mundos',icon:Globe,pages:{atlas:'Atlas',places:'Locais',factions:'Facções',pages:'Enciclopédia',events:'Cronologia',items:'Itens',cultures:'Povos e culturas',religions:'Religiões'}},
  {id:'campaign',name:'Campanhas',icon:Flag,pages:{campaigns:'Campanhas',estrutura:'Estrutura',sessions:'Sessões',characters:'Personagens',quests:'Missões',board:'Ideias',preparo:'Preparar sessão'}},
  {id:'story',name:'Histórias',icon:Feather,pages:{historia:'Estúdio',publicar:'Publicações'}},
  {id:'system',name:'Sistemas',icon:Hammer,pages:{forja:'System Forge',arvore:'Árvore de habilidades',classes:'Classes',races:'Raças e origens',modelos:'Modelos',rules:'Regras'}},
  {id:'gm',name:'Mesa do mestre',icon:Swords,pages:{mestre:'Mesa'}},
  {id:'beasts',name:'Bestiário',icon:Skull,pages:{creatures:'Bestiário'}},
  {id:'maps',name:'Mapas',icon:Map,pages:{studio:'Map Studio',maps:'Mapas'}},
  {id:'graph',name:'Grafo',icon:Share2,pages:{grafo:'Conexões'}},
  {id:'files',name:'Biblioteca',icon:Library,pages:{arquivos:'Arquivos',dados:'Backup',config:'Configurações'}}
] as const;
export const envOf = (p: string) => envs.find(e => p in e.pages) ?? envs[0];
export const label = (p: string) => (envOf(p).pages as Record<string,string>)[p] ?? p;
