(() => {
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const d = document;

  // açılış
  const ac = d.querySelector('.acilis,.ic-acilis');
  requestAnimationFrame(() => setTimeout(() => ac && ac.classList.add('hazir'), 60));

  // üst çubuk: kaydırınca dolar, aşağı inerken gizlenir
  const ust = d.querySelector('.ust');
  let son = 0, bekle = false;
  const ustGuncel = () => {
    const y = scrollY;
    ust.classList.toggle('dolu', y > 40);
    ust.classList.toggle('gizli', y > 400 && y > son + 4);
    if (y < son - 4) ust.classList.remove('gizli');
    son = y; bekle = false;
  };
  addEventListener('scroll', () => { if (!bekle) { bekle = true; requestAnimationFrame(ustGuncel); } }, { passive: true });
  ustGuncel();

  // mobil menü
  const mm = d.querySelector('.mobil-menu');
  d.querySelectorAll('[data-menu]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.menu === 'ac';
    mm.classList.toggle('acik', a); d.body.style.overflow = a ? 'hidden' : '';
  }));

  // ortaya çıkma
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('gorunur'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  d.querySelectorAll('.gir,[data-gor]').forEach(el => io.observe(el));

  // iki tonlu başlıklar: kaydırdıkça kelimeler koyulaşır
  const tonlar = [...d.querySelectorAll('.iki-ton')];
  tonlar.forEach(h => {
    const metin = h.textContent.trim().split(/\s+/);
    h.innerHTML = metin.map(w => `<span class="k">${w}</span>`).join(' ');
  });
  const tonGuncel = () => {
    const vh = innerHeight;
    tonlar.forEach(h => {
      const r = h.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const ks = h.querySelectorAll('.k');
      const p = Math.min(1, Math.max(0, (vh * .88 - r.top) / (vh * .42)));
      const n = Math.round(p * ks.length);
      ks.forEach((k, i) => k.classList.toggle('on', i < n));
    });
  };
  if (az) tonlar.forEach(h => h.querySelectorAll('.k').forEach(k => k.classList.add('on')));
  else { addEventListener('scroll', () => requestAnimationFrame(tonGuncel), { passive: true }); tonGuncel(); }

  // sayaçlar
  const sio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; sio.unobserve(e.target);
    const el = e.target, hedef = +el.dataset.say, t0 = performance.now(), sure = 1400;
    if (az) return;
    const adim = t => {
      const p = Math.min(1, (t - t0) / sure), q = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(hedef * q) + (el.dataset.son || '');
      if (p < 1) requestAnimationFrame(adim);
    };
    requestAnimationFrame(adim);
  }), { threshold: .6 });
  d.querySelectorAll('[data-say]').forEach(el => sio.observe(el));

  // videolar: görünmüyorsa durur
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target; if (v.dataset.elle === '1') return;
    if (e.isIntersecting) { const p = v.play(); p && p.catch(() => {}); } else v.pause();
  }), { threshold: .05 });
  d.querySelectorAll('video[data-oto]').forEach(v => { v.muted = true; vio.observe(v); });
  d.querySelectorAll('[data-dur]').forEach(b => b.addEventListener('click', () => {
    const v = d.querySelector(b.dataset.dur);
    if (v.paused) { v.dataset.elle = '0'; v.play(); b.innerHTML = b.dataset.ikonDur; }
    else { v.dataset.elle = '1'; v.pause(); b.innerHTML = b.dataset.ikonOyna; }
  }));

  // kaydırıcı
  d.querySelectorAll('.kaydirici').forEach(k => {
    const s = [...k.querySelectorAll('.slayt')], n = k.querySelectorAll('.kd-n i'), bar = k.querySelector('.kd-sure');
    let i = 0, zam;
    const git = j => {
      s[i].classList.remove('aktif'); n[i].classList.remove('on');
      const vEski = s[i].querySelector('video'); vEski && vEski.pause();
      i = (j + s.length) % s.length;
      s[i].classList.add('aktif'); n[i].classList.add('on');
      const v = s[i].querySelector('video'); if (v) { v.currentTime = 0; const p = v.play(); p && p.catch(() => {}); }
      if (bar && !az) { bar.style.transition = 'none'; bar.style.width = '0'; bar.offsetWidth; bar.style.transition = 'width 7s linear'; bar.style.width = '100%'; }
      clearTimeout(zam); zam = setTimeout(() => git(i + 1), 7000);
    };
    k.querySelector('.ileri').addEventListener('click', () => git(i + 1));
    k.querySelector('.geri').addEventListener('click', () => git(i - 1));
    n.forEach((x, j) => x.addEventListener('click', () => git(j)));
    const kio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { git(i); } else clearTimeout(zam);
    }), { threshold: .3 });
    kio.observe(k);
  });

  // SSS: aynı anda bir tane açık
  d.querySelectorAll('.sss details').forEach(x => x.addEventListener('toggle', () => {
    if (x.open) d.querySelectorAll('.sss details').forEach(y => y !== x && (y.open = false));
  }));

  // iletişim formu → e-posta
  const f = d.querySelector('form[data-eposta]');
  f && f.addEventListener('submit', e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f));
    const konu = encodeURIComponent('Web sitesi: ' + (v.ad || '') + ' ' + (v.soyad || ''));
    const govde = encodeURIComponent(Object.entries(v).map(([a, b]) => a + ': ' + b).join('\n'));
    location.href = `mailto:${f.dataset.eposta}?subject=${konu}&body=${govde}`;
  });
})();
