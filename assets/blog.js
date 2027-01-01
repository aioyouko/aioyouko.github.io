/* Mobile menu for the series pages and articles. The homepage uses main.js and the
 * TE-PlotBench articles use bench.js. */
(() => {
  "use strict";
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  if (!toggle || !nav) return;
  const set = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => set(!document.body.classList.contains("nav-open")));
  nav.addEventListener("click", (event) => { if (event.target.closest("a")) set(false); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") set(false); });
})();

/* Blog page: a keyword in the address, such as blog/#keyword-benchmark, keeps only the
 * articles that carry it. Without JavaScript the whole list stays visible. */
(() => {
  "use strict";
  const chips = [...document.querySelectorAll(".blog-filter a")];
  if (!chips.length) return;
  const apply = () => {
    const chip = chips.find((c) => c.hash === location.hash) || chips[0];
    const key = chip === chips[0] ? "" : chip.id.replace("keyword-", "");
    chips.forEach((c) => (c === chip ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current")));
    document.querySelectorAll(".blog-topic").forEach((topic) => {
      const rows = [...topic.querySelectorAll("[data-keywords]")];
      rows.forEach((row) => { row.hidden = Boolean(key) && !row.dataset.keywords.split(" ").includes(key); });
      topic.hidden = rows.every((row) => row.hidden);
    });
  };
  addEventListener("hashchange", apply);
  apply();
})();
