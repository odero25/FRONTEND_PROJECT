/* =====================================================================
   FRANK: compare.js (index.html, products.html, compare.html)

   TO DO:
   [ ] "Compare" buttons: allow two products at most, set aria-pressed
   [ ] Tray on products.html: #compare-tray, #compare-list, #compare-status
   [ ] Build the table: #compare-head and #compare-body
   [ ] Show "-" when a product is missing a spec
   [ ] #compare-clear empties the selection
   [ ] Fewer than two picked: show #compare-empty
   ===================================================================== */

/* FRANK: write your code below this line */

/* ============================================================
   TECH GADGET STORE - PRODUCT COMPARISON
   Responsible for:
   1. Selecting a maximum of two products.
   2. Saving selected products in localStorage.
   3. Updating comparison buttons and selection tray.
   4. Building the comparison table dynamically.
   5. Clearing selected products.
============================================================ */

(() => {
    "use strict";

    const STORAGE_KEY = "compare";
    const PRODUCTS_URL = "json/products.json";
    const MAX_COMPARE = 2;

    let products = [];
    let selectedIds = loadComparison();

    // --------------------------------------------------------
    // 1. LOAD SAVED COMPARISON
    // --------------------------------------------------------

    function loadComparison() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

            if (!Array.isArray(saved)) {
                return [];
            }

            return [...new Set(saved)]
                .filter(id => typeof id === "string")
                .slice(0, MAX_COMPARE);

        } catch (error) {
            console.error("Could not load comparison:", error);
            return [];
        }
    }

    // --------------------------------------------------------
    // 2. SAVE COMPARISON
    // --------------------------------------------------------

    function saveComparison() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(selectedIds)
            );
        } catch (error) {
            console.error("Could not save comparison:", error);
            showStatus("Unable to save your comparison.");
        }
    }

    // --------------------------------------------------------
    // 3. LOAD PRODUCTS FROM JSON
    // --------------------------------------------------------

    async function loadProducts() {
        try {
            const response = await fetch(PRODUCTS_URL);

            if (!response.ok) {
                throw new Error("Unable to load product data.");
            }

            products = await response.json();

            // Remove IDs that no longer exist.
            selectedIds = selectedIds.filter(id =>
                products.some(product => product.id === id)
            );

            saveComparison();

            renderComparison();

        } catch (error) {
            console.error("Product loading error:", error);
            showStatus("Products could not be loaded. Please refresh.");
        }
    }

    // --------------------------------------------------------
    // 4. FORMAT PRICE
    // --------------------------------------------------------

    function formatPrice(price) {
        return "Ksh " + Number(price).toLocaleString("en-KE");
    }

    // --------------------------------------------------------
    // 5. SHOW STATUS MESSAGE
    // --------------------------------------------------------

    function showStatus(message) {
        document.querySelectorAll("#compare-status").forEach(element => {
            element.textContent = message;
        });
    }

    // --------------------------------------------------------
    // 6. UPDATE COMPARE BUTTONS
    // --------------------------------------------------------

    function updateButtons() {
        document.querySelectorAll('[data-action="compare"]').forEach(button => {

            const card = button.closest(".product-card");

            if (!card) return;

            const productId = card.dataset.id;
            const isSelected = selectedIds.includes(productId);

            button.setAttribute("aria-pressed", String(isSelected));

            button.textContent = isSelected
                ? "Remove from Compare"
                : "Compare";
        });
    }

    // --------------------------------------------------------
    // 7. RENDER COMPARISON TRAY
    // --------------------------------------------------------

    function renderTray() {
        const tray = document.getElementById("compare-tray");
        const list = document.getElementById("compare-list");

        if (!tray || !list) return;

        list.replaceChildren();

        selectedIds.forEach(id => {
            const product = products.find(item => item.id === id);

            if (!product) return;

            const item = document.createElement("li");
            item.textContent = product.name;

            list.appendChild(item);
        });

        tray.hidden = selectedIds.length === 0;

        if (selectedIds.length === 0) {
            showStatus("No products selected for comparison.");
        } else if (selectedIds.length === 1) {
            showStatus("1 product selected. Choose one more product.");
        } else {
            showStatus("2 products selected. Ready to compare!");
        }
    }

    // --------------------------------------------------------
    // 8. BUILD COMPARISON TABLE
    // --------------------------------------------------------

    function renderTable() {
        const emptyMessage = document.getElementById("compare-empty");
        const table = document.getElementById("compare-table");
        const head = document.getElementById("compare-head");
        const body = document.getElementById("compare-body");

        if (!emptyMessage || !table || !head || !body) return;

        if (selectedIds.length < MAX_COMPARE) {
            emptyMessage.hidden = false;
            table.hidden = true;
            return;
        }

        const selectedProducts = selectedIds.map(id =>
            products.find(product => product.id === id)
        ).filter(Boolean);

        if (selectedProducts.length !== MAX_COMPARE) {
            emptyMessage.hidden = false;
            table.hidden = true;
            return;
        }

        emptyMessage.hidden = true;
        table.hidden = false;

        // Build table headings.
        head.replaceChildren();

        const specificationHeading = document.createElement("th");
        specificationHeading.textContent = "Specification";
        head.appendChild(specificationHeading);

        selectedProducts.forEach(product => {
            const heading = document.createElement("th");
            heading.textContent = product.name;
            head.appendChild(heading);
        });

        // Collect all specification names.
        const specificationNames = new Set();

        selectedProducts.forEach(product => {
            Object.keys(product.specs || {}).forEach(specification => {
                specificationNames.add(specification);
            });
        });

        // Add price as the first comparison row.
        const rows = [
            {
                name: "Price",
                values: selectedProducts.map(product =>
                    formatPrice(product.price)
                )
            }
        ];

        // Add all product specifications.
        specificationNames.forEach(specification => {
            rows.push({
                name: specification,
                values: selectedProducts.map(product =>
                    product.specs?.[specification] || "-"
                )
            });
        });

        // Render table body.
        body.replaceChildren();

        rows.forEach(row => {
            const tableRow = document.createElement("tr");

            const labelCell = document.createElement("th");
            labelCell.scope = "row";
            labelCell.textContent = row.name;

            tableRow.appendChild(labelCell);

            row.values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                tableRow.appendChild(cell);
            });

            body.appendChild(tableRow);
        });
    }

    // --------------------------------------------------------
    // 9. RENDER ALL COMPARISON ELEMENTS
    // --------------------------------------------------------

    function renderComparison() {
        updateButtons();
        renderTray();
        renderTable();
    }

    // --------------------------------------------------------
    // 10. ADD OR REMOVE A PRODUCT
    // --------------------------------------------------------

    function toggleComparison(productId) {

        if (!products.some(product => product.id === productId)) {
            showStatus("This product could not be found.");
            return;
        }

        if (selectedIds.includes(productId)) {

            selectedIds = selectedIds.filter(id => id !== productId);

        } else {

            if (selectedIds.length >= MAX_COMPARE) {
                showStatus("You can compare only two products at a time.");
                return;
            }

            selectedIds.push(productId);
        }

        saveComparison();
        renderComparison();
    }

    // --------------------------------------------------------
    // 11. HANDLE COMPARE BUTTON CLICKS
    // --------------------------------------------------------

    document.addEventListener("click", event => {

        const button = event.target.closest('[data-action="compare"]');

        if (!button) return;

        const card = button.closest(".product-card");

        if (!card) return;

        const productId = card.dataset.id;

        if (!productId) return;

        toggleComparison(productId);
    });

    // --------------------------------------------------------
    // 12. CLEAR ALL COMPARISON SELECTIONS
    // --------------------------------------------------------

    const clearButton = document.getElementById("compare-clear");

    if (clearButton) {
        clearButton.addEventListener("click", () => {

            selectedIds = [];

            saveComparison();
            renderComparison();

            showStatus("Comparison cleared successfully.");
        });
    }

    // --------------------------------------------------------
    // 13. INITIALIZE
    // --------------------------------------------------------

    loadProducts();

})();
