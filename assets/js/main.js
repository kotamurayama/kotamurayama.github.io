(() => {
  const yearNode = document.querySelector("[data-current-year]");

  if (yearNode) {
    yearNode.textContent = String(new Date().getFullYear());
  }

  // Fallback links still reach the archive when JavaScript is disabled.
  document.querySelectorAll("a[data-history]").forEach((link) => {
    const archive = document.getElementById(link.dataset.history);
    if (!archive) return;

    const button = document.createElement("button");
    button.type = "button";
    button.id = "toggle-" + archive.id;
    button.textContent = link.textContent;
    button.setAttribute("aria-controls", archive.id);
    archive.setAttribute("role", "region");
    archive.setAttribute("aria-labelledby", button.id);

    function showHistory(open) {
      archive.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
    }

    function checkHistoryLink() {
      if (location.hash !== "#" + archive.id) return;
      showHistory(true);
      archive.scrollIntoView();
    }

    showHistory(false);
    button.addEventListener("click", () => showHistory(archive.hidden));
    link.replaceWith(button);
    checkHistoryLink();
    window.addEventListener("hashchange", checkHistoryLink);
  });
})();
