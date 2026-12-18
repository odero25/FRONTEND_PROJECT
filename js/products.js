/* =====================================================================
   BRAYO: products.js (products.html)

   TO DO:
   [ ] Category buttons (.filter-btn): filter cards, move .is-active
   [ ] Search by name using #search-input
   [ ] Read ?q= and ?category= from the address
   [ ] Update #result-count (it wrongly says 5, there are 6 cards)
   [ ] No matches: show #empty-state
   [ ] HTML: add <script src="js/products.js" defer></script> to
       index.html only if you need it there
   ===================================================================== */

/* BRAYO: write your code below this line */

// js/products.js
document.addEventListener("DOMContentLoaded", () => {
  const cards = [...document.querySelectorAll(".product-card")];
  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const searchInput = document.querySelector("#search-input");
  const resultCount = document.querySelector("#result-count");
  const emptyState = document.querySelector("#empty-state");

  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get("q") || "";
  const requestedCategory = params.get("category") || "all";

  if (searchInput) searchInput.value = initialQuery;

  let selectedCategory = filterButtons.some(
    (button) => button.dataset.category === requestedCategory
  )
    ? requestedCategory
    : "all";

  function applyFilters() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const name =
        card.querySelector(".product-name")?.textContent.trim().toLowerCase() ||
        card.dataset.name?.toLowerCase() ||
        "";

      const category = card.dataset.category || "";
      const matchesCategory =
        selectedCategory === "all" || category === selectedCategory;
      const matchesSearch = name.includes(query);
      const visible = matchesCategory && matchesSearch;

      card.hidden = !visible;
      if (visible) visibleCount++;
    });

    filterButtons.forEach((button) => {
      const active = button.dataset.category === selectedCategory;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (resultCount) {
      resultCount.textContent = `Showing ${visibleCount} ${
        visibleCount === 1 ? "product" : "products"
      }`;
    }

    if (emptyState) emptyState.hidden = visibleCount > 0;
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedCategory = button.dataset.category || "all";
      applyFilters();
    });
  });

  searchInput?.addEventListener("input", applyFilters);

  applyFilters();
});