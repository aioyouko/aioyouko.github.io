/* Agent Workspace page (TEDEX 1.5): live console (command mode and agent mode), operating
 * modes, skills, showcase cases, materials-database walkthrough and figure gallery.
 * Every figure was rendered by TEDEX 1.5 from public demo data (assets/workspace/v15/).
 * Command lines and tool output are taken from real runs, trimmed: long lists shortened and
 * absolute paths removed. Agent transcripts follow the five skills under .agents/skills/
 * and the exit-code-2 checklists the tools print when a physical constant is missing. */
(() => {
  "use strict";
  const ROOT = document.currentScript.src.replace(/assets\/workspace\.js.*$/, "");
  const page = document.getElementById("agent-workspace");
  if (!page) return;

  // Translate the guided replay and captions. Commands and tool logs stay verbatim.
  const zh = document.documentElement.lang === "zh-CN";
  const tr = (english, chinese) => zh ? chinese : english;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FIG = `${ROOT}assets/workspace/v15/`;
  const TE = "data/demo/thermoelectric_property/{1,2,3,4,5}.csv";
  const CU = "data/demo/spb_fitting/Cu2Se";
  const PHYS = "data/demo/physics_fitting";
  const C1 = "showcase/cases/01_pbse_nonparabolic_skb_vs_spb";
  const C2 = "showcase/cases/02_mg3bi2_semimetal_bipolar_suite";
  const C3 = "showcase/cases/03_bi2sbte3_two_band_convergence";
  const C5 = "showcase/cases/05_xrd_structural_and_vt_suite/data";
  const C6 = "showcase/cases/06_sciplot_20kind_scientific_gallery/data";
  const C7 = "showcase/cases/07_classical_te_transport_and_spb_suite";
  const C8 = "showcase/cases/08_te_device_power_and_peltier_cooling";
  const TE_OUT = "outputs/figures/te/comparisons/thermoelectric_property/";
  const fig = (src, title, kicker = "", alt = "", wide = false) => ({ src, title, kicker, alt, wide });

  /* ---------- Command catalogue ----------
   * `chip` marks the commands offered in the console; every entry also appears in the gallery. */
  const demos = [
    {
      id: "zt", chip: tr("zT curves", "zT 曲线"), group: "te",
      cmd: `te plot-te ${TE} --zt --legend --ylim 0 1.2 --xlim 280 600 --no-show`,
      log: [["", "TE selection: thermoelectric_property"], ["ok", "total 5 samples, now plotting"], ["done", `inter-batch single-property plots saved to: ${TE_OUT}`]],
      figs: [fig("te-zt.svg", tr("zT versus temperature", "zT 随温度的变化"), "plot-te", tr("zT versus temperature for five demo samples", "五个示例样品的 zT 随温度变化的曲线"))],
    },
    {
      id: "seebeck", group: "te",
      cmd: `te plot-te ${TE} --seebeck --legend --ylim -400 400 --xlim 280 600 --no-show`,
      log: [["", "TE selection: thermoelectric_property"], ["ok", "total 5 samples, now plotting"], ["done", `inter-batch single-property plots saved to: ${TE_OUT}`]],
      figs: [fig("te-seebeck.svg", tr("Seebeck coefficient, p- and n-type", "p 型和 n 型样品的塞贝克系数"), "plot-te", tr("Seebeck coefficient versus temperature, positive and negative curves", "塞贝克系数随温度的变化，曲线分别位于零值上下两侧"))],
    },
    {
      id: "sigma", group: "te",
      cmd: `te plot-te ${TE} --sigma --ylim 0 1600 --xlim 280 600 --no-show`,
      log: [["", "TE selection: thermoelectric_property"], ["ok", "total 5 samples, now plotting"], ["done", `inter-batch single-property plots saved to: ${TE_OUT}`]],
      figs: [fig("te-conductivity.svg", tr("Electrical conductivity", "电导率"), "plot-te", tr("Electrical conductivity versus temperature for five demo samples", "五个示例样品的电导率随温度变化的曲线"))],
    },
    {
      id: "summary", chip: tr("6-panel TE summary", "热电性能六联图"), group: "te",
      cmd: `te plot-te ${C7}/data/te_series --plot-mode combined --formats svg png --no-show`,
      log: [["", "TE selection: te_series"], ["ok", "total 5 samples, now plotting"], ["done", "inter-batch combined plot saved to: outputs/figures/te/comparisons/te_series/te_series_summary.svg"]],
      figs: [fig("c7-summary.svg", tr("S, σ, PF, κ, κ<sub>L</sub> and zT for a p → n doping series", "p 型转为 n 型的掺杂系列样品的 S、σ、PF、κ、κ<sub>L</sub> 和 zT"), "plot-te --plot-mode combined", tr("Six-panel summary of Seebeck, conductivity, power factor, thermal and lattice thermal conductivity and zT versus temperature", "六张子图分别展示塞贝克系数、电导率、功率因子、热导率、晶格热导率和 zT 随温度的变化"), true)],
    },
    {
      id: "xrd", chip: tr("XRD, two PDF cards", "XRD 与两张 PDF 标准卡"), group: "xrd",
      cmd: 'te plot-xrd data/demo/xrd --pdf-card "data/pdf_card/CuInTe2 PDF#97-023-8958.txt" --pdf-card "data/pdf_card/Sb2Te3 PDF#97-067-0037.txt" --no-show',
      log: [["", "Bottom PDF standard: CuInTe2 PDF#97-023-8958"], ["", "Top PDF standard: Sb2Te3 PDF#97-067-0037"], ["", "Output group: xrd_5patterns · Layout: stack"], ["done", "saved normalized: data/demo/xrd/figures/xrd_5patterns_XRD_normalized.svg"]],
      figs: [fig("xrd-two-card.svg", tr("Stacked XRD between two reference cards", "两张标准卡之间的 XRD 堆叠谱"), "plot-xrd", tr("Five stacked XRD patterns with one PDF card below and one above", "五条堆叠的 XRD 图谱，上下各有一张 PDF 标准卡"))],
    },
    {
      id: "vtmap", chip: tr("In-situ XRD map", "原位 XRD 图"), group: "xrd",
      cmd: `te plot-xrd ${C5}/vt_xrd_cigt --vt-map --transition-temp 635 --formats svg png --no-show`,
      log: [["", "XRD patterns: 8 files, 300 K to 750 K"], ["", "Output group: vt_xrd_cigt_8patterns"], ["", "Layout: vt_map"], ["done", "saved vt_map: …/vt_xrd_cigt/figures/vt_xrd_cigt_8patterns_XRD_vt_map.svg"]],
      figs: [fig("xrd-vtmap.webp", tr("300–750 K in-situ map, transition at 635 K", "300–750 K 原位图谱，635 K 处发生相变"), "plot-xrd --vt-map", tr("Two-dimensional map of XRD intensity versus angle and temperature with a transition line", "XRD 衍射强度随角度和温度变化的二维图，标有相变温度线"))],
    },
    {
      id: "zoom", group: "xrd",
      cmd: `te plot-xrd ${C5}/vt_xrd_cigt --pick 13568 --zoom 26.9 28.3 --pdf-card ${C5}/CuInGaTe2_card.csv --legend --formats svg png --no-show`,
      log: [["", "XRD patterns: 300 K, 450 K, 600 K, 650 K, 750 K"], ["", "Output group: vt_xrd_cigt_5patterns_pick_1_3_5_6_8"], ["", "Layout: zoom"], ["done", "saved zoom: …/vt_xrd_cigt/figures/vt_xrd_cigt_5patterns_pick_1_3_5_6_8_XRD_zoom.svg"]],
      figs: [fig("xrd-zoom.svg", tr("Full patterns with a (112) peak-shift zoom", "全谱及 (112) 峰位偏移的局部放大图"), "plot-xrd --zoom", tr("Stacked XRD patterns beside a zoomed panel of the main peak", "左侧为堆叠的 XRD 全谱，右侧为主峰放大图"))],
    },
    {
      id: "vtstack", group: "xrd",
      cmd: `te plot-xrd ${C5}/vt_xrd_cigt --vt-stack --formats svg png --no-show`,
      log: [["", "Output group: vt_xrd_cigt_8patterns"], ["", "Layout: vt_stack"], ["done", "saved vt_stack: …/vt_xrd_cigt/figures/vt_xrd_cigt_8patterns_XRD_vt_stack.svg"]],
      figs: [fig("xrd-vtstack.webp", tr("Temperature-coloured waterfall, 300–750 K", "按温度着色的瀑布图（300–750 K）"), "plot-xrd --vt-stack", tr("Waterfall of XRD patterns coloured from blue to red with temperature", "XRD 瀑布图，颜色随温度升高由蓝变红"))],
    },
    {
      id: "rietveld", group: "xrd",
      cmd: `te plot-xrd ${C5}/CIGT_ZnSe_rietveld.csv --rietveld --zoom 44.2 47.2 --pdf-card ${C5}/CuInGaTe2_card.csv --pdf-card ${C5}/ZnSe_card.csv --formats svg png --no-show`,
      log: [["done", "saved rietveld: …/data/figures/CIGT_ZnSe_rietveld_XRD_rietveld.svg"]],
      figs: [fig("xrd-rietveld.webp", tr("Two-phase Rietveld profile and residual", "两相 Rietveld 精修曲线与残差"), "plot-xrd --rietveld", tr("Observed and calculated XRD profile with difference curve, Bragg ticks and a zoom inset", "XRD 实测和计算图谱，以及差值曲线、布拉格峰位置和局部放大图"))],
    },
    {
      id: "wh", group: "xrd",
      cmd: `te plot-xrd ${C5}/CIT_nano_WH.xy --wh --pdf-card ${C5}/CuInGaTe2_card.csv --instr-fwhm 0.05 --formats svg png --no-show`,
      log: [["", "Output group: CIT_nano_WH"], ["", "Layout: williamson_hall"], ["done", "saved CIT_nano_WH_williamson_hall: …/data/figures/CIT_nano_WH_XRD_williamson_hall.svg"]],
      figs: [fig("xrd-wh.svg", tr("Williamson–Hall crystallite size and strain", "用 Williamson–Hall 法估算晶粒尺寸和应变"), "plot-xrd --wh", tr("Williamson–Hall plot of beta cos theta against 4 sin theta with a linear fit", "以 4 sin θ 为横轴、β cos θ 为纵轴的 Williamson–Hall 图及线性拟合"))],
    },
    {
      id: "contour", chip: tr("2D zT contour", "zT 等高线图"), group: "sci",
      cmd: `te sciplot ${C6}/contour_zt.csv --figure contour_phase_map --formats svg png --no-show`,
      log: [["", '"recipe": "configs/plot_recipes/map/contour_phase_map.json"'], ["ok", '"kind": "contour", "rows": 288'], ["done", '"figures": [ "…/data/figures/contour_phase_map.svg", … ]']],
      figs: [fig("sci-contour.svg", tr("(T, x) zT contour map", "温度和成分平面上的 zT 等高线"), tr("sciplot · contour", "sciplot · 等高线图"), tr("Filled contour map of zT against temperature and composition", "用填色等高线展示 zT 随温度和成分的变化"))],
    },
    {
      id: "ternary", chip: tr("Ternary map", "三元成分图"), group: "sci",
      cmd: `te sciplot ${C6}/ternary_cigt.csv --figure ternary_composition --alabel 'CuInTe$_2$' --blabel 'CuGaTe$_2$' --clabel ZnSe --formats svg png --no-show`,
      log: [["", '"recipe": "configs/plot_recipes/map/ternary_composition.json"'], ["ok", '"kind": "ternary", "rows": 56'], ["done", '"figures": [ "…/data/figures/ternary_composition.svg", … ]']],
      figs: [fig("sci-ternary.svg", tr("CuInTe₂–CuGaTe₂–ZnSe composition map", "CuInTe₂–CuGaTe₂–ZnSe 三元成分图"), tr("sciplot · ternary", "sciplot · 三元图"), tr("Ternary composition diagram coloured by zT", "按 zT 着色的三元成分图"))],
    },
    {
      id: "parity", group: "sci",
      cmd: `te sciplot ${C6}/parity_zt.csv --figure parity_pred_vs_exp --formats svg png --no-show`,
      log: [["", '"recipe": "configs/plot_recipes/stats/parity_pred_vs_exp.json"'], ["ok", '"kind": "parity", "rows": 26'], ["done", '"figures": [ "…/data/figures/parity_pred_vs_exp.svg", … ]']],
      figs: [fig("sci-parity.svg", tr("Predicted vs measured zT, ±10% band", "zT 预测值与实测值及 ±10% 误差带"), tr("sciplot · parity", "sciplot · 一致性图"), tr("Parity plot of predicted against experimental zT with error band and fit statistics", "zT 预测值与实验值的对比图，标有误差带和拟合统计量"))],
    },
    {
      id: "arrhenius", group: "sci",
      cmd: `te sciplot ${C6}/arrhenius_sigma.csv --figure arrhenius_conductivity --formats svg png --no-show`,
      log: [["", '"recipe": "configs/plot_recipes/temperature/arrhenius_conductivity.json"'], ["ok", '"kind": "arrhenius", "rows": 18'], ["done", '"figures": [ "…/data/figures/arrhenius_conductivity.svg", … ]']],
      figs: [fig("sci-arrhenius.svg", tr("Arrhenius fit with a temperature top axis", "顶部带温度刻度的 Arrhenius 拟合"), tr("sciplot · arrhenius", "sciplot · Arrhenius 图"), tr("ln sigma against 1000 over T with a linear fit and activation energy", "以 1000/T 为横轴的 ln σ 曲线，标有线性拟合结果和活化能"))],
    },
    {
      id: "dual", group: "sci",
      cmd: "te sciplot --recipe configs/plot_recipes/dual_axis/composition_vs_carrier_mobility_dual.json data/demo/composition_Hall/nu_muh.csv --x x --y concentration --y mobility --yscale log --right-yscale log --formats svg --no-show",
      log: [["", '"recipe": "configs/plot_recipes/dual_axis/composition_vs_carrier_mobility_dual.json"'], ["ok", '"kind": "dual_line", "rows": 10'], ["done", '"figures": [ "data/demo/composition_Hall/figures/dual_axis_composition_vs_carrier_mobility.svg" ]']],
      figs: [fig("sci-dual-axis.svg", tr("Carrier concentration and mobility", "载流子浓度和迁移率"), tr("sciplot · dual axis", "sciplot · 双轴图"), tr("Carrier concentration and Hall mobility versus composition on two log axes", "用两个对数纵轴展示载流子浓度和霍尔迁移率随成分的变化"))],
    },
    {
      id: "bar", group: "sci",
      cmd: 'te sciplot --recipe configs/plot_recipes/bar/grouped_bar.json "data/demo/sound velocity/sound vvelocity.csv" --x x --y vl --y vs --y va --ylim 0 5000 --formats svg --no-show',
      log: [["", '"recipe": "configs/plot_recipes/bar/grouped_bar.json"'], ["ok", '"kind": "grouped_bar", "rows": 18'], ["done", '"figures": [ "data/demo/sound velocity/figures/grouped_bar.svg" ]']],
      figs: [fig("sci-grouped-bar.svg", tr("Sound velocity comparison", "声速对比"), tr("sciplot · grouped bar", "sciplot · 分组柱状图"), tr("Grouped bar chart of longitudinal, shear and average sound velocity", "比较纵波声速、横波声速和平均声速的分组柱状图"))],
    },
    {
      id: "hall", group: "sci",
      cmd: `te sciplot --recipe ${C7}/recipes/hall_composition_dual.json --no-show`,
      log: [["", `"recipe": "${C7}/recipes/hall_composition_dual.json"`], ["ok", '"kind": "dual_line", "rows": 10'], ["done", '"figures": [ "…/figures/03_hall_composition_dual_axis.svg", … ]']],
      figs: [fig("c7-hall.svg", tr("Room-temperature n<sub>H</sub> and μ<sub>H</sub> vs composition", "室温下 n<sub>H</sub> 和 μ<sub>H</sub> 随成分的变化"), tr("sciplot · dual axis", "sciplot · 双轴图"), tr("Hall carrier concentration and mobility versus composition on two axes", "霍尔载流子浓度和迁移率随成分变化的双轴图"))],
    },
    {
      id: "vtmob", group: "sci",
      cmd: `te sciplot --recipe ${C7}/recipes/vt_hall_mobility.json --no-show`,
      log: [["", `"recipe": "${C7}/recipes/vt_hall_mobility.json"`], ["ok", '"kind": "line", "rows": 55'], ["done", '"figures": [ "…/figures/04_hall_vt_mobility.svg", … ]']],
      figs: [fig("c7-vtmob.svg", tr("Hall mobility μ<sub>H</sub>(T), 300–800 K", "300–800 K 下的霍尔迁移率 μ<sub>H</sub>(T)"), tr("sciplot · recipe", "sciplot · 绘图配置"), tr("Hall mobility versus temperature for several samples", "多个样品的霍尔迁移率随温度的变化"))],
    },
    {
      id: "teg", group: "dev",
      cmd: `te sciplot --recipe ${C8}/recipes/teg_iv_power_dual.json --no-show`,
      log: [["", `"recipe": "${C8}/recipes/teg_iv_power_dual.json"`], ["ok", '"kind": "dual_line", "rows": 70'], ["done", '"figures": [ "…/figures/01_teg_iv_power_dual_axis.svg", … ]']],
      figs: [fig("c8-iv.svg", tr("TEG voltage and power vs current, ΔT = 150–500 K", "ΔT = 150–500 K 下，发电模块的电压和功率随电流的变化"), tr("sciplot · dual axis", "sciplot · 双轴图"), tr("Generator output voltage and power against current for several temperature differences", "不同温差下发电模块输出电压和功率随电流的变化"))],
    },
    {
      id: "eff", group: "dev",
      cmd: `te sciplot --recipe ${C8}/recipes/teg_conversion_efficiency.json --no-show`,
      log: [["", `"recipe": "${C8}/recipes/teg_conversion_efficiency.json"`], ["ok", '"kind": "line", "rows": 179'], ["done", '"figures": [ "…/figures/02_teg_conversion_efficiency.svg", … ]']],
      figs: [fig("c8-eff.svg", tr("TEG conversion efficiency η(I)", "热电发电模块的转换效率 η(I)"), tr("sciplot · recipe", "sciplot · 绘图配置"), tr("Generator conversion efficiency against current for several temperature differences", "不同温差下发电模块转换效率随电流的变化"))],
    },
    {
      id: "cop", group: "dev",
      cmd: `te sciplot --recipe ${C8}/recipes/tec_peltier_cop.json --no-show`,
      log: [["", `"recipe": "${C8}/recipes/tec_peltier_cop.json"`], ["ok", '"kind": "line", "rows": 38'], ["done", '"figures": [ "…/figures/03_tec_peltier_cop.svg", … ]']],
      figs: [fig("c8-cop.svg", tr("Peltier cooler COP(I)", "珀尔帖制冷模块的制冷系数 COP(I)"), tr("sciplot · recipe", "sciplot · 绘图配置"), tr("Coefficient of performance of a Peltier cooler against current for several temperature differences", "不同温差下珀尔帖制冷模块性能系数随电流的变化"))],
    },
    {
      id: "qc", group: "dev",
      cmd: `te sciplot --recipe ${C8}/recipes/tec_cooling_capacity_qc.json --no-show`,
      log: [["", `"recipe": "${C8}/recipes/tec_cooling_capacity_qc.json"`], ["ok", '"kind": "line", "rows": 54'], ["done", '"figures": [ "…/figures/04_tec_cooling_capacity_qc.svg", … ]']],
      figs: [fig("c8-qc.svg", tr("Peltier cooling capacity Q<sub>c</sub>(I)", "珀尔帖制冷模块的制冷量 Q<sub>c</sub>(I)"), tr("sciplot · recipe", "sciplot · 绘图配置"), tr("Cooling capacity of a Peltier module against current for several temperature differences", "不同温差下珀尔帖制冷模块制冷量随电流的变化"))],
    },
    {
      id: "mass", chip: tr("SPB Pisarenko", "SPB Pisarenko 曲线"), group: "spb",
      cmd: `te spb effective-mass ${CU}/Cu2Se-series.csv --group-by curve_id --params ${CU}/Cu2Se_params.csv --legend inside --ylim 0 400 --no-show`,
      log: [["ok", "SPB effective mass multi-fit finished"], ["", "groups: 2"], ["", "Summary by group: outputs/models/spb/effective_mass_fit/fit_summary_by_group.csv"], ["done", "Plot: outputs/models/spb/effective_mass_fit/pisarenko_fit.svg"]],
      figs: [fig("spb-mass.svg", tr("Pisarenko curves at 300 and 750 K", "300 K 和 750 K 下的 Pisarenko 曲线"), "spb effective-mass", tr("Seebeck versus Hall carrier concentration with SPB curves at 300 and 750 K", "塞贝克系数随霍尔载流子浓度的变化及 300 K 和 750 K 下的 SPB 曲线"))],
    },
    {
      id: "perf", group: "spb",
      cmd: `te spb performance ${CU}/Cu2Se-300K.csv --kL 0.3 --xlim 5e19 5e21 --no-show`,
      log: [["ok", "m*/me fit: 2.3894"], ["", "Seebeck RMSE: 4.88 uV/K"], ["", "Mobility model: mu_H(eta) from mu0 = 34.3 cm^2/V/s, lambda = 0 (fit)"], ["done", "PF plot: outputs/models/spb/performance_fit/pf_fit.svg"], ["done", "ZT plot: outputs/models/spb/performance_fit/zt_fit.svg"]],
      figs: [
        fig("spb-pf.svg", tr("Power factor versus n<sub>H</sub>", "功率因子随 n<sub>H</sub> 的变化"), "spb performance", tr("SPB power-factor fit versus carrier concentration", "用 SPB 模型拟合功率因子与载流子浓度的关系")),
        fig("spb-zt.svg", tr("Predicted zT versus n<sub>H</sub>", "预测的 zT 随 n<sub>H</sub> 的变化"), "spb performance", tr("SPB zT prediction versus carrier concentration", "SPB 模型预测的 zT 与载流子浓度的关系")),
      ],
    },
    {
      id: "cond", group: "spb",
      cmd: "te spb conductivity data/demo/spb_fitting/Cu2SSeTe/900K.csv --T 900 --kL 0.3 --ylim pf 0 15 --no-show",
      log: [["", "Mobility model: weighted mu_H(eta) from mu0 = 27.4 cm^2/V/s, lambda = 0 (fit)"], ["", "Lattice thermal conductivity: 0.3 W/m/K (specified)"], ["done", "SEEBECK plot: outputs/models/spb/conductivity_fit/conductivity_seebeck_fit.svg"], ["done", "PF plot: outputs/models/spb/conductivity_fit/conductivity_pf_fit.svg"], ["done", "ZT plot: outputs/models/spb/conductivity_fit/conductivity_zt_fit.svg"]],
      figs: [
        fig("spb-sigma-seebeck.svg", tr("Seebeck versus conductivity", "塞贝克系数与电导率的关系"), "spb conductivity", tr("SPB Seebeck fit against electrical conductivity", "用 SPB 模型拟合塞贝克系数与电导率的关系")),
        fig("spb-sigma-pf.svg", tr("Power factor versus conductivity", "功率因子与电导率的关系"), "spb conductivity", tr("SPB power-factor fit against electrical conductivity", "用 SPB 模型拟合功率因子与电导率的关系")),
        fig("spb-sigma-zt.svg", tr("zT versus conductivity", "zT 与电导率的关系"), "spb conductivity", tr("SPB zT fit against electrical conductivity", "用 SPB 模型拟合 zT 与电导率的关系")),
      ],
    },
    {
      id: "callaway", chip: tr("Debye–Callaway κL", "Debye–Callaway 拟合 κL"), group: "phys",
      cmd: `te callaway ${PHYS}/paper_demo_kl_4_300K.csv --theta-d 146 --vs 1445 --mechanisms U B PD RES --spectral-xaxis meV --spectral-norm x --rattler-damping 0 --formats svg png --no-show`,
      log: [["ok", "Callaway fit complete -> R^2 = 0.9918, RMSE = 0.0153 W m^-1 K^-1"], ["", "Median phonon MFP at 300 K: 0.7 nm"], ["warn", "warning: Strong parameter collinearity between grain_size_nm and rattler_theta_e_k (r = -0.929); consider fixing one from independent Hall/optical/DFT data."]],
      figs: [
        fig("cal-fit.svg", tr("4–300 K κ<sub>L</sub>, mechanism by mechanism", "逐项加入散射机制，拟合 4–300 K 的 κ<sub>L</sub>"), "callaway", tr("Lattice thermal conductivity from 4 to 300 K with cumulative Umklapp, boundary, point-defect and resonant fits", "逐项加入倒逆、边界、点缺陷和共振散射，拟合 4–300 K 的晶格热导率")),
        fig("cal-spectral.svg", tr("Spectral κ<sub>s</sub>(ħω) and cumulative MFP", "谱热导率 κ<sub>s</sub>(ħω) 和平均自由程累积曲线"), "callaway", tr("Spectral lattice thermal conductivity in meV and cumulative mean free path at 300 K", "300 K 下以 meV 为能量单位的晶格热导率谱和平均自由程累积曲线")),
      ],
      more: [fig("cal-contrib.svg", tr("Scattering rates and mechanism shares S<sub>m</sub>(T)", "各机制的散射速率及其占比 S<sub>m</sub>(T)"), "callaway", tr("Relaxation rates of each mechanism and their temperature-dependent shares", "各散射机制的弛豫速率和占比随温度的变化"), true)],
    },
    {
      id: "cp", group: "phys",
      cmd: `te debye-einstein ${PHYS}/cp_rattler.csv --atoms-per-fu 4 --n-einstein 2 --volume-a3-per-fu 116.8 --formats svg png --no-show`,
      log: [["ok", "Debye-Einstein fit -> Theta_D=213.7K, gamma=0.80 mJ/molK^2, Theta_E1=36.0K (w=0.065), Theta_E2=79.1K (w=0.131)"]],
      figs: [fig("de-cp.svg", tr("C<sub>p</sub>/T<sup>3</sup> boson peak, Debye + two Einstein modes", "C<sub>p</sub>/T<sup>3</sup> 玻色峰，含德拜项和两个爱因斯坦振动模式"), "debye-einstein", tr("Low-temperature heat capacity over T cubed with Debye and two Einstein contributions", "低温热容除以温度的三次方，图中展示德拜项和两个爱因斯坦模式的贡献"), true)],
    },
    {
      id: "semimetal", chip: tr("Two-band semimetal", "半金属双能带模型"), group: "phys",
      cmd: `te two-band ${C2}/data/Mg3_2Bi2_semimetal.csv --mode semimetal --fix-m1 0.53 --fix-m2 0.276 --fix-ndop 0 --formats svg png --no-show`,
      log: [["ok", "Two-Band (semimetal:hall-split) @ 300 K -> E_g=-0.100 eV, S_e=-150.0 uV/K, S_h=+89.0 uV/K, mu_e=364.4, mu_h=84.5 cm^2/Vs (mu_e/mu_h=4.31, A=11.47)"]],
      figs: [fig("tb-semimetal.svg", tr("Mg<sub>3.2</sub>Bi<sub>2</sub>: electron and hole split", "分离 Mg<sub>3.2</sub>Bi<sub>2</sub> 中电子和空穴的贡献"), "two-band --mode semimetal", tr("Point-by-point split of Seebeck and mobility into electron and hole bands with the band gap versus temperature", "逐点分离塞贝克系数和迁移率中的电子、空穴贡献，并展示带隙随温度的变化"), true)],
    },
    {
      id: "convergence", group: "phys",
      cmd: `te two-band ${C3}/data/kim2017_x075_full300K_pf.csv --mode convergence -T 300 --fix-m1 0.326 --fix-m2 0.916 --fix-delta-e 0.025 --formats svg png --no-show`,
      log: [["ok", "Two-Band (convergence) fit -> m*_1=0.33 m_e, m*_2=0.92 m_e, Delta_E=0.025 eV, b=2.74, RMSE(|S|)=31.95 uV/K"]],
      figs: [fig("tb-convergence.svg", tr("Light + heavy valence bands, S and PF vs n<sub>H</sub>", "轻、重空穴价带模型下 S 和 PF 随 n<sub>H</sub> 的变化"), "two-band --mode convergence", tr("Seebeck and power factor against carrier concentration for a two-valence-band model", "双价带模型中塞贝克系数和功率因子与载流子浓度的关系"), true)],
    },
    {
      id: "bipolar", group: "phys",
      cmd: `te two-band ${C3}/data/kim2017_x075_2.64E19_bipolar.csv --mode bipolar --fix-m1 1.14 --fix-m2 0.78 --fix-eg0 0.194 --formats svg png --no-show`,
      log: [["ok", "Two-Band (bipolar) fit -> E_g0=+0.194 eV (GS=0.161 eV), N_dop=3.50e+19 cm^-3, b=3.51, A_0=1.98, RMSE(S)=10.20 uV/K"], ["warn", "warning: Strong parameter collinearity between kL_A_W_m and kL_inf_W_mK (r = -0.989); consider fixing one from independent Hall/optical/DFT data."], ["warn", "warning: High Jacobian condition number (654.6); check parameter uncertainties and correlations."]],
      figs: [fig("tb-bipolar.svg", tr("Bipolar excitation and κ<sub>bi</sub>(T)", "双极激发与 κ<sub>bi</sub>(T)"), "two-band --mode bipolar", tr("Temperature-dependent Seebeck, conductivity and bipolar thermal conductivity from a two-band fit", "双能带拟合得到的塞贝克系数、电导率和双极热导率随温度的变化"), true)],
    },
  ];
  const byId = (id) => demos.find((d) => d.id === id);
  const featured = demos.filter((d) => d.chip);
  const figOf = (id, i = 0) => byId(id).figs[i];

  /* ---------- Agent catalogue ----------
   * The agent (Claude Code, Codex, Cursor or Antigravity) reads AGENTS.md, loads one of the five
   * skills in .agents/skills/ for each part of a request, and runs `te` commands headless. */
  const ROLES = {
    lead: { name: tr("agent", "智能体"), idle: tr("reads AGENTS.md", "读取 AGENTS.md"), runs: tr("routes by skill", "按任务选择技能") },
    workspace: { name: "te-workspace", idle: tr("not loaded", "未加载"), runs: "init" },
    pipeline: { name: "te-data-pipeline", idle: tr("not loaded", "未加载"), runs: "analyze · sync · assess" },
    plotting: { name: "te-plotting", idle: tr("not loaded", "未加载"), runs: "plot-te · sciplot" },
    xrd: { name: "te-xrd", idle: tr("not loaded", "未加载"), runs: "plot-xrd · xrd-lattice" },
    physics: { name: "te-physics-models", idle: tr("not loaded", "未加载"), runs: "callaway · spb · two-band" },
  };
  const STATE_LABEL = {
    idle: tr("idle", "空闲"), listening: tr("reading", "读取中"), delegating: tr("routing", "选择技能"), loaded: tr("loaded", "已加载"), running: tr("running", "运行中"),
    stopped: tr("exit 2", "退出码 2"), asking: tr("needs you", "待确认"), done: tr("done", "完成"),
  };

  const agentDemos = [
    {
      id: "a-init", chip: tr("Set up a project folder", "初始化项目目录"), roles: ["workspace"], done: tr("Folder ready", "目录已就绪"), live: "tree",
      prompt: tr("Set this empty folder up for a CuInTe2 doping study. I'll sort raw data by system, then by batch.", "请为 CuInTe2 掺杂研究初始化目录。原始数据先按体系、再按批次分组。"),
      steps: [
        { t: "lead", text: tr("New folder with no configs/workspace.json → te-workspace", "新目录里没有 configs/workspace.json，调用 te-workspace。") },
        { t: "skill", role: "workspace" },
        { t: "cmd", role: "workspace", cmd: "te init --check" },
        { t: "log", role: "workspace", text: "TEDEX Workspace Status: UNINITIALIZED (using fallback defaults)" },
        { t: "log", role: "workspace", text: "Confirm the following items with the user before running `te init --yes ...`:" },
        { t: "exit", role: "workspace", code: 2, note: tr("onboarding checklist, nothing written", "已列出初始化待确认事项，尚未写入文件") },
        {
          t: "ask", role: "workspace",
          text: tr("Before I write anything: default folders (data/raw, data/processed, data/metadata, outputs/…), grouping by_system_batch, no batch prefix, Cu-Kα XRD and SVG figures. Create the workspace with these?", "按默认目录（data/raw、data/processed、data/metadata、outputs/…）创建工作区吗？分组用 by_system_batch，批次不加前缀，XRD 用 Cu-Kα，图片存为 SVG。"),
          yes: tr("Create it", "确认创建"), no: tr("Change a folder", "修改目录"),
          yesSay: tr("Yes, create it.", "好的，创建吧。"), noSay: tr("Wait, my XRD cards are on the shared lab drive.", "先等等，我的 XRD 标准卡在实验室共享盘上。"),
          noSteps: [
            { t: "report", role: "workspace", text: tr("Nothing written. Send the path and I'll add --xrd-cards-dir <path> to te init --yes.", "尚未写入。请发来路径，我会在 te init --yes 后加上 --xrd-cards-dir <path>。") },
            { t: "lead", final: true, text: tr("Paused until you give me the XRD card folder.", "已暂停，等你提供 XRD 标准卡目录。") },
          ],
          noDone: tr("Waiting for a folder path", "等待目录路径"),
        },
        { t: "cmd", role: "workspace", cmd: 'te init --yes --name "CuInTe2 Doping Study" --grouping by_system_batch' },
        { t: "log", role: "workspace", mark: "ok", text: "Initialized TEDEX workspace" },
        { t: "log", role: "workspace", text: "Grouping mode              : by_system_batch (prefix=none)" },
        { t: "exit", role: "workspace", code: 0, fill: ["config", "folders", "ledgers"], outputs: [["json", "configs/workspace.json"], ["json", "data/metadata/batches.json"], ["json", "data/metadata/samples.json"], ["markdown", "data/metadata/lab_metadata.md"], ["file", "outputs/cache/.gitignore"]] },
        { t: "cmd", role: "workspace", cmd: "te init --check" },
        { t: "log", role: "workspace", mark: "ok", text: "TEDEX Workspace Status: INITIALIZED" },
        { t: "exit", role: "workspace", code: 0, note: tr("workspace ready", "工作区已就绪") },
        { t: "report", role: "workspace", text: tr("No Python or skill files were added to this folder.", "这个目录里没有添加 Python 代码或技能文件。") },
        { t: "lead", final: true, text: tr("Done. Put ZEM and LFA exports under data/raw/<system>/<batch_id>/, then ask me to sync and analyze.", "配置完成。将 ZEM 和 LFA 文件放入 data/raw/<system>/<batch_id>/ 后，就可以同步和分析了。") },
      ],
    },
    {
      id: "a-kl", chip: tr("Fit κL, a constant missing", "拟合 κL 时缺少常数"), roles: ["physics"], done: tr("Fit done", "拟合完成"),
      prompt: tr("Fit the 4–300 K lattice thermal conductivity in paper_demo_kl_4_300K.csv with Umklapp, boundary, point-defect and rattler scattering.", "请拟合 paper_demo_kl_4_300K.csv 中 4–300 K 的晶格热导率，考虑倒逆、边界、点缺陷和共振散射。"),
      steps: [
        { t: "lead", text: tr("Phonon transport model → te-physics-models", "声子输运建模，调用 te-physics-models。") },
        { t: "skill", role: "physics" },
        { t: "cmd", role: "physics", cmd: `te callaway ${PHYS}/paper_demo_kl_4_300K.csv --mechanisms U B PD RES --no-show` },
        { t: "log", role: "physics", text: "Missing Debye lattice parameters (`--theta-d` and `--vs`)." },
        { t: "log", role: "physics", text: "[Option 1 - Direct]      `--theta-d <K> --vs <m/s>`" },
        { t: "log", role: "physics", text: "[Option 2 - Ultrasonic]  `--vl <m/s> --vt <m/s>` plus `--atomic-volume-a3 <A^3>`" },
        { t: "log", role: "physics", text: "[Option 3 - Low-T Cp]    `--cp-csv <path>` (or `--cp-beta <mJ/molK^4>`) plus `--atoms-per-fu <N>`" },
        { t: "exit", role: "physics", code: 2, note: tr("Θ_D and v_s missing, nothing fitted", "缺少 Θ_D 和 v_s，尚未拟合") },
        {
          t: "ask", role: "physics",
          text: tr("Callaway needs a Debye temperature and an average sound velocity, and I won't guess material constants. Which of the three sets can you give me?", "Callaway 模型需要德拜温度和平均声速。你能提供上面哪组参数？"),
          yes: "Θ_D 146 K, v_s 1445 m/s", no: tr("Only low-T Cp(T)", "只有低温 Cp(T)"),
          yesSay: tr("Use Θ_D = 146 K and v_s = 1445 m/s.", "用 Θ_D = 146 K 和 v_s = 1445 m/s。"), noSay: tr("I only have low-temperature Cp(T).", "我只有低温 Cp(T) 数据。"),
          noSteps: [
            { t: "report", role: "physics", text: tr("Then it's option 3: send the Cp(T) file, atoms per formula unit and the cell volume, and debye-calc derives Θ_D and v_s first.", "用第三种方法。请提供 Cp(T) 文件、每个化学式单元的原子数和晶胞体积，我会用 debye-calc 求 Θ_D 和 v_s。") },
            { t: "lead", final: true, text: tr("Paused until the Cp(T) file and cell volume are in.", "已暂停，等你提供 Cp(T) 文件和晶胞体积。") },
          ],
          noDone: tr("Waiting for Cp(T) data", "等待 Cp(T) 数据"),
        },
        { t: "cmd", role: "physics", cmd: byId("callaway").cmd },
        { t: "log", role: "physics", mark: "ok", text: "Callaway fit complete -> R^2 = 0.9918, RMSE = 0.0153 W m^-1 K^-1" },
        { t: "log", role: "physics", text: "Median phonon MFP at 300 K: 0.7 nm" },
        { t: "log", role: "physics", mark: "warn", text: "warning: Strong parameter collinearity between grain_size_nm and rattler_theta_e_k (r = -0.929); consider fixing one from independent Hall/optical/DFT data." },
        { t: "exit", role: "physics", code: 0, count: 13, outputs: [["figure", "outputs/models/callaway/paper_demo_kl_4_300K_callaway_fit.svg"], ["figure", "outputs/models/callaway/paper_demo_kl_4_300K_callaway_spectral_mfp.svg"], ["markdown", "outputs/models/callaway/paper_demo_kl_4_300K_callaway_report.md"], ["json", "outputs/models/callaway/paper_demo_kl_4_300K_callaway_summary.json"]] },
        { t: "report", role: "physics", text: tr("Θ_E = 29.5 ± 1.7 K from the summary JSON. Grain size and Θ_E move together (r = −0.929), so the fit can't separate them on its own.", "Θ_E = 29.5 ± 1.7 K。晶粒尺寸与 Θ_E 高度相关（r = −0.929），难以独立确定。") },
        { t: "lead", final: true, text: tr("Fit done: R² = 0.992, rattler Θ_E ≈ 29.5 K. Send a SEM grain size and I'll refit with --grain-size-nm to pin down Θ_E.", "拟合完成，R² = 0.992，Θ_E ≈ 29.5 K。请提供 SEM 测得的晶粒尺寸，我会用 --grain-size-nm 固定它，再拟合 Θ_E。") },
      ],
      figs: [figOf("callaway", 0), figOf("callaway", 1)],
    },
    {
      id: "a-xrd", chip: tr("In-situ XRD phase study", "原位 XRD 相变分析"), roles: ["xrd"], done: tr("Figures ready", "图表已生成"),
      prompt: tr("Map the 300–750 K in-situ XRD series, mark the 635 K transition, and zoom in on the (112) peak shift for five of the temperatures.", "请画 300–750 K 的原位 XRD 图，标出 635 K 的相变，并放大五个温度下的 (112) 峰。"),
      steps: [
        { t: "lead", text: tr("Diffraction layouts → te-xrd", "绘制衍射图谱，调用 te-xrd。") },
        { t: "skill", role: "xrd" },
        { t: "cmd", role: "xrd", cmd: byId("vtmap").cmd },
        { t: "log", role: "xrd", text: "Output group: vt_xrd_cigt_8patterns" },
        { t: "log", role: "xrd", text: "Layout: vt_map" },
        { t: "exit", role: "xrd", code: 0, count: 2, outputs: [["figure", "…/vt_xrd_cigt/figures/vt_xrd_cigt_8patterns_XRD_vt_map.svg"]] },
        { t: "cmd", role: "xrd", cmd: byId("zoom").cmd },
        { t: "log", role: "xrd", text: "XRD patterns: 300 K, 450 K, 600 K, 650 K, 750 K" },
        { t: "log", role: "xrd", text: "Layout: zoom" },
        { t: "exit", role: "xrd", code: 0, count: 2, outputs: [["figure", "…/vt_xrd_cigt/figures/vt_xrd_cigt_5patterns_pick_1_3_5_6_8_XRD_zoom.svg"]] },
        { t: "report", role: "xrd", text: tr("2 runs, both exit 0 · --pick 13568 keeps each pattern tied to its legend.txt label", "两次运行均返回 0。--pick 13568 保留了谱线对应的 legend.txt 标签。") },
        { t: "lead", final: true, text: tr("Both figures are ready: the in-situ map with the 635 K line, and the (112) zoom across five temperatures.", "原位相变图和五个温度下的 (112) 峰放大图都已生成。") },
      ],
      figs: [figOf("vtmap"), figOf("zoom")],
    },
    {
      id: "a-band", chip: tr("Band model vs. the paper", "能带模型与文献对比"), roles: ["physics", "plotting"], done: tr("Figures ready", "图表已生成"),
      prompt: tr("For p-type Bi0.5Sb1.5Te3 at 300 K, fit the light + heavy valence-band model and compare its zT curve with SPB, SKB and the published curve.", "请拟合 300 K 下 p 型 Bi0.5Sb1.5Te3 的轻、重空穴双价带模型，将 zT 曲线与 SPB、SKB 和文献比较。"),
      steps: [
        { t: "lead", text: tr("Band model → te-physics-models · comparison figure → te-plotting", "用 te-physics-models 做能带建模，再用 te-plotting 绘制对比图。") },
        { t: "skill", role: "physics" },
        { t: "cmd", role: "physics", cmd: byId("convergence").cmd },
        { t: "log", role: "physics", mark: "ok", text: "Two-Band (convergence) fit -> m*_1=0.33 m_e, m*_2=0.92 m_e, Delta_E=0.025 eV, b=2.74, RMSE(|S|)=31.95 uV/K" },
        { t: "exit", role: "physics", code: 0, count: 5, outputs: [["figure", "outputs/models/two_band/kim2017_x075_full300K_pf_two_band_convergence.svg"], ["json", "outputs/models/two_band/kim2017_x075_full300K_pf_two_band_convergence_summary.json"]] },
        { t: "skill", role: "plotting" },
        { t: "cmd", role: "plotting", cmd: `te sciplot --recipe ${C3}/recipes/kim2017_zt_compare.json --no-show` },
        { t: "log", role: "plotting", text: '"kind": "line", "rows": 775' },
        { t: "exit", role: "plotting", code: 0, count: 2, outputs: [["figure", `${C3}/figures/fig5a_zt_model_comparison.svg`]] },
        { t: "report", role: "plotting", text: tr("Four curves on the paper's axes, legend placed inside the frame", "四条曲线沿用论文的坐标轴，图例放在图内。") },
        { t: "lead", final: true, text: tr("With m*₁ = 0.33, m*₂ = 0.92 mₑ and ΔE = 25 meV held fixed, the fit gives b = 2.74. The comparison overlays it on SPB, SKB and the paper.", "固定 m*₁ = 0.33、m*₂ = 0.92 mₑ 和 ΔE = 25 meV 后，拟合得到 b = 2.74。图中已叠加 SPB、SKB 和文献曲线。") },
      ],
      figs: [figOf("convergence"), fig("kim-zt.svg", tr("zT(n<sub>H</sub>): paper vs two-band, SPB and SKB", "zT(n<sub>H</sub>) 曲线对比，含论文结果和双能带、SPB、SKB 模型"), tr("sciplot · recipe", "sciplot · 绘图配置"), tr("zT against carrier concentration for four models", "四条 zT 随载流子浓度变化的曲线"))],
    },
  ];

  /* ---------- Showcase cases (from showcase/showcase_manifest.json) ---------- */
  const CASES = [
    {
      n: "01", short: tr("PbSe · SKB vs SPB", "PbSe · SKB 与 SPB"), cat: tr("Electronic band physics", "电子能带物理"), roles: ["physics", "plotting"],
      title: tr("Non-parabolic Kane band vs. parabolic band in narrow-gap PbSe", "窄带隙 PbSe 中的非抛物线 Kane 能带与抛物线能带"),
      system: tr("n-type PbSe · 303–723 K", "n 型 PbSe · 303–723 K"),
      prompt: tr("Fit Pisarenko curves at 323, 523 and 723 K and the 303 K Hall mobility, comparing a single Kane band (SKB) with a single parabolic band (SPB), and show how each changes κL once κe is subtracted. Solid markers for the x = 0 base, hollow for the alloys.", "用单 Kane 能带（SKB）和单抛物线能带（SPB）拟合 323、523、723 K 的 Pisarenko 曲线和 303 K 的霍尔迁移率。扣除 κe 后比较 κL。x = 0 的基体用实心点，合金用空心点。"),
      metrics: [[tr("E<sub>g</sub> at 303 K", "303 K 下的 E<sub>g</sub>"), "0.271 eV (α = 0.096)"], ["SKB m*<sub>d</sub>, 323 → 723 K", "0.28 → 0.35 → 0.45 m<sub>e</sub>"], [tr("μ<sub>0</sub> at 303 K, SKB vs SPB", "303 K 下的 μ<sub>0</sub>（SKB / SPB）"), tr("5092 vs 2090 cm² V⁻¹ s⁻¹", "5092 / 2090 cm² V⁻¹ s⁻¹")], [tr("RMSE(μ<sub>H</sub>), SKB vs SPB", "RMSE(μ<sub>H</sub>)（SKB / SPB）"), tr("97.7 vs 139.0 cm² V⁻¹ s⁻¹", "97.7 / 139.0 cm² V⁻¹ s⁻¹")]],
      note: tr("SPB folds the band's non-parabolicity into a heavier apparent mass, so it underestimates μ<sub>0</sub> and misses the steeper mobility drop at high doping.", "SPB 把能带非抛物线性的影响归入表观有效质量，因而低估了 μ<sub>0</sub> 和高掺杂时迁移率的降幅。"),
      cmds: [`te skb ${C1}/data/rt_303K_x0_full.csv -T 303 --eg 0.271 --nv 4 --no-hall-factor --formats svg png --no-show`, `te sciplot --recipe ${C1}/recipes/pisarenko_x0_solid_hollow.json --no-show`],
      figs: [fig("pbse-pisarenko.svg", tr("Pisarenko at 323 / 523 / 723 K, SKB solid vs SPB dashed", "323、523 和 723 K 下的 Pisarenko 曲线，实线为 SKB，虚线为 SPB")), fig("pbse-mobility.svg", tr("303 K Hall mobility μ<sub>H</sub>(n<sub>H</sub>)", "303 K 下的霍尔迁移率 μ<sub>H</sub>(n<sub>H</sub>)"))],
    },
    {
      n: "02", short: tr("Mg₃Bi₂ · semimetal", "Mg₃Bi₂ · 半金属"), cat: tr("Semimetal & bipolar physics", "半金属与双极输运"), roles: ["physics"],
      title: tr("Electron and hole transport across the semimetal-to-semiconductor crossover", "从半金属到半导体，电子与空穴输运如何变化？"),
      system: "Mg<sub>3.2</sub>Bi<sub>2−x</sub>Sb<sub>x</sub>Te<sub>y</sub> · x = 0, 0.3, 0.5 · 100–350 K",
      prompt: tr("Split Hall, Seebeck and conductivity into electron and hole contributions from the semimetal (x = 0, overlapping bands) to the near-room-temperature cooling compositions, then break κ into κL + κe + κbi for x = 0.5.", "从半金属（x = 0）到近室温制冷成分，分离电子与空穴对霍尔效应、塞贝克系数及电导率的贡献。x = 0.5 时，再分解 κ = κL + κe + κbi。"),
      metrics: [["E<sub>g</sub>(300 K), x = 0", tr("−0.100 eV (band overlap)", "−0.100 eV（能带重叠）")], [tr("Partial Seebeck, 300 K", "300 K 下两类载流子的塞贝克系数"), "S<sub>e</sub> = −150.0, S<sub>h</sub> = +89.0 µV K⁻¹"], [tr("Weighted mobility ratio", "加权迁移率之比"), "A(x = 0) = 11.5 → A<sub>0</sub>(x = 0.5) = 1.47"], ["RMSE(S), x = 0.5", "11.4 µV K⁻¹ (E<sub>g0</sub> = +0.126 eV)"]],
      note: tr("DOS masses are fixed at 0.53 and 0.276 m<sub>e</sub>; without them <code>--mode semimetal</code> exits with code 2. The summary flags A and κ<sub>∞</sub> in κ<sub>L</sub> = A/T + κ<sub>∞</sub> as collinear (r = −0.925) over the narrow window.", "态密度有效质量固定为 0.53 和 0.276 m<sub>e</sub>，缺失时 <code>--mode semimetal</code> 返回 2。在此温区，κ<sub>L</sub> = A/T + κ<sub>∞</sub> 中的 A 与 κ<sub>∞</sub> 高度相关（r = −0.925）。"),
      cmds: [byId("semimetal").cmd, `te two-band ${C2}/data/Mg3_2Bi1_498Sb0_5Te0_002.csv --mode bipolar --matthiessen --fit-nh --fix-m2 0.276 --fix-eg0 0.126 --fix-ndop 1.32e19 --formats svg png --no-show`],
      figs: [fig("tb-semimetal.svg", tr("x = 0: point-by-point Hall + S + σ inversion", "x = 0 时，结合霍尔数据、S 和 σ 逐点反演"), "", "", true), fig("mg-cooling.svg", tr("x = 0.5 cooling leg: global bipolar fit and κ<sub>bi</sub>", "x = 0.5 的制冷臂，双极输运全局拟合与 κ<sub>bi</sub>"), "", "", true)],
    },
    {
      n: "03", short: tr("BiSbTe · band convergence", "BiSbTe · 能带汇聚"), cat: tr("Band convergence modeling", "能带汇聚建模"), roles: ["physics", "plotting"],
      title: tr("Light + heavy valence bands in p-Bi<sub>0.5</sub>Sb<sub>1.5</sub>Te<sub>3</sub>, benchmarked against the paper", "p 型 Bi<sub>0.5</sub>Sb<sub>1.5</sub>Te<sub>3</sub> 的轻、重空穴价带模型与文献结果对比"),
      system: tr("p-type Bi<sub>2−x</sub>Sb<sub>x</sub>Te<sub>3</sub>, x = 0.75 · 300–500 K", "p 型 Bi<sub>2−x</sub>Sb<sub>x</sub>Te<sub>3</sub>，x = 0.75 · 300–500 K"),
      prompt: tr("Run SPB, SKB and a two-band model with ΔE = 0.025 eV on the 300 K doping series and the variable-temperature data, and overlay their Pisarenko, mobility and zT predictions on the published curve.", "对 300 K 掺杂系列和变温数据运行 SPB、SKB 和双能带模型（ΔE = 0.025 eV），将 Pisarenko 曲线、迁移率和 zT 与文献叠图比较。"),
      metrics: [[tr("Band offset ΔE (fixed)", "能带偏移量 ΔE（固定）"), "0.025 eV, m*<sub>1</sub> = 0.33, m*<sub>2</sub> = 0.92 m<sub>e</sub>"], [tr("Peak zT, 300 K", "300 K 下的峰值 zT"), tr("1.03 (paper) vs 1.01–1.02 (TEDEX)", "1.03（文献）与 1.01–1.02（TEDEX）")], [tr("Bandgap E<sub>g0</sub>", "带隙 E<sub>g0</sub>"), "0.194 eV"]],
      note: tr("The bipolar fit flags the two κ<sub>L</sub> terms as collinear (r = −0.989) and a high Jacobian condition number, both printed as warnings.", "双极拟合提示 κ<sub>L</sub> 两项高度相关（r = −0.989），雅可比矩阵条件数偏高。"),
      cmds: [byId("convergence").cmd, byId("bipolar").cmd, `te sciplot --recipe ${C3}/recipes/kim2017_zt_compare.json --no-show`],
      figs: [fig("kim-zt.svg", tr("300 K zT(n<sub>H</sub>): paper vs two-band, SPB and SKB", "300 K 下的 zT(n<sub>H</sub>)，对比文献与双能带、SPB、SKB 模型")), fig("tb-convergence.svg", tr("Two-band fit of S and PF vs n<sub>H</sub>", "用双能带模型拟合 S 和 PF 与 n<sub>H</sub> 的关系"), "", "", true), fig("tb-bipolar.svg", tr("High-T bipolar excitation and κ<sub>bi</sub>", "高温双极激发与 κ<sub>bi</sub>"), "", "", true)],
    },
    {
      n: "04", short: tr("κL · rattler phonons", "κL · 局域振动"), cat: tr("Phonon transport & heat capacity", "声子输运与热容"), roles: ["physics"],
      title: tr("Debye–Callaway resonant scattering, spectral MFP and the C<sub>p</sub>/T<sup>3</sup> boson peak", "Debye–Callaway 模型中的共振散射、声子平均自由程谱及 C<sub>p</sub>/T<sup>3</sup> 玻色峰"),
      system: tr("Cage-like rattler chalcogenide · 4–300 K", "具有局域振动的笼状硫属化合物 · 4–300 K"),
      prompt: tr("Fit 4–300 K κL with Umklapp, boundary, point-defect and resonant scattering; show the cumulative fit, spectral κs(ħω) in meV, the cumulative MFP and each mechanism's share; then fit the low-T Cp/T³ boson peak with Einstein modes.", "依次加入倒逆、边界、点缺陷和共振散射，拟合 4–300 K 的 κL。展示各步拟合、谱热导率 κs(ħω)（能量单位 meV）、平均自由程累积曲线和各机制占比。再用爱因斯坦模式拟合低温 Cp/T³ 玻色峰。"),
      metrics: [[tr("Callaway fit", "Callaway 拟合"), "R² = 0.9918, RMSE = 0.0153 W m⁻¹ K⁻¹"], [tr("Resonant mode Θ<sub>E</sub>", "共振模式 Θ<sub>E</sub>"), "29.5 ± 1.7 K (2.54 meV)"], [tr("Median MFP Λ<sub>50%</sub>, 300 K", "300 K 下的平均自由程中位数 Λ<sub>50%</sub>"), "0.68 nm"], [tr("Point-defect disorder Γ", "点缺陷无序参数 Γ"), "0.1007"]],
      note: tr("Without Θ<sub>D</sub> and v<sub>s</sub> the fit stops at exit 2 with three ways to supply them. With them, the summary warns that grain size and Θ<sub>E</sub> are collinear (r = −0.929).", "缺少 Θ<sub>D</sub> 和 v<sub>s</sub> 时返回 2，并列出三种补参方法。补齐后，拟合显示晶粒尺寸与 Θ<sub>E</sub> 高度相关（r = −0.929）。"),
      cmds: [byId("callaway").cmd, byId("cp").cmd],
      figs: [fig("cal-fit.svg", tr("Cumulative fit U → +B → +PD → +RES", "逐项加入散射机制拟合，U → +B → +PD → +RES"), "", ""), fig("cal-spectral.svg", tr("300 K spectral κ<sub>s</sub>(ħω) and cumulative MFP", "300 K 下的谱热导率 κ<sub>s</sub>(ħω) 和平均自由程累积曲线"), "", ""), fig("de-cp.svg", tr("C<sub>p</sub>/T<sup>3</sup>: Sommerfeld + Debye + two Einstein modes", "C<sub>p</sub>/T<sup>3</sup> 中的 Sommerfeld 项、德拜项和两个爱因斯坦模式"), "", "", true)],
    },
    {
      n: "05", short: tr("XRD · in-situ suite", "XRD · 原位表征"), cat: tr("Crystal structure & phase evolution", "晶体结构与物相演变"), roles: ["xrd"],
      title: tr("Six XRD layouts: peak-shift zoom, in-situ maps, Rietveld and Williamson–Hall", "六种 XRD 图，涵盖峰位偏移、原位图谱、Rietveld 精修和 Williamson–Hall 分析"),
      system: tr("Chalcopyrite CuIn<sub>1−x</sub>Ga<sub>x</sub>Te<sub>2</sub>–ZnSe · 300–750 K", "黄铜矿结构 CuIn<sub>1−x</sub>Ga<sub>x</sub>Te<sub>2</sub>–ZnSe · 300–750 K"),
      prompt: tr("Make a full structural figure set: stacked patterns with a (112) zoom, a 300–750 K in-situ map marking the 635 K transition, a temperature-coloured waterfall, a two-phase Rietveld residual plot, a pseudo-Voigt split of the tetragonal doublet and a Williamson–Hall size and strain fit.", "绘制 (112) 峰放大堆叠谱、300–750 K 原位图（标出 635 K 相变）、温度着色瀑布图和两相 Rietveld 残差图。用伪 Voigt 函数分离四方相双峰，用 Williamson–Hall 法拟合晶粒尺寸和应变。"),
      metrics: [[tr("Layouts", "支持的图谱布局"), tr("8: stack, separate, zoom, vt-map, vt-stack, rietveld, peak-fit, WH", "共 8 种（stack、separate、zoom、vt-map、vt-stack、rietveld、peak-fit、WH）")], [tr("In-situ window", "原位测试温区"), "300–750 K, T<sub>c</sub> = 635 K"], [tr("Outputs", "输出结果"), tr("R<sub>wp</sub> / χ², pseudo-Voigt FWHM, D (nm) and ε, (a, b, c)", "R<sub>wp</sub> / χ²、伪 Voigt 峰的半高全宽、D（nm）和 ε、晶格参数（a、b、c）")]],
      note: tr("<code>--pick 13568</code> selects patterns by folder order and keeps each one tied to its <code>legend.txt</code> label.", "<code>--pick 13568</code> 按目录顺序选谱，并保留对应的 <code>legend.txt</code> 标签。"),
      cmds: [byId("zoom").cmd, byId("vtmap").cmd, byId("rietveld").cmd, byId("wh").cmd],
      figs: [fig("xrd-zoom.svg", tr("Stack + (112) zoom", "堆叠谱及 (112) 峰放大图")), fig("xrd-vtmap.webp", tr("In-situ (2θ, T) map", "原位二维图（2θ, T）")), fig("xrd-rietveld.webp", tr("Two-phase Rietveld residual", "两相 Rietveld 精修残差")), fig("xrd-wh.svg", tr("Williamson–Hall regression", "Williamson–Hall 回归"))],
    },
    {
      n: "06", short: tr("sciplot · chart gallery", "sciplot · 图表集"), cat: tr("Scientific data visualization", "科研数据可视化"), roles: ["plotting"],
      title: tr("20+ publication chart kinds without hand-written matplotlib", "用 sciplot 绘制 20 多种论文图表，无需手写 matplotlib 代码"),
      system: tr("Cross-system screening, ML and device data", "跨材料体系筛选、机器学习与器件数据"),
      prompt: tr("Make κ breakdown and percentage bars, a zT waterfall, a (T, x) zT contour, a ternary composition map, an ML parity plot, an Arrhenius fit and a radar chart in one consistent style.", "统一绘制 κ 分项及占比柱状图、zT 瀑布图和等高线图、三元成分图、机器学习预测与实测对比图、Arrhenius 拟合图和雷达图。"),
      metrics: [[tr("Chart kinds", "图表类型"), tr("20+ 1D, 2D, ternary, statistical and diagnostic", "20 多种，涵盖一维图、二维图、三元图、统计图和诊断图")], [tr("Legends", "图例"), tr("Inside the axes, placed to avoid the data", "放在坐标轴内并避开数据点")], [tr("Exports", "导出格式"), tr("SVG / PDF, high-DPI PNG and a normalized CSV", "SVG、PDF、高分辨率 PNG 和标准化 CSV")]],
      note: tr("Every kind works from command-line flags (<code>--figure contour …</code>) or from a JSON recipe that can be versioned and reused.", "可用命令行参数（<code>--figure contour …</code>）或可复用、可追踪版本的 JSON 配置绘图。"),
      cmds: [byId("contour").cmd, byId("ternary").cmd, byId("parity").cmd, byId("arrhenius").cmd],
      figs: [fig("sci-contour.svg", tr("(T, x) zT contour", "温度和成分平面上的 zT 等高线")), fig("sci-ternary.svg", tr("Ternary composition map", "三元成分图")), fig("sci-parity.svg", tr("ML parity with ±10% band", "机器学习预测值与实测值对比，含 ±10% 误差带")), fig("sci-arrhenius.svg", tr("Arrhenius fit and E<sub>a</sub>", "Arrhenius 拟合与活化能 E<sub>a</sub>"))],
    },
    {
      n: "07", short: tr("Classical TE + SPB", "热电输运与 SPB"), cat: tr("Classical TE transport & SPB", "经典热电输运与 SPB"), roles: ["plotting", "physics"],
      title: tr("Bulk transport, Hall characterization and SPB modeling in one figure set", "一组图展示块体输运、霍尔表征和 SPB 建模"),
      system: tr("p → n chalcogenide doping series (300–575 K) · Cu<sub>2</sub>Se (300 / 750 K) · Cu<sub>2</sub>(S,Se,Te) (900 K)", "从 p 型转为 n 型的硫属化合物掺杂系列（300–575 K）· Cu<sub>2</sub>Se（300 / 750 K）· Cu<sub>2</sub>(S,Se,Te)（900 K）"),
      prompt: tr("Make the standard figure set for a thermoelectric paper: a 2 × 3 transport summary (S, σ, PF, κ, κL, zT) for a p → n doping series and a single zT(T) figure, a room-temperature n_H / μ_H dual-axis plot, μ_H(T) from 300 to 800 K, and SPB zT predictions for Cu2Se with Hall data and for Cu2(S,Se,Te) at 900 K without it.", "绘制 p → n 掺杂系列的 2 × 3 汇总图（S、σ、PF、κ、κL、zT）、单张 zT(T) 图、室温 n_H / μ_H 双轴图和 300–800 K 的 μ_H(T)。再用 SPB 预测 Cu2Se（有霍尔数据）和 900 K 下 Cu2(S,Se,Te)（无霍尔数据）的 zT。"),
      metrics: [[tr("Conduction type, x = 0 → 0.007", "导电类型，x = 0 → 0.007"), "p (+337 µV K⁻¹) → n (−315 µV K⁻¹)"], [tr("Peak zT, p / n", "峰值 zT，p 型 / n 型"), "1.08 (524 K) / 1.00 (574 K)"], ["Cu<sub>2</sub>Se SPB, 300 / 750 K", tr("m* = 2.3 / 3.2 m<sub>e</sub>, peak zT 1.22", "m* = 2.3 / 3.2 m<sub>e</sub>，峰值 zT 为 1.22")], [tr("900 K σ-axis SPB", "900 K 下以 σ 为横轴的 SPB 拟合"), "μ<sub>0</sub> = 27.4 cm² V⁻¹ s⁻¹ (κ<sub>L</sub> = 0.45)"]],
      note: tr("<code>plot-te</code> reads the sample labels from <code>legend.txt</code> in the data folder. The 900 K fit needs no Hall data: it recovers the weighted mobility from Seebeck against conductivity.", "<code>plot-te</code> 从 <code>legend.txt</code> 读取样品标签。900 K 拟合用塞贝克系数和电导率反推加权迁移率，无需霍尔数据。"),
      cmds: [byId("summary").cmd, byId("hall").cmd, byId("vtmob").cmd, `te spb performance ${C7}/data/cu2se_spb_series.csv --params ${C7}/data/cu2se_spb_params.csv --xlim 1e20 2.5e21 --legend inside --formats svg png --no-show`, `te spb conductivity ${C7}/data/cu2ssete_900K.csv --temperature 900 --kL 0.45 --legend inside --formats svg png --no-show`],
      figs: [fig("c7-summary.svg", tr("2 × 3 transport summary across the p → n transition", "从 p 型到 n 型的输运性能汇总图（2 × 3）"), "", "", true), fig("c7-zt.svg", tr("zT(T) for the doping series", "掺杂系列样品的 zT(T) 曲线")), fig("c7-hall.svg", tr("Room-temperature n<sub>H</sub> and μ<sub>H</sub>", "室温下的 n<sub>H</sub> 和 μ<sub>H</sub>")), fig("c7-vtmob.svg", "μ<sub>H</sub>(T), 300–800 K"), fig("c7-spb-zt.svg", tr("Cu<sub>2</sub>Se SPB zT(n<sub>H</sub>) at 300 and 750 K", "300 K 和 750 K 下 Cu<sub>2</sub>Se 的 SPB 预测曲线 zT(n<sub>H</sub>)")), fig("c7-spb-sigma-zt.svg", tr("Cu<sub>2</sub>(S,Se,Te) SPB zT(σ) at 900 K", "900 K 下 Cu<sub>2</sub>(S,Se,Te) 的 SPB 预测曲线 zT(σ)"))],
    },
    {
      n: "08", short: tr("TE devices · TEG & TEC", "热电器件 · TEG 与 TEC"), cat: tr("TE device & module engineering", "热电器件与模块工程"), roles: ["plotting"],
      title: tr("Module tests: generator power and efficiency, Peltier COP and cooling capacity", "模块测试中的发电功率、转换效率、珀尔帖制冷性能系数与制冷量"),
      system: tr("Thermoelectric generator (TEG) and Peltier cooler (TEC) modules at several ΔT", "不同温差 ΔT 下的热电发电模块（TEG）和珀尔帖制冷模块（TEC）"),
      prompt: tr("Plot the module test data: TEG voltage and power against current at ΔT = 150–500 K on two axes, TEG efficiency against current at ΔT = 350–550 K, and the Peltier cooler's COP and cooling capacity against current at several ΔT, all with legends inside the frame and one consistent style.", "画出 TEG 电压和功率双轴图（ΔT = 150–500 K）、效率曲线（ΔT = 350–550 K）及不同温差下 TEC 的制冷系数和制冷量。横轴统一用电流，图例放在图内。"),
      metrics: [[tr("TEG at ΔT = 500 K", "ΔT = 500 K 时的发电模块"), "V<sub>oc</sub> = 2.12 V, P<sub>max</sub> = 4.40 mW"], [tr("Peak TEG efficiency, ΔT = 550 K", "最大发电效率，ΔT = 550 K"), tr("η<sub>max</sub> = 12.3% at I ≈ 3.1 A", "I ≈ 3.1 A 时，η<sub>max</sub> = 12.3%")], [tr("Peak Peltier COP, ΔT = 5 K", "峰值制冷系数，ΔT = 5 K"), "COP<sub>max</sub> = 21.3"], [tr("Max cooling capacity, ΔT = 0 K", "最大制冷量，ΔT = 0 K"), tr("Q<sub>c,max</sub> = 5.97 W at 19.9 A", "19.9 A 时，Q<sub>c,max</sub> = 5.97 W")]],
      note: tr("Each voltage curve and its power curve share one colour per ΔT. An explicit <code>group_order</code> keeps ΔT = 5, 10, 15, 20 K in physical order instead of string order.", "同一温差的电压和功率曲线同色。用 <code>group_order</code> 按 ΔT = 5、10、15、20 K 的数值顺序排列。"),
      cmds: [byId("teg").cmd, byId("eff").cmd, byId("cop").cmd, byId("qc").cmd],
      figs: [fig("c8-iv.svg", tr("TEG V(I) solid and P(I) dashed, ΔT = 150–500 K", "TEG 的 V(I) 用实线、P(I) 用虚线，ΔT = 150–500 K")), fig("c8-eff.svg", tr("TEG conversion efficiency η(I)", "TEG 转换效率 η(I)")), fig("c8-cop.svg", tr("TEC coefficient of performance COP(I)", "TEC 制冷系数 COP(I)")), fig("c8-qc.svg", tr("TEC cooling capacity Q<sub>c</sub>(I)", "TEC 制冷量 Q<sub>c</sub>(I)"))],
    },
  ];

  const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const stripTags = (s) => String(s).replace(/<[^>]+>/g, "");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Console ---------- */
  // Each article shows one part of the workspace. Articles without the console get a
  // detached copy of its markup, so the shared code below runs unchanged and draws nothing.
  const hasConsole = Boolean(page.querySelector("[data-ws-console]"));
  const con = hasConsole ? page : document.createElement("div");
  if (!hasConsole) {
    con.innerHTML = `<div data-ws-console><div data-ws-mode></div><p data-ws-mode-desc></p><div data-ws-board></div>
      <div class="ws-term"><span data-ws-term-title></span><button data-ws-pause></button><div data-ws-term><div data-ws-history></div>
      <div class="ws-term-input"><span class="ws-ps"></span><span data-ws-typed></span></div></div></div>
      <div data-ws-stage><p data-ws-empty></p></div><div data-ws-chips></div></div><p data-ws-agent-note></p>`;
  }
  const consoleEl = con.querySelector("[data-ws-console]");
  const term = con.querySelector("[data-ws-term]");
  const history = con.querySelector("[data-ws-history]");
  const typed = con.querySelector("[data-ws-typed]");
  const inputPs = con.querySelector(".ws-term-input .ws-ps");
  const termTitle = con.querySelector("[data-ws-term-title]");
  const stage = con.querySelector("[data-ws-stage]");
  const empty = con.querySelector("[data-ws-empty]");
  const chipBox = con.querySelector("[data-ws-chips]");
  const pauseBtn = con.querySelector("[data-ws-pause]");
  const board = con.querySelector("[data-ws-board]");
  const modeBtns = Array.from(con.querySelectorAll("[data-ws-mode] button"));
  const modeDesc = con.querySelector("[data-ws-mode-desc]");
  const agentNote = con.querySelector("[data-ws-agent-note]");

  // Pixel lab cat under the terminal (assets/lab-cat.js).
  const labCat = window.LabCat ? window.LabCat.mount(con.querySelector(".ws-term")) : { set() {} };
  if (zh) labCat.set("idle", "", "等待下一次实验");

  const MODES = {
    cli: {
      desc: zh
        ? `选一条命令，观看输入过程、运行日志和绘图结果。更多命令见 <a href="${page.dataset.galleryUrl || "#"}">图集</a>。`
        : 'Pick a command. The console types it, the tool logs, and the figure lands. More commands are in the <a href="' + (page.dataset.galleryUrl || "#") + '">figure gallery</a>.',
      title: "tedex", ps: "$", empty: tr("Figures land here.", "生成的图会显示在这里。"), chips: tr("Choose a command to run", "选择要运行的命令"),
    },
    agent: {
      desc: zh
        ? `选一条请求。智能体会按需加载技能、运行 <code>te</code> 命令，遇到退出码 2 时向你提问。<a href="${page.dataset.skillsUrl || "#"}">了解五项技能</a>`
        : 'Ask in plain language. The agent loads the skill that fits, runs the same <code>te</code> commands, and stops to ask when a tool exits with code 2. <a href="' + (page.dataset.skillsUrl || "#") + '">The five skills</a>',
      title: "claude · tedex", ps: "›", empty: tr("Files the agent writes land here.", "智能体生成的文件会显示在这里。"), chips: tr("Choose a request for the agent", "选择一条请求交给智能体"),
    },
  };

  let mode = "cli";
  let runToken = 0;
  let current = -1;
  let autoplay = !reduceMotion;
  let visible = false;
  let running = false;
  let autoTimer = null;
  let chips = [];
  let pendingAsk = null;
  const catalogue = () => (mode === "agent" ? agentDemos : featured);

  function buildChips() {
    chipBox.innerHTML = "";
    chipBox.setAttribute("aria-label", MODES[mode].chips);
    chips = catalogue().map((demo, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ws-chip";
      if (mode === "agent") {
        b.classList.add("ws-chip-agent");
        b.innerHTML = `<span class="ws-chip-dots" aria-hidden="true">${demo.roles.map((r) => `<i data-role="${r}"></i>`).join("")}</span>${escapeHtml(demo.chip)}`;
      } else {
        b.dataset.group = demo.group;
        b.textContent = demo.chip;
      }
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => { setAutoplay(false); run(i); });
      chipBox.appendChild(b);
      return b;
    });
  }

  function setAutoplay(on) {
    autoplay = on;
    pauseBtn.textContent = on ? tr("Pause", "暂停") : tr("Auto-play", "自动播放");
    pauseBtn.setAttribute("aria-pressed", String(!on));
    clearTimeout(autoTimer);
    if (pendingAsk) pendingAsk.arm(on);
    if (on && !running && visible) autoTimer = setTimeout(next, 900);
  }
  pauseBtn.addEventListener("click", () => setAutoplay(!autoplay));
  const next = () => run((current + 1) % catalogue().length);

  function addLine(html, cls = "", role = "") {
    const line = document.createElement("div");
    line.className = `ws-term-line ${cls}`.trim();
    if (role) line.dataset.role = role;
    line.innerHTML = html;
    history.appendChild(line);
    // Keep the scrollback short: the last two command runs, or the current agent request.
    const runs = history.querySelectorAll(".ws-term-cmd");
    const keep = mode === "agent" ? 1 : 2;
    if (runs.length > keep) {
      while (history.firstChild && history.firstChild !== runs[runs.length - keep]) history.removeChild(history.firstChild);
    }
    term.scrollTop = term.scrollHeight;
    return line;
  }

  function colorCommand(cmd) {
    return escapeHtml(cmd)
      .replace(/^te (\S+)( (?:effective-mass|performance|conductivity|metadata|markdown))?/, (m, c, sub) =>
        `<span class="ws-t-bin">te</span> <span class="ws-t-sub">${c}${sub || ""}</span>`)
      .replace(/(\s)(--?[a-z][\w-]*)/g, '$1<span class="ws-t-flag">$2</span>');
  }

  const MARKS = {
    ok: '<span class="ws-t-ok">✓</span> ',
    done: '<span class="ws-t-done">→</span> ',
    warn: '<span class="ws-t-warn">!</span> ',
  };

  function buildSet(figs) {
    const set = document.createElement("div");
    set.className = `ws-fig-set is-${figs.length}${figs.some((f) => f.wide) ? " has-wide" : ""}`;
    figs.forEach((f) => {
      const el = document.createElement("figure");
      el.className = "ws-fig";
      el.innerHTML = `<img src="${FIG}${f.src}" alt="${escapeHtml(f.alt)}" /><figcaption><span>${f.kicker}</span>${f.title}</figcaption>`;
      set.appendChild(el);
    });
    return set;
  }

  async function swapStage(set, token) {
    const old = stage.querySelector(".ws-fig-set");
    // Wait for images so they float out fully drawn.
    await Promise.all(Array.from(set.querySelectorAll("img")).map((img) => img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
    if (token !== runToken) return;
    if (old) {
      if (reduceMotion) old.remove();
      else old.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-18px) scale(0.97)" }], { duration: 260, easing: "ease-in", fill: "forwards" }).finished.then(() => old.remove());
    }
    empty.hidden = true;
    stage.classList.remove("is-busy", "is-stale");
    stage.appendChild(set);
    if (reduceMotion) return;
    Array.from(set.children).forEach((el, i) => {
      el.animate([
        { opacity: 0, transform: "translate(-34%, 14%) scale(0.55) rotate(-4deg)", filter: "blur(6px)" },
        { opacity: 1, transform: "translate(2%, -2%) scale(1.02) rotate(0.6deg)", filter: "blur(0)", offset: 0.72 },
        { opacity: 1, transform: "none", filter: "blur(0)" },
      ], { duration: 1000, delay: 160 + i * 240, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
  }

  function clearStage() {
    stage.querySelectorAll(".ws-fig-set").forEach((s) => s.remove());
    stage.classList.remove("is-busy", "is-stale");
    empty.textContent = MODES[mode].empty;
    empty.hidden = false;
  }

  // Long commands type faster so every run takes about the same time.
  async function typeInto(text, token, fast) {
    if (reduceMotion) { typed.textContent = text; return; }
    const budget = fast ? 3000 : 3400;
    const scale = Math.min(1, budget / (text.length * (fast ? 24 : 34)));
    for (let i = 0; i < text.length; i++) {
      if (token !== runToken) return;
      typed.textContent = text.slice(0, i + 1);
      const ch = text[i];
      const ms = fast ? (ch === " " ? 40 : 14 + Math.random() * 18) : (ch === " " ? 64 : 20 + Math.random() * 26);
      await sleep(ms * scale);
      term.scrollTop = term.scrollHeight;
    }
    await sleep(fast ? 380 : 520);
  }

  async function runCli(demo, token) {
    typed.textContent = "";
    consoleEl.classList.add("is-typing");
    labCat.set("coding", demo.chip || demo.figs[0].kicker, zh ? "正在输入命令" : undefined);
    await typeInto(demo.cmd, token, false);
    if (token !== runToken) return;
    consoleEl.classList.remove("is-typing");
    addLine(`<span class="ws-ps" aria-hidden="true">$</span>${colorCommand(demo.cmd)}`, "ws-term-cmd");
    typed.textContent = "";
    stage.classList.add("is-busy");
    labCat.set("synth", demo.chip || demo.figs[0].kicker, zh ? "正在绘图" : undefined);

    for (const [kind, text] of demo.log) {
      if (!reduceMotion) await sleep(kind === "done" ? 460 : 340);
      if (token !== runToken) return;
      addLine((MARKS[kind] || "  ") + escapeHtml(text), `ws-term-out${kind === "warn" ? " is-warn" : ""}`);
    }
    await swapStage(buildSet(demo.figs), token);
    if (token !== runToken) return;
    labCat.set("done", demo.chip || demo.figs[0].kicker, zh ? "图表已生成" : undefined);
  }

  /* ---------- Agent board ---------- */
  const cards = {};
  Object.entries(ROLES).forEach(([key, r]) => {
    const card = document.createElement("article");
    card.className = "ws-role";
    card.dataset.role = key;
    card.innerHTML = `
      <header><span class="ws-role-dot" aria-hidden="true"></span><b>${r.name}</b><span class="ws-role-state"></span></header>
      <p class="ws-role-now"></p>
      <footer><span class="ws-role-writes"><span>${r.runs}</span></span><span class="ws-role-files"></span></footer>`;
    board.appendChild(card);
    cards[key] = {
      card,
      state: card.querySelector(".ws-role-state"),
      now: card.querySelector(".ws-role-now"),
      files: card.querySelector(".ws-role-files"),
      count: 0,
    };
  });

  function setRole(key, state, now) {
    const c = cards[key];
    c.card.dataset.state = state;
    c.state.textContent = STATE_LABEL[state];
    if (now !== undefined) { c.now.textContent = now; c.now.title = now; }
  }
  function addFiles(key, n) {
    const c = cards[key];
    c.count += n;
    if (key !== "lead") c.files.textContent = zh ? `${c.count} 个文件` : `${c.count} file${c.count === 1 ? "" : "s"}`;
    if (n && !reduceMotion) c.files.animate([{ transform: "scale(1.25)" }, { transform: "none" }], { duration: 320, easing: "ease-out" });
  }
  function resetBoard() {
    Object.entries(cards).forEach(([key, c]) => {
      c.count = 0;
      c.files.textContent = key === "lead" ? "" : tr("0 files", "0 个文件");
      setRole(key, "idle", ROLES[key].idle);
    });
  }
  resetBoard();

  /* ---------- Agent runs ---------- */
  const roleTag = (key) => `<span class="ws-a-tag" data-role="${key}">${ROLES[key].name}</span>`;
  const STEP_DELAY = { lead: 760, skill: 520, cmd: 560, log: 360, exit: 520, report: 560, ask: 620 };

  // Mode B folder that fills in as `te init --yes` writes it.
  const TREE = [
    { key: "", text: "CuInTe2_Project/", root: true },
    { key: "folders", text: "├── configs/" },
    { key: "config", text: "│   └── workspace.json", note: tr("paths · grouping · units", "路径 · 分组 · 单位") },
    { key: "folders", text: "├── data/" },
    { key: "folders", text: "│   ├── raw/", note: "<system>/<batch_id>/" },
    { key: "folders", text: "│   ├── processed/" },
    { key: "folders", text: "│   ├── references/", note: "literature/ · xrd_cards/" },
    { key: "folders", text: "│   └── metadata/" },
    { key: "ledgers", text: "│       ├── batches.json · samples.json" },
    { key: "ledgers", text: "│       └── lab_metadata.md" },
    { key: "folders", text: "└── outputs/", note: "figures/ · models/ · reports/ · cache/" },
  ];
  function buildTree() {
    const set = document.createElement("div");
    set.className = "ws-fig-set is-1";
    const rows = TREE.map((row) =>
      `<li class="${row.root ? "is-root is-new" : ""}" data-key="${row.key}"><span>${escapeHtml(row.text)}</span>${row.note ? `<em>${escapeHtml(row.note)}</em>` : ""}</li>`).join("");
    set.innerHTML = `<figure class="ws-fig ws-artifact ws-treeart">
      <div class="ws-artifact-head"><span>CuInTe2_Project/ · ${tr("Mode B data folder", "模式 B 数据目录")}</span><em>${tr("empty at start", "初始为空")}</em></div>
      <ul>${rows}</ul>
      <figcaption><span>te init --yes · by_system_batch</span>${tr("Only configuration, data and outputs: no code, no skill files", "只存放配置、数据和输出文件，无需复制代码或技能文件")}</figcaption>
    </figure>`;
    return set;
  }
  function fillTree(keys) {
    keys.forEach((key, k) => stage.querySelectorAll(`.ws-treeart li[data-key="${key}"]`).forEach((li, i) => {
      setTimeout(() => li.classList.add("is-new"), reduceMotion ? 0 : 120 + i * 120 + k * 260);
    }));
  }

  function ask(step, token) {
    return new Promise((resolve) => {
      const box = addLine(
        `<span class="ws-a-ask-q">${roleTag(step.role)}${escapeHtml(step.text)}</span><span class="ws-a-ask-actions"><button type="button">${escapeHtml(step.yes)}</button><button type="button">${escapeHtml(step.no)}</button></span>`,
        "ws-a-line ws-a-ask", step.role);
      const btns = Array.from(box.querySelectorAll("button"));
      let timer = null;
      let poll = null;
      const finish = (i) => {
        clearTimeout(timer);
        clearInterval(poll);
        pendingAsk = null;
        box.classList.remove("is-auto");
        btns.forEach((b, n) => { b.disabled = true; b.classList.toggle("is-chosen", n === i); });
        resolve(i);
      };
      btns.forEach((b, i) => b.addEventListener("click", () => finish(i)));
      // On auto-play the first answer is chosen after a pause; otherwise it waits for a click.
      pendingAsk = {
        arm(on) {
          clearTimeout(timer);
          box.classList.toggle("is-auto", on);
          if (on) timer = setTimeout(() => finish(0), 4200);
        },
      };
      pendingAsk.arm(autoplay);
      poll = setInterval(() => { if (token !== runToken) finish(-1); }, 150);
    });
  }

  // Plays a list of steps; resolves "ok", "declined" or "aborted".
  async function playSteps(steps, token) {
    for (const step of steps) {
      if (token !== runToken) return "aborted";
      if (!reduceMotion) await sleep(STEP_DELAY[step.t] || 420);
      if (token !== runToken) return "aborted";
      const r = step.role;
      if (step.t === "lead") {
        setRole("lead", step.final ? "done" : "delegating", step.text);
        addLine(`${roleTag("lead")}${escapeHtml(step.text)}`, "ws-a-line ws-a-lead", "lead");
      } else if (step.t === "skill") {
        setRole(r, "loaded", tr("SKILL.md read", "已读取 SKILL.md"));
        addLine(`${roleTag(r)}<span class="ws-a-load">${tr("loaded", "已加载")} .agents/skills/${ROLES[r].name}/SKILL.md</span>`, "ws-a-line ws-a-skill", r);
      } else if (step.t === "cmd") {
        setRole(r, "running", step.cmd.replace(/^te /, ""));
        addLine(`${roleTag(r)}<span class="ws-ps" aria-hidden="true">$</span>${colorCommand(step.cmd)}`, "ws-a-line ws-a-cmd", r);
        labCat.set("synth", ROLES[r].name, tr("Agent working", "智能体正在执行任务"));
      } else if (step.t === "log") {
        addLine((MARKS[step.mark] || "  ") + escapeHtml(step.text), `ws-a-line ws-a-out${step.mark === "warn" ? " is-warn" : ""}`, r);
      } else if (step.t === "exit") {
        const outs = step.outputs || [];
        const n = step.count || outs.length;
        const what = step.note || tr(`${n} file${n === 1 ? "" : "s"} written`, `已写入 ${n} 个文件`);
        addLine(`<span class="${step.code ? "ws-t-warn" : "ws-t-done"}">←</span> ${tr("exit", "退出码")} ${step.code} · ${escapeHtml(what)}`, `ws-a-line ws-a-json${step.code ? " is-exit2" : ""}`, r);
        outs.forEach(([kind, path]) => addLine(`<span class="ws-a-kind">${zh ? ({ figure: "图表", file: "文件" }[kind] || kind) : kind}</span><span class="ws-a-path">${escapeHtml(path)}</span>`, "ws-a-line ws-a-file", r));
        if (step.code) setRole(r, "stopped", tr("stopped with a checklist", "已暂停并列出待确认事项"));
        addFiles(r, outs.length ? n : 0);
        if (step.fill) fillTree(step.fill);
      } else if (step.t === "ask") {
        setRole(r, "asking", tr("waiting for your answer", "等待你的答复"));
        labCat.set("idle", "", tr("Waiting for your answer", "等待你的答复"));
        const answer = await ask(step, token);
        if (answer < 0 || token !== runToken) return "aborted";
        addLine(`<span class="ws-ps" aria-hidden="true">›</span>${escapeHtml(answer === 0 ? step.yesSay : step.noSay)}`, "ws-a-user ws-a-reply");
        if (answer === 1) {
          setRole(r, "running", tr("writing up what is needed", "正在整理所需信息"));
          const result = await playSteps(step.noSteps, token);
          return result === "aborted" ? result : "declined";
        }
        setRole(r, "running", tr("continuing with your answer", "根据你的答复继续执行"));
        labCat.set("synth", ROLES[r].name, tr("Agent working", "智能体正在执行任务"));
      } else if (step.t === "report") {
        setRole(r, "done", step.text);
        addLine(`<span class="ws-t-ok">✓</span> ${escapeHtml(step.text)}`, "ws-a-line ws-a-report", r);
      }
    }
    return "ok";
  }

  async function runAgent(demo, token) {
    resetBoard();
    if (stage.querySelector(".ws-fig-set")) stage.classList.add("is-stale");
    typed.textContent = "";
    consoleEl.classList.add("is-typing");
    setRole("lead", "listening", tr("reading your request", "正在读取你的请求"));
    labCat.set("coding", "", tr("Reading the request", "正在读取请求"));
    await typeInto(demo.prompt, token, true);
    if (token !== runToken) return;
    consoleEl.classList.remove("is-typing");
    addLine(`<span class="ws-ps" aria-hidden="true">›</span><span class="ws-a-prompt">${escapeHtml(demo.prompt)}</span>`, "ws-term-cmd ws-a-user");
    typed.textContent = "";
    labCat.set("synth", tr("agent", "智能体"), tr("Agent working", "正在执行任务"));
    if (demo.live === "tree") {
      await swapStage(buildTree(), token);
      if (token !== runToken) return;
    }
    stage.classList.add("is-busy");

    const result = await playSteps(demo.steps, token);
    if (result === "aborted" || token !== runToken) return;
    if (demo.figs && result !== "declined") await swapStage(buildSet(demo.figs), token);
    else stage.classList.remove("is-busy", "is-stale");
    if (token !== runToken) return;
    const declined = result === "declined";
    labCat.set(declined ? "idle" : "done", "", declined ? demo.steps.find((s) => s.t === "ask").noDone : demo.done);
  }

  async function run(index, override) {
    const token = ++runToken;
    clearTimeout(autoTimer);
    running = true;
    const list = catalogue();
    const demo = override || list[index];
    current = override ? Math.max(current, 0) : index;
    chips.forEach((c, i) => { const on = list[i] === demo; c.classList.toggle("is-active", on); c.setAttribute("aria-pressed", String(on)); });
    if (mode === "agent") await runAgent(demo, token);
    else await runCli(demo, token);
    if (token !== runToken) return;
    running = false;
    if (autoplay && visible) autoTimer = setTimeout(next, mode === "agent" ? 9000 : 7000);
  }

  function setMode(nextMode) {
    if (nextMode === mode) return;
    mode = nextMode;
    runToken++;
    running = false;
    current = -1;
    clearTimeout(autoTimer);
    consoleEl.dataset.mode = mode;
    modeBtns.forEach((b) => { const on = b.dataset.mode === mode; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
    board.hidden = mode !== "agent";
    agentNote.hidden = mode !== "agent";
    modeDesc.innerHTML = MODES[mode].desc;
    termTitle.textContent = MODES[mode].title;
    inputPs.textContent = MODES[mode].ps;
    history.innerHTML = "";
    typed.textContent = "";
    consoleEl.classList.remove("is-typing");
    clearStage();
    resetBoard();
    buildChips();
    labCat.set("idle", "", zh ? "等待下一次实验" : undefined);
  }

  modeBtns.forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.mode === mode) return;
    setMode(b.dataset.mode);
    run(0);
  }));
  modeDesc.innerHTML = MODES.cli.desc;
  empty.textContent = MODES.cli.empty;
  buildChips();

  // Play only while the console is on screen (and the Workspace view is open).
  const consoleObserver = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && current === -1) run(0);
    else if (visible && autoplay && !running) { clearTimeout(autoTimer); autoTimer = setTimeout(next, 1600); }
    else if (!visible) clearTimeout(autoTimer);
  }, { threshold: 0.35 });
  consoleObserver.observe(consoleEl);
  if (reduceMotion) setAutoplay(false);

  /* ---------- Syntax highlighting (tiny, purpose-built) ---------- */
  const RULES = {
    py: /(#.*$)|(r?"(?:[^"\\]|\\.)*")|\b(def|for|in|if|not|or|and|continue|return|import|from|None|True|False)\b|\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b|\b([A-Za-z_]\w*)(?=\()/gm,
    json: /("(?:[^"\\]|\\.)*")(\s*:)|("(?:[^"\\]|\\.)*")|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:e-?\d+)?)/g,
  };

  function highlightLine(line, lang) {
    if (lang === "md") {
      if (/^#{1,6}\s/.test(line)) return `<span class="tk-h">${escapeHtml(line)}</span>`;
      if (/^<!--/.test(line)) return `<span class="tk-c">${escapeHtml(line)}</span>`;
      return escapeHtml(line)
        .replace(/`([^`]+)`/g, '<span class="tk-s">`$1`</span>')
        .replace(/\|/g, '<span class="tk-p">|</span>')
        .replace(/^(- )(Raw|Processed):/, '$1<span class="tk-k">$2</span>:');
    }
    if (lang === "sh") {
      if (/^\$ /.test(line)) return `<span class="ws-ps">$</span> ${colorCommand(line.slice(2))}`;
      return escapeHtml(line).replace(/`([^`]+)`/g, '<span class="tk-s">`$1`</span>');
    }
    const re = RULES[lang];
    let out = "";
    let last = 0;
    line.replace(re, (m, ...g) => {
      const at = g[g.length - 2];
      out += escapeHtml(line.slice(last, at));
      last = at + m.length;
      if (lang === "py") {
        const [c, s, k, n, f] = g;
        if (c) out += `<span class="tk-c">${escapeHtml(c)}</span>`;
        else if (s) out += `<span class="tk-s">${escapeHtml(s)}</span>`;
        else if (k) out += `<span class="tk-k">${k}</span>`;
        else if (n) out += `<span class="tk-n">${n}</span>`;
        else if (f) out += `<span class="tk-f">${f}</span>`;
      } else {
        const [key, colon, s, lit, n] = g;
        if (key) out += `<span class="tk-key">${escapeHtml(key)}</span>${colon}`;
        else if (s) out += `<span class="tk-s">${escapeHtml(s)}</span>`;
        else if (lit) out += `<span class="tk-k">${lit}</span>`;
        else if (n) out += `<span class="tk-n">${n}</span>`;
      }
      return m;
    });
    return out + escapeHtml(line.slice(last));
  }

  function parseRanges(spec) {
    const set = new Set();
    (spec || "").split(",").filter(Boolean).forEach((part) => {
      const [a, b] = part.split("-").map(Number);
      for (let n = a; n <= (b || a); n++) set.add(n);
    });
    return set;
  }

  // Match Bench's window header while keeping long code scrollable underneath.
  page.querySelectorAll(".ws-code-window").forEach((panel) => {
    const pre = panel.querySelector(".ws-code");
    const bar = document.createElement("div");
    bar.className = "ws-term-bar";
    bar.innerHTML = '<span class="ws-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="ws-term-title"></span>';
    bar.lastElementChild.textContent = pre.dataset.file || (pre.dataset.lang === "sh" ? tr("Shell", "终端") : "JSON");
    panel.prepend(bar);
  });

  page.querySelectorAll(".ws-code").forEach((pre) => {
    const code = pre.querySelector("code");
    const hl = parseRanges(pre.dataset.hl);
    const lines = code.textContent.split("\n");
    code.innerHTML = lines.map((l, i) =>
      `<span class="ws-ln${hl.has(i + 1) ? " is-hl" : ""}" style="--i:${i}">${highlightLine(l, pre.dataset.lang) || " "}</span>`).join("");
  });

  /* ---------- Database walkthrough ---------- */
  if (page.querySelector("[data-ws-tabs]")) {
  const codes = Array.from(page.querySelectorAll(".ws-db-panel .ws-code"));
  const notes = [
    tr("Excerpt. Excel lock files (~$…) are skipped, and .xlsx is accepted only for LFA files.", "代码节选。跳过 Excel 锁定文件（~$…），仅 LFA 支持 .xlsx。"),
    tr("Excerpt. Missing batches are created the same way and marked “fill manually”.", "代码节选。缺失的批次也会按同样的方式补建，并标记为“手动填写”。"),
    tr("Illustrative record. The Raw/Processed lines are read-only; the importer ignores them.", "示例记录。Raw 和 Processed 两行只读，导入时会跳过。"),
    tr("The same record after import. The round trip is covered by tests/test_lab_markdown_roundtrip.py.", "导入后的同一条记录。导入导出测试见 tests/test_lab_markdown_roundtrip.py。"),
    tr("Excerpt. The map holds 20 header spellings; derived columns use the SPB helpers.", "代码节选。映射表可识别 20 种表头写法，衍生列由 SPB 辅助函数计算。"),
    tr("Real record from a literature workbook of 31 GeSe-based samples.", "这条真实记录来自包含 31 个 GeSe 基样品的文献工作簿。"),
    tr("Real values from the same sample, rounded for display.", "同一样品的真实数值，展示时做了四舍五入。"),
  ];
  const steps = Array.from(page.querySelectorAll(".ws-db-step"));
  const tabBox = page.querySelector("[data-ws-tabs]");
  const fileTitle = page.querySelector(".ws-db-panel .ws-term-title");
  const note = page.querySelector("[data-ws-note]");
  let activeStep = -1;

  const tabs = codes.map((pre, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ws-code-tab";
    b.setAttribute("role", "tab");
    b.id = `ws-code-tab-${i}`;
    pre.setAttribute("role", "tabpanel");
    pre.setAttribute("aria-labelledby", b.id);
    pre.tabIndex = 0;
    const file = pre.dataset.file;
    b.innerHTML = `<span>${String(i + 1).padStart(2, "0")}</span>${file.split("/").pop()}`;
    b.title = file;
    b.addEventListener("click", () => setStep(i, { fromTab: true }));
    tabBox.appendChild(b);
    return b;
  });

  function setStep(i, opts = {}) {
    if (i === activeStep) return;
    activeStep = i;
    steps.forEach((s, n) => s.classList.toggle("is-active", n === i));
    tabs.forEach((t, n) => { t.classList.toggle("is-active", n === i); t.setAttribute("aria-selected", String(n === i)); t.tabIndex = n === i ? 0 : -1; });
    codes.forEach((c, n) => { c.classList.toggle("is-active", n === i); c.hidden = n !== i; });
    fileTitle.textContent = codes[i].dataset.file;
    note.textContent = notes[i];
    if (opts.fromTab) tabs[i].scrollIntoView({ block: "nearest", inline: "nearest" });
    else tabs[i].parentElement.scrollTo({ left: tabs[i].offsetLeft - 24, behavior: reduceMotion ? "auto" : "smooth" });
  }
  steps.forEach((s, i) => s.addEventListener("click", () => setStep(i)));
  tabBox.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n = (activeStep + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setStep(n, { fromTab: true });
    tabs[n].focus();
  });
  setStep(0);

  // On wide screens the code panel is sticky and follows the step in the middle of the viewport.
  const wide = window.matchMedia("(min-width: 981px)");
  const stepObserver = new IntersectionObserver((entries) => {
    if (!wide.matches) return;
    entries.forEach((e) => { if (e.isIntersecting) setStep(steps.indexOf(e.target)); });
  }, { rootMargin: "-42% 0px -52% 0px" });
  steps.forEach((s) => stepObserver.observe(s));

  }

  /* ---------- Showcase ---------- */
  if (page.querySelector("[data-ws-case-tabs]")) {
  const caseTabs = page.querySelector("[data-ws-case-tabs]");
  const casePanel = page.querySelector("[data-ws-case-panel]");
  let activeCase = -1;
  const caseBtns = CASES.map((c, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ws-case-tab";
    b.setAttribute("role", "tab");
    b.id = `ws-case-tab-${i}`;
    b.innerHTML = `<span class="ws-case-n">${c.n}</span><span class="ws-case-short">${escapeHtml(c.short)}</span><span class="ws-chip-dots" aria-hidden="true">${c.roles.map((r) => `<i data-role="${r}"></i>`).join("")}</span>`;
    b.addEventListener("click", () => setCase(i));
    caseTabs.appendChild(b);
    return b;
  });
  caseTabs.addEventListener("keydown", (e) => {
    if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    const n = (activeCase + step + CASES.length) % CASES.length;
    setCase(n);
    caseBtns[n].focus();
  });

  function setCase(i) {
    if (i === activeCase) return;
    activeCase = i;
    const c = CASES[i];
    caseBtns.forEach((b, n) => { b.classList.toggle("is-active", n === i); b.setAttribute("aria-selected", String(n === i)); b.tabIndex = n === i ? 0 : -1; });
    casePanel.setAttribute("aria-labelledby", caseBtns[i].id);
    const skills = c.roles.map((r) => `<span class="ws-case-skill" data-role="${r}">${ROLES[r].name}</span>`).join("");
    const metrics = c.metrics.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    const figs = c.figs.map((f) =>
      `<figure class="ws-case-fig${f.wide ? " is-wide" : ""}"><div><img src="${FIG}${f.src}" alt="${escapeHtml(stripTags(f.title))}" loading="lazy" /></div><figcaption>${f.title}</figcaption></figure>`).join("");
    const cmds = c.cmds.map((cmd) => `<span class="ws-term-line"><span class="ws-ps" aria-hidden="true">$</span>${colorCommand(cmd)}</span>`).join("");
    casePanel.innerHTML = `
      <header class="ws-case-head">
        <p class="ws-case-cat">${tr("Case", "案例")} ${c.n} · ${c.cat}</p>
        <h4>${c.title}</h4>
        <p class="ws-case-sys">${c.system}</p>
        <div class="ws-case-skills">${skills}</div>
      </header>
      <blockquote class="ws-case-prompt"><span>${tr("Request", "请求")}</span>${escapeHtml(c.prompt)}</blockquote>
      <dl class="ws-case-metrics">${metrics}</dl>
      <div class="ws-case-figs${c.figs.filter((f) => !f.wide).length === 3 ? " cols-3" : ""}">${figs}</div>
      <p class="ws-case-note">${c.note}</p>
      <div class="ws-case-cmds" aria-label="${tr("Commands for this case", "本案例使用的命令")}">${cmds}</div>`;
    if (!reduceMotion) casePanel.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "ease-out" });
  }
  setCase(0);
  }

  /* ---------- Gallery ---------- */
  const playDemo = (demo) => {
    setAutoplay(false);
    setMode("cli");
    consoleEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    const i = featured.indexOf(demo);
    if (i >= 0) run(i); else run(-1, demo);
  };
  const gallery = page.querySelector("[data-ws-gallery]");
  const galleryCards = [];
  if (gallery) demos.forEach((demo) => {
    [...demo.figs, ...(demo.more || [])].forEach((f) => {
      const card = document.createElement("figure");
      card.className = "ws-gcard";
      card.dataset.group = demo.group;
      card.innerHTML = `
        <div class="ws-gcard-img"><img src="${FIG}${f.src}" alt="${escapeHtml(f.alt)}" loading="lazy" /></div>
        <figcaption>
          <span class="ws-gcard-kicker">${f.kicker}</span>
          <h4>${f.title}</h4>
          <code class="ws-gcard-cmd">${colorCommand(demo.cmd)}</code>
          <button type="button" class="ws-gcard-run">${tr("Run in console", "在控制台回放")} <span aria-hidden="true">→</span></button>
        </figcaption>`;
      card.querySelector(".ws-gcard-run").addEventListener("click", () => {
        if (hasConsole) playDemo(demo);
        else window.location.href = `${page.dataset.consoleUrl}#run-${demos.indexOf(demo)}`;
      });
      gallery.appendChild(card);
      galleryCards.push(card);
    });
  });

  const filterBtns = Array.from(page.querySelectorAll("[data-ws-filter] button"));
  filterBtns.forEach((btn) => btn.addEventListener("click", () => {
    const f = btn.dataset.filter;
    filterBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
    galleryCards.forEach((c) => { c.hidden = f !== "all" && c.dataset.group !== f; });
  }));

  // A gallery card on another page links here with #run-<number>.
  const asked = hasConsole && /^#run-(\d+)$/.exec(window.location.hash);
  if (asked && demos[Number(asked[1])]) playDemo(demos[Number(asked[1])]);

  /* ---------- Scroll reveals ---------- */
  const revealTargets = page.querySelectorAll(".ws-section-head, .ws-mode-card, .ws-skill, .ws-db-map, .ws-pipe-track, .ws-ag-rules li, .ws-ag-panel, .ws-case, .ws-eng-card, .ws-eng-figure, .ws-gcard");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-in"));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); revealObserver.unobserve(e.target); } });
    }, { threshold: 0.12 });
    revealTargets.forEach((el) => { el.classList.add("ws-reveal"); revealObserver.observe(el); });
  }
})();
