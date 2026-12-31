(() => {
  "use strict";
  const root = document.querySelector("[data-ductility-map]");
  const data = window.DuctilityMapData;
  if (!root || !data) return;
  const zh = document.documentElement.lang === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const groupNames = { ductile: "塑性无机材料", semiconductor: "脆性半导体", ceramic: "脆性陶瓷", metal: "金属（参照）" };
  const materialNames = {
    bi2te3: "含缺陷的 Bi₂Te₃", "twisted-gagete": "扭转 GaGeTe", "twisted-gase": "扭转 GaSe", "twisted-gas": "扭转 GaS",
  };
  const notes = {
    mg3bi2: "该化合物具有延展性，带隙接近零，类似半金属，因此与金属一同单列。",
    "ag2-alloy-1": "等摩尔立方相合金的拉伸延伸率约为 97%（Adv. Energy Mater. 2024）。带隙为近似值。",
    "ag2-alloy-2": "少量缺银后，拉伸延伸率约为 60%，460 K 时 zT = 0.8（Adv. Energy Mater. 2024）。带隙为近似值。",
  };
  const label = (point) => zh && materialNames[point.id] || point.label;
  const $ = (name) => root.querySelector(`[data-dm-${name}]`);
  const svg = $("plot");
  const ns = "http://www.w3.org/2000/svg";
  const groups = new Map(data.groups.map((group) => [group.id, zh ? { ...group, label: groupNames[group.id] || group.label } : group]));
  const enabled = new Set(groups.keys());
  const marks = new Map();
  const options = new Map();
  const rows = new Map();
  let selected = "ag2-alloy-1";
  const initialSelection = selected;
  const plot = { top: 46, bottom: 500, left: 96, right: 866, zero: 130, logLeft: 218 };
  const x = (gap) => gap === null ? plot.zero : plot.logLeft + (Math.log10(gap) - Math.log10(0.08)) / (1 - Math.log10(0.08)) * (plot.right - plot.logLeft);
  const y = (strain) => plot.bottom - (Math.log10(strain) + 2) / (Math.log10(200) + 2) * (plot.bottom - plot.top);
  const approximate = data.provisional ? "≈ " : "";
  const number = (value) => String(Number(value.toPrecision(3)));
  const gapLabel = (point) => point.bandGapEv === null ? t("≈ 0 · separate strip", "≈ 0 · 单列") : `${approximate}${number(point.bandGapEv)} eV`;
  const strainLabel = (point) => `${approximate}${number(point.elongationPercent)}%`;
  const name = (point) => `${label(point)}${point.example ? ` (${point.example})` : ""}`;
  const groupLabel = (point) => `${groups.get(point.group).label}${point.own ? t(" · my work", " · 我的研究") : ""}`;
  const description = (point) => zh
    ? `${name(point)}。${groupLabel(point)}。带隙 ${gapLabel(point)}，延伸率 ${strainLabel(point)}。`
    : `${name(point)}. ${groupLabel(point)}. Band gap ${gapLabel(point)}; elongation ${strainLabel(point)}.`;
  const visible = () => data.points.filter((point) => enabled.has(point.group));

  function element(tag, attributes = {}, text, parent = svg) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  element("title", { id: "dm-plot-title" }, t("Band gap and elongation of inorganic materials", "无机材料的带隙与延伸率"));
  element("desc", { id: "dm-plot-desc" }, t("Approximate values for orientation. Both numerical axes are logarithmic. A separate near-zero-gap strip contains metals and Mg3Bi2. Tab to points or use the material selector to inspect values. Colored regions are visual guides, not fitted boundaries.", "近似值，双对数坐标。金属和 Mg₃Bi₂ 单列在近零带隙区。按 Tab 键或使用菜单选择材料。颜色仅示意分布，边界未经拟合。"));
  element("rect", { x: plot.left, y: plot.top, width: plot.right - plot.left, height: plot.bottom - plot.top, rx: 4, class: "dm-plot-bg" });
  element("rect", { x: 108, y: 57, width: 45, height: 203, rx: 23, fill: groups.get("metal").color, opacity: 0.13, "data-dm-region": "metal" });
  element("ellipse", { cx: 485, cy: 142, rx: 272, ry: 84, transform: "rotate(8 485 142)", fill: groups.get("ductile").color, opacity: 0.12, "data-dm-region": "ductile" });
  element("ellipse", { cx: 590, cy: 389, rx: 137, ry: 56, transform: "rotate(12 590 389)", fill: groups.get("semiconductor").color, opacity: 0.14, "data-dm-region": "semiconductor" });
  element("ellipse", { cx: 786, cy: 387, rx: 76, ry: 48, transform: "rotate(20 786 387)", fill: groups.get("ceramic").color, opacity: 0.14, "data-dm-region": "ceramic" });

  [0.01, 0.1, 1, 10, 100].forEach((tick) => {
    element("line", { x1: plot.left, x2: plot.right, y1: y(tick), y2: y(tick), class: "dm-grid" });
    element("text", { x: plot.left - 14, y: y(tick) + 5, "text-anchor": "end", class: "dm-tick" }, number(tick));
  });
  [0.1, 1, 10].forEach((tick) => {
    element("line", { x1: x(tick), x2: x(tick), y1: plot.top, y2: plot.bottom, class: "dm-grid dm-grid-vertical" });
    element("text", { x: x(tick), y: 526, "text-anchor": "middle", class: "dm-tick" }, number(tick));
  });
  [0.2, 0.5, 2, 5].forEach((tick) => element("line", { x1: x(tick), x2: x(tick), y1: 500, y2: 506, class: "dm-axis" }));
  element("line", { x1: 183, x2: 183, y1: plot.top, y2: plot.bottom, class: "dm-strip-divider" });
  element("path", { d: "M96 46V500H173 M196 500H866 M176 506l8 -12 M184 506l8 -12", class: "dm-axis", fill: "none" });
  element("text", { x: plot.zero, y: 526, "text-anchor": "middle", class: "dm-tick" }, "≈0");
  element("text", { x: plot.zero, y: 547, "text-anchor": "middle", class: "dm-axis-note" }, t("separate strip", "单列"));
  element("text", { x: 32, y: 273, transform: "rotate(-90 32 273)", "text-anchor": "middle", class: "dm-axis-title" }, t("Elongation (%)", "延伸率 (%)"));
  element("text", { x: 542, y: 566, "text-anchor": "middle", class: "dm-axis-title" }, t("Band gap (eV)", "带隙 (eV)"));
  element("text", { x: 542, y: 589, "text-anchor": "middle", class: "dm-axis-note" }, t("0.08–10 eV · logarithmic scale", "0.08–10 eV · 对数刻度"));
  element("text", { x: 223, y: 479, class: "dm-axis-note" }, t("Narrow gap", "窄带隙"));
  element("text", { x: 855, y: 479, "text-anchor": "end", class: "dm-axis-note" }, t("Wide gap", "宽带隙"));
  element("path", { d: "M310 474H785m-5 -4 5 4 -5 4", fill: "none", class: "dm-direction" });
  element("text", { x: 462, y: 276, "text-anchor": "middle", class: "dm-region-label", fill: groups.get("ductile").color, "data-dm-region": "ductile" }, groups.get("ductile").label);
  element("text", { x: 380, y: 360, "text-anchor": "middle", class: "dm-region-label", fill: groups.get("semiconductor").color, "data-dm-region": "semiconductor" }, groups.get("semiconductor").label);
  element("text", { x: 791, y: 308, "text-anchor": "middle", class: "dm-region-label", fill: groups.get("ceramic").color, "data-dm-region": "ceramic" }, groups.get("ceramic").label);

  function inspect(point, preview = false) {
    $("panel").style.setProperty("--dm-accent", point ? groups.get(point.group).color : "#727d78");
    $("state").textContent = preview ? t("Preview · click to select", "预览 · 点击选中") : t("Selected material", "已选材料");
    $("name").textContent = point ? label(point) : t("No category selected", "未选类别");
    $("group").textContent = point ? groupLabel(point) : t("Choose a category above to restore its points.", "请在上方选择材料类别。");
    $("gap").textContent = point ? gapLabel(point) : "—";
    $("elongation").textContent = point ? strainLabel(point) : "—";
    $("point-note").textContent = point ? (zh && notes[point.id]) || point.note || t("Approximate position for orientation; elongation depends on test mode, temperature and specimen form.", "位置仅供参考。延伸率受测试方式、温度和试样形态影响。") : "";
    marks.forEach((mark, id) => mark.classList.toggle("is-preview", preview && point?.id === id));
  }

  function selectPoint(point, announce = true, reveal = false) {
    selected = point?.id || null;
    marks.forEach((mark, id) => {
      mark.classList.toggle("is-selected", id === selected);
      mark.setAttribute("aria-pressed", String(id === selected));
    });
    $("select").value = selected || "";
    inspect(point);
    if (announce) $("live").textContent = point ? description(point) : t("No materials shown.", "未显示任何材料。");
    if (reveal && point) {
      const frame = $("scroll");
      const scale = svg.getBoundingClientRect().width / 900;
      frame.scrollTo({ left: Math.max(0, x(point.bandGapEv) * scale - frame.clientWidth / 2), behavior: "instant" });
    }
  }

  data.points.forEach((point) => {
    const group = groups.get(point.group);
    const px = x(point.bandGapEv), py = y(point.elongationPercent);
    const mark = element("g", { class: point.own ? "dm-point is-own" : "dm-point", transform: `translate(${px} ${py})`, tabindex: 0, role: "button", "aria-label": description(point), "aria-pressed": "false", "data-point-id": point.id, style: `--dm-color:${group.color}` });
    // Keep adjacent Fe/Cu targets from covering each other's visible centers.
    element("circle", { r: point.bandGapEv === null ? 8 : 13, class: "dm-hit" }, undefined, mark);
    element("circle", { r: 10, class: "dm-point-ring" }, undefined, mark);
    element("circle", { r: 5.7, class: "dm-point-dot" }, undefined, mark);
    if (point.labelOffset) {
      element("text", { x: point.labelOffset[0], y: point.labelOffset[1], "text-anchor": point.labelAnchor || "start", class: "dm-point-label", "aria-hidden": "true" }, point.shortLabel || label(point), mark);
    }
    mark.addEventListener("pointerenter", (event) => { if (event.pointerType !== "touch") inspect(point, point.id !== selected); });
    mark.addEventListener("pointerleave", () => inspect(data.points.find((p) => p.id === selected)));
    mark.addEventListener("focus", () => inspect(point, point.id !== selected));
    mark.addEventListener("blur", () => inspect(data.points.find((p) => p.id === selected)));
    mark.addEventListener("click", () => selectPoint(point));
    mark.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectPoint(point); }
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        const points = visible();
        const step = ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1;
        const next = points[(points.indexOf(point) + step + points.length) % points.length];
        marks.get(next.id).focus();
      }
    });
    marks.set(point.id, mark);

    const option = document.createElement("option");
    option.value = point.id; option.textContent = name(point);
    $("select").append(option); options.set(point.id, option);
    const row = document.createElement("tr");
    [name(point), group.label, gapLabel(point), strainLabel(point)].forEach((text) => {
      const cell = document.createElement("td"); cell.textContent = text; row.append(cell);
    });
    $("table").append(row); rows.set(point.id, row);
  });

  function applyFilters() {
    data.points.forEach((point) => {
      const show = enabled.has(point.group);
      marks.get(point.id).classList.toggle("is-hidden", !show);
      marks.get(point.id).setAttribute("tabindex", show ? "0" : "-1");
      options.get(point.id).disabled = !show;
      options.get(point.id).hidden = !show;
      rows.get(point.id).hidden = !show;
    });
    root.querySelectorAll("[data-dm-region]").forEach((region) => region.classList.toggle("is-hidden", !enabled.has(region.dataset.dmRegion)));
    root.querySelectorAll("[data-dm-filter]").forEach((button) => button.setAttribute("aria-pressed", String(enabled.has(button.dataset.dmFilter))));
    const points = visible();
    $("count").textContent = zh ? `显示 ${points.length} / ${data.points.length} 个数据点` : `${points.length} / ${data.points.length} points shown`;
    $("empty").hidden = Boolean(points.length);
    $("select").disabled = !points.length;
    selectPoint(points.find((point) => point.id === selected) || points[0]);
  }

  groups.forEach((group) => {
    const button = document.createElement("button");
    button.type = "button"; button.dataset.dmFilter = group.id;
    button.style.setProperty("--dm-color", group.color);
    button.setAttribute("aria-pressed", "true");
    const dot = document.createElement("span"); dot.className = "dm-filter-dot"; dot.setAttribute("aria-hidden", "true");
    button.append(dot, group.label);
    button.addEventListener("click", () => { enabled.has(group.id) ? enabled.delete(group.id) : enabled.add(group.id); applyFilters(); });
    $("filters").append(button);
  });
  $("select").addEventListener("change", (event) => selectPoint(data.points.find((point) => point.id === event.target.value), true, true));
  $("labels").addEventListener("change", (event) => root.classList.toggle("dm-hide-labels", !event.target.checked));
  $("reset").addEventListener("click", () => {
    groups.forEach((_, id) => enabled.add(id));
    selected = initialSelection;
    $("labels").checked = true; root.classList.remove("dm-hide-labels");
    applyFilters(); $("scroll").scrollLeft = 0;
  });
  applyFilters();
})();
