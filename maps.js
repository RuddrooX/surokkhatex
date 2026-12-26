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

  // ---------- 1. supply chain ----------
  const P = (lon, lat) => [(lon - 88.4) * 140 + 20, (26.4 - lat) * 120 + 20];
  const steps = [
    { n: "Jute farms", where: "Rangpur + Faridpur", at: P(89.25, 25.75), alt: [P(89.84, 23.61)], time: "Harvest season", cost: "Raw Tossa Tk 134 / kg (Tk 5,000 a maund) · fibre = Tk 213 per kg of fabric", what: "We buy raw Tossa jute straight from farming districts." },
    { n: "Spinning + weaving", where: "BJSA member mills", at: P(90.05, 24.55), time: "2-3 weeks", cost: "Spinning Tk 52 + weaving Tk 45 per kg", what: "Fibre is spun into yarn and woven into 150-250 GSM fabric." },
    { n: "Treatment", where: "Gazipur dyeing house", at: P(90.42, 24.0), time: "2 days", cost: "Softening Tk 35 + copper Tk 42 + finishing Tk 35 per kg", what: "Reetha, green tea and neem soften the jute; copper is bonded and heat-fixed into the fibre." },
    { n: "Stitching", where: "Mirpur, Dhaka", at: [245, 395], time: "3 days", cost: "Tk 30 per sheet · Tk 50 per gown · Tk 220 per curtain", what: "Gowns, sheets, curtains, masks and handkerchiefs are cut and stitched." },
    { n: "QC + kill-test", where: "Dhaka hub", at: [365, 395], time: "Same day", cost: "Pack + QC Tk 20 per piece", what: "A swatch from every batch is kill-tested before anything ships." },
    { n: "To hospitals + people", where: "Dhaka first, then Chattogram + Sylhet", at: P(91.83, 22.36), alt: [P(91.87, 24.9), P(88.6, 24.37), P(89.94, 24.92)], time: "Same day in Dhaka", cost: "Kit Tk 1,800 / bed · Care Plan Tk 650 / bed / month", what: "Hospitals get kits and the Care Plan; people order through bKash pre-orders. Pre-orders already from Dhaka, Chattogram, Rajshahi, Jamalpur." }
  ];
  const svg = $("#scMap");
  if (svg) {
    const g0 = el("g", {}, svg);
    for (let x = 20; x < 600; x += 22) for (let y = 20; y < 640; y += 22) el("circle", { cx: x, cy: y, r: 1.1, fill: "#E9DCC4" }, g0);
    const labels = [["Rangpur", P(89.25, 25.75), 1], ["Faridpur", P(89.84, 23.61), -1], ["Gazipur", P(90.42, 24.0), 1], ["Mirpur, Dhaka", [245, 395], -1], ["Dhaka hub", [365, 395], 1], ["Chattogram", P(91.83, 22.36), 1], ["Sylhet", P(91.87, 24.9), 1], ["Rajshahi", P(88.6, 24.37), 1], ["Jamalpur", P(89.94, 24.92), 1], ["BJSA mills", P(90.05, 24.55), 1], ["Bay of Bengal", P(90.6, 21.6), 1]];
    const route = steps.map(s => s.at);
    const d = route.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join(" ");
    el("path", { d, fill: "none", stroke: "#EBA33A", "stroke-width": 3, "stroke-dasharray": "7 6", class: "sc-route" }, svg);
    el("path", { d: `M${P(89.84, 23.61)} L${P(90.05, 24.55)}`.replace(/,/g, " "), fill: "none", stroke: "#EBA33A", "stroke-width": 2, "stroke-dasharray": "4 6", opacity: .6 }, svg);
    labels.forEach(([t, p, dir]) => { const tx = el("text", { x: p[0] + (dir > 0 ? 20 : -20), y: p[1] + 4, "text-anchor": dir > 0 ? "start" : "end", class: t === "Bay of Bengal" ? "sc-sea" : "sc-city" }, svg); tx.textContent = t; });
    steps.forEach((s, i) => {
      (s.alt || []).forEach(a => el("circle", { cx: a[0], cy: a[1], r: 6, fill: "#fff", stroke: "#D9822B", "stroke-width": 2 }, svg));
      const g = el("g", { class: "sc-pin", "data-i": i, tabindex: 0 }, svg);
      el("circle", { cx: s.at[0], cy: s.at[1], r: 15, fill: "#1E2A9E" }, g);
      const t = el("text", { x: s.at[0], y: s.at[1] + 5, "text-anchor": "middle", fill: "#fff", "font-weight": 700, "font-size": 13 }, g); t.textContent = i + 1;
      g.addEventListener("click", () => pick(i)); g.addEventListener("keydown", e => e.key === "Enter" && pick(i));
    });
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
