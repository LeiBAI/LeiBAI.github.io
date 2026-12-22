const nav = document.querySelector("header nav");
const menu = nav.querySelector("button");
const links = [...nav.querySelectorAll("#sections a")];
const sections = links.map(link => document.querySelector(link.hash));
const compact = window.matchMedia("(max-width: 960px)");

function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
}

function adaptMenu() {
  menu.hidden = !compact.matches;
  closeMenu();
}

menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener("focusin", event => {
  if (!nav.contains(event.target)) closeMenu();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
compact.addEventListener("change", adaptMenu);
adaptMenu();

// Keep links to the former resume sections working.
const legacy = new Map([
  ["#About", "about-me"], ["#Publications", "publications"],
  ["#Services", "services"], ["#Awards", "honors-and-awards"],
  ["#Teaching", "media"], ["#Invited%20Talks", "invited-talks"]
]);
function resolveAnchor() {
  const id = legacy.get(location.hash);
  if (id) {
    history.replaceState(null, "", "#" + id);
    document.getElementById(id).scrollIntoView();
  }
}
window.addEventListener("hashchange", resolveAnchor);
resolveAnchor();

let active;
function highlightSection() {
  const threshold = nav.offsetHeight + 24;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let index = sections.reduce((current, section, i) =>
    section.getBoundingClientRect().top <= threshold ? i : current, 0);
  // Short sections at the bottom can share the same scroll position.
  if (atEnd) {
    const target = links.findIndex(link => link.hash === location.hash);
    index = target >= index ? target : links.length - 1;
  }
  if (active === links[index]) return;
  active?.removeAttribute("aria-current");
  active = links[index];
  active.setAttribute("aria-current", "location");
}
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
window.addEventListener("load", highlightSection);
window.addEventListener("hashchange", highlightSection);
document.querySelector("#news details").addEventListener("toggle", highlightSection);
highlightSection();
