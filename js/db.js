/* Fake database saved in localStorage. Load this before every other script.
   Tables: FakeDB.products, .cart (rows {id, qty}), .compare ({id}), .orders
   Methods: all(), find(id), insert(row), update(id, changes), remove(id), clear()
   FakeDB.cartLines() returns [{product, qty, subtotal}] */
(function () {
    var SEED = [
  {
    "id": "p1",
    "name": "Samsung Galaxy S25",
    "price": 85000,
    "category": "phones",
    "image": "images/phones/samsung.jpg",
    "specs": {
      "RAM": "12GB",
      "Storage": "256GB",
      "Display": "6.2 in",
      "Battery": "4000 mAh"
    },
    "featured": true,
    "badge": "Sale"
  },
  {
    "id": "p2",
    "name": "HP EliteBook Laptop",
    "price": 65000,
    "category": "laptops",
    "image": "images/laptops/hp.jpg",
    "specs": {
      "RAM": "16GB",
      "Storage": "512GB SSD",
      "Display": "14 in",
      "Battery": "10 hours"
    },
    "featured": true,
    "badge": ""
  },
  {
    "id": "p3",
    "name": "JBL Wireless Headphones",
    "price": 8500,
    "category": "accessories",
    "image": "images/accessories/jbl.jpg",
    "specs": {
      "Battery": "40 hours",
      "Connectivity": "Bluetooth",
      "Type": "Over-ear"
    },
    "featured": true,
    "badge": "Sale"
  },
  {
    "id": "p4",
    "name": "Infinix Hot 50",
    "price": 18500,
    "category": "phones",
    "image": "images/phones/infinix.jpg",
    "specs": {
      "RAM": "8GB",
      "Storage": "128GB",
      "Display": "6.7 in",
      "Battery": "5000 mAh"
    },
    "featured": false,
    "badge": ""
  },
  {
    "id": "p5",
    "name": "Apple iPad 10th Gen",
    "price": 52000,
    "category": "tablets",
    "image": "images/tablets/ipad.jpg",
    "specs": {
      "RAM": "4GB",
      "Storage": "64GB",
      "Display": "10.9 in",
      "Battery": "10 hours"
    },
    "featured": true,
    "badge": ""
  },
  {
    "id": "p6",
    "name": "Tecno Galaxy S25",
    "price": 95000,
    "category": "phones",
    "image": "images/phones/tecno.jpg",
    "specs": {
      "RAM": "8GB",
      "Storage": "120GB"
    },
    "featured": false,
    "badge": ""
  }
];

    function table(name) {
        var key = "gadgetStore." + name;
        function all() { return JSON.parse(localStorage.getItem(key) || "[]"); }
        function save(rows) {
            localStorage.setItem(key, JSON.stringify(rows));
            window.dispatchEvent(new Event("db:change"));
        }
        function find(id) {
            return all().find(function (r) { return r.id === id; }) || null;
        }
        return {
            all: all,
            find: find,
            insert: function (row) {
                if (find(row.id)) { throw new Error("Duplicate id " + row.id); }
                save(all().concat(row));
                return row;
            },
            update: function (id, changes) {
                save(all().map(function (r) {
                    return r.id === id ? Object.assign(r, changes) : r;
                }));
                return find(id);
            },
            remove: function (id) {
                save(all().filter(function (r) { return r.id !== id; }));
            },
            clear: function () { save([]); }
        };
    }

    var db = {
        products: table("products"),
        cart: table("cart"),
        compare: table("compare"),
        orders: table("orders")
    };
    db.products.all = function () { return JSON.parse(JSON.stringify(SEED)); };
    db.products.find = function (id) {
        return db.products.all().find(function (p) { return p.id === id; }) || null;
    };
    db.cartLines = function () {
        return db.cart.all().filter(function (r) { return db.products.find(r.id); }).map(function (r) {
            var p = db.products.find(r.id);
            return { product: p, qty: r.qty, subtotal: p.price * r.qty };
        });
    };
    window.FakeDB = db;
})();
