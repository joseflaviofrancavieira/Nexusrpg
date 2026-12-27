export type Version = {key?:number; id:string; type:string; at:number; data:Record<string,any>};
const heavy = ['document','image','portrait','updatedAt'];
const open = () => new Promise<IDBDatabase>((ok,no) => {
  const r = indexedDB.open('nexus-history',1);
  r.onupgradeneeded = () => r.result.createObjectStore('v',{keyPath:'key',autoIncrement:true}).createIndex('id','id');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const strip = (o:Record<string,any>) => Object.fromEntries(Object.entries(o).filter(([k]) => !heavy.includes(k)));
export async function listVersions(id:string) {
  const db = await open();
  return new Promise<Version[]>(ok => { const r = db.transaction('v').objectStore('v').index('id').getAll(id); r.onsuccess = () => ok((r.result as Version[]).reverse()); });
}
export async function addVersion(type:string, rec:Record<string,any>) {
  const old = await listVersions(rec.id), db = await open();
  const store = db.transaction('v','readwrite').objectStore('v');
  store.add({id:rec.id,type,at:Date.now(),data:strip(rec)});
  old.slice(19).forEach(v => store.delete(v.key!));
}
/** Guarda o estado anterior de cada registro alterado. */
export function track(before:string|null, after:string|null) {
  try {
    const a = JSON.parse(before ?? '{}'), b = JSON.parse(after ?? '{}');
    for (const [type,list] of Object.entries(a)) {
      if (type==='preparations' || type==='trash' || type==='stories' || type==='systems' || type==='trees' || type==='files' || type==='templates' || type==='relations' || type==='publications' || !Array.isArray(list) || !Array.isArray(b[type])) continue;
      const next = new Map(b[type].map((r:any) => [r.id,r]));
      for (const rec of list) {
        const now = next.get(rec.id) as any;
        if (now && JSON.stringify(strip(rec)) !== JSON.stringify(strip(now))) addVersion(type,rec).catch(console.error);
      }
    }
  } catch (e) { console.error(e); }
}
