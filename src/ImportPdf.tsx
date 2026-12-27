import {useState} from 'react';
import PdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker&inline';
type Found = {name:string; hp:string; defense:string; speed:string; description:string; use:boolean};
type Line = {text:string; size:number};

async function readLines(file:File) {
  const pdf = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdf.GlobalWorkerOptions.workerPort ??= new PdfWorker();
  const task = pdf.getDocument({data:await file.arrayBuffer()});
  try {
    const doc = await task.promise, lines:Line[] = [];
    for (let n=1; n<=Math.min(doc.numPages,100); n++) {
      const {items} = await (await doc.getPage(n)).getTextContent();
      let y:number|null = null, line:Line = {text:'',size:0};
      for (const it of items as any[]) {
        if (!('str' in it) || !it.str) continue;
        if (y!==null && Math.abs(it.transform[5]-y)>2) { lines.push(line); line = {text:'',size:0}; }
        y = it.transform[5]; line.text += it.str; line.size = Math.max(line.size,it.height);
      }
      if (line.text) lines.push(line);
    }
    return {lines:lines.filter(l => l.text.trim()), pages:doc.numPages};
  } finally { await task.destroy(); }
}
const stat = (t:string, names:string) => t.match(new RegExp(`(?:^|\\n|[;|,]\\s*)(?:${names})\\s*[:.]?\\s*(\\d+[^\\n;|,]*)`,'i'))?.[1].trim() ?? '';
function candidates(lines:Line[]):Found[] {
  const sizes = lines.map(l => l.size).sort((a,b) => a-b), body = sizes[Math.floor(sizes.length/2)] ?? 0;
  const blocks:{name:string; text:string[]}[] = [];
  for (const l of lines) {
    if (l.size > body*1.15 && l.text.length < 60) blocks.push({name:l.text.trim(),text:[]});
    else { if (!blocks.length) blocks.push({name:'',text:[]}); blocks[blocks.length-1].text.push(l.text.trim()); }
  }
  return blocks.filter(b => b.text.length).map(b => { const t = b.text.join('\n');
    const hp = stat(t,'PV|Pontos de Vida|HP|Hit Points'), defense = stat(t,'CA|Defesa|AC|Armor Class'), speed = stat(t,'Deslocamento|Velocidade|Speed');
    return {name:b.name, hp, defense, speed, description:t.slice(0,6000), use:!!(b.name && (hp || defense))}; });
}

export function ImportPdf({add}:{add:(list:Omit<Found,'use'>[])=>void}) {
  const [found,setFound] = useState<Found[]>([]), [msg,setMsg] = useState('');
  async function pick(file?:File) {
    if (!file) return;
    setFound([]);
    if (file.size > 20971520) return setMsg('Use um PDF de até 20 MB.');
    setMsg('Lendo o PDF...');
    try { const {lines,pages} = await readLines(file);
      if (!lines.length) return setMsg('Este PDF não tem texto selecionável. PDFs escaneados ainda não são suportados.');
      setFound(candidates(lines)); setMsg(`Revise antes de importar. Colunas podem sair misturadas.${pages>100 ? ' Só as primeiras 100 páginas foram lidas.' : ''}`);
    } catch (e) { console.error(e); setMsg('Não foi possível ler este PDF.'); }
  }
  const set = (i:number, patch:Partial<Found>) => setFound(f => f.map((x,j) => j===i ? {...x,...patch} : x));
  const chosen = found.filter(f => f.use && f.name.trim());
  return <div className="import">
    <label className="file">Importar PDF<input type="file" accept="application/pdf" hidden onChange={e => { pick(e.target.files?.[0]); e.target.value=''; }}/></label>
    <p role="status">{msg}</p>
    {found.map((f,i) => <fieldset key={i}><label><input type="checkbox" checked={f.use} onChange={e => set(i,{use:e.target.checked})}/> Importar</label>
      {(['name','hp','defense','speed'] as const).map(k => <input key={k} aria-label={{name:'Nome',hp:'PV',defense:'Defesa',speed:'Deslocamento'}[k]} placeholder={{name:'Nome',hp:'PV',defense:'Defesa',speed:'Deslocamento'}[k]} value={f[k]} onChange={e => set(i,{[k]:e.target.value})}/>)}
      <textarea aria-label="Texto extraído" value={f.description} onChange={e => set(i,{description:e.target.value})}/></fieldset>)}
    {found.length>0 && <div className="bar"><button className="cta" disabled={!chosen.length} onClick={() => { add(chosen.map(({use,...c}) => c)); setFound([]); setMsg(`${chosen.length} criatura(s) importada(s).`); }}>Confirmar importação ({chosen.length})</button><button onClick={() => { setFound([]); setMsg(''); }}>Cancelar</button></div>}
  </div>;
}
