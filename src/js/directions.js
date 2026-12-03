export function initDirections() {
  const section = document.querySelector('.directions');
  if (!section) return;

  const items = [...section.querySelectorAll('.direction')];
  const tabs = [...section.querySelectorAll('[data-tab]')];
  const desktop = window.matchMedia('(min-width: 1024px)');
  const ids = items.map((item) => item.id);
  let current = ids[0];

  const render = () => {
    const active = current ?? (desktop.matches ? ids[0] : null);
    items.forEach((item) => {
      const open = item.id === active;
      item.classList.toggle('is-active', open);
      item.classList.toggle('is-closed', !open);
      item.querySelector('.direction__summary button').setAttribute('aria-expanded', String(open));
    });
    tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.tab === active)));
  };

  section.classList.add('is-tabbed');
  tabs.forEach((tab) =>
    tab.addEventListener('click', () => {
      current = tab.dataset.tab;
      render();
    }),
  );
  items.forEach((item) => {
    item.querySelector('.direction__summary button').addEventListener('click', () => {
      current = current === item.id ? null : item.id;
      render();
    });
  });
  desktop.addEventListener('change', render);

  const show = (id) => {
    if (!ids.includes(id)) return;
    current = id;
    render();
    const target = desktop.matches ? section : document.getElementById(id);
    requestAnimationFrame(() => target.scrollIntoView());
  };
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href*="#"]');
    if (link && link.pathname === location.pathname && link.hash === location.hash) show(link.hash.slice(1));
  });

  render();
  show(location.hash.slice(1));
}
