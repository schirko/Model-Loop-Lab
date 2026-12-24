// Hides a chart's figure when its image is missing (before 2026-12-24 this was an inline onerror on each image;
// moved here so the page needs no inline script under a strict Content-Security-Policy).
(function () {
  function hide(img) { const fig = img.closest("figure"); if (fig) fig.hidden = true; }
  document.querySelectorAll("img[data-hide-missing]").forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) hide(img);   // already failed before this script ran
    else img.addEventListener("error", function () { hide(img); });
  });
})();
