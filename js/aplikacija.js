// Igra kao aplikacija: rad bez interneta i otvaranje s početnog zaslona

if (navigator.standalone || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) {
  document.documentElement.classList.add('app');
}
if ('serviceWorker' in navigator && isSecureContext) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
