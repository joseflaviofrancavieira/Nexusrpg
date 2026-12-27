/* Fórmulas: números, campos, dados (NdM), + - * /, parênteses, min, max, floor, ceil. Sem eval. */
export function evaluate(src:string, lookup:(name:string)=>number, log:string[] = []): number {
  const t = src.toLowerCase().match(/\d*d\d+|\d+(?:\.\d+)?|[a-z_][a-z0-9_]*|\S/g) ?? [];
  let i = 0;
  const eat = (x:string) => { if (t[i++] !== x) throw new Error(`Esperava "${x}"`); };
  const fns: Record<string,(...n:number[])=>number> = {min:Math.min,max:Math.max,floor:Math.floor,ceil:Math.ceil};
  const atom = (): number => {
    const x = t[i++];
    if (x === undefined) throw new Error('Fórmula incompleta');
    if (x === '-') return -atom();
    if (x === '(') { const v = sum(); eat(')'); return v; }
    const dice = x.match(/^(\d*)d(\d+)$/);
    if (dice) {
      const n = +(dice[1] || 1), m = +dice[2];
      if (n < 1 || n > 100 || m < 2) throw new Error(`Dado inválido: ${x}`);
      const r = Array.from({length:n}, () => 1 + Math.floor(Math.random()*m));
      log.push(`${x}: [${r.join(', ')}]`); return r.reduce((a,b) => a+b, 0);
    }
    if (/^\d/.test(x)) return +x;
    if (Object.hasOwn(fns,x)) { eat('('); const args = [sum()]; while (t[i] === ',') { i++; args.push(sum()); } eat(')'); return fns[x](...args); }
    if (/^[a-z_]/.test(x)) { const v = lookup(x); log.push(`${x} = ${v}`); return v; }
    throw new Error(`Símbolo inesperado: ${x}`);
  };
  const product = () => { let v = atom(); while (t[i]==='*' || t[i]==='/') { const op = t[i++], b = atom(); if (op==='/' && !b) throw new Error('Divisão por zero'); v = op==='*' ? v*b : v/b; } return v; };
  const sum = (): number => { let v = product(); while (t[i]==='+' || t[i]==='-') v = t[i++]==='+' ? v+product() : v-product(); return v; };
  const result = sum();
  if (i < t.length) throw new Error(`Símbolo inesperado: ${t[i]}`);
  return result;
}
type Field = {key:string; type:string; value?:string; formula?:string};
export function valueOf(fields:Field[], key:string, seen:string[] = []): number {
  const f = fields.find(x => x.key===key);
  if (!f) throw new Error(`Campo desconhecido: ${key}`);
  if (seen.includes(key)) throw new Error(`Dependência circular: ${[...seen,key].join(' → ')}`);
  if (f.type==='Fórmula') return evaluate(f.formula ?? '', k => valueOf(fields,k,[...seen,key]));
  if (f.type==='Marcação') return f.value ? 1 : 0;
  if (f.type!=='Número') throw new Error(`${key} não é numérico`);
  return Number(f.value) || 0;
}
