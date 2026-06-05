const express = require("express");
const router = express.Router();

const db = require("../../data/db");
const isAdmin = require("../../middleware/isAdmin");

router.get("/", isAdmin, (req, res) => {
  db.all(
    `
        SELECT *
        FROM orders
        ORDER BY created_at DESC
        `,
    (err, orders) => {
      if (err) {
        console.log(err);
        return res.send(err.message);
      }

      res.render("admin/orders", { orders });
    },
  );
});
router.get("/:id", isAdmin, (req, res) => {
  const { id } = req.params;

  db.get("SELECT * FROM orders WHERE id = ?", [id], (err, order) => {
    if (err) {
      console.log(err);
      return res.send(err.message);
    }

    db.all(
      `
SELECT
    order_items.*,
    products.name,
    products.slug
FROM order_items
JOIN products
ON order_items.product_id = products.id
WHERE order_items.order_id = ?
                `,
      [id],
      (err, items) => {
        if (err) {
          console.log(err);
          return res.send(err.message);
        }
        console.log(items);
        res.render("admin/order", {
          order,
          items,
        });
      },
    );
  });
});
router.post("/:id/status", isAdmin, (req, res) => {
  const { id } = req.params;

  db.run(
    `
        UPDATE orders
        SET status = 'Shipped'
        WHERE id = ?
        `,
    [id],
    (err) => {
      if (err) {
        console.log(err);
        return res.send(err.message);
      }

      res.redirect(`/admin/orders/${id}`);
    },
  );
});
module.exports = router;
