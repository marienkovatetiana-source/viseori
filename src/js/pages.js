export function initSlider() {
  document.querySelectorAll('[data-slider]').forEach((list) => {
    const dots = [...list.parentElement.querySelectorAll('.dots span')];
    const [first, second] = list.children;
    if (!first || !dots.length) return;

    const update = () => {
      const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
      const atEnd = list.scrollLeft > 0 && list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
      const index = atEnd ? dots.length - 1 : Math.round(list.scrollLeft / step) || 0;
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    };
    list.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
}

const PAGE_SIZE = 6;

export function initCases() {
  const grid = document.querySelector('[data-cases]');
  if (!grid) return;

  const cards = [...grid.children];
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const more = document.querySelector('.cases__more');
  const empty = document.querySelector('.cases__empty');
  let filter = 'all';
  let limit = PAGE_SIZE;

  const render = () => {
    const matching = cards.filter((card) => filter === 'all' || card.dataset.category === filter);
    cards.forEach((card) => {
      card.hidden = true;
    });
    matching.slice(0, limit).forEach((card) => {
      card.hidden = false;
    });
    if (more) more.hidden = matching.length <= limit;
    if (empty) empty.hidden = matching.length > 0;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  };

  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      filter = button.dataset.filter;
      limit = PAGE_SIZE;
      render();
    }),
  );
  more?.addEventListener('click', () => {
    limit += PAGE_SIZE;
    render();
  });
  render();
}

export function initToc() {
  const entries = [...document.querySelectorAll('.toc a')]
    .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section);
  if (!entries.length) return;

  const update = () => {
    let index = entries.findLastIndex(({ section }) => section.getBoundingClientRect().top < 160);
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) index = entries.length - 1;
    entries.forEach(({ link }, i) => {
      if (i === Math.max(index, 0)) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}
