// SurokkhaTEX: supply chain map, marketing plan, stakeholder map
(function () {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const NS = "http://www.w3.org/2000/svg";
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

  // ---------- tabs ----------
  $$(".ops-tabs button").forEach(b => b.addEventListener("click", () => {
    $$(".ops-tabs button").forEach(x => x.classList.toggle("on", x === b));
    $$(".ops-pane").forEach(p => p.hidden = p.id !== b.dataset.pane);
  }));

  // ---------- shared Bangladesh map ----------
  const M = window.BDMAP;
  const P = (lon, lat) => [(lon - M.X0) * M.S, (M.Y1 - lat) * M.S * M.KY];
  const smooth = (pts) => { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`; } return d; };
  const arc = (a, b, k = .18) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1]; return `Q${mx - dy * k} ${my + dx * k} ${b[0]} ${b[1]}`; };
  const CITY = { Dhaka: [90.41, 23.81], Chattogram: [91.83, 22.36], Rajshahi: [88.6, 24.37], Khulna: [89.56, 22.85], Barishal: [90.35, 22.7], Sylhet: [91.87, 24.9], Rangpur: [89.25, 25.75], Mymensingh: [90.41, 24.75] };
  const RIVERS = [["Padma", [[88.05, 24.85], [88.3, 24.6], [88.6, 24.33], [89.0, 24.08], [89.35, 23.95], [89.75, 23.8], [90.2, 23.55], [90.6, 23.25]], [89.1, 23.9]],
    ["Jamuna", [[89.72, 25.95], [89.68, 25.4], [89.75, 24.9], [89.78, 24.4], [89.72, 24.0], [89.75, 23.8]], [89.82, 25.2]],
    ["Meghna", [[91.05, 24.4], [90.95, 24.05], [90.75, 23.6], [90.62, 23.22], [90.7, 22.8], [90.85, 22.35]], [90.95, 23.0]]];
  function baseMap(svg, id, opt = {}) {
    svg.setAttribute("viewBox", `0 0 ${M.W} ${M.H}`);
    const defs = el("defs", {}, svg);
    defs.innerHTML = `<linearGradient id="${id}land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9C2"/><stop offset="1" stop-color="#F7C67F"/></linearGradient>
      <linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F7FC"/><stop offset="1" stop-color="#D9E8F7"/></linearGradient>
      <pattern id="${id}wave" width="44" height="18" patternUnits="userSpaceOnUse"><path d="M0 9 q11 -7 22 0 t22 0" fill="none" stroke="#C3D7EE" stroke-width="1.4"/></pattern>
      <pattern id="${id}dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#E2D6C2"/></pattern>
      <filter id="${id}sh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#B8742A" flood-opacity=".28"/></filter>
      <filter id="${id}glow"><feGaussianBlur stdDeviation="4"/></filter>`;
    el("rect", { width: M.W, height: M.H, fill: `url(#${id}sea)` }, svg);
    el("rect", { y: M.H * .62, width: M.W, height: M.H * .38, fill: `url(#${id}wave)`, opacity: .8 }, svg);
    [M.india, M.mm].forEach(d => { el("path", { d, fill: "#F7F1E7", stroke: "#E2D5BF", "stroke-width": 1.5 }, svg); el("path", { d, fill: `url(#${id}dots)` }, svg); });
    el("path", { d: M.bd, fill: `url(#${id}land)`, stroke: "#D9822B", "stroke-width": 2.2, "stroke-linejoin": "round", filter: `url(#${id}sh)` }, svg);
    RIVERS.forEach(([n, pts, lp]) => { const q = pts.map(p => P(...p));
      el("path", { d: smooth(q), fill: "none", stroke: "#fff", "stroke-width": 7, "stroke-linecap": "round", opacity: .8 }, svg);
      el("path", { d: smooth(q), fill: "none", stroke: "#8FB8E3", "stroke-width": 3.2, "stroke-linecap": "round" }, svg);
      const t = el("text", { x: P(...lp)[0], y: P(...lp)[1], class: "bd-river" }, svg); t.textContent = n; });
    const lab = (t, lon, lat, c) => { const p = P(lon, lat), e = el("text", { x: p[0], y: p[1], class: c, "text-anchor": "middle" }, svg); e.textContent = t; };
    lab("INDIA", 88.42, 22.95, "bd-country"); lab("INDIA", 92.9, 25.75, "bd-country"); lab("MYANMAR", 93.35, 21.4, "bd-country");
    lab("Bay of Bengal", 90.9, 21.0, "bd-sea");
    if (opt.cities !== false) Object.entries(CITY).forEach(([n, ll]) => { const p = P(...ll); el("circle", { cx: p[0], cy: p[1], r: 4, fill: "#1E2A9E", opacity: .55 }, svg);
      const t = el("text", { x: p[0] + (n === "Rangpur" ? 22 : 8), y: p[1] - 7, class: "bd-city" }, svg); t.textContent = n; });
    // compass + scale (100 km ≈ 0.9° latitude)
    const cg = el("g", { transform: `translate(${M.W - 70} 70)` }, svg);
    el("circle", { r: 30, fill: "#fff", stroke: "#EFE3CE", "stroke-width": 2 }, cg);
    el("path", { d: "M0 -22 L7 0 L0 -4 L-7 0Z", fill: "#D9822B" }, cg); el("path", { d: "M0 22 L7 0 L0 4 L-7 0Z", fill: "#C9CDE0" }, cg);
    const nt = el("text", { y: -34, "text-anchor": "middle", class: "bd-compass" }, cg); nt.textContent = "N";
    const km = .9 * M.S * M.KY, sg = el("g", { transform: `translate(40 ${M.H - 40})` }, svg);
    el("rect", { width: km, height: 7, rx: 3.5, fill: "#15172B" }, sg); el("rect", { width: km / 2, height: 7, rx: 3.5, fill: "#EBA33A" }, sg);
    const st = el("text", { y: -8, class: "bd-scale" }, sg); st.textContent = "100 km";
    return svg;
  }

  // ---------- 1. supply chain ----------
  const steps = [
    { n: "Jute farms", where: "Rangpur + Faridpur", ll: [89.25, 25.75], alt: [[89.84, 23.61]], time: "Harvest season", cost: "Raw Tossa Tk 134 / kg (Tk 5,000 a maund) · fibre = Tk 213 per kg of fabric", what: "We buy raw Tossa jute straight from farming districts." },
    { n: "Spinning + weaving", where: "BJSA member mills", ll: [90.0, 24.42], time: "2-3 weeks", cost: "Spinning Tk 52 + weaving Tk 45 per kg", what: "Fibre is spun into yarn and woven into 150-250 GSM fabric." },
    { n: "Treatment", where: "Gazipur dyeing house", ll: [90.42, 24.0], inset: true, time: "2 days", cost: "Softening Tk 35 + copper Tk 42 + finishing Tk 35 per kg", what: "Reetha, green tea and neem soften the jute; copper is bonded and heat-fixed into the fibre." },
    { n: "Stitching", where: "Mirpur, Dhaka", ll: [90.36, 23.81], inset: true, time: "3 days", cost: "Tk 30 per sheet · Tk 50 per gown · Tk 220 per curtain", what: "Gowns, sheets, curtains, masks and handkerchiefs are cut and stitched." },
    { n: "QC + kill-test", where: "Dhaka hub", ll: [90.40, 23.75], inset: true, time: "Same day", cost: "Pack + QC Tk 20 per piece", what: "A swatch from every batch is kill-tested before anything ships." },
    { n: "To hospitals + people", where: "Dhaka first, then Chattogram + Sylhet", ll: [91.83, 22.36], alt: [[91.87, 24.9], [88.6, 24.37], [89.94, 24.92]], time: "Same day in Dhaka", cost: "Kit Tk 1,800 / bed · Care Plan Tk 650 / bed / month", what: "Hospitals get kits and the Care Plan; people order through bKash pre-orders. Pre-orders already from Dhaka, Chattogram, Rajshahi, Jamalpur." }
  ];
  const svg = $("#scMap");
  if (svg && M) {
    baseMap(svg, "sc");
    const dk = P(90.39, 23.86), IC = [M.W - 128, M.H * .5], IR = 112, Z = 3.6;
    const ip = (ll) => [IC[0] + (ll[0] - 90.39) * M.S * Z, IC[1] + (23.875 - ll[1]) * M.S * M.KY * Z];
    const pos = steps.map(s => s.inset ? ip(s.ll) : P(...s.ll));
    // route: farms → mills → Dhaka → Chattogram (+ Faridpur feeder)
    const far = P(89.84, 23.61), route = `M${pos[0][0]} ${pos[0][1]} ${arc(pos[0], pos[1])} ${arc(pos[1], dk)} ${arc(dk, pos[5], -.15)}`;
    el("path", { d: route, fill: "none", stroke: "#fff", "stroke-width": 9, "stroke-linecap": "round", opacity: .9 }, svg);
    el("path", { id: "scRoute", d: route, fill: "none", stroke: "#1E2A9E", "stroke-width": 3.5, "stroke-dasharray": "2 9", "stroke-linecap": "round", class: "sc-route" }, svg);
    el("path", { d: `M${far[0]} ${far[1]} ${arc(far, pos[1], -.2)}`, fill: "none", stroke: "#1E2A9E", "stroke-width": 2.5, "stroke-dasharray": "2 8", "stroke-linecap": "round", opacity: .55 }, svg);
    steps[5].alt.forEach(a => { const p = P(...a); el("path", { d: `M${dk[0]} ${dk[1]} ${arc(dk, p, .2)}`, fill: "none", stroke: "#2E9E6B", "stroke-width": 2.2, "stroke-dasharray": "2 8", "stroke-linecap": "round", opacity: .7 }, svg); });
    // travelling parcel
    const parcel = el("g", {}, svg); el("circle", { r: 11, fill: "#EBA33A", opacity: .35, filter: "url(#scglow)" }, parcel); el("circle", { r: 6, fill: "#EBA33A", stroke: "#fff", "stroke-width": 2 }, parcel);
    const am = el("animateMotion", { dur: "9s", repeatCount: "indefinite", rotate: "auto" }, parcel); el("mpath", { href: "#scRoute" }, am);
    // delivery cities
    [[89.84, 23.61, "Faridpur", "#D9822B"], [91.87, 24.9, "", "#2E9E6B"], [88.6, 24.37, "", "#2E9E6B"], [89.94, 24.92, "Jamalpur", "#2E9E6B"]].forEach(([lo, la, n, c]) => { const p = P(lo, la);
      el("circle", { cx: p[0], cy: p[1], r: 8, fill: "#fff", stroke: c, "stroke-width": 3 }, svg);
      if (n) { const L = n === "Jamalpur"; const t = el("text", { x: p[0] + (L ? -12 : 12), y: p[1] + (L ? 5 : 16), "text-anchor": L ? "end" : "start", class: "bd-city" }, svg); t.textContent = n; } });
    // Dhaka zoom inset
    el("circle", { cx: dk[0], cy: dk[1], r: 20, fill: "none", stroke: "#1E2A9E", "stroke-width": 2.5 }, svg);
    const ang = Math.atan2(IC[1] - dk[1], IC[0] - dk[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
    el("path", { d: `M${dk[0] + nx * 20} ${dk[1] + ny * 20} L${IC[0] + nx * IR} ${IC[1] + ny * IR} M${dk[0] - nx * 20} ${dk[1] - ny * 20} L${IC[0] - nx * IR} ${IC[1] - ny * IR}`, stroke: "#1E2A9E", "stroke-width": 1.5, "stroke-dasharray": "4 5", opacity: .5 }, svg);
    const ig = el("g", {}, svg);
    el("circle", { cx: IC[0], cy: IC[1], r: IR + 8, fill: "#fff", filter: "url(#scsh)" }, ig);
    el("circle", { cx: IC[0], cy: IC[1], r: IR, fill: "#FFF3DE", stroke: "#1E2A9E", "stroke-width": 2.5 }, ig);
    const ih = el("text", { x: IC[0], y: IC[1] - IR - 18, "text-anchor": "middle", class: "bd-inset" }, ig); ih.textContent = "DHAKA ZOOM";
    const tu = el("path", { d: `M${ip([90.33, 23.7])[0]} ${ip([90.33, 23.7])[1]} C${ip([90.3, 23.82])[0]} ${ip([90.3, 23.82])[1]} ${ip([90.38, 23.95])[0]} ${ip([90.38, 23.95])[1]} ${ip([90.45, 24.05])[0]} ${ip([90.45, 24.05])[1]}`, fill: "none", stroke: "#8FB8E3", "stroke-width": 4, "stroke-linecap": "round", opacity: .7 }, ig);
    el("path", { d: `M${pos[2][0]} ${pos[2][1]} ${arc(pos[2], pos[3], .3)} ${arc(pos[3], pos[4], .4)}`, fill: "none", stroke: "#1E2A9E", "stroke-width": 3, "stroke-dasharray": "2 8", "stroke-linecap": "round", class: "sc-route" }, ig);
    [["Gazipur", 2, 1], ["Mirpur", 3, -1], ["Hub", 4, 1]].forEach(([n, i, d]) => { const t = el("text", { x: pos[i][0] + d * 24, y: pos[i][1] + 5, "text-anchor": d > 0 ? "start" : "end", class: "bd-city b" }, ig); t.textContent = n; });
    // numbered pins
    steps.forEach((s, i) => { const [x, y] = pos[i];
      const g = el("g", { class: "sc-pin", "data-i": i, tabindex: 0, transform: `translate(${x} ${y})` }, svg);
      el("circle", { r: 26, class: "sc-halo" }, g);
      el("path", { d: "M0 0 C-10 -12 -16 -18 -16 -28 A16 16 0 1 1 16 -28 C16 -18 10 -12 0 0Z", class: "sc-drop" }, g);
      const t = el("text", { y: -22, "text-anchor": "middle", fill: "#fff", "font-weight": 800, "font-size": 15 }, g); t.textContent = i + 1;
      g.addEventListener("click", () => pick(i)); g.addEventListener("keydown", e => e.key === "Enter" && pick(i)); });
    // legend
    const lg = el("g", { transform: `translate(40 ${M.H - 150})` }, svg);
    el("rect", { width: 220, height: 88, rx: 14, fill: "#fff", stroke: "#EFE3CE" }, lg);
    [["#1E2A9E", "Step in our chain", "drop"], ["#D9822B", "More jute farms", "o"], ["#2E9E6B", "Delivery + pre-order city", "o"]].forEach(([c, t, k], i) => { const y = 22 + i * 24;
      if (k === "drop") el("circle", { cx: 20, cy: y, r: 7, fill: c }, lg); else el("circle", { cx: 20, cy: y, r: 6, fill: "#fff", stroke: c, "stroke-width": 3 }, lg);
      const tx = el("text", { x: 36, y: y + 4, class: "bd-legend" }, lg); tx.textContent = t; });
    const list = $("#scSteps");
    list.innerHTML = steps.map((s, i) => `<button class="sc-step" data-i="${i}"><b>${i + 1}</b><span><strong>${s.n}</strong><em>${s.where} · ${s.time}</em></span></button>`).join("");
    $$(".sc-step", list).forEach(b => b.addEventListener("click", () => pick(+b.dataset.i)));
    function pick(i) {
      const s = steps[i];
      $$(".sc-step").forEach(b => b.classList.toggle("on", +b.dataset.i === i));
      $$(".sc-pin").forEach(g => g.classList.toggle("on", +g.dataset.i === i));
      $("#scDetail").innerHTML = `<p class="eyebrow">Step ${i + 1} · ${s.where}</p><h3>${s.n}</h3><p>${s.what}</p><p class="sc-cost">${s.cost}</p><p class="tiny">Time: ${s.time}</p>`;
    }
    pick(0);
  }

  // ---------- rollout map (marketing) ----------
  const ro = $("#roMap");
  if (ro && M) {
    baseMap(ro, "ro", { cities: false });
    const years = [
      { y: "2027", beds: "250 beds", note: "3 paid ward trials in Dhaka private hospitals. Doctors + bKash pre-orders for people.", c: [["Dhaka", 90.41, 23.81, "250"]], r: 40 },
      { y: "2028", beds: "1,000 beds", note: "Dhaka hospital groups (3+ branches) and our first government tender.", c: [["Dhaka", 90.41, 23.81, "1,000"]], r: 62 },
      { y: "2029", beds: "3,000 beds", note: "Chattogram and Sylhet through city distributors. Break-even year.", c: [["Dhaka", 90.41, 23.81, ""], ["Chattogram", 91.83, 22.36, ""], ["Sylhet", 91.87, 24.9, ""]], r: 46, total: "3,000 beds across 3 cities" }
    ];
    const pre = [["Dhaka", 90.41, 23.81], ["Chattogram", 91.83, 22.36], ["Rajshahi", 88.6, 24.37], ["Jamalpur", 89.94, 24.92]];
    pre.forEach(([n, lo, la]) => { const p = P(lo, la); el("circle", { cx: p[0], cy: p[1], r: 7, fill: "#fff", stroke: "#2E9E6B", "stroke-width": 3 }, ro); });
    const layer = el("g", {}, ro), labels = el("g", {}, ro);
    const bt = $("#roYears"), info = $("#roInfo");
    bt.innerHTML = years.map((y, i) => `<button data-i="${i}">${y.y}<small>${y.beds}</small></button>`).join("");
    function show(i) {
      $$("#roYears button").forEach(b => b.classList.toggle("on", +b.dataset.i === i));
      layer.innerHTML = ""; labels.innerHTML = "";
      const on = years[i].c.map(c => c[0]);
      pre.forEach(([n, lo, la]) => { const p = P(lo, la), big = on.includes(n), off = big ? years[i].r * .55 + 22 : 18;
        const t = el("text", { x: p[0], y: p[1] + off, "text-anchor": big ? "middle" : "start", dx: big ? 0 : 12, class: "bd-city b" }, labels); t.textContent = n; });
      if (!pre.find(x => x[0] === "Sylhet") && on.includes("Sylhet")) { const p = P(91.87, 24.9), t = el("text", { x: p[0], y: p[1] + years[i].r * .55 + 22, "text-anchor": "middle", class: "bd-city b" }, labels); t.textContent = "Sylhet"; }
      years[i].c.forEach(([n, lo, la, b]) => { const p = P(lo, la), r = years[i].r;
        el("circle", { cx: p[0], cy: p[1], r, fill: "#1E2A9E", opacity: .16, class: "ro-pulse" }, layer);
        el("circle", { cx: p[0], cy: p[1], r: r * .55, fill: "#1E2A9E", opacity: .9 }, layer);
        if (b) { const t = el("text", { x: p[0], y: p[1] + 6, "text-anchor": "middle", class: "ro-num" }, layer); t.textContent = b; } });
      info.innerHTML = `<b>${years[i].y} · ${years[i].total || years[i].beds}</b><span>${years[i].note}</span>`;
    }
    $$("#roYears button").forEach(b => b.addEventListener("click", () => show(+b.dataset.i)));
    show(0);
  }

  // ---------- 2. marketing ----------
  const plans = [
    { t: "Year 1 · Hospitals", name: "Every Bed Protected", kpi: "3 paid ward trials → 250 beds on the Care Plan", st: [["Aware", "Doctor meetings in ICU + surgery, healthcare expo stall, conference poster, LinkedIn case story"], ["Consider", "Proof pack for purchase managers: lab report + DGDA letter"], ["Convert", "Paid trial: 3 private hospitals, 20-50 beds, 3 months at Tk 500 / bed / month; vendor + e-GP listing"]] },
    { t: "Year 1 · People", name: "Carry Clean", kpi: "Already 25 paid pre-orders (Tk 8,400) + 26 on the waitlist", st: [["Aware", "Our story video + families' testimonials on Facebook, Instagram, YouTube"], ["Consider", "Campus booths: 200 samples for nursing and medical students; 4 doctor videos"], ["Convert", "bKash pre-orders on this site, combo pack, Daraz, Topkhana, hospital pharmacies"]] },
    { t: "Year 2 · Dhaka", name: "Grow in Dhaka", kpi: "1,000 beds · first e-GP tender won", st: [["Aware", "Case stories to hospital-group head offices; register with CMSD; short videos for families"], ["Consider", "Reference hospital visits; tender papers with Intertek / Bureau Veritas certificates"], ["Convert", "Hospital-group deal (3+ branches); pharmacy chain listing + Daraz"]] },
    { t: "Year 3 · Beyond Dhaka", name: "Go national", kpi: "3,000 beds in 3 cities · break-even", st: [["Aware", "City distributors in Chattogram + Sylhet (12% margin); NGO clinic samples"], ["Consider", "Local hospital demos with our distributors"], ["Convert", "Annual NGO supply contracts; supershop launch"]] }
  ];
  const mt = $("#mkTabs"), mb = $("#mkBody");
  if (mt) {
    mt.innerHTML = plans.map((p, i) => `<button data-i="${i}" class="${i ? "" : "on"}"><small>${p.t}</small>${p.name}</button>`).join("");
    const show = i => { const p = plans[i];
      $$("#mkTabs button").forEach(b => b.classList.toggle("on", +b.dataset.i === i));
      mb.innerHTML = `<div class="mk-funnel">${p.st.map((s, k) => `<div class="mk-stage" style="--k:${k}"><span>${k + 1}</span><b>${s[0]}</b><p>${s[1]}</p></div>`).join('<i class="mk-arrow">→</i>')}</div><div class="mk-kpi"><b>Target</b> ${p.kpi}</div>`; };
    $$("#mkTabs button").forEach(b => b.addEventListener("click", () => show(+b.dataset.i)));
    show(0);
  }

  // ---------- 3. stakeholders ----------
  const groups = [
    { k: "cust", n: "Customers", c: "#1E2A9E", items: [["Private hospitals", "Primary buyer: kit + Care Plan", "Fewer infections, no new process", "Paid trials, then contracts"], ["Public hospitals (CMSD / e-GP)", "Tender buyer from Year 2", "Lower-cost protected linen", "Certificates + tender papers"], ["Doctors + nurses", "Open the door to hospitals", "Safer wards, credible proof", "Testimonials, trial champions"], ["NGO + relief clinics", "Supply contracts from Year 3", "Durable, local linen", "Annual orders"], ["Families + students", "Masks, handkerchiefs, pre-orders", "Everyday protection", "Early cash + word of mouth"]] },
    { k: "sup", n: "Suppliers", c: "#D9822B", items: [["Jute farmers", "Raw Tossa from Rangpur + Faridpur", "Steady buyer (70 t a year by 2029)", "Fibre at Tk 134 / kg"], ["BJSA member mills", "Spinning + weaving", "New medical-grade orders", "Yarn and fabric, 2-3 weeks"], ["Gazipur dyeing houses", "Softening + copper + heat-fix", "Paid treatment runs", "2-day turnaround, ETP compliance"], ["Mirpur stitching units", "Cut + stitch", "Regular piece work", "3-day turnaround"], ["Topkhana suppliers", "Trims + packaging", "Repeat orders", "Reliable trims at low cost"]] },
    { k: "val", n: "Validators + regulators", c: "#2E9E6B", items: [["Intertek / Bureau Veritas", "Lab tests (planned, Months 1-5)", "Testing contracts", "99.9% kill, wash, skin tests"], ["DGDA", "Decides if it is a medical device", "Safe, compliant products", "Classification letter"], ["BUTEX / BJRI", "Textile research partner", "Applied research", "Recipe and process support"], ["University lab", "First kill check (Month 1)", "Student research", "AATCC 147 test"]] },
    { k: "ch", n: "Channels", c: "#8B5A12", items: [["bKash", "Payments for pre-orders", "Transactions", "Easy mobile payment"], ["Daraz", "Online store", "Sales commission", "National reach"], ["Pharmacies", "Hospital + chain pharmacies", "New product margin", "Shelf space"], ["City distributors", "Chattogram + Sylhet (Year 3)", "12% margin", "Local hospital access"]] },
    { k: "back", n: "Backers", c: "#6B6F86", items: [["Advisors", "Sonali Ash Mills, H&M, Levi's, Growth Agro", "Impact + equity of effort", "Industry guidance, contacts"], ["Seed investors", "Tk 1 crore ask", "Profit from 2029, seed back ~2030", "Capital"], ["Hult Prize", "Competition platform", "Strong social ventures", "Visibility, mentoring"], ["Startup grants", "Non-dilutive support", "Measured impact", "Bridge funding"]] }
  ];
  const ss = $("#shMap");
  if (ss) {
    const cx = 450, cy = 320;
    el("circle", { cx, cy, r: 220, fill: "none", stroke: "#EFE3CE", "stroke-dasharray": "3 6" }, ss);
    el("circle", { cx, cy, r: 130, fill: "none", stroke: "#EFE3CE", "stroke-dasharray": "3 6" }, ss);
    const total = groups.reduce((a, g) => a + g.items.length, 0); let idx = 0;
    const nodes = [];
    groups.forEach(g => g.items.forEach((it, j) => {
      const a = ((idx + 0.5) / total) * Math.PI * 2 - Math.PI / 2; idx++;
      const r = 220, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      el("line", { x1: cx, y1: cy, x2: x, y2: y, stroke: g.c, "stroke-opacity": .25, "stroke-width": 1.5, class: "sh-line", "data-k": g.k }, ss);
      nodes.push({ g, it, x, y, a });
    }));
    el("circle", { cx, cy, r: 62, fill: "#EBA33A" }, ss);
    const ct = el("text", { x: cx, y: cy - 4, "text-anchor": "middle", "font-weight": 800, "font-size": 17, fill: "#15172B" }, ss); ct.textContent = "Surokkha";
    const ct2 = el("text", { x: cx, y: cy + 17, "text-anchor": "middle", "font-weight": 800, "font-size": 17, fill: "#1E2A9E" }, ss); ct2.textContent = "TEX";
    nodes.forEach((n, i) => {
      const gr = el("g", { class: "sh-node", "data-k": n.g.k, "data-i": i, tabindex: 0 }, ss);
      el("circle", { cx: n.x, cy: n.y, r: 11, fill: n.g.c, stroke: "#fff", "stroke-width": 3 }, gr);
      const ca = Math.cos(n.a), sa = Math.sin(n.a); const vert = Math.abs(ca) < 0.05;
      const t = el("text", vert ? { x: n.x, y: n.y + (sa < 0 ? -18 : 27), "text-anchor": "middle", class: "sh-lab" } : { x: n.x + (ca > 0 ? 16 : -16), y: n.y + 4, "text-anchor": ca > 0 ? "start" : "end", class: "sh-lab" }, gr);
      t.textContent = n.it[0];
      gr.addEventListener("click", () => showNode(i)); gr.addEventListener("keydown", e => e.key === "Enter" && showNode(i));
    });
    $("#shChips").innerHTML = `<button class="chip on" data-k="all">All</button>` + groups.map(g => `<button class="chip" data-k="${g.k}"><i style="background:${g.c}"></i>${g.n}</button>`).join("");
    $$("#shChips .chip").forEach(c => c.addEventListener("click", () => {
      $$("#shChips .chip").forEach(x => x.classList.toggle("on", x === c));
      const k = c.dataset.k;
      $$(".sh-node, .sh-line").forEach(e => e.classList.toggle("dim", k !== "all" && e.dataset.k !== k));
    }));
    function showNode(i) { const n = nodes[i];
      $$(".sh-node").forEach(e => e.classList.toggle("on", +e.dataset.i === i));
      $("#shDetail").innerHTML = `<p class="eyebrow" style="color:${n.g.c}">${n.g.n}</p><h3>${n.it[0]}</h3><p>${n.it[1]}</p><dl><dt>What they get</dt><dd>${n.it[2]}</dd><dt>What we get</dt><dd>${n.it[3]}</dd></dl>`; }
    showNode(0);
  }
})();
