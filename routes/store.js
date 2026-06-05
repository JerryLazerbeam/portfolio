const express = require("express");
const router = express.Router();
const db = require("../data/db");

router.get("/store", (req, res) => {
  const search = req.query.search;

  let query = "SELECT * FROM products";
  let params = [];

  if (search) {
    query += `
            WHERE
            name LIKE ?
            OR description LIKE ?
        `;

    params.push(`%${search}%`);
    params.push(`%${search}%`);
  }

  db.all(query, params, (err, products) => {
    if (err) {
      console.log(err);
      return res.send(err.message);
    }

    res.render("store", { products });
  });
});
router.get("/store/product/:slug", (req, res) => {
  const { slug } = req.params;

  db.get("SELECT * FROM products WHERE slug = ?", [slug], (err, product) => {
    if (err) {
      console.log(err);
      return res.send(err.message);
    }

    if (!product) {
      return res.send("Product not found");
    }

    res.render("product", { product });
  });
});
router.get("/store/:category", (req, res) => {
  const { category } = req.params;

  db.all(
    "SELECT * FROM products WHERE category = ?",
    [category],
    (err, products) => {
      if (err) {
        console.log(err);
        return res.send(err.message);
      }

      res.render("store", { products });
    },
  );
});
module.exports = router