export const themes = {
  dark: {bg:'#0B0D12',side:'#10141C',panel:'#151A24',up:'#1B2230',line:'#293140',text:'#F1F3F8',muted:'#929BAA',ac:'#9B83FF',on:'#140F2B',red:'#E47782'},
  light: {bg:'#F4F5F9',side:'#FFFFFF',panel:'#FFFFFF',up:'#FFFFFF',line:'#D9DCE7',text:'#161A26',muted:'#5B6375',ac:'#5B3FD0',on:'#FFFFFF',red:'#B5313F'}
};
export type Theme = keyof typeof themes;
export const vars = (t: Theme) => Object.entries(themes[t]).map(([k,v]) => `--${k}:${v}`).join(';') + `;color-scheme:${t}`;
