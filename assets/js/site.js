/* Arthanisa Design Studio: site script */

/* ---------- header: hairline appears once the page scrolls ---------- */
const header = document.querySelector('.site-header');
if (header) {
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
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
    vImg.src = img.currentSrc || img.src;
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

  filterButtons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter, true)));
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
