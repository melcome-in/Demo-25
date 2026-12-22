/* Ayesha & Zayan · Emerald Willow — interactions */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const EVENT = {
    title: 'Wedding Reception · Ayesha & Zayan',
    start: new Date('2027-02-20T11:30:00+05:30'),
    end: new Date('2027-02-20T15:30:00+05:30'),
    venue: 'Grand Palace Auditorium, Calicut, Kerala, India',
  };

  /* ---------------- opening: hands over ivy, "Open invitation" ---------------- */
  const cover = $('#cover'), openBtn = $('#openBtn');
  const MS = reduce ? 200 : 2300;
  let busy = false, seen = false;

  function revealOnScroll() {
    if (seen || !('IntersectionObserver' in window)) return;
    seen = true;
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    $$('.rv').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('pre'); io.observe(el); }
    });
  }
  function open() {
    if (busy) return;
    busy = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
    cover.classList.add('opening');
    // the lake begins to appear while the camera is still moving in on the hands
    setTimeout(() => { document.body.classList.add('open'); revealOnScroll(); }, MS * .42);
    setTimeout(() => {
      cover.classList.add('gone');
      cover.classList.remove('opening');
      document.body.classList.remove('locked');
      $('#float').classList.add('on');
      busy = false;
    }, MS);
  }
  function replay() {
    if (busy) return;
    $('#float').classList.remove('on');
    cover.classList.remove('gone');
    document.body.classList.add('locked');
    document.body.classList.remove('open');
    openBtn.focus({ preventScroll: true });
  }
  openBtn.addEventListener('click', open);
  $('#replay').addEventListener('click', replay);

  /* ---------------- background music ---------------- */
  // Starts from the "Open invitation" tap (browsers block sound before that).
  const music = $('#music'), musicBtn = $('#musicBtn');
  let wanted = true, resumeOnReturn = false;   // wanted: false once the visitor pauses it

  function showMusic() {
    const on = !music.paused;
    musicBtn.classList.toggle('playing', on);
    musicBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
    musicBtn.title = on ? 'Pause music' : 'Play music';
  }
  function playMusic() {
    const p = music.play();
    if (p) p.catch(showMusic);   // blocked or file missing: the button stays on "play"
  }
  music.addEventListener('play', showMusic);
  music.addEventListener('pause', showMusic);
  openBtn.addEventListener('click', () => {
    musicBtn.classList.add('on');
    if (wanted && music.paused) playMusic();
  });
  musicBtn.addEventListener('click', () => {
    wanted = music.paused;
    if (wanted) playMusic(); else music.pause();
  });
  // hush when the visitor switches app or tab, carry on when they return
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resumeOnReturn = !music.paused; music.pause(); }
    else if (resumeOnReturn && wanted) playMusic();
  });

  /* ---------------- countdown ---------------- */
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    const diff = Math.floor((EVENT.start.getTime() - Date.now()) / 1000);
    if (diff < 0) {
      $('#cdLab').textContent = 'Happily married';
      $('#cdHead').textContent = 'Together for';
    }
    let s = Math.abs(diff);
    $('#cd').textContent = Math.floor(s / 86400); s %= 86400;
    $('#ch').textContent = pad(Math.floor(s / 3600)); s %= 3600;
    $('#cm').textContent = pad(Math.floor(s / 60));
    $('#cs').textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------------- calendar (February 2027) ---------------- */
  (function calendar() {
    const y = 2027, m = 1, day = 20;
    $('#mo').innerHTML = 'February<small>2027</small>';
    let html = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<div class="h">${d}</div>`).join('');
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    for (let i = 0; i < first; i++) html += '<div></div>';
    for (let d = 1; d <= days; d++) html += `<div class="d${d === day ? ' on' : ''}"${d === day ? ' aria-label="20 February 2027, the wedding day"' : ''}>${d}</div>`;
    $('#grid').innerHTML = html;

    const fmt = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(EVENT.title) +
      '&dates=' + fmt(EVENT.start) + '/' + fmt(EVENT.end) +
      '&details=' + encodeURIComponent('Join us for the wedding reception of Ayesha & Zayan. #AyeshaAndZayan') +
      '&location=' + encodeURIComponent(EVENT.venue);
    $('#saveDate').href = url;
  })();

  /* ---------------- RSVP ---------------- */
  const yes = $('#yes'), no = $('#no'), nameIn = $('#rName'), err = $('#nameErr'), toast = $('#toast');
  $('#openR').addEventListener('click', () => {
    $('#rsvp').classList.add('open');
    $('#openR').hidden = true;
    nameIn.focus({ preventScroll: true });
  });
  function setAttending(v) {
    yes.setAttribute('aria-pressed', String(v));
    no.setAttribute('aria-pressed', String(!v));
    $('#cntWrap').hidden = !v;
    toast.textContent = '';
  }
  yes.addEventListener('click', () => setAttending(true));
  no.addEventListener('click', () => setAttending(false));
  nameIn.addEventListener('input', () => { nameIn.removeAttribute('aria-invalid'); err.textContent = ''; });
  $('#rsvp').addEventListener('submit', e => {
    e.preventDefault();
    const name = nameIn.value.trim().replace(/\s+/g, ' ');
    let msg = '';
    if (!name) msg = 'Please add your name.';
    else if (name.length < 2) msg = 'Please enter your full name.';
    else if (!/^[\p{L} .'-]+$/u.test(name)) msg = 'Please use letters only.';
    if (msg) {
      nameIn.setAttribute('aria-invalid', 'true');
      err.textContent = msg;
      toast.textContent = '';
      nameIn.focus();
      return;
    }
    const attending = yes.getAttribute('aria-pressed') === 'true';
    const reply = { name, attending, guests: attending ? Number($('#rCount').value) : 0, at: new Date().toISOString() };
    try {
      const all = JSON.parse(localStorage.getItem('m5-rsvp') || '[]');
      all.push(reply);
      localStorage.setItem('m5-rsvp', JSON.stringify(all));
    } catch (_) { /* storage unavailable */ }
    toast.textContent = attending
      ? `Thank you, ${name}. We look forward to seeing ${reply.guests > 1 ? 'you all' : 'you'} there.`
      : `Thank you, ${name}. You'll be missed.`;
  });

  /* ---------------- gallery lightbox ---------------- */
  const shots = $$('.gal img');
  const lb = $('#lb'), lbImg = $('#lbImg');
  let cur = 0, lastFocus = null;
  function show(i) {
    cur = (i + shots.length) % shots.length;
    lbImg.style.opacity = 0;
    setTimeout(() => {
      lbImg.src = shots[cur].currentSrc || shots[cur].src;
      lbImg.alt = shots[cur].alt;
      lbImg.style.opacity = 1;
    }, 120);
    $('#lbCount').textContent = `${cur + 1} / ${shots.length}`;
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    lb.hidden = false;
    show(i);
    requestAnimationFrame(() => lb.classList.add('show'));
    document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  }
  function closeLb() {
    lb.classList.remove('show');
    document.body.style.overflow = '';
    setTimeout(() => { lb.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $$('.gal button').forEach(b => b.addEventListener('click', () => openLb(Number(b.dataset.i))));
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', () => show(cur - 1));
  $('#lbNext').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------------- floating RSVP: hide over the RSVP card & footer ---------------- */
  if ('IntersectionObserver' in window) {
    const fl = $('#float');
    const seen = new Set();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      fl.classList.toggle('hide', seen.size > 0);
    }, { threshold: 0.25 });
    io.observe($('#rsvpSec'));
    io.observe($('.end'));
    io.observe($('.hero .btn'));
    io.observe($('.hero .nm'));
  }

})();
