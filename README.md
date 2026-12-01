# Group 21 – Tech Gadget Store

## 1. Project Overview

Tech Gadget Store is a web-based gadget shop. It lists technology products with their specifications, lets customers compare two products, add items to a cart, and place an order.

Built with three frontend technologies:

- **HTML:** page structure and content.
- **CSS:** appearance, layout and responsiveness.
- **JavaScript:** interactivity (cart, comparison, search).

>

## 2. Project Structure

```text
My_Gadget_store/
│
├── index.html        Homepage: hero, categories, featured products
├── products.html     Product listing with search and category filter
├── compare.html      Side-by-side specifications table
├── cart.html         Shopping cart with item count and total
├── order.html        Customer details form and order summary
│
├── css/
│   └── style.css
│
├── js/
│   ├── main.js       Shared: header search, cart badge
│   ├── products.js   Search and category filter
│   ├── cart.js       Add, remove, quantity, totals
│   └── compare.js    Pick two products and build the table
│
├── images/
│   ├── phones/
│   ├── laptops/
│   ├── tablets/
│   └── accessories/
│
└── README.md
```

## 3. Features

### Products
- Product cards with image, price and key specifications.
- Search products by name.
- Filter by category (phones, laptops, tablets, accessories).

### Product Comparison
- Select two products with the **Compare** button.
- View their specifications side by side in a table.

### Shopping Cart
- Add products to the cart.
- Item count shown in the header on every page.
- Change quantities and remove products.
- Total price calculated automatically.

### Order
- Customer information form with validation.
- Order summary taken from the cart.
- Order confirmation message.

## 4. Technologies

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Website styling |
| JavaScript | Website functionality |
| Git / GitHub | Version control and collaboration |



## 5. Development Approach

1. **HTML:** build the structure of all five pages.
2. **CSS:** style the website and make it responsive.
3. **JavaScript:** implement the interactive features.
4. **Integration:** connect the pages and test everything.

## 6. Team Work Split

| Area | Member | Responsibility |
|---|---|---|
| CSS 1 | steve | Base styles, header, footer, buttons |
| CSS 2 | Brayoo | Homepage and products page |
| CSS 3 | Frank | Compare, cart and order pages |

### Shared Conventions
- Class names and IDs in the HTML are not renamed without telling the group.
- Each member works in their own marked section of `css/style.css`.
- Each member works on their own Git branch and merges through a pull request.


---

**Group:** 21
**Project:** Tech Gadget Store