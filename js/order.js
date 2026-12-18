/* =====================================================================
   FRANK: order.js (order.html)

   TO DO:
   [ ] HTML: add <script src="js/order.js" defer></script> after cart.js
   [ ] List the cart in #order-items with #order-total-items, #order-total
   [ ] Check the form; show problems in #form-error
   [ ] Block an order when the cart is empty
   [ ] On success: show #order-confirmation, hide #order-layout,
       then empty the cart
   ===================================================================== */

/* FRANK: write your code below this line */

/* ============================================================
   TECH GADGET STORE - ORDER MANAGEMENT
   Responsible for:
   1. Loading products and saved cart data.
   2. Displaying the order summary.
   3. Calculating quantities and total price.
   4. Validating customer information.
   5. Preventing orders when the cart is empty.
   6. Saving orders and clearing the cart after success.
============================================================ */

(() => {
    "use strict";

    const CART_KEY = "cart";
    const ORDERS_KEY = "orders";
    const PRODUCTS_URL = "json/products.json";

    // HTML elements
    const orderForm = document.getElementById("order-form");
    const orderItems = document.getElementById("order-items");
    const totalItemsElement = document.getElementById("order-total-items");
    const totalElement = document.getElementById("order-total");
    const formError = document.getElementById("form-error");

    const orderLayout = document.getElementById("order-layout");
    const confirmation = document.getElementById("order-confirmation");
    const confirmationText = document.getElementById("confirmation-text");

    let products = [];
    let cart = [];

    // --------------------------------------------------------
    // 1. FORMAT PRICE
    // --------------------------------------------------------

    function formatPrice(price) {
        return "Ksh " + Number(price).toLocaleString("en-KE");
    }

    // --------------------------------------------------------
    // 2. LOAD CART FROM LOCAL STORAGE
    // --------------------------------------------------------

    function loadCart() {
        try {
            const savedCart = JSON.parse(
                localStorage.getItem(CART_KEY)
            );

            if (!Array.isArray(savedCart)) {
                cart = [];
                return;
            }

            cart = savedCart.filter(item =>
                item &&
                typeof item.id === "string" &&
                Number.isInteger(Number(item.qty)) &&
                Number(item.qty) > 0
            ).map(item => ({
                id: item.id,
                qty: Number(item.qty)
            }));

        } catch (error) {
            console.error("Cart loading error:", error);
            cart = [];
        }
    }

    // --------------------------------------------------------
    // 3. SAVE CART
    // --------------------------------------------------------

    function saveCart() {
        localStorage.setItem(
            CART_KEY,
            JSON.stringify(cart)
        );
    }

    // --------------------------------------------------------
    // 4. SHOW FORM ERRORS
    // --------------------------------------------------------

    function showError(message) {
        if (!formError) return;

        formError.textContent = message;
        formError.hidden = false;
    }

    function clearError() {
        if (!formError) return;

        formError.textContent = "";
        formError.hidden = true;
    }

    // --------------------------------------------------------
    // 5. CALCULATE ORDER TOTALS
    // --------------------------------------------------------

    function getOrderDetails() {

        const lines = cart.map(item => {

            const product = products.find(
                product => product.id === item.id
            );

            if (!product) return null;

            return {
                id: product.id,
                name: product.name,
                price: Number(product.price),
                qty: item.qty,
                subtotal: Number(product.price) * item.qty
            };

        }).filter(Boolean);

        const totalItems = lines.reduce(
            (total, item) => total + item.qty,
            0
        );

        const totalPrice = lines.reduce(
            (total, item) => total + item.subtotal,
            0
        );

        return {
            lines,
            totalItems,
            totalPrice
        };
    }

    // --------------------------------------------------------
    // 6. DISPLAY ORDER SUMMARY
    // --------------------------------------------------------

    function renderOrderSummary() {

        if (!orderItems) return;

        orderItems.replaceChildren();

        const details = getOrderDetails();

        details.lines.forEach(item => {

            const listItem = document.createElement("li");

            const name = document.createElement("span");
            name.textContent = item.name;

            const quantity = document.createElement("span");
            quantity.textContent = ` x ${item.qty}`;

            const subtotal = document.createElement("strong");
            subtotal.textContent = formatPrice(item.subtotal);

            listItem.append(name, quantity, subtotal);

            orderItems.appendChild(listItem);
        });

        if (totalItemsElement) {
            totalItemsElement.textContent = details.totalItems;
        }

        if (totalElement) {
            totalElement.textContent = formatPrice(details.totalPrice);
        }
    }

    // --------------------------------------------------------
    // 7. CHECK EMPTY CART
    // --------------------------------------------------------

    function checkEmptyCart() {

        const details = getOrderDetails();

        const empty = details.lines.length === 0;

        if (orderForm) {
            orderForm.querySelectorAll("input, textarea, button")
                .forEach(element => {
                    element.disabled = empty;
                });
        }

        if (empty) {
            showError("Your cart is empty. Please add products before placing an order.");
        } else {
            clearError();
        }

        return empty;
    }

    // --------------------------------------------------------
    // 8. VALIDATE CUSTOMER INFORMATION
    // --------------------------------------------------------

    function validateOrder() {

        clearError();

        if (!orderForm.checkValidity()) {
            orderForm.reportValidity();
            return false;
        }

        const phone = document.getElementById("phone");

        if (phone && !/^(\+254|0)[17][0-9]{8}$/.test(phone.value.trim())) {
            showError("Please enter a valid Kenyan phone number.");
            phone.focus();
            return false;
        }

        const payment = orderForm.querySelector(
            'input[name="payment"]:checked'
        );

        if (!payment) {
            showError("Please select a payment method.");
            return false;
        }

        return true;
    }

    // --------------------------------------------------------
    // 9. SAVE SUCCESSFUL ORDER
    // --------------------------------------------------------

    function saveOrder(customer, details) {

        let orders = [];

        try {
            const savedOrders = JSON.parse(
                localStorage.getItem(ORDERS_KEY)
            );

            if (Array.isArray(savedOrders)) {
                orders = savedOrders;
            }

        } catch (error) {
            console.error("Could not read previous orders:", error);
        }

        const order = {
            orderId: "ORD-" + Date.now(),
            customer: customer,
            items: details.lines,
            totalItems: details.totalItems,
            totalPrice: details.totalPrice,
            status: "Confirmed",
            orderDate: new Date().toISOString()
        };

        orders.push(order);

        localStorage.setItem(
            ORDERS_KEY,
            JSON.stringify(orders)
        );

        return order;
    }

    // --------------------------------------------------------
    // 10. DISPLAY ORDER CONFIRMATION
    // --------------------------------------------------------

    function showConfirmation(order) {

        if (confirmationText) {

            confirmationText.textContent =
                `Thank you, ${order.customer.fullname}! ` +
                `Your order ${order.orderId} has been placed successfully. ` +
                `Total: ${formatPrice(order.totalPrice)}. ` +
                `Payment method: ${order.customer.payment}.`;
        }

        if (orderLayout) {
            orderLayout.hidden = true;
        }

        if (confirmation) {
            confirmation.hidden = false;
        }
    }

    // --------------------------------------------------------
    // 11. HANDLE ORDER SUBMISSION
    // --------------------------------------------------------

    if (orderForm) {

        orderForm.addEventListener("submit", event => {

            event.preventDefault();

            clearError();

            loadCart();

            if (checkEmptyCart()) {
                return;
            }

            if (!validateOrder()) {
                return;
            }

            const details = getOrderDetails();

            if (details.lines.length === 0) {
                showError("Your cart contains no valid products.");
                return;
            }

            const formData = new FormData(orderForm);

            const customer = {
                fullname: formData.get("fullname").trim(),
                email: formData.get("email").trim(),
                phone: formData.get("phone").trim(),
                address: formData.get("address").trim(),
                payment: formData.get("payment")
            };

            try {

                const order = saveOrder(customer, details);

                // Empty the cart only after the order is saved.
                cart = [];
                saveCart();

                showConfirmation(order);

            } catch (error) {

                console.error("Order submission failed:", error);

                showError(
                    "Your order could not be saved. Please try again."
                );
            }
        });
    }

    // --------------------------------------------------------
    // 12. LOAD PRODUCTS AND INITIALIZE ORDER PAGE
    // --------------------------------------------------------

    async function initializeOrderPage() {

        try {

            const response = await fetch(PRODUCTS_URL);

            if (!response.ok) {
                throw new Error("Could not load products.");
            }

            products = await response.json();

            loadCart();

            renderOrderSummary();

            checkEmptyCart();

        } catch (error) {

            console.error("Order initialization error:", error);

            showError(
                "Unable to load your order summary. Please refresh the page."
            );
        }
    }

    initializeOrderPage();

})();
