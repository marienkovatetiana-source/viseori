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

  const isField = (el) => el.matches?.('input:not([type="checkbox"]), textarea, select');
  document.addEventListener('focusin', (event) => {
    document.documentElement.classList.toggle('field-focused', isField(event.target));
  });
  document.addEventListener('focusout', () => document.documentElement.classList.remove('field-focused'));
}
