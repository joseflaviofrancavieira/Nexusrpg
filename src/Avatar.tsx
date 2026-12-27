export function Avatar({r,big}:{r:{name?:string; portrait?:string; image?:string}; big?:boolean}) {
  const src = [r.portrait,r.image].find(s => String(s).startsWith('data:image/'));
  const hue = [...String(r.name)].reduce((n,c) => n+c.charCodeAt(0)*7,0)%360;
  const cls = 'avatar'+(big?' big':'');
  return src ? <img className={cls} src={src} alt=""/> : <span className={cls} style={{'--hue':hue} as React.CSSProperties} aria-hidden="true">{String(r.name ?? '?').trim().slice(0,1).toUpperCase()}</span>;
}
