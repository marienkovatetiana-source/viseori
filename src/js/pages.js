export function initSlider() {
  document.querySelectorAll('[data-slider]').forEach((list) => {
    const dots = [...list.parentElement.querySelectorAll('.dots span')];
    const update = () => {
      const step = list.firstElementChild.offsetWidth;
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
      const index = atEnd ? dots.length - 1 : Math.round(list.scrollLeft / step);
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    };
    list.addEventListener('scroll', update, { passive: true });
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
    cards.forEach((card) => { card.hidden = true; });
    matching.slice(0, limit).forEach((card) => { card.hidden = false; });
    more.hidden = matching.length <= limit;
    empty.hidden = matching.length > 0;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  };

  buttons.forEach((button) => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    limit = PAGE_SIZE;
    render();
  }));
  more.addEventListener('click', () => { limit += PAGE_SIZE; render(); });
  render();
}

export function initToc() {
  const links = [...document.querySelectorAll('.toc a')];
  if (!links.length) return;

  const sections = links.map((link) => document.querySelector(link.hash));
  const update = () => {
    let index = sections.findLastIndex((section) => section.getBoundingClientRect().top < 160);
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) index = sections.length - 1;
    links.forEach((link, i) => link.setAttribute('aria-current', String(i === Math.max(index, 0))));
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}
