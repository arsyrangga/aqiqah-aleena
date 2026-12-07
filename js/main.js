/* =========================================================
   Undangan Tasyakuran Aqiqah — Raisya Aleena Zahra
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Konfigurasi ---------- */
  const CONFIG = {
    title: 'Tasyakuran Aqiqah Raisya Aleena Zahra',
    start: '2026-12-12T13:00:00+07:00',
    end: '2026-12-12T16:00:00+07:00',          // perkiraan, untuk kalender saja
    location: 'Jl. Kemiri Jaya 2 No. 66, RT 03/RW 01, Beji, Depok 16421',
    whatsapp: '6289673494895',                 // nomor tuan rumah untuk RSVP
    music: 'assets/music.mp3'                  // kosongkan ('') untuk mematikan musik
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Nama tamu dari URL: ?to=Nama+Tamu ---------- */
  const guest = new URLSearchParams(location.search).get('to');
  if (guest && guest.trim()) {
    const clean = guest.trim().slice(0, 60);
    $('#guestName').textContent = clean;
    $('#guestBox').hidden = false;
    $('#rsvpName').value = clean;
  }

  /* ---------- Musik (opsional) ---------- */
  const audio = $('#bgm');
  const musicBtn = $('#musicBtn');
  if (CONFIG.music) {
    audio.src = CONFIG.music;
    musicBtn.hidden = false;
    musicBtn.addEventListener('click', () => (audio.paused ? playMusic() : pauseMusic()));
  }
  function playMusic() {
    if (!CONFIG.music) return;
    audio.play().then(() => musicBtn.classList.add('is-playing')).catch(() => {});
  }
  function pauseMusic() {
    audio.pause();
    musicBtn.classList.remove('is-playing');
  }

  /* ---------- Buka undangan ---------- */
  const cover = $('#cover');
  $('#openBtn').addEventListener('click', () => {
    cover.classList.add('is-open');
    document.body.classList.remove('is-locked');
    $('#dock').classList.add('is-visible');
    window.scrollTo({ top: 0 });
    playMusic();
    setTimeout(() => { cover.hidden = true; }, 1200);
  });

  /* ---------- Animasi muncul saat scroll ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => revealObserver.observe(el));

  /* ---------- Navigasi aktif ---------- */
  const navLinks = $$('[data-nav]');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => navObserver.observe(s));

  /* ---------- Hitung mundur ---------- */
  const target = new Date(CONFIG.start).getTime();
  const units = {
    days: $('[data-unit="days"]'),
    hours: $('[data-unit="hours"]'),
    minutes: $('[data-unit="minutes"]'),
    seconds: $('[data-unit="seconds"]')
  };
  const pad = (n) => String(n).padStart(2, '0');
  let timer;
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      clearInterval(timer);
      $('#countdown').hidden = true;
      $('#countdownDone').hidden = false;
      return;
    }
    const s = Math.floor(diff / 1000);
    units.days.textContent = pad(Math.floor(s / 86400));
    units.hours.textContent = pad(Math.floor((s % 86400) / 3600));
    units.minutes.textContent = pad(Math.floor((s % 3600) / 60));
    units.seconds.textContent = pad(s % 60);
  }
  tick();
  timer = setInterval(tick, 1000);

  /* ---------- Simpan ke Google Calendar ---------- */
  const toGCal = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const calUrl = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE',
    text: CONFIG.title,
    dates: toGCal(CONFIG.start) + '/' + toGCal(CONFIG.end),
    details: 'Kediaman Keluarga Bapak Rangga Arsy Prawira. Patokan: depan tiang listrik, sebelah kost-kostan tingkat.',
    location: CONFIG.location
  }).toString();
  $('#calendarBtn').href = calUrl;

  /* ---------- RSVP via WhatsApp ---------- */
  const form = $('#rsvpForm');
  const countField = $('#guestCountField');
  const errorEl = $('#formError');

  form.addEventListener('change', (e) => {
    if (e.target.name === 'attend') {
      countField.classList.toggle('is-hidden', !e.target.value.startsWith('Insya'));
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get('name') || '').toString().trim();
    if (!name) {
      errorEl.hidden = false;
      $('#rsvpName').focus();
      return;
    }
    errorEl.hidden = true;

    const attend = data.get('attend');
    const attending = attend.startsWith('Insya');
    const message = (data.get('message') || '').toString().trim();

    const lines = [
      'Assalamu\'alaikum,',
      '',
      `Saya *${name}* ingin mengonfirmasi undangan ${CONFIG.title}.`,
      '',
      `Kehadiran: ${attend}`
    ];
    if (attending) lines.push(`Jumlah tamu: ${data.get('count')} orang`);
    if (message) lines.push('', `Ucapan & doa:`, message);
    lines.push('', 'Terima kasih.');

    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
    showToast('Membuka WhatsApp…');
  });

  /* ---------- Salin nomor rekening ---------- */
  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
      } catch (err) {
        const tmp = document.createElement('textarea');
        tmp.value = text;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      const label = btn.querySelector('span');
      label.textContent = 'Tersalin';
      showToast('Nomor rekening disalin');
      setTimeout(() => { label.textContent = 'Salin'; }, 2000);
    });
  });

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  let toastTimer;
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 2400);
  }
})();
