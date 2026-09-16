const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- preloader (home only, once per session) ----------
const loader = document.getElementById('loader');
let loaderDone = Promise.resolve();
if (loader) {
  let seen = false;
  try { seen = sessionStorage.getItem('rc-loaded') === '1'; } catch (e) {}
  if (seen || reduceMotion) {
    loader.remove();
  } else {
    loaderDone = new Promise(resolve => {
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        loader.classList.add('done');
        try { sessionStorage.setItem('rc-loaded', '1'); } catch (e) {}
        setTimeout(() => { loader.remove(); resolve(); }, 520);
      };
      const t0 = performance.now();
      window.addEventListener('load', () => {
        setTimeout(finish, Math.max(0, 1250 - (performance.now() - t0)));
      });
      setTimeout(finish, 3200); // hard cap in case load stalls
    });
  }
}

// ---------- nav toggle ----------
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
if (toggle && links) {
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links.addEventListener('click', e => { if (e.target.tagName === 'A') links.classList.remove('open'); });
}

// ---------- corner menu dropdown ----------
const menuBtn = document.querySelector('.menu-btn');
const menuDrop = document.querySelector('.menu-drop');
if (menuBtn && menuDrop) {
  const closeMenu = () => { menuDrop.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); };
  menuBtn.addEventListener('click', e => {
    e.stopPropagation();
    const opening = menuDrop.hidden;
    menuDrop.hidden = !opening;
    menuBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
  });
  document.addEventListener('click', e => { if (!e.target.closest('.menu-wrap')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
}

// ---------- mark the current page in the menu ----------
{
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.menu-drop a').forEach(a => {
    const href = a.getAttribute('href');
    if (href && href.toLowerCase() === here) a.setAttribute('aria-current', 'page');
  });
}

// ---------- scroll reveal ----------
function initReveals() {
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(el => io.observe(el));
    // safety: anything already in (or above) the viewport shows immediately,
    // covering anchor jumps and background tabs where IO can lag
    const showVisible = () => reveals.forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight * 0.95) el.classList.add('in');
    });
    showVisible();
    setTimeout(showVisible, 300);
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }
}
loaderDone.then(initReveals);

// ---------- typewriter (hero) ----------
const typed = document.getElementById('typed');
if (typed && matchMedia('(min-width: 768px)').matches) {
  const words = (typed.dataset.words || '').split('|').filter(Boolean);
  if (!words.length) {
    // nothing to cycle, so leave the server-rendered word in place
  } else if (reduceMotion) {
    typed.textContent = words[0];
  } else {
    let w = 0, i = words[0].length, deleting = false;
    const tick = () => {
      const word = words[w];
      if (!deleting) {
        i++;
        typed.textContent = word.slice(0, i);
        if (i >= word.length) { deleting = true; setTimeout(tick, 2300); return; }
        setTimeout(tick, 70);
      } else {
        i--;
        typed.textContent = word.slice(0, i);
        if (i <= 0) { deleting = false; w = (w + 1) % words.length; setTimeout(tick, 380); return; }
        setTimeout(tick, 42);
      }
    };
    loaderDone.then(() => setTimeout(tick, 2400));
  }
}

// ---------- scroll timeline ----------
const tls = document.querySelectorAll('.tl');
if (tls.length) {
  const updateTl = () => {
    const mid = innerHeight * 0.6;
    tls.forEach(tl => {
      const rail = tl.querySelector('.tl-rail');
      const progress = tl.querySelector('.tl-progress');
      if (!rail || !progress) return;
      const r = rail.getBoundingClientRect();
      progress.style.height = Math.max(0, Math.min(mid - r.top, r.height)) + 'px';
      tl.querySelectorAll('.tl-item').forEach(item => {
        const node = item.querySelector('.tl-node');
        if (node && node.getBoundingClientRect().top < mid) item.classList.add('in');
      });
    });
  };
  let tlTicking = false;
  const onTlScroll = () => {
    if (!tlTicking) { requestAnimationFrame(() => { updateTl(); tlTicking = false; }); tlTicking = true; }
  };
  addEventListener('scroll', onTlScroll, { passive: true });
  addEventListener('resize', onTlScroll, { passive: true });
  updateTl();
  setTimeout(updateTl, 400);
}

// ---------- lightbox for zoomable images ----------
const zoomables = document.querySelectorAll('[data-zoom]');
if (zoomables.length) {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.innerHTML = '<button class="lightbox-close" aria-label="Close image">&times;</button><img alt="">';
  document.body.appendChild(box);
  const boxImg = box.querySelector('img');
  const close = () => { box.classList.remove('open'); document.body.style.overflow = ''; };
  zoomables.forEach(el => {
    el.addEventListener('click', () => {
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (!img) return;
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt;
      box.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });
  box.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
