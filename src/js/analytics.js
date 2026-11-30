const ID = import.meta.env.VITE_GTM_ID;
let loaded = false;

export function applyConsent(allowed) {
  if (!ID) return;
  if (!allowed) {
    if (loaded) location.reload();
    return;
  }
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(ID)}`;
  document.head.append(script);
}
