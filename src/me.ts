/* Preferências pessoais, guardadas neste navegador. */
export const read = (k:string, d:string) => { try { return localStorage.getItem('nexus_ui_'+k) ?? d; } catch { return d; } };
export const write = (k:string, v:string) => { try { localStorage.setItem('nexus_ui_'+k,v); } catch {} };
export const accentsMine:Record<string,[string,string]> = {Violeta:['#A78BFA','#5B3FD0'],'Azul arcano':['#8299FF','#2F47B5'],Dourado:['#C8A76B','#73551C'],Esmeralda:['#78B99B','#1F6B4C'],Rubi:['#E58A90','#98303A']};
