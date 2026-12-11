/* =====================================================================
   BRAYO: cart.js (index.html, products.html, cart.html)

   TO DO:
   [ ] "Add to cart" buttons: data-action="add-to-cart"
   [ ] Draw the saved cart in #cart-items (replace the sample rows)
   [ ] Increase, decrease (not below 1) and remove
   [ ] "Empty cart" button: #clear-cart
   [ ] Update #cart-total-items and #cart-total
   [ ] Empty cart: show #cart-empty, hide #cart-layout
   ===================================================================== */

/* BRAYO: write your code below this line */
// Get cart from localStorage
(() => {
  const CART_KEY = "cart";
  const PRODUCTS_URL = "json/products.json";

  function readCart() {
    try {
      const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(cart) ? cart : [];
    } catch {
      return [];
    }
  }

  function formatPrice(amount) {
    return `Ksh ${Number(amount).toLocaleString("en-KE")}`;
  }

  function updateCartCount(cart = readCart()) {
    const count = cart.reduce(
      (total, item) => total + (Number(item.qty) || 0),
      0
    );
    const badge = document.querySelector("#cart-count");
    if (badge) badge.textContent = count;
  }

  async function displayCart() {
    const cartItems = document.querySelector("#cart-items");
    if (!cartItems) return;

    try {
      const response = await fetch(PRODUCTS_URL);
      if (!response.ok) throw new Error("Could not load json/products.json");

      const products = await response.json();
      const cart = readCart();

      const items = cart
        .map((item) => ({
          id: item.id,
          qty: Math.max(1, Number(item.qty) || 1),
          product: products.find((product) => product.id === item.id),
        }))
        .filter((item) => item.product);

      cartItems.replaceChildren();

      let totalItems = 0;
      let totalPrice = 0;

      items.forEach(({ id, qty, product }) => {
        const price = Number(product.price) || 0;
        const subtotal = price * qty;
        totalItems += qty;
        totalPrice += subtotal;

        const row = document.createElement("tr");
        row.innerHTML = `
          <th scope="row"></th>
          <td></td>
          <td>
            <div class="qty-control">
              <button type="button" data-action="decrease" data-id="${id}"
                aria-label="Decrease quantity">−</button>
              <output aria-live="polite">${qty}</output>
              <button type="button" data-action="increase" data-id="${id}"
                aria-label="Increase quantity">+</button>
            </div>
          </td>
          <td></td>
          <td>
            <button type="button" class="link-btn" data-action="remove" data-id="${id}">
              Remove
            </button>
          </td>
        `;

        row.querySelector("th").textContent = product.name;
        row.children[1].textContent = formatPrice(price);
        row.children[3].textContent = formatPrice(subtotal);
        cartItems.appendChild(row);
      });

      document.querySelector("#cart-total-items").textContent = totalItems;
      document.querySelector("#cart-total").textContent = formatPrice(totalPrice);

      const isEmpty = items.length === 0;
      const emptyMessage = document.querySelector("#cart-empty");
      const cartLayout = document.querySelector("#cart-layout");

      if (emptyMessage) emptyMessage.hidden = !isEmpty;
      if (cartLayout) cartLayout.hidden = isEmpty;

      updateCartCount(cart);
    } catch (error) {
      console.error("Unable to display cart:", error);
      cartItems.innerHTML =
        '<tr><td colspan="5">Could not load cart products. Check Live Server and json/products.json.</td></tr>';
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount(cart);
    displayCart();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action], #clear-cart");
    if (!button) return;

    const action =
      button.id === "clear-cart" ? "clear-cart" : button.dataset.action;

    const id =
      button.dataset.id ||
      button.closest(".product-card")?.dataset.id;

    const cart = readCart();
    const item = cart.find((entry) => entry.id === id);

    if (action === "add-to-cart" && id) {
      if (item) item.qty = (Number(item.qty) || 0) + 1;
      else cart.push({ id, qty: 1 });
      saveCart(cart);
    } else if (action === "increase" && item) {
      item.qty = (Number(item.qty) || 1) + 1;
      saveCart(cart);
    } else if (action === "decrease" && item) {
      item.qty = Math.max(1, (Number(item.qty) || 1) - 1);
      saveCart(cart);
    } else if (action === "remove" && id) {
      saveCart(cart.filter((entry) => entry.id !== id));
    } else if (action === "clear-cart") {
      saveCart([]);
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    displayCart();
  });
})();