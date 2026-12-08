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
  } else {
    document.querySelectorAll('.fade').forEach((el) => el.classList.add('is-in'));
  }
})();
