import {useState} from 'react';
import {label} from './nav';
import {secret} from './schema';
type R = Record<string,any>;
type Props = {db:R; records:R[]; update:(fn:(d:R)=>void)=>void};
const names:R = {type:'Tipo',category:'Categoria',description:'Descrição',summary:'Resumo',content:'Conteúdo',goal:'Objetivo',concept:'Conceito',backstory:'História',history:'História',culture:'Cultura',climate:'Clima',biome:'Bioma',government:'Governo',economy:'Economia',religion:'Religião',population:'População',size:'Tamanho',threat:'Ameaça',hp:'Pontos de vida',defense:'Defesa',speed:'Deslocamento',habitat:'Habitat',attributes:'Atributos',attacks:'Ataques',abilities:'Habilidades',resistances:'Resistências',behavior:'Comportamento',race:'Raça',class:'Classe',rarity:'Raridade'};
type Block = {level:0|1|2; text:string; img?:string};
function blocks(ids:string[], records:R[], stories:R[]) {
  const out:Block[] = [], clean = (s:unknown) => String(s).replace(/\[\[(.+?)\]\]/g,'$1');
  for (const id of ids) {
    const s = stories.find(x => x.id===id), r = records.find(x => x.id===id);
    if (s) { out.push({level:1,text:s.title});
      for (const c of s.chapters) { out.push({level:2,text:c.title});
        for (const sc of c.scenes) new DOMParser().parseFromString(sc.html,'text/html').body.querySelectorAll('h2,h3,p,hr').forEach(e => out.push({level:0,text:e.tagName==='HR'?'* * *':clean(e.textContent)})); } }
    else if (r) { out.push({level:1,text:r.name});
      if (/^data:image\/(png|jpe?g);/.test(r.image ?? '')) out.push({level:0,text:r.name,img:r.image});
      for (const [f,l] of Object.entries(names)) if (r[f]) { out.push({level:2,text:l as string}); clean(r[f]).split('\n').forEach(t => out.push({level:0,text:t})); } }
  }
  return out;
}
export default function Publish({db,records,update}:Props) {
  const pubs:R[] = db.publications ?? [], stories:R[] = db.stories ?? [];
  const [picked,setPicked] = useState(''), [msg,setMsg] = useState(''), [players,setPlayers] = useState(false);
  const pub = pubs.find(p => p.id===picked) ?? pubs[0];
  const edit = (fn:(p:R)=>void) => update(d => { const p = d.publications.find((x:R) => x.id===pub!.id); if (p) fn(p); });
  const create = () => { const id = crypto.randomUUID(); update(d => { d.publications = [...(d.publications ?? []),{id,title:'Livro de regras',items:[]}]; }); setPicked(id); };
  if (!pub) return <main className="work"><h1>Publicações</h1><p>Monte livros com seus registros e histórias.</p><button className="cta" onClick={create}>Criar publicação</button></main>;
  const sources = [...stories.map(s => ({id:s.id,name:s.title,kind:'História'})), ...records.map(r => ({id:r.id,name:r.name,kind:label(r.k)}))];
  const items:string[] = pub.items, book = blocks(items,players ? records.filter(r => !secret(r)) : records,stories);
  const docx = async () => { try {
      const {Document,Packer,Paragraph,HeadingLevel,ImageRun} = await import('docx');
      const h = [undefined,HeadingLevel.HEADING_1,HeadingLevel.HEADING_2];
      const paragraphs = await Promise.all(book.map(async b => {
        if (!b.img) return new Paragraph({text:b.text,heading:h[b.level]});
        const im = new Image(); im.src = b.img; await im.decode(); const w = Math.min(560,im.width);
        const bytes = Uint8Array.from(atob(b.img.split(',')[1]),x => x.charCodeAt(0));
        return new Paragraph({children:[new ImageRun({type:b.img.startsWith('data:image/png')?'png':'jpg',data:bytes,transformation:{width:w,height:Math.round(im.height*w/im.width)}})]});
      }));
      const file = new Document({sections:[{children:[new Paragraph({text:pub.title,heading:HeadingLevel.TITLE}),new Paragraph({text:'Sumário',heading:HeadingLevel.HEADING_2}),...book.filter(b => b.level===1).map(b => new Paragraph({text:b.text})),...paragraphs]}]});
      const a = document.createElement('a'); a.href = URL.createObjectURL(await Packer.toBlob(file)); a.download = `${pub.title.replace(/[\\/:*?"<>|]/g,'-')}.docx`; a.click(); setMsg('Arquivo Word gerado.');
    } catch (e) { console.error(e); setMsg('Não foi possível gerar o Word.'); } };
  return <main className="work publish">
    <div className="bar noprint"><select aria-label="Publicação" value={pub.id} onChange={e => setPicked(e.target.value)}>{pubs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select><button onClick={create}>Nova</button>
      <input aria-label="Título da publicação" key={pub.id+pub.title} defaultValue={pub.title} onBlur={e => { const v = e.target.value.trim(); if (v && v!==pub.title) edit(p => { p.title = v; }); }}/>
      <select aria-label="Adicionar conteúdo" value="" onChange={e => { const v = e.target.value; edit(p => { p.items.push(v); }); }}><option value="">Adicionar conteúdo</option>{sources.filter(s => !items.includes(s.id)).map(s => <option key={s.id} value={s.id}>{s.kind}: {s.name}</option>)}</select>
      <label><input type="checkbox" checked={players} onChange={e => setPlayers(e.target.checked)}/> Edição para jogadores</label>
      <button className="cta" onClick={docx}>Baixar Word</button><button className="cta" onClick={() => print()}>Salvar em PDF</button></div>
    <p className="noprint" role="status">{msg || 'Revise o conteúdo antes de entregar aos jogadores: a edição para jogadores omite apenas registros Privados, Em segredo ou Arquivados, não trechos de histórias.'}</p>
    <ol className="noprint">{items.map((id,i) => <li key={id}>{sources.find(s => s.id===id)?.name ?? '(removido)'} {i>0 && <button onClick={() => edit(p => { [p.items[i-1],p.items[i]] = [p.items[i],p.items[i-1]]; })}>Subir</button>}<button onClick={() => edit(p => { p.items = p.items.filter((x:string) => x!==id); })}>Tirar</button></li>)}</ol>
    <article className="book"><h1>{pub.title}</h1><nav aria-label="Sumário"><h3>Sumário</h3>{book.filter(b => b.level===1).map((b,i) => <p key={i}>{b.text}</p>)}</nav>{book.map((b,i) => b.img ? <img key={i} src={b.img} alt={b.text}/> : b.level===1 ? <h2 key={i}>{b.text}</h2> : b.level===2 ? <h3 key={i}>{b.text}</h3> : <p key={i}>{b.text}</p>)}</article>
  </main>;
}
