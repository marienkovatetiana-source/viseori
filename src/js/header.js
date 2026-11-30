export function initHeader() {
  const burger = document.querySelector('.burger');
  if (!burger) return;

  const root = document.documentElement;
  const services = document.querySelector('.nav__item--services');
  const toggle = services.querySelector('.nav__toggle');
  const link = services.querySelector('[data-services-link]');
  const desktop = window.matchMedia('(min-width: 1024px)');
  const background = () => document.querySelectorAll('main, .footer');

  const setServices = (open) => {
    services.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  const isMenuOpen = () => root.classList.contains('menu-open');
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    background().forEach((el) => { el.inert = open; });
    if (!open) setServices(false);
  };

  burger.addEventListener('click', () => setMenu(!isMenuOpen()));
  toggle.addEventListener('click', () => setServices(!services.classList.contains('is-open')));

  link.addEventListener('click', (event) => {
    if (desktop.matches) return;
    event.preventDefault();
    toggle.click();
  });

  services.addEventListener('pointerenter', (event) => {
    if (desktop.matches && event.pointerType === 'mouse') setServices(true);
  });
  services.addEventListener('pointerleave', (event) => {
    if (desktop.matches && event.pointerType === 'mouse') setServices(false);
  });
  services.addEventListener('focusout', (event) => {
    if (desktop.matches && !services.contains(event.relatedTarget)) setServices(false);
  });
  document.addEventListener('click', (event) => {
    if (desktop.matches && !services.contains(event.target)) setServices(false);
  });
  services.querySelectorAll('.submenu a').forEach((a) => {
    a.addEventListener('click', () => { setServices(false); setMenu(false); });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (services.classList.contains('is-open')) {
      setServices(false);
      toggle.focus();
    } else if (isMenuOpen()) {
      setMenu(false);
      burger.focus();
    }
  });
  desktop.addEventListener('change', () => setMenu(false));
}
