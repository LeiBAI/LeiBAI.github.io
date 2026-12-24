const nav = document.querySelector("header nav");
const menu = nav.querySelector("button");
const compact = window.matchMedia("(max-width: 1040px)");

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

// Keep bookmarks from both earlier versions of the single-page site working.
if (document.getElementById("about-me")) {
  const moved = new Map([
    ["#about", "#about-me"],
    ["#publications", "publications.html"],
    ["#preprints", "publications.html#preprints"],
    ["#conference-papers", "publications.html#conference-papers"],
    ["#journal-papers", "publications.html#journal-papers"],
    ["#honors-and-awards", "honors-and-awards.html"],
    ["#awards", "honors-and-awards.html"],
    ["#services", "professional-activities.html#services"],
    ["#invited-talks", "professional-activities.html#invited-talks"],
    ["#invited%20talks", "professional-activities.html#invited-talks"],
    ["#media", "media.html"],
    ["#teaching", "media.html"]
  ]);
  function resolveAnchor() {
    const destination = moved.get(location.hash.toLowerCase());
    if (destination) location.replace(destination);
  }
  window.addEventListener("hashchange", resolveAnchor);
  resolveAnchor();
}
