import {useEffect,useRef,useState} from 'react';
import {listVersions,addVersion,type Version} from './history';
type R = Record<string,any>;
const names:R = {name:'Nome',description:'Descrição',summary:'Resumo',content:'Conteúdo',status:'Status',goal:'Objetivo',tags:'Tags',backstory:'História',concept:'Conceito',events:'Acontecimentos',type:'Tipo',date:'Data',fav:'Fixado',pins:'Marcadores',campaignId:'Campanha',climate:'Clima',biome:'Bioma',population:'População',government:'Governo',economy:'Economia',religion:'Religião',culture:'Cultura',history:'História',parentId:'Dentro de',category:'Categoria',size:'Tamanho',threat:'Ameaça',hp:'PV',defense:'Defesa',speed:'Deslocamento',habitat:'Habitat',attributes:'Atributos',attacks:'Ataques',abilities:'Habilidades',resistances:'Resistências',behavior:'Comportamento'};
const show = (v:unknown) => v === undefined || v === '' ? '(vazio)' : typeof v === 'string' ? v : JSON.stringify(v);

export function History({records,close,changed}:{records:R[]; close:()=>void; changed:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [id,setId] = useState(''), [versions,setVersions] = useState<Version[]>([]), [error,setError] = useState('');
  const [tick,setTick] = useState(0);
  useEffect(() => { ref.current?.showModal(); }, []);
  useEffect(() => { setVersions([]); if (id) listVersions(id).then(setVersions).catch(() => setError('Não foi possível ler o histórico.')); }, [id,tick]);
  const current = records.find(r => r.id === id);
  async function restore(v:Version, field:string) {
    try {
      const db = JSON.parse((await NX.load())!);
      const rec = db[v.type].find((r:R) => r.id === id);
      await addVersion(v.type,rec);
      if (v.data[field] === undefined) delete rec[field]; else rec[field] = v.data[field];
      rec.updatedAt = new Date().toISOString();
      await NX.save(JSON.stringify(db));
      changed(); setTick(t => t+1);
    } catch { setError('Não foi possível restaurar. Nada foi alterado.'); }
  }
  return <dialog ref={ref} onClose={close} className="history">
    <header><h2>Histórico de versões</h2><button onClick={() => {ref.current?.close(); close();}}>Fechar</button></header>
    <select aria-label="Registro" value={id} onChange={e => setId(e.target.value)}>
      <option value="">Escolha um registro</option>
      {records.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
    </select>
    {error && <p role="alert">{error}</p>}
    {id && !versions.length && <p>Ainda não há versões anteriores. Elas passam a ser guardadas a cada alteração.</p>}
    {current && versions.map(v => {
      const diff = [...new Set([...Object.keys(v.data),...Object.keys(current)])].filter(f => !['document','image','updatedAt','createdAt','id','k','documentName'].includes(f) && JSON.stringify(v.data[f]) !== JSON.stringify(current[f]));
      return <details key={v.key}><summary>{new Date(v.at).toLocaleString('pt-BR')}: {diff.length} diferença(s)</summary>
        {diff.map(f => <div className="diff" key={f}><b>{names[f] ?? f}</b><del>{show(current[f])}</del><ins>{show(v.data[f])}</ins><button onClick={() => restore(v,f)}>Restaurar campo</button></div>)}
      </details>;
    })}
  </dialog>;
}
