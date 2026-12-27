/* Efeitos de mouse e de rolagem, ligados uma única vez para o app inteiro. */
const off = () => document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const tiltable = '.entries>button,.actions button,.campaign,.filecard', magnetic = '.cta,.dock>button';
export function startMotion() {
  let last:HTMLElement|null = null;
  const reset = () => { if (last) { last.style.removeProperty('transform'); last = null; } };
  addEventListener('pointermove', e => {
    if (e.pointerType!=='mouse' || off()) return reset();
    const el = (e.target as Element).closest?.<HTMLElement>(`${tiltable},${magnetic}`) ?? null;
    if (el!==last) reset();
    if (!el) return;
    const b = el.getBoundingClientRect(), x = (e.clientX-b.left)/b.width, y = (e.clientY-b.top)/b.height;
    el.style.setProperty('--mx',`${x*100}%`); el.style.setProperty('--my',`${y*100}%`);
    el.style.transform = el.matches(tiltable) ? `perspective(700px) rotateX(${(.5-y)*6}deg) rotateY(${(x-.5)*8}deg) translateY(-3px)` : `translate(${(x-.5)*7}px,${(y-.5)*5}px)`;
    last = el;
  });
  document.addEventListener('pointerleave',reset);
  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver(entries => { let n = 0; for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target);
    if (!off()) e.target.animate([{opacity:0,translate:'0 26px',scale:'.97'},{opacity:1,translate:'0 0',scale:'1'}],{duration:520,delay:Math.min(n++,8)*60,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'}); } },{threshold:.08});
  const watch = () => document.querySelectorAll('.entries>button,.actions button,.home section>*,.campaign,.filecard,.chapter,.fighter,.outline section,.book h2,.atlas .row,.field').forEach(el => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
  new MutationObserver(watch).observe(document.body,{childList:true,subtree:true}); watch();
  document.addEventListener('scroll', e => { const el = e.target as HTMLElement; if (!el.classList?.contains('work')) return;
    const max = el.scrollHeight-el.clientHeight; document.documentElement.style.setProperty('--progress',String(max ? el.scrollTop/max : 0));
    el.style.setProperty('--scroll',off() ? '0' : String(Math.min(el.scrollTop,300))); },true);
}
