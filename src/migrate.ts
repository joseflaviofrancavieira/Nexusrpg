/* Converte os campos antigos field2, field3... para os nomes atuais. */
const old: Record<string,string> = {places:'type,region,description',factions:'type,leader,description',items:'category,rarity,description',quests:'status,goal,description',pages:'category,content',events:'date,description',maps:'region,description',board:'content',rules:'description'};
export function migrate(d:Record<string,any>) {
  for (const [k,names] of Object.entries(old)) if (Array.isArray(d[k])) d[k].forEach((x:any) => names.split(',').forEach((n,i) => { const o='field'+(i+2); if (x[o]!=null) { x[n] = x[n] || x[o]; delete x[o]; } }));
  return d;
}
