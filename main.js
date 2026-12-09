(() => {
  const sticky = document.querySelector('.sticky');
  const fv = document.querySelector('.btn-fv');
  const cta = document.querySelector('#cta');
  let fvVisible = true;
  let ctaVisible = false;

  const update = () => {
    const show = !fvVisible && !ctaVisible;
    sticky.classList.toggle('is-show', show);
    sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
    sticky.tabIndex = show ? 0 : -1;
  };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { fvVisible = e.isIntersecting; update(); }).observe(fv);
    new IntersectionObserver(([e]) => { ctaVisible = e.isIntersecting; update(); }, { rootMargin: '0px 0px -20% 0px' }).observe(cta);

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
