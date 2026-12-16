(() => {
  const sticky = document.querySelector('.sticky');
  const fv = document.querySelector('.btn-fv');
  const cta = document.querySelector('#cta');
  let fvVisible = true;
  let ctaVisible = false;
  const last = document.querySelector('#last');
  let lastVisible = false;

  const update = () => {
    const show = !fvVisible && !ctaVisible && !lastVisible;
    sticky.classList.toggle('is-show', show);
    sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
    sticky.tabIndex = show ? 0 : -1;
  };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { fvVisible = e.isIntersecting; update(); }).observe(fv);
    new IntersectionObserver(([e]) => { ctaVisible = e.isIntersecting; update(); }, { rootMargin: '0px 0px -20% 0px' }).observe(cta);
    if (last) new IntersectionObserver(([e]) => { lastVisible = e.isIntersecting; update(); }, { rootMargin: '0px 0px -35% 0px' }).observe(last);

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.fade').forEach((el) => io.observe(el));

    // 吹き出し：画面に入ったものから1つずつ出す
    const bio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); bio.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -15% 0px' });
    document.documentElement.classList.add('js-bubbles');
    document.querySelectorAll('.bubbles li').forEach((el) => bio.observe(el));

    // 講師：写真と文字を少しずつフェードイン
    const th = document.querySelector('.teacher-hero');
    if (th && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('js-teacher');
      const tio = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { th.classList.add('is-in'); tio.disconnect(); }
      }, { threshold: 0.2 });
      tio.observe(th);
    }
  } else {
    document.querySelectorAll('.fade').forEach((el) => el.classList.add('is-in'));
  }

  // AFTER：スクロールに合わせて線を伸ばし、届いた番号を点灯
  const flow = document.querySelector('.flow');
  if (flow) {
    document.documentElement.classList.add('js-flow');
    const items = [...flow.querySelectorAll('li')];
    let ticking = false;
    const draw = () => {
      ticking = false;
      const r = flow.getBoundingClientRect();
      const top = r.top + 16, len = r.height - 32;
      const reach = window.innerHeight * 0.65;
      const p = Math.max(0, Math.min(1, (reach - top) / len));
      flow.style.setProperty('--p', p.toFixed(4));
      const lineY = top + p * len;
      items.forEach((li) => {
        const n = li.querySelector('.flow-num').getBoundingClientRect();
        li.classList.toggle('is-on', n.top + n.height / 2 <= lineY + 1);
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    draw();
  }
})();

// 「この機会にぜひ」「まずは90分」をぼかしからピントを合わせて出す
const focusEls = document.querySelectorAll('.cta-push, .h2-cta');
if (focusEls.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-focus');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); cio.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  focusEls.forEach((el) => cio.observe(el));
}

// FAQ：開くときも閉じるときも 高さをなめらかに伸び縮みさせる
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return;
  document.documentElement.classList.add('js-qa');
  const ease = 'cubic-bezier(.25,.6,.3,1)';
  document.querySelectorAll('.qa-item').forEach((d) => {
    const s = d.querySelector('summary');
    const a = d.querySelector('.qa-a');
    if (!s || !a) return;
    let anim = null;
    s.addEventListener('click', (e) => {
      e.preventDefault();
      const start = d.offsetHeight;
      if (anim) { const a0 = anim; anim = null; a0.cancel(); }
      const closing = d.open && !d.classList.contains('is-closing');
      if (closing) {
        d.classList.add('is-closing');
        const end = s.offsetHeight + (d.offsetHeight - d.clientHeight);
        a.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: ease });
        anim = d.animate([{ height: start + 'px' }, { height: end + 'px' }], { duration: 400, easing: ease });
        const me = anim; const done = () => { if (anim !== me) return; d.open = false; d.classList.remove('is-closing'); anim = null; };
        anim.onfinish = done; setTimeout(done, 450);
      } else {
        d.classList.remove('is-closing');
        d.open = true;
        const end = d.offsetHeight;
        a.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: ease });
        anim = d.animate([{ height: start + 'px' }, { height: end + 'px' }], { duration: 450, easing: ease });
        anim.onfinish = () => { anim = null; };
      }
    });
  });
})();

// 2番「必要な情報を…」：画面に入ったら左から右へスライドして出す
const slideEls = document.querySelectorAll('.base-key');
if (slideEls.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-slide');
  const sio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); sio.unobserve(e.target); }
    });
  }, { threshold: 0.4 });
  slideEls.forEach((el) => sio.observe(el));
}

// 2番：見出し・3つの枠・文を スクロールに合わせて1つずつふわっと出す
const sfEls = document.querySelectorAll('#base .h2, #base .base-list li, #base .base-text');
if (sfEls.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-scrollfade');
  const fio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); fio.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  sfEls.forEach((el) => fio.observe(el));
}

// 3番の時間：画面に入ったら0から数えて確定の数字で止める
const countBox = document.querySelector('.pain-time');
if (countBox && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const nums = [...countBox.querySelectorAll('.pt-count')];
  // 桁が増えても横に揺れないよう 最後の数字の幅を先に確保する
  nums.forEach((el) => { el.style.minWidth = el.dataset.to.length + 'ch'; el.textContent = '0'; });
  const run = (el, delay) => {
    const to = +el.dataset.to, dur = 1400;
    setTimeout(() => {
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay);
  };
  const nio = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { nums.forEach((el, i) => run(el, i * 250)); nio.disconnect(); }
  }, { threshold: 0.6 });
  nio.observe(countBox);
}

// 7番の下のスクロールの印：画面の中を進むほど丸が線の下へ動く
const cue = document.querySelector('.scroll-cue');
if (cue) {
  const dot = cue.querySelector('.sc-line');
  const upd = () => {
    const r = dot.getBoundingClientRect(), vh = innerHeight;
    // 線が画面の下から8割の位置に来たら動き始め 4割の位置で下まで着く
    const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (vh * 0.4)));
    cue.style.setProperty('--sc', p.toFixed(3));
  };
  addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  upd();
  cue.addEventListener('click', (e) => {
    const t = document.querySelector('#intro');
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  });
}

// 3番の見出し：画面に入ったら下線を左から右へ伸ばす
(function () {
  const h = document.querySelector('#pain .h2-pain');
  if (!h || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-ulgrow');
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { h.classList.add('is-drawn'); io.disconnect(); } }, { threshold: 0.6 });
  io.observe(h);
})();

// 参加のしかた：写真・3つの丸・「講座の」・ボタンを、画面に入ったら順に出す（12/16）
const ctaHero = document.querySelector('.cta-hero');
if (ctaHero && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-ctahero');
  const hio = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { ctaHero.classList.add('is-on'); hio.disconnect(); }
  }, { threshold: 0.25 });
  hio.observe(ctaHero);
}
