(() => {
  const root = document.documentElement;
  const ko = root.lang === 'ko';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.navlinks');
  if (menu && nav) {
    const close = () => { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); };
    menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; nav.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', String(open)); });
    nav.addEventListener('click', event => { if (event.target.closest('a')) close(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { close(); menu.focus(); } });
  }
  // Store links say where the visit came from (?from=instagram etc., otherwise the homepage). Nothing is stored or sent elsewhere.
  const given = new URLSearchParams(location.search).get('from') || '';
  const from = /^[a-z]{2,20}$/.test(given) ? given : '';
  document.querySelectorAll('a[href^="https://play.google.com/store/apps/details?id="]').forEach(link => {
    link.href += '&referrer=' + encodeURIComponent(`utm_source=${from || 'homepage'}&utm_medium=homepage`);
  });
  if (from) document.querySelectorAll('a[href^="/"]').forEach(link => {
    const url = new URL(link.href); url.searchParams.set('from', from); link.setAttribute('href', url.pathname + url.search + url.hash);
  });
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.app-card[data-category]')];
  function filter(value) {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === value)));
    cards.forEach(card => { card.hidden = value !== 'all' && card.dataset.category !== value; });
  }
  buttons.forEach(button => button.addEventListener('click', () => filter(button.dataset.filter)));
  if (buttons.length && new URLSearchParams(location.search).get('filter') === 'game') filter('game');
  const hero = document.querySelector('.hero');
  if (!hero) return;
  root.classList.add('js');
  // Slide order comes from data-slide in the HTML; change this constant for the cycle time.
  const DURATION = 5000;
  const slides = [...hero.querySelectorAll('[data-slide]')];
  const track = hero.querySelector('.carousel-track');
  const previews = [...track.querySelectorAll('[data-select]')];
  const toggle = hero.querySelector('.toggle');
  const count = hero.querySelector('.count');
  const progress = hero.querySelector('.progress span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, elapsed = 0, last = null, hover = false, playing = !reduced.matches, focusPaused = false;
  function setToggle() { const running = playing && !focusPaused; toggle.textContent = running ? 'Ⅱ' : '▶'; toggle.setAttribute('aria-pressed', String(!running)); toggle.setAttribute('aria-label', running ? (ko ? '자동 재생 정지' : 'Pause autoplay') : (ko ? '자동 재생 시작' : 'Play autoplay')); }
  function render(index) {
    current = (index + slides.length) % slides.length; elapsed = 0; last = null;
    slides.forEach((slide, i) => { slide.classList.toggle('is-active', i === current); slide.hidden = i !== current; });
    // Move the next items first while keeping all cards in the DOM.
    for (let offset = 1; offset <= previews.length; offset++) {
      const index = (current + offset) % previews.length;
      track.append(previews.find(card => Number(card.dataset.select) === index));
    }
    if (!reduced.matches && track.animate) {
      track.getAnimations().forEach(animation => animation.cancel());
      track.animate([{transform:'translateX(20px)',opacity:.7},{transform:'translateX(0)',opacity:1}], {duration:350,easing:'ease-out'});
    }
    hero.dataset.theme = String(current); count.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    progress.style.width = '0%';
  }
  hero.querySelector('.prev').addEventListener('click', () => render(current - 1));
  hero.querySelector('.next').addEventListener('click', () => render(current + 1));
  previews.forEach(card => card.addEventListener('click', () => render(Number(card.dataset.select))));
  toggle.addEventListener('click', () => { if (focusPaused) { focusPaused = false; playing = true; } else playing = !playing; last = null; setToggle(); });
  hero.addEventListener('mouseenter', () => { hover = true; last = null; });
  hero.addEventListener('mouseleave', () => { hover = false; last = null; });
  hero.addEventListener('focusin', event => { if (!hero.contains(event.relatedTarget) && event.target.matches(':focus-visible')) { focusPaused = true; last = null; setToggle(); } });
  document.addEventListener('visibilitychange', () => { last = null; });
  let touch = null;
  track.addEventListener('touchstart', event => { const t = event.touches[0]; touch = {x:t.clientX,y:t.clientY}; }, {passive:true});
  track.addEventListener('touchend', event => { if (!touch) return; const t = event.changedTouches[0], dx = t.clientX-touch.x, dy = t.clientY-touch.y; if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.3) render(current + (dx<0 ? 1 : -1)); touch = null; }, {passive:true});
  function tick(now) { if (playing && !focusPaused && !hover && !document.hidden) { if (last !== null) elapsed += Math.min(now-last, 100); if (elapsed >= DURATION) render(current+1); progress.style.width = `${Math.min(100, elapsed/DURATION*100)}%`; last=now; } else last=null; requestAnimationFrame(tick); }
  render(0); setToggle(); requestAnimationFrame(tick);
})();
