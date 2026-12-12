// Jahr im Footer
document.getElementById("year").textContent = new Date().getFullYear();

// Navigation bekommt beim Scrollen einen Hintergrund
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Sanftes Scrollen zu den Abschnitten (berücksichtigt die feste Navigation)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href").slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;

    event.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - nav.offsetHeight;
    window.scrollTo({
      top: id === "start" ? 0 : top,
      behavior: prefersReducedMotion.matches ? "auto" : "smooth",
    });
    history.pushState(null, "", "#" + id);
  });
});

// Abschnitte beim Scrollen einblenden
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// Terminal-Animation im Hero
const output = document.getElementById("terminal-output");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Jede Zeile: [Text, CSS-Klasse, wird getippt?]
const lines = [
  ["$ ", "prompt", false],
  ["claude\n", "", true],
  ["\n", "", false],
  ["> Erklär mir, wie dieses Projekt aufgebaut ist\n", "", true],
  ["\n", "", false],
  ["● Lese Projektdateien …\n", "dim", false],
  ["● Analysiere Struktur …\n", "dim", false],
  ["✓ Fertig. Hier ist der Überblick:\n", "ok", false],
  ["  src/      Anwendungscode\n", "", false],
  ["  tests/    Automatische Tests\n", "", false],
  ["  docs/     Dokumentation\n", "", false],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function appendSpan(cls) {
  const span = document.createElement("span");
  if (cls) span.className = cls;
  output.appendChild(span);
  return span;
}

async function runTerminal() {
  if (reducedMotion) {
    lines.forEach(([text, cls]) => (appendSpan(cls).textContent = text));
    return;
  }

  while (true) {
    output.textContent = "";
    for (const [text, cls, typed] of lines) {
      const span = appendSpan(cls);
      if (typed) {
        for (const char of text) {
          span.textContent += char;
          await sleep(45 + Math.random() * 50);
        }
      } else {
        span.textContent = text;
        await sleep(text.trim() ? 450 : 150);
      }
    }
    await sleep(4000);
  }
}

runTerminal();
