/* campo "chave:Rótulo"; * = texto longo */
export const schema: Record<string,[string,string]> = {
  campaigns:['campanha','genre:Gênero,description*:Descrição'],
  sessions:['sessão','date:Data,summary*:Resumo,events*:Acontecimentos'],
  characters:['personagem','motto:Frase ou lema,player:Jogador,race:Raça,class:Classe,concept:Conceito,backstory*:História'],
  places:['local','type:Tipo,region:Região,description*:Descrição,climate:Clima,biome:Bioma,population:População,government:Governo,economy:Economia,religion:Religião,culture*:Cultura,history*:História'],
  factions:['facção','type:Tipo,leader:Liderança,description*:Descrição'],
  items:['item','category:Categoria,rarity:Raridade,description*:Descrição'],
  quests:['missão','status:Status,goal*:Objetivo,description*:Descrição'],
  pages:['artigo','category:Categoria,content*:Conteúdo'],
  events:['evento','date:Data,description*:Descrição'],
  maps:['mapa','region:Região,description*:Descrição'],
  board:['ideia','content*:Conteúdo'],
  rules:['regra','description*:Descrição'],
  classes:['classe','system:Sistema,description*:Descrição,requirements*:Requisitos,effects*:Efeitos,progression*:Progressão por nível'],
  races:['raça ou origem','system:Sistema,description*:Descrição,effects*:Modificadores e efeitos,abilities*:Habilidades'],
  cultures:['povo ou cultura','type:Tipo,language:Idioma,description*:Descrição,traditions*:Tradições e costumes,society*:Estrutura social,arts*:Arquitetura vestimenta e alimentação,history*:História'],
  religions:['religião','type:Tipo,deities:Divindades,description*:Crenças,practices*:Práticas e festividades,history*:História']
};
export const states = ['Público','Privado','Revelado','Descoberto','Em segredo','Arquivado'];
export const secret = (r:{visibility?:string}) => ['Privado','Em segredo','Arquivado'].includes(r.visibility ?? '');
export const fieldsOf = (k:string) => schema[k][1].split(',').map(s => { const [f,l] = s.split(':'); return {f:f.replace('*',''),l,long:f.endsWith('*')}; });
