const express = require("express");
const router = express.Router();
const db = require("../data/db");

router.get("/", (req, res) => {
  if (!req.session.cart || req.session.cart.length === 0) {
    return res.redirect("/cart");
  }

  const total = req.session.cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  res.render("checkout", {
    cart: req.session.cart,
    total,
  });
});
router.post("/", (req, res) => {
  const { name, email, address } = req.body;
  const total = req.session.cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  db.run(
    `
    INSERT INTO orders (
        name,
        email,
        address,
        total,
        created_at,
        status
    )
    VALUES (?, ?, ?, ?, ?, ?)
    `,
    [name, email, address, total, new Date().toISOString(), "Pending"],
    function (err) {
      if (err) {
        console.log(err);
        return res.send(err.message);
      }

      console.log("ORDER ID:", this.lastID);
      const orderId = this.lastID;
      req.session.cart.forEach((item) => {
        db.run(
          `
        INSERT INTO order_items (
            order_id,
            product_id,
            quantity,
            price
        )
        VALUES (?, ?, ?, ?)
        `,
          [orderId, item.product.id, item.quantity, item.product.price],
        );
      });
      req.session.cart = [];

      res.render("order-confirmation", { name });
    },
  );
});
module.exports = router;
