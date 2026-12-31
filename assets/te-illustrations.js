// The embedded SVGs expose named views, so the diagrams also work without JavaScript.
(() => {
  "use strict";
  const zh = document.documentElement.lang === "zh-CN";
  const animated = new Set([
    "overview", "flexibility-and-thickness", "thermoelectric-device-calculators",
    "ductility-map-of-semiconductors", "stress-strain-curves", "ductile-silver-chalcogenide-timeline",
    "te-seebeck", "te-peltier", "te-seebeck-mobile", "te-peltier-mobile"
  ]);
  const images = [];
  for (const el of document.querySelectorAll('img[src*="assets/flat/"], source[srcset*="assets/flat/"]')) {
    const attr = el.matches("source") ? "srcset" : "src";
    const src = el.getAttribute(attr);
    const name = src.split("/").pop().replace(/\.svg$/, "");
    if (animated.has(name)) images.push({ el, attr, src });
  }
  if (!images.length) return;

  const first = images[0].el;
  const block = first.closest(".blog-block");
  const anchor = first.closest(".tc-effects, .blog-head");
  if (!block && !anchor) return;
  const device = first.matches('img.blog-cover[src$="/thermoelectric-device-calculators.svg"]');
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const controls = document.createElement("div");
  controls.className = "motion-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", (zh ? "插图控制" : "Illustration controls"));
  let paused = media.matches;
  let mode = paused && device ? "cooling" : "";

  function addButton(label, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => { action(); render(); });
    controls.append(button);
    return button;
  }

  const options = new Map();
  if (device) {
    for (const [id, label] of [["cooling", (zh ? "制冷" : "Cooling")], ["generation", (zh ? "发电" : "Generation")], ["", (zh ? "自动" : "Auto")]]) {
      options.set(id, addButton(label, () => { mode = id; }));
    }
  }
  const toggle = addButton("", () => { paused = !paused; });

  function render() {
    const view = paused ? (mode === "generation" ? "still-gen" : "still") : mode;
    for (const { el, attr, src } of images) {
      const next = view ? src + "#" + view : src;
      if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
    }
    for (const [id, button] of options) {
      button.setAttribute("aria-pressed", String(id === mode));
      button.hidden = !id && media.matches;
    }
    toggle.textContent = paused ? (zh ? "播放动画" : "Play animations") : (zh ? "静态显示" : "Static view");
    toggle.hidden = media.matches;
    controls.hidden = media.matches && !device;
  }

  if (block) {
    const header = block.querySelector("header");
    const links = document.createElement("div");
    links.className = "illustration-links";
    const all = header.querySelector(".blog-all");
    if (all) links.append(all);
    links.append(controls);
    header.append(links);
  } else {
    anchor.after(controls);
  }
  media.addEventListener("change", () => {
    paused = media.matches;
    if (paused && device && !mode) mode = "cooling";
    render();
  });
  render();
})();
