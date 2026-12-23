// What the page does without a drawing: the language, the menu, the layers, the form and the titles.
import { chips, defaultLocale, htmlLang, locales, say, titleHtml, type Locale, type TextKey } from "../data/text";
import { openLayer, talk, tell } from "./signals";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const all = <T extends HTMLElement>(query: string) => [...document.querySelectorAll<T>(query)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------------- the language
// English is the default. This key holds only a choice that the visitor made with the language switch.
const LANGUAGE_KEY = "thomas_portfolio_locale_choice";
const isLocale = (value: string | null): value is Locale => locales.includes(value as Locale);
function savedLocale(): Locale {
  let saved: string | null = null;
  try { saved = localStorage.getItem(LANGUAGE_KEY); } catch { /* The cookie holds the choice too. */ }
  saved ??= document.cookie.split("; ").find((item) => item.startsWith(`${LANGUAGE_KEY}=`))?.split("=")[1] ?? null;
  return isLocale(saved) ? saved : defaultLocale;
}
function saveLocale(value: Locale) {
  try { localStorage.setItem(LANGUAGE_KEY, value); } catch { /* The cookie holds the choice too. */ }
  document.cookie = `${LANGUAGE_KEY}=${value}; path=/; max-age=31536000; SameSite=Lax`;
}

let locale = defaultLocale;
const t = (key: string | undefined) => say(key as TextKey, locale);
const metas = (names: string[], value: string) => names.forEach((name) => document.querySelector(`meta[name="${name}"],meta[property="${name}"]`)?.setAttribute("content", value));
function speak(next: Locale) {
  locale = next;
  document.documentElement.lang = htmlLang[locale];
  document.title = t("meta.title");
  metas(["og:title", "twitter:title"], t("meta.title"));
  metas(["description", "og:description", "twitter:description"], t("meta.description"));
  for (const e of all("[data-title]")) e.innerHTML = titleHtml(e.dataset.title as TextKey, locale);
  for (const e of all("[data-t]")) e.textContent = t(e.dataset.t);
  for (const e of all("[data-label]")) e.setAttribute("aria-label", t(e.dataset.label));
  for (const e of all<HTMLInputElement>("[data-hint]")) e.placeholder = t(e.dataset.hint);
  for (const e of all<HTMLImageElement>("[data-alt]")) e.alt = t(e.dataset.alt);
  for (const e of all("[data-chips]")) e.replaceChildren(...chips(e.dataset.chips as TextKey, locale).map((name) => { const chip = document.createElement("i"); chip.textContent = name; return chip; }));
  $("lang").textContent = locale === "en" ? "PT" : "EN";
}
$("lang").onclick = () => { const next = locale === "en" ? "pt" : "en"; speak(next); saveLocale(next); };

// ---------------------------------------------------------------- the header
const bands = all(".shot,footer");
function wear() {
  const under = bands.findLast((band) => band.getBoundingClientRect().top <= 44) ?? bands[0];
  const world = ["light", "sun"].find((name) => under.classList.contains(name)) ?? "dark";
  $("top").className = `${world}${scrollY < 24 && !$("menu").classList.contains("open") ? " high" : ""}`;
  for (const a of all<HTMLAnchorElement>("#menu a")) {
    if (a.hash === `#${under.dataset.nav ?? under.id}`) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  }
}
const menu = (open: boolean) => { $("menu").classList.toggle("open", open); $("burger").setAttribute("aria-expanded", String(open)); wear(); };
$("burger").onclick = () => menu(!$("menu").classList.contains("open"));
$("menu").onclick = () => menu(false);
addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });
addEventListener("pointerdown", (e) => { if (!(e.target as Element).closest?.("#top")) menu(false); });
addEventListener("scroll", wear, { passive: true });
addEventListener("resize", wear);

// ---------------------------------------------------------------- the layers of the stack
const layers = all<HTMLButtonElement>("[data-layer]");
layers.forEach((button, i) => { button.onclick = () => openLayer(i, true); });
talk.addEventListener("layer", (e) => layers.forEach((button, i) => button.setAttribute("aria-pressed", String(i === (e as CustomEvent<number>).detail))));

// ---------------------------------------------------------------- the form and the address
const form = $<HTMLFormElement>("form");
const status = $("status");
const send = $<HTMLButtonElement>("send");
const report = (key?: TextKey) => { if (key) status.dataset.t = key; else delete status.dataset.t; status.textContent = key ? t(key) : ""; };
const label = (key: TextKey) => { send.dataset.t = key; send.textContent = t(key); };
const rules: Array<[string, RegExp]> = [["name", /\S/], ["email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/], ["message", /\S/]];
form.noValidate = true;
form.addEventListener("input", (e) => { (e.target as Element).removeAttribute("aria-invalid"); if (status.dataset.t) report(); });
form.onsubmit = async (e) => {
  e.preventDefault();
  if (send.disabled) return;
  const wrong = rules.map(([id, rule]) => { const field = $<HTMLInputElement>(id); const good = rule.test(field.value.trim()); field.setAttribute("aria-invalid", String(!good)); return good ? null : field; }).find(Boolean);
  if (wrong) { report("form.invalid"); wrong.focus(); tell("wrong"); return; }
  send.disabled = true;
  label("form.sending");
  report();
  // The service can deliver the message and answer much later, or never. Then the page cannot say that it failed.
  let slow = false;
  const patience = setTimeout(() => { slow = true; report("form.slow"); }, 12000);
  try {
    const response = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    // The service can answer 200 and refuse the message in the body.
    const answer = await response.json().catch(() => ({}));
    if (!response.ok || String(answer.success) === "false") throw new Error(`The form got ${response.status}: ${answer.message ?? ""}`);
    form.reset();
    report("form.success");
    tell("sent");
  } catch (error) {
    console.error(error);
    report(slow ? "form.slow" : "form.error");
    if (!slow) tell("wrong");
  } finally {
    clearTimeout(patience);
    send.disabled = false;
    label("form.send");
  }
};
let copied: ReturnType<typeof setTimeout>;
$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText($("address").textContent ?? ""); } catch { getSelection()?.selectAllChildren($("address")); return; }
  $("copy").textContent = t("contact.copied");
  clearTimeout(copied);
  copied = setTimeout(() => { $("copy").textContent = t("contact.copy"); }, 2200);
};

// ---------------------------------------------------------------- the titles come word by word, and the cards rise
const saved = savedLocale();
if (saved !== defaultLocale) speak(saved);
wear();
if (!calm) {
  const come = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { come.unobserve(e.target); e.target.classList.replace("wait", "said"); } }), { threshold: 0.3 });
  for (const e of all("h2,.rise")) if (e.getBoundingClientRect().top > innerHeight) { e.classList.add("wait"); come.observe(e); }
}

// ---------------------------------------------------------------- the drawings come after the words. Without WebGL the page stays whole.
import("../scene/scenes.js").then(({ pause }) => {
  document.documentElement.classList.add("drawn");
  if (calm) return;
  const button = $("motion");
  button.hidden = false;
  button.onclick = () => {
    const still = button.getAttribute("aria-pressed") !== "true";
    pause(still);
    button.setAttribute("aria-pressed", String(still));
    button.dataset.label = still ? "motion.play" : "motion.pause";
    button.setAttribute("aria-label", t(button.dataset.label));
  };
}).catch((error) => { console.warn("scenes", error); document.documentElement.classList.add("flat"); });
