// The links themselves also work without JavaScript. Keep deep links on a language change.
(() => {
  const link = document.querySelector(".language-switch");
  if (!link) return;
  const sync = () => {
    link.search = location.search;
    link.hash = location.hash;
  };
  sync();
  window.addEventListener("hashchange", sync);
  window.addEventListener("pageviewchange", sync);
})();
