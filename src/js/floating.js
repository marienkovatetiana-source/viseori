export function initFloating() {
  const box = document.querySelector('.floating');
  if (!box) return;

  const top = box.querySelector('.floating__top');
  const footer = document.querySelector('.footer');

  const update = () => {
    top.hidden = window.scrollY < window.innerHeight;
    const overlap = footer ? window.innerHeight - footer.getBoundingClientRect().top : 0;
    box.style.setProperty('--lift', `${Math.max(0, overlap)}px`);
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  top.addEventListener('click', () => window.scrollTo({ top: 0 }));
}
