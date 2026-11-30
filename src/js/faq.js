export function initFaq() {
  document.querySelectorAll('[data-faq]').forEach((list) => {
    const items = [...list.querySelectorAll('.faq__item')];

    const set = (item, open) => {
      item.classList.toggle('is-open', open);
      item.querySelector('button').setAttribute('aria-expanded', String(open));
    };

    items.forEach((item) => {
      item.querySelector('button').addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        items.forEach((other) => set(other, other === item && open));
      });
    });

    if (window.matchMedia('(max-width: 767px)').matches && items[0]) set(items[0], true);
  });
}
