const API_URL = "/predict"; // change here if the backend lives elsewhere

// n must match the CSV / FastAPI field names exactly
const FIELDS = [
  { n: "ph", label: "pH", unit: "", min: 0, max: 14, step: 0.1, help: "How acidic or alkaline the water is. 7 is neutral." },
  { n: "Hardness", label: "Hardness", unit: "mg/L", min: 40, max: 330, step: 1, help: "Calcium and magnesium in the water. Reported as total hardness." },
  { n: "Solids", label: "Dissolved solids", unit: "ppm", min: 300, max: 62000, step: 100, help: "Total dissolved solids (TDS). A TDS meter or lab report gives this." },
  { n: "Chloramines", label: "Chloramines", unit: "ppm", min: 0, max: 14, step: 0.1, help: "Disinfectant used in treated tap water. Look for chloramine or combined chlorine." },
  { n: "Sulfate", label: "Sulfate", unit: "mg/L", min: 120, max: 490, step: 1, help: "Natural mineral that can affect taste. Listed as sulfate (SO4)." },
  { n: "Conductivity", label: "Conductivity", unit: "μS/cm", min: 180, max: 760, step: 1, help: "How well the water carries electric current. Rises with dissolved salts." },
  { n: "Organic_carbon", label: "Organic carbon", unit: "ppm", min: 2, max: 30, step: 0.1, help: "Carbon from organic matter. Listed as TOC (total organic carbon)." },
  { n: "Trihalomethanes", label: "Trihalomethanes", unit: "μg/L", min: 0, max: 125, step: 1, help: "By-products of chlorine disinfection. Listed as THMs or TTHM." },
  { n: "Turbidity", label: "Turbidity", unit: "NTU", min: 1, max: 7, step: 0.1, help: "How cloudy the water looks. Clear water is close to 1 NTU or less." },
];
// Sample values for trying the tool. Not real measurements.
const PRESETS = {
  tap:   { ph: 7.2, Hardness: 190, Solids: 18000, Chloramines: 7,   Sulfate: 330, Conductivity: 420, Organic_carbon: 14, Trihalomethanes: 66, Turbidity: 3.9 },
  well:  { ph: 8.1, Hardness: 220, Solids: 24000, Chloramines: 6,   Sulfate: 360, Conductivity: 480, Organic_carbon: 16, Trihalomethanes: 70, Turbidity: 4.5 },
  river: { ph: 6.8, Hardness: 150, Solids: 12000, Chloramines: 5.5, Sulfate: 290, Conductivity: 380, Organic_carbon: 12, Trihalomethanes: 55, Turbidity: 2.8 },
};

const $ = (id) => document.getElementById(id);
const values = { ...PRESETS.tap };
let last = null, seq = 0, timer = null;

/* ---------- screens ---------- */
function show(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("is-on", s.id === id));
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-on", t.dataset.go === id));
  $("panel").style.display = id === "check" ? "" : "none";
  if (id === "recent") renderRecent();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-go]").forEach((el) =>
  el.addEventListener("click", (e) => { e.preventDefault(); show(el.dataset.go); })
);

/* ---------- sliders ---------- */
const fmt = (f, v) => (f.step < 1 ? Number(v).toFixed(1) : String(Math.round(v)));
const pctOf = (f, v) => ((v - f.min) / (f.max - f.min)) * 100;

function buildFields() {
  $("fields").innerHTML = FIELDS.map((f) => `
    <div class="field" data-n="${f.n}">
      <div class="frow">
        <label for="n_${f.n}">${f.label} <small>${f.unit}</small>
          <span class="help"><button type="button" aria-label="What is ${f.label}?">?</button><span class="tip" role="tooltip">${f.help}</span></span>
        </label>
        <input class="num" id="n_${f.n}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step}">
      </div>
      <input class="range" type="range" aria-label="${f.label} slider" min="${f.min}" max="${f.max}" step="${f.step}">
      <div class="fend"><span>${f.min}</span><span>${f.max}</span></div>
    </div>`).join("");

  FIELDS.forEach((f) => {
    const box = document.querySelector(`.field[data-n="${f.n}"]`);
    const range = box.querySelector(".range"), num = box.querySelector(".num");
    range.addEventListener("input", () => { setValue(f, parseFloat(range.value), "range"); changed(); });
    num.addEventListener("input", () => {
      const v = parseFloat(num.value);
      if (!Number.isNaN(v)) { setValue(f, Math.min(f.max, Math.max(f.min, v)), "num"); changed(); }
    });
    num.addEventListener("blur", () => { num.value = fmt(f, values[f.n]); });
  });
  syncAll();
}
function setValue(f, v, from) {
  values[f.n] = v;
  const box = document.querySelector(`.field[data-n="${f.n}"]`);
  const range = box.querySelector(".range");
  if (from !== "range") range.value = v;
  if (from !== "num") box.querySelector(".num").value = fmt(f, v);
  range.style.setProperty("--p", pctOf(f, v) + "%");
}
function syncAll() { FIELDS.forEach((f) => setValue(f, values[f.n], "all")); }

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".help button");
  document.querySelectorAll(".help.open").forEach((h) => { if (!btn || h !== btn.parentElement) h.classList.remove("open"); });
  if (btn) btn.parentElement.classList.toggle("open");
});
document.querySelectorAll("[data-preset]").forEach((b) =>
  b.addEventListener("click", () => { Object.assign(values, PRESETS[b.dataset.preset]); syncAll(); changed(0); })
);

/* ---------- live prediction ---------- */
function changed(delay = 250) {
  clearTimeout(timer);
  $("verdictcard").classList.add("busy");
  timer = setTimeout(predict, delay);
}
async function predict() {
  const id = ++seq;
  $("apierr").hidden = true;
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
   if (!res.ok) throw new Error("HTTP " + res.status);
    const r = await res.json();
    if (id !== seq) return; // a newer request is in flight
    last = r;
    render(r);
  } catch (err) {
    console.error("Prediction failed:", err);
    if (id !== seq) return;
    $("verdictcard").classList.remove("busy");
    $("apierr").textContent = "We could not reach the prediction service. Check your connection and try again.";
    $("apierr").hidden = false;
  }
}
function render(r) {
  const yes = r.potable, pct = Math.round(r.probability * 100), c = $("verdictcard");
  c.classList.remove("busy", "idle");
  c.classList.toggle("yes", yes);
  c.classList.toggle("no", !yes);
  $("pill").textContent = yes ? "Likely drinkable" : "Likely not drinkable";
  $("headline").textContent = yes ? "This sample looks drinkable" : "This sample does not look drinkable";
  $("next-step").textContent = yes
    ? "Confirm with a lab test before relying on it."
    : "Do not drink it untreated. Get a lab test.";
  $("pct").textContent = pct;
  $("pctsign").hidden = false;
  $("arc").style.strokeDashoffset = 326.7 * (1 - r.probability);
  $("after").hidden = false;
  const phOk = values.ph >= 6.5 && values.ph <= 8.5, tuOk = values.Turbidity <= 5;
  // Guideline ranges only where a clear published limit exists (BIS IS 10500 / WHO). Verify before citing.
  $("tiles").innerHTML = `
    <div class="tile"><span>pH</span><b>${fmt(FIELDS[0], values.ph)}</b><em class="${phOk ? "ok" : "out"}">${phOk ? "In guideline range" : "Outside range"}</em></div>
    <div class="tile"><span>Turbidity (NTU)</span><b>${fmt(FIELDS[8], values.Turbidity)}</b><em class="${tuOk ? "ok" : "out"}">${tuOk ? "In guideline range" : "Outside range"}</em></div>
    <div class="tile"><span>Dissolved solids (ppm)</span><b>${Math.round(values.Solids)}</b></div>`;
}

/* ---------- save and recent (this device only) ---------- */
function loadRecent() { try { return JSON.parse(localStorage.getItem("recent") || "[]"); } catch { return []; } }
$("save").addEventListener("click", () => {
  if (!last) return;
  const list = loadRecent();
  list.unshift({ t: Date.now(), p: last.probability, y: last.potable, v: { ...values } });
  try { localStorage.setItem("recent", JSON.stringify(list.slice(0, 5))); } catch {}
  $("save").textContent = "Saved";
  setTimeout(() => ($("save").textContent = "Save this check"), 1500);
});
$("print").addEventListener("click", () => window.print());

function renderRecent() {
  const list = loadRecent();
  $("empty").hidden = list.length > 0;
  $("clear").hidden = list.length === 0;
  $("recentlist").innerHTML = list.map((x, i) => `
    <li><button data-i="${i}"><span><b>${x.y ? "Likely drinkable" : "Likely not drinkable"}</b>
      <small>${new Date(x.t).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</small></span>
      <b>${Math.round(x.p * 100)}%</b></button></li>`).join("");
  const sp = $("spark");
  if (list.length > 1) {
    sp.innerHTML = `<polyline points="${list.slice().reverse().map((x, i, a) => `${(i / (a.length - 1)) * 300},${56 - x.p * 52}`).join(" ")}"/>`;
    sp.hidden = false;
  } else sp.hidden = true;
}
$("recentlist").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-i]");
  if (!b) return;
  Object.assign(values, loadRecent()[b.dataset.i].v);
  syncAll(); show("check"); changed(0);
});
$("clear").addEventListener("click", () => { try { localStorage.removeItem("recent"); } catch {} renderRecent(); });

buildFields();
$("verdictcard").classList.add("idle");

/* ---------- light / dark switch ---------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $("theme").setAttribute("aria-pressed", String(t === "dark"));
  $("theme").setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
}
let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch {}
applyTheme(savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("theme").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch {}
});