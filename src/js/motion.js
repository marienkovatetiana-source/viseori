const GROUPS =
  '.ads__grid, .projects, .reviews__list, .process__list, .team__photos, .packages__grid, .cases__grid, .niches__list, .remote__list, .values__list, .mission__list, .members, .offices__list, .faq__list, .case-results ul, .direction__rows';
const HEADINGS = 'h1, h2, h3, .eyebrow';
const WHOLE = 'form, .marquee, .crew, .cluster, .service-map';

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const items = [];
  const collect = (element) => {
    if (element.matches(HEADINGS)) return;
    if (element.matches(GROUPS))
      return [...element.children].forEach((child) => items.push({ element: child, group: element }));
    if (!element.matches(WHOLE) && element.querySelector(`h1, h2, .eyebrow, ${GROUPS}`))
      return [...element.children].forEach(collect);
    items.push({ element });
  };
  document
    .querySelectorAll(
      'main section:not(.hero, .status, .contacts-hero, .lead--form) .container:not(.doc__grid), main.case-page article > .container',
    )
    .forEach((container) => {
      if (container.matches(GROUPS)) collect(container);
      else if (!container.parentElement.closest('.container')) [...container.children].forEach(collect);
    });

  const place = (element) => {
    let left = 0;
    let top = 0;
    for (let node = element; node; node = node.offsetParent) {
      left += node.offsetLeft;
      top += node.offsetTop;
    }
    return { left, top };
  };
  const reset = (element) =>
    ['translate', 'scale', 'opacity', 'transition'].forEach((name) => element.style.removeProperty(name));

  let moving = [...new Map(items.map((item) => [item.element, item])).values()].filter(
    ({ element }) => place(element).top >= innerHeight * 0.9 || !element.offsetParent,
  );

  const measure = () => {
    moving.forEach((item) => {
      const { element, group } = item;
      item.skip = !element.offsetHeight || Boolean(group && group.scrollWidth > group.clientWidth + 1);
      const own = place(element);
      item.top = own.top;
      item.toCentre = group ? place(group).left + group.offsetWidth / 2 - (own.left + element.offsetWidth / 2) : 0;
    });
    pageEnd = document.documentElement.scrollHeight - innerHeight - 2;
  };

  const draw = () => {
    const y = scrollY;
    moving.forEach((item) => {
      const { element, group, skip, top, toCentre } = item;
      const progress =
        skip || y >= pageEnd ? 1 : Math.min(1, Math.max(0, (innerHeight - (top - y)) / (innerHeight * 0.5)));
      if (progress === item.progress) return;
      item.progress = progress;
      if (progress === 1) return reset(element);
      const rest = (1 - progress) ** 2;
      const gathered = (group ? 0.55 : 0.25) * rest;
      element.style.transition = 'none';
      element.style.translate = `${toCentre * gathered}px ${160 * rest}px`;
      element.style.scale = 1 - gathered;
      element.style.opacity = Math.min(1, progress * 1.6);
    });
  };

  const remeasure = () => {
    measure();
    moving.forEach((item) => {
      item.progress = undefined;
    });
    schedule();
  };
  let pageEnd = 0;
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', remeasure);
  new ResizeObserver(remeasure).observe(document.body);
  addEventListener('focusin', ({ target }) => {
    moving = moving.filter(({ element }) => {
      if (!element.contains(target)) return true;
      reset(element);
      return false;
    });
  });
  measure();
  draw();
}
