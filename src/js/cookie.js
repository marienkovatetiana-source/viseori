import { applyConsent } from './analytics.js';

const KEY = 'viseori-consent';
const SIX_MONTHS = 1000 * 60 * 60 * 24 * 182;

export function readConsent() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved && Date.now() - saved.date < SIX_MONTHS ? saved : null;
  } catch {
    return null;
  }
}

export function initCookie() {
  const banner = document.querySelector('.cookie');
  if (!banner) return;

  const analytics = banner.querySelector('[name="analytics"]');
  const settings = banner.querySelector('.cookie__settings');
  const more = banner.querySelector('.cookie__more');

  const showSettings = (open) => {
    settings.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
  };

  const save = (allow) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ analytics: allow, date: Date.now() }));
    } catch {
    }
    banner.hidden = true;
    applyConsent(allow);
  };

  banner.querySelector('[data-cookie-all]').addEventListener('click', () => save(true));
  banner.querySelector('[data-cookie-necessary]').addEventListener('click', () => save(false));
  banner.querySelector('[data-cookie-save]').addEventListener('click', () => save(analytics.checked));
  more.addEventListener('click', () => showSettings(settings.hidden));

  document.querySelectorAll('[data-cookie-open]').forEach((button) => {
    button.addEventListener('click', () => {
      analytics.checked = Boolean(readConsent()?.analytics);
      banner.hidden = false;
      showSettings(true);
      banner.focus();
    });
  });

  banner.hidden = Boolean(readConsent());
  applyConsent(Boolean(readConsent()?.analytics));
}
