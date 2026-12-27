/* Armazenamento compartilhado. A chave antiga do localStorage é só lida, nunca alterada. */
window.NX = (() => {
  const OLD='nexus_workspace_v3', channel=new BroadcastChannel('nexus');
  let conn, last=null;
  const db = () => conn ||= new Promise((ok,no) => { const r=indexedDB.open('nexus',1); r.onupgradeneeded=()=>r.result.createObjectStore('kv'); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); });
  const run = async (mode,fn) => { const d=await db(); return new Promise((ok,no) => { const t=d.transaction('kv',mode), r=fn(t.objectStore('kv')); t.oncomplete=()=>ok(r.result); t.onabort=t.onerror=()=>no(t.error); }); };
  async function load() {
    let s = await run('readonly', o => o.get('db'));
    if (s === undefined) {
      const old = localStorage.getItem(OLD);
      if (old) { JSON.parse(old); try { await run('readwrite', o => o.add(old,'db')); } catch (e) {} s = await run('readonly', o => o.get('db')); if (s === undefined) throw new Error('migração falhou'); }
    }
    return last = s ?? null;
  }
  async function save(json) {
    const before = last; last = json;
    await run('readwrite', o => o.put(json,'db'));
    channel.postMessage({before, after:json});
  }
  return {load, save, on: fn => { const h = e => { last = e.data.after; fn(e.data); }; channel.addEventListener('message',h); return () => channel.removeEventListener('message',h); }};
})();
