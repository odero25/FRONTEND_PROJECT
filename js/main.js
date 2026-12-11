/* =====================================================================
   STEPHEN: main.js (shared by ALL pages). Finish and merge this FIRST.

   AGREED BY EVERYONE
   - Product data: json/products.json. Run the site with Live Server.
   - Saved in localStorage:  cart = [{"id":"p1","qty":2}]
                             compare = ["p1","p4"]

   TO DO:
   [ ] A function that loads the products from the JSON file
   [ ] A function that shows a number as "Ksh 85,000"
   [ ] Functions to read and save the cart
   [ ] Show the total quantity in #cart-count, and update it on every save
   [ ] HTML fix (products.html): Tecno card must be data-id="p6" with
       its own name, price and image, not Samsung's p1
   ===================================================================== */

/* STEPHEN: write your code below this line */
const CART_KEY = "cart";
const PRODUCTS_URL = "json/products.json";

async function loadProducts() {
  const response = await fetch(PRODUCTS_URL);

  if (!response.ok) {
    throw new Error(`Could not load products: ${response.status}`);
  }

  return response.json();
}

function formatPrice(amount) {
  return `Ksh ${Number(amount).toLocaleString("en-KE")}`;
}

function readCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount(cart);
}

function updateCartCount(cart = readCart()) {
  const count = cart.reduce((total, item) => total + (Number(item.qty) || 0), 0);
  const countElement = document.querySelector("#cart-count");

  if (countElement) countElement.textContent = count;
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();

  loadProducts()
    .then((products) => {
      console.log("Products loaded:", products);
      // Use products to render or update the product cards.
    })
    .catch((error) => console.error(error));
});
