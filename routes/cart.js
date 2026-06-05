const express = require("express");
const router = express.Router();
const db = require("../data/db");

router.get("/cart", (req, res) => {
  if (!req.session.cart) {
    req.session.cart = [];
  }

  const total = req.session.cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  res.render("cart", {
    cart: req.session.cart,
    total,
  });
});
router.get("/cart/add/:id", (req, res) => {
  const { id } = req.params;

  if (!req.session.cart) {
    req.session.cart = [];
  }

  db.get("SELECT * FROM products WHERE id = ?", [id], (err, product) => {
    if (err) {
      console.log(err);
      return res.send(err.message);
    }

    const existingProduct = req.session.cart.find(
      (item) => item.product.id == id,
    );

    if (existingProduct) {
      existingProduct.quantity++;
    } else {
      req.session.cart.push({
        product,
        quantity: 1,
      });
    }
    req.session.openMiniCart = true;
    res.redirect(req.get("Referer"));
  });
});
router.get("/cart/remove/:id", (req, res) => {
  const { id } = req.params;

  req.session.cart = req.session.cart.filter((product) => product.id != id);

  res.redirect("/cart");
});
router.get("/cart/increase/:id", (req, res) => {
  const { id } = req.params;

  const item = req.session.cart.find((item) => item.product.id == id);

  if (item) {
    item.quantity++;
  }

  res.redirect("/cart");
});
router.get("/cart/decrease/:id", (req, res) => {
  const { id } = req.params;

  const item = req.session.cart.find((item) => item.product.id == id);

  if (item) {
    item.quantity--;

    if (item.quantity <= 0) {
      req.session.cart = req.session.cart.filter(
        (item) => item.product.id != id,
      );
    }
  }

  res.redirect("/cart");
});
module.exports = router;
