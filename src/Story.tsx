import {useEffect,useRef,useState} from 'react';
import {useEditor,useEditorState,EditorContent} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
type R = Record<string,any>;
type Props = {db:R; records:R[]; update:(fn:(d:R)=>void)=>void};
const uid = () => crypto.randomUUID();
const newScene = (n:number) => ({id:uid(),title:`Cena ${n}`,html:'',versions:[] as R[]});
const words = (html:string) => (new DOMParser().parseFromString(html.replace(/</g,' <'),'text/html').body.textContent?.match(/\S+/g) ?? []).length;

function Editor({scene,records,save}:{scene:R; records:R[]; save:(fn:(s:R)=>void)=>void}) {
  const pending = useRef<string|null>(null), timer = useRef(0), saver = useRef(save); saver.current = save;
  const [status,setStatus] = useState('Salvo');
  const flush = () => { clearTimeout(timer.current); const html = pending.current; if (html===null) return; pending.current = null; saver.current(s => { s.html = html; }); setStatus('Salvo'); };
  const editor = useEditor({extensions:[StarterKit], content:scene.html,
    editorProps:{attributes:{'aria-label':'Texto da cena',role:'textbox'}},
    onUpdate:({editor}) => { pending.current = editor.getHTML(); setStatus('Salvando...'); clearTimeout(timer.current); timer.current = window.setTimeout(flush,800); }});
  const count = useEditorState({editor,selector:({editor}) => editor ? words(editor.getHTML()) : 0});
  useEffect(() => { const warn = (e:BeforeUnloadEvent) => { if (pending.current!==null) { flush(); e.preventDefault(); } }; addEventListener('beforeunload',warn); return () => { removeEventListener('beforeunload',warn); flush(); }; }, []);
  if (!editor) return null;
  const run = () => editor.chain().focus();
  const tools: [string,()=>void][] = [['Negrito',() => run().toggleBold().run()],['Itálico',() => run().toggleItalic().run()],['Título',() => run().toggleHeading({level:2}).run()],['Subtítulo',() => run().toggleHeading({level:3}).run()],['Lista',() => run().toggleBulletList().run()],['Citação',() => run().toggleBlockquote().run()],['Separador',() => run().setHorizontalRule().run()],['Desfazer',() => run().undo().run()],['Refazer',() => run().redo().run()]];
  const restore = (v:R) => { editor.commands.setContent(v.html,{emitUpdate:true}); flush(); };
  return <div className="paper">
    <div className="bar tools">{tools.map(([n,f]) => <button key={n} onClick={f}>{n}</button>)}
      <select aria-label="Inserir referência" value="" onChange={e => run().insertContent(`[[${e.target.value}]]`).run()}><option value="">Inserir referência</option>{records.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}</select></div>
    <EditorContent editor={editor}/>
    <div className="bar"><small role="status">{count} palavras. {status}.</small>
      <button onClick={() => { flush(); saver.current(s => { s.versions = [{id:uid(),at:Date.now(),html:editor.getHTML()},...(s.versions ?? [])].slice(0,10); }); }}>Guardar versão</button>
      {!!scene.versions?.length && <select aria-label="Restaurar versão" value="" onChange={e => { const v = scene.versions.find((x:R) => x.id===e.target.value); if (v && confirm('Substituir o texto atual por esta versão? Use Desfazer para voltar.')) restore(v); }}><option value="">Restaurar versão</option>{scene.versions.map((v:R) => <option key={v.id} value={v.id}>{new Date(v.at).toLocaleString('pt-BR')} ({words(v.html)} palavras)</option>)}</select>}
    </div>
  </div>;
}

export default function Story({db,records,update}:Props) {
  const stories:R[] = db.stories ?? [];
  const [sid,setSid] = useState(''), [scid,setScid] = useState(''), [focus,setFocus] = useState(false);
  const story = stories.find(s => s.id===sid) ?? stories[0];
  const edit = (fn:(s:R)=>void) => update(d => { const s = d.stories.find((x:R) => x.id===story!.id); if (s) fn(s); });
  const create = () => { const id = uid(); update(d => { d.stories = [...(d.stories ?? []), {id,title:'Nova história',chapters:[{id:uid(),title:'Capítulo 1',scenes:[newScene(1)]}],removed:[]}]; }); setSid(id); };
  if (!story) return <main className="work"><h1>Histórias</h1><p>Organize o texto em capítulos e cenas, com salvamento automático.</p><button className="cta" onClick={create}>Criar história</button></main>;
  const all:R[] = story.chapters.flatMap((c:R) => c.scenes);
  const scene = all.find(s => s.id===scid) ?? all[0];
  const find = (s:R,id:string) => s.chapters.flatMap((c:R) => c.scenes).find((x:R) => x.id===id);
  const rename = (label:string,value:string,fn:(s:R,v:string)=>void) => <input key={label+value} aria-label={label} defaultValue={value} onBlur={e => { const v = e.target.value.trim(); if (v && v!==value) edit(s => fn(s,v)); }}/>;
  const remove = () => confirm('Mover esta cena para as removidas?') && edit(s => { for (const c of s.chapters) { const i = c.scenes.findIndex((x:R) => x.id===scene.id); if (i>=0) s.removed = [{chapterId:c.id,scene:c.scenes.splice(i,1)[0]},...(s.removed ?? [])]; } });
  const up = (chapterId:string,i:number) => edit(s => { const l = s.chapters.find((c:R) => c.id===chapterId).scenes; [l[i-1],l[i]] = [l[i],l[i-1]]; });

  return <main className={'work story'+(focus?' focus':'')}>
    <aside>
      <select aria-label="História" value={story.id} onChange={e => setSid(e.target.value)}>{stories.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
      <button onClick={create}>Nova história</button>
      {rename('Título da história',story.title,(s,v) => { s.title = v; })}
      <small>{all.reduce((n,s) => n+words(s.html),0)} palavras na história</small>
      {story.chapters.map((c:R) => <div key={c.id}>{rename('Título do capítulo',c.title,(s,v) => { s.chapters.find((x:R) => x.id===c.id).title = v; })}
        {c.scenes.map((s:R,i:number) => <div className="item" key={s.id}><button aria-current={s.id===scene?.id?'true':undefined} onClick={() => setScid(s.id)}>{s.title}</button>{i>0 && <button aria-label={`Subir ${s.title}`} onClick={() => up(c.id,i)}>↑</button>}</div>)}
        <button onClick={() => { const n = newScene(c.scenes.length+1); edit(s => { s.chapters.find((x:R) => x.id===c.id).scenes.push(n); }); setScid(n.id); }}>+ Cena</button></div>)}
      <button className="cta" onClick={() => edit(s => { s.chapters.push({id:uid(),title:`Capítulo ${s.chapters.length+1}`,scenes:[]}); })}>Novo capítulo</button>
      {!!story.removed?.length && <details><summary>Cenas removidas</summary>{story.removed.map((r:R) => <button key={r.scene.id} onClick={() => edit(s => { const i = s.removed.findIndex((x:R) => x.scene.id===r.scene.id); if (i<0) return; const [x] = s.removed.splice(i,1); (s.chapters.find((c:R) => c.id===x.chapterId) ?? s.chapters[0]).scenes.push(x.scene); })}>Restaurar {r.scene.title}</button>)}</details>}
    </aside>
    <div>
      {scene ? <><div className="bar">{rename('Título da cena',scene.title,(s,v) => { find(s,scene.id).title = v; })}<button onClick={() => setFocus(!focus)}>{focus?'Sair do foco':'Modo de foco'}</button><button onClick={remove}>Remover cena</button></div>
        <Editor key={scene.id} scene={scene} records={records} save={fn => edit(s => { const x = find(s,scene.id); if (x) fn(x); })}/></> : <p>Adicione uma cena para começar a escrever.</p>}
    </div>
  </main>;
}
