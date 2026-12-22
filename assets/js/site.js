/* Arthanisa Design Studio: site script */

/* ---------- header: hairline appears once the page scrolls ---------- */
const header = document.querySelector('.site-header');
if (header) {
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- scroll: progress line, photo band and hero depth ----------
   One rAF-throttled scroll handler drives everything that follows the
   scroll position, so it stays smooth on phones. */
const progress = document.querySelector('.progress');
const band = document.querySelector('.photo-band');
const bandImg = band && band.querySelector('img');
const hero = document.querySelector('.hero');
const layers = hero ? [...hero.querySelectorAll('.layer')] : [];
let pointer = { x: 0, y: 0 };
let ticking = false;

const setLayers = (scrollLift) => {
  layers.forEach((l) => {
    const d = Number(l.dataset.depth || 0);
    const x = pointer.x * d;
    const y = pointer.y * d - scrollLift * d * 0.06;
    l.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  });
};

const onFrame = () => {
  ticking = false;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
  if (reduceMotion) return;
  if (bandImg) {
    const r = band.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) {
      // image is 118% of the band's height; drift it through the spare 18%
      const t = (r.top + r.height) / (window.innerHeight + r.height); // 1 -> 0 as it passes
      bandImg.style.setProperty('--shift', `${(-(1 - t) * r.height * 0.18).toFixed(1)}px`);
    }
  }
  if (layers.length && y < window.innerHeight) setLayers(y);
};
const requestFrame = () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } };
window.addEventListener('scroll', requestFrame, { passive: true });
window.addEventListener('resize', requestFrame);
requestFrame();

// the hero drawing leans toward the pointer: annotations move most,
// the mark a little, the dimension line least
if (hero && layers.length && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    pointer = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
    setLayers(window.scrollY);
  });
  hero.addEventListener('pointerleave', () => { pointer = { x: 0, y: 0 }; setLayers(window.scrollY); });
}

/* ---------- stages: tabs along the dimension line ---------- */
const stageTabs = [...document.querySelectorAll('.stage[role="tab"]')];
if (stageTabs.length) {
  const list = stageTabs[0].closest('.stages');
  const select = (i, focus) => {
    stageTabs.forEach((t, j) => {
      const on = i === j;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (on && panel.hidden) {
        panel.hidden = false;
        panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering');
      } else if (!on) panel.hidden = true;
    });
    // fill the line to the middle of the chosen stage's column
    list.style.setProperty('--progress', `${((i + 0.5) / stageTabs.length) * 100}%`);
    if (focus) stageTabs[i].focus();
  };
  stageTabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      const n = stageTabs.length;
      if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % n, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); select((i - 1 + n) % n, true); }
      if (e.key === 'Home') { e.preventDefault(); select(0, true); }
      if (e.key === 'End') { e.preventDefault(); select(n - 1, true); }
    });
  });
  select(0);
}

/* ---------- mobile menu ---------- */
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('#site-nav');
if (toggle && nav) {
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && e.target !== toggle) setOpen(false);
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', () => setOpen(false));
}

/* ---------- photo slots ----------
   Each slot names the file it expects. If the file is there the photo
   fades in and (for project photos) becomes clickable; if not, the
   crossed placeholder box with the file name stays. */
document.querySelectorAll('.slot img').forEach((img) => {
  const slot = img.closest('.slot');
  const ok = () => {
    slot.classList.add('is-loaded');
    if (slot.tagName === 'BUTTON') slot.disabled = false;
  };
  const missing = () => slot.classList.add('is-missing');
  if (img.complete && img.currentSrc) {
    if (img.naturalWidth) ok(); else missing();
  } else {
    img.addEventListener('load', ok, { once: true });
    img.addEventListener('error', missing, { once: true });
  }
});

/* ---------- project hover previews ----------
   Hovering a small photo shows it in the large frame; leaving the card
   puts the first photo back. */
if (window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.project__media').forEach((media) => {
    const mainImg = media.querySelector('.shot--main img');
    if (!mainImg) return;
    const original = mainImg.getAttribute('src');
    mainImg.dataset.original = original; // the viewer always opens the real first photo
    const swap = (src) => {
      if (mainImg.getAttribute('src') === src) return;
      mainImg.src = src;
      mainImg.classList.remove('is-preview'); void mainImg.offsetWidth; mainImg.classList.add('is-preview');
    };
    media.querySelectorAll('.shot:not(.shot--main)').forEach((shot) => {
      shot.addEventListener('pointerenter', () => {
        if (shot.classList.contains('is-loaded') && media.querySelector('.shot--main').classList.contains('is-loaded')) {
          swap(shot.querySelector('img').getAttribute('src'));
        }
      });
    });
    media.addEventListener('pointerleave', () => swap(original));
  });
}

/* ---------- photo viewer (projects.html) ---------- */
const viewer = document.querySelector('#viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const vImg = viewer.querySelector('#viewer-img');
  const vCap = viewer.querySelector('#viewer-caption');
  const vCount = viewer.querySelector('#viewer-count');
  const prev = viewer.querySelector('[data-viewer="prev"]');
  const next = viewer.querySelector('[data-viewer="next"]');
  let photos = [];
  let index = 0;
  let opener = null;

  const show = (i) => {
    index = (i + photos.length) % photos.length;
    const img = photos[index];
    vImg.src = img.dataset.original || img.currentSrc || img.src;
    vImg.alt = img.alt;
    vCount.textContent = `${index + 1} of ${photos.length}`;
    prev.disabled = next.disabled = photos.length < 2;
  };

  document.querySelectorAll('.project__media').forEach((media) => {
    media.addEventListener('click', (e) => {
      const shot = e.target.closest('button.slot');
      if (!shot || shot.disabled) return;
      photos = [...media.querySelectorAll('.slot.is-loaded img')];
      vCap.textContent = media.dataset.gallery || '';
      opener = shot;
      show(photos.indexOf(shot.querySelector('img')));
      viewer.showModal();
    });
  });

  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  viewer.querySelector('[data-viewer="close"]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  // a click on the dark area around the photo closes the viewer
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer || e.target.classList.contains('viewer__stage')) viewer.close();
  });
  viewer.addEventListener('close', () => { if (opener) opener.focus(); });
}

/* ---------- project filters (projects.html) ---------- */
const filterButtons = document.querySelectorAll('.filter');
if (filterButtons.length) {
  const rows = document.querySelectorAll('.project');
  const empty = document.querySelector('#projects-empty');

  // counts come from the cards themselves, so adding a project needs no other edit
  filterButtons.forEach((b) => {
    const f = b.dataset.filter;
    const n = f === 'all' ? rows.length : [...rows].filter((r) => r.dataset.cat === f).length;
    const c = b.querySelector('.count');
    if (c) c.textContent = n;
  });

  const apply = (filter, updateUrl) => {
    let shown = 0;
    rows.forEach((r) => {
      const match = filter === 'all' || r.dataset.cat === filter;
      r.hidden = !match;
      if (match) shown++;
    });
    if (empty) empty.hidden = shown > 0;
    filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    if (updateUrl) {
      const url = filter === 'all' ? location.pathname : `${location.pathname}?filter=${filter}`;
      history.replaceState(null, '', url);
    }
  };

  // cards glide to their new places when the filter changes, where the
  // browser supports view transitions
  rows.forEach((r) => { r.style.viewTransitionName = `project-${r.id}`; });
  const applySmooth = (filter) => {
    if (document.startViewTransition && !reduceMotion) {
      document.startViewTransition(() => apply(filter, true));
    } else apply(filter, true);
  };
  filterButtons.forEach((b) => b.addEventListener('click', () => applySmooth(b.dataset.filter)));
  const requested = new URLSearchParams(location.search).get('filter');
  const valid = [...filterButtons].some((b) => b.dataset.filter === requested);
  apply(valid ? requested : 'all', false);
}

/* ---------- enquiry form (contact.html) ----------
   Sends through Web3Forms. If the key is missing or the request fails,
   the visitor is told to email or call instead; nothing fakes success,
   and what they typed is kept so they can try again. */
const form = document.querySelector('#contact-form');
if (form) {
  const status = document.querySelector('#form-status');
  const button = form.querySelector('button[type="submit"]');
  const key = (form.querySelector('input[name="access_key"]') || {}).value || '';
  const connected = key.trim().length > 10 && !/^PASTE-/i.test(key);

  const FALLBACK = 'Email <a href="mailto:studio@arthanisa.com">studio@arthanisa.com</a> ' +
    'or call <a href="tel:+919769619011">+91 97696 19011</a>.';

  const say = (html, isError) => {
    status.innerHTML = html;
    status.classList.toggle('form-status--error', !!isError);
    status.hidden = false;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    if (!connected) { say('This form isn&rsquo;t connected yet. ' + FALLBACK, true); return; }

    const data = new FormData(form);
    const who = String(data.get('Full Name') || 'Website visitor').trim();
    const type = String(data.get('Project Type') || '').trim();
    data.set('subject', `Enquiry${type ? ': ' + type : ''} from ${who}`);
    const from = String(data.get('Email Address') || '').trim();
    if (from) data.set('replyto', from);

    const label = button.textContent;
    button.textContent = 'Sending…';
    button.disabled = true;
    say('Sending your enquiry…');

    try {
      const r = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
      if (!r.ok) throw new Error('Web3Forms ' + r.status);
      say('Enquiry sent. The studio will reply within two working days.');
      form.reset();
    } catch (err) {
      console.error('Enquiry failed:', err);
      say('Your enquiry didn&rsquo;t send. Try again, or ' + FALLBACK.charAt(0).toLowerCase() + FALLBACK.slice(1), true);
    } finally {
      button.textContent = label;
      button.disabled = false;
    }
  });
}

/* ---------- footer year ---------- */
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
