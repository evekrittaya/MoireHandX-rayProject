const webAppUrl = "";
const modal = document.querySelector("dialog");
document.getElementById("web").onclick = () => {
  if (webAppUrl) return window.open(webAppUrl, "_blank", "noopener");
  modal.querySelector("h2").textContent = "Web App";
  modal.querySelector("p").textContent = "The web app is not yet available.";
  modal.showModal();
};

const language = document.getElementById("language");
const thai = document.getElementById("abstract-th");
const english = document.getElementById("abstract-en");
language.addEventListener("click", () => {
  const showEnglish = english.hidden;
  thai.hidden = showEnglish;
  english.hidden = !showEnglish;
  language.lang = showEnglish ? "th" : "en";
  language.textContent = showEnglish ? "ภาษาไทย" : "English";
});

const viewer = document.getElementById("photo-view");
const viewport = viewer.querySelector(".photo-scroll");
const zoom = document.getElementById("zoom");
function setZoom(active) {
  viewport.classList.toggle("enlarged", active);
  zoom.textContent = active ? "ย่อภาพ" : "ขยาย 2×";
  viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
  viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
}
for (const trigger of document.querySelectorAll(".camera-screen")) {
  trigger.addEventListener("click", () => {
    viewer.showModal();
    setZoom(false);
  });
}
zoom.addEventListener("click", () => setZoom(!viewport.classList.contains("enlarged")));
