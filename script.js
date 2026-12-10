(() => {
  const $ = (s) => document.querySelector(s);
  const body = document.body;
  const env = $('#env');
  const seal = $('#seal');
  const cardInner = $('#cardInner');
  const cardFinal = $('#cardFinal');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));

  // ---------- Opening sequence ----------
  let opening = false;
  async function openCard() {
    if (opening) return;
    opening = true;
    startMusic();
    body.classList.add('is-opening');

    env.classList.add('s-seal');           // seal pops
    await wait(380);
    env.classList.add('s-flap');           // flap swings open
    await wait(650);
    env.classList.add('s-rise');           // card slides up
    await wait(1050);

    // FLIP: fly the card from the envelope to its final spot
    const from = cardInner.getBoundingClientRect();
    body.classList.add('is-open');         // lays out final spot (env hidden)
    const to = cardFinal.getBoundingClientRect();
    body.classList.remove('is-open');

    const fly = cardInner.cloneNode();
    fly.className = 'flying';
    Object.assign(fly.style, { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px' });
    document.body.appendChild(fly);
    cardInner.style.visibility = 'hidden';
    env.classList.add('s-gone');

    const dx = from.left - to.left, dy = from.top - to.top, s = from.width / to.width;
    const anim = fly.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${s})`, transformOrigin: '0 0' },
        { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 30}px) scale(${(s + 1) / 2}) rotate(-2deg)`, transformOrigin: '0 0', offset: 0.5 },
        { transform: 'none', transformOrigin: '0 0' },
      ],
      { duration: reduce ? 1 : 1100, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'forwards' }
    );
    burstPetals();
    await anim.finished;

    body.classList.add('is-open');
    body.classList.remove('is-closed', 'is-opening');
    fly.remove();
    observeReveals();
  }
  seal.addEventListener('click', openCard);
  env.addEventListener('click', (e) => { if (e.target !== seal) openCard(); });

  // Replay
  $('#replay').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    body.classList.remove('is-open');
    body.classList.add('is-closed');
    env.className = 'env';
    cardInner.style.visibility = '';
    document.querySelectorAll('.reveal').forEach((el) => el.classList.remove('in'));
    opening = false;
  });

  // ---------- Petals ----------
  const petals = $('#petals');
  const colors = ['#e8b9b5', '#f1cfc9', '#f6e1dc', '#d9a7a1', '#cfd9c8'];
  function burstPetals(n = 26) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'petal';
      const size = 8 + Math.random() * 10;
      p.style.left = Math.random() * 100 + 'vw';
      p.style.width = size + 'px';
      p.style.height = size * 0.8 + 'px';
      p.style.background = colors[(Math.random() * colors.length) | 0];
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      p.style.animationDuration = 4 + Math.random() * 4 + 's';
      p.style.animationDelay = Math.random() * 1.6 + 's';
      p.addEventListener('animationend', () => p.remove());
      petals.appendChild(p);
    }
  }

  // ---------- Reveal on scroll ----------
  let io;
  function observeReveals() {
    io ??= new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }),
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
    );
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
  }

  // ---------- Countdown ----------
  const EVENT_START = new Date('2027-01-09T10:00:00+07:00');
  const EVENT_END = new Date('2027-01-09T17:00:00+07:00');
  const cd = $('#countdown');
  const cells = Object.fromEntries([...cd.querySelectorAll('b')].map((b) => [b.dataset.k, b]));
  function tick() {
    let ms = EVENT_START - Date.now();
    if (ms <= 0) {
      cd.innerHTML = Date.now() < EVENT_END
        ? '<p style="grid-column:1/-1">วันนี้คือวันงาน 🤍</p>'
        : '<p style="grid-column:1/-1">ขอบคุณทุกท่านที่มาร่วมงาน 🤍</p>';
      return;
    }
    const s = Math.floor(ms / 1000);
    cells.d.textContent = Math.floor(s / 86400);
    cells.h.textContent = String(Math.floor((s % 86400) / 3600)).padStart(2, '0');
    cells.m.textContent = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    cells.s.textContent = String(s % 60).padStart(2, '0');
    setTimeout(tick, 1000);
  }
  tick();

  // ---------- Nasheed (YouTube, from 0:30) ----------
  const VIDEO_ID = 'c30JD23wAsw';
  const START_AT = 30;
  const musicBtn = $('#music');
  let player, ready = false, wantPlay = false, playing = false;

  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player('ytPlayer', {
      videoId: VIDEO_ID,
      playerVars: { start: START_AT, controls: 0, disablekb: 1, playsinline: 1, rel: 0 },
      events: {
        onReady: () => { ready = true; player.setVolume(70); if (wantPlay) player.playVideo(); },
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.PLAYING) setPlaying(true);
          if (e.data === YT.PlayerState.PAUSED) setPlaying(false);
          if (e.data === YT.PlayerState.ENDED) { player.seekTo(START_AT, true); player.playVideo(); } // loop
        },
      },
    });
  };

  function setPlaying(on) {
    playing = on;
    musicBtn.setAttribute('aria-pressed', String(on));
    musicBtn.setAttribute('aria-label', on ? 'ปิดเสียงอนาชีด / Mute nasheed' : 'เปิดเสียงอนาชีด / Play nasheed');
  }

  function startMusic() {
    musicBtn.classList.add('show');
    wantPlay = true;
    if (ready && !playing) player.playVideo();
  }

  musicBtn.addEventListener('click', () => {
    if (!ready) { wantPlay = !wantPlay; setPlaying(wantPlay); return; }
    if (playing) { wantPlay = false; player.pauseVideo(); }
    else { wantPlay = true; player.playVideo(); }
  });

})();
