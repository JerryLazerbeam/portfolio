const fs = require("fs");
const db = require("../../data/db");
const express = require("express");
const router = express.Router();
const multer = require("multer");
const isAdmin = require("../../middleware/isAdmin");
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/images");
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

router.get("/login", (req, res) => {
  res.render("admin/login");
});

router.post("/login", (req, res) => {
  const { password } = req.body;

  if (password === "a") {
    req.session.admin = true;

    return res.redirect("/admin");
  }

  res.redirect("/admin/login");
});
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/admin/login");
  });
});
router.get("/", isAdmin, (req, res) => {
  db.all("SELECT * FROM products", (err, products) => {
    if (err) {
      console.log(err);
      return res.send(err.message);
    }

    db.get(
      `SELECT COUNT(*) AS productCount FROM products`,
      (err, productResult) => {
        if (err) {
          console.log(err);
          return res.send(err.message);
        }

        db.get(
          `SELECT COUNT(*) AS orderCount FROM orders`,
          (err, orderResult) => {
            if (err) {
              console.log(err);
              return res.send(err.message);
            }

            db.get(
              `SELECT SUM(total) AS revenue FROM orders`,
              (err, revenueResult) => {
                if (err) {
                  console.log(err);
                  return res.send(err.message);
                }
                db.get(
                  `
    SELECT COUNT(*) AS pendingOrders
    FROM orders
    WHERE status = 'Pending'
    `,
                  (err, pendingResult) => {
                    if (err) {
                      console.log(err);
                      return res.send(err.message);
                    }
                    db.all(
                      `
    SELECT *
    FROM orders
    ORDER BY created_at DESC
    LIMIT 5
    `,
                      (err, recentOrders) => {
                        if (err) {
                          console.log(err);
                          return res.send(err.message);
                        }

                        res.render("admin/admin", {
                          products,
                          productCount: productResult.productCount,
                          orderCount: orderResult.orderCount,
                          revenue: revenueResult.revenue,
                          pendingOrders: pendingResult.pendingOrders,
                          recentOrders,
                        });
                      },
                    );
                  },
                );
              },
            );
          },
        );
      },
    );
  });
});
router.post("/", isAdmin, (req, res) => {
  const { name, price, image, description } = req.body;

  db.run(
    `
        INSERT INTO products (
            name,
            price,
            image,
            description
        )
        VALUES (?, ?, ?, ?)
        `,
    [name, price, image, description],
    (err) => {
      if (err) {
        console.log(err);
      }

      res.redirect("/admin");
    },
  );
});
router.get("/products/new", isAdmin, (req, res) => {
  res.render("admin/products/new", {
    product: null,
  });
});

router.post("/products/new", isAdmin, upload.single("image"), (req, res) => {
  const { Name, Description, Price, sku, category, publication_date } =
    req.body;
  const slug = Name.toLowerCase().replaceAll(" ", "-");
  const image = "/images/" + req.file.filename;

  console.log(req.file);
  console.log(req.body);
  console.log("BEFORE INSERT");
  db.run(
    `
            INSERT INTO products (
                name,
                price,
                description,
                image,
                sku,
                slug,
                category,
                publication_date
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
    [Name, Price, Description, image, sku, slug, category, publication_date],
    (err) => {
      if (err) {
        console.log(err);
        return res.send(err.message);
      }
      console.log("AFTER INSERT");
      req.session.message = "Product created";
      res.redirect("/admin");
    },
  );
});
router.get("/products/edit/:id", isAdmin, (req, res) => {
  const { id } = req.params;

  db.get("SELECT * FROM products WHERE id = ?", [id], (err, product) => {
    if (err) {
      console.log(err);
      return res.send(err.message);
    }

    res.render("admin/products/new", { product });
  });
});
router.post(
  "/products/edit/:id",
  isAdmin,
  upload.single("image"),
  (req, res) => {
    const { id } = req.params;

    const { Name, Description, Price, sku, category, publication_date } =
      req.body;

    const slug = Name.toLowerCase().replaceAll(" ", "-");

    db.get("SELECT * FROM products WHERE id = ?", [id], (err, oldProduct) => {
      if (err) {
        console.log(err);
        return res.send(err.message);
      }

      let image = oldProduct.image;

      if (req.file) {
        image = "/images/" + req.file.filename;
      }

      db.run(
        `
                    UPDATE products
                    SET
                        name = ?,
                        price = ?,
                        description = ?,
                        image = ?,
                        sku = ?,
                        slug = ?,
                        category = ?,
                        publication_date = ?
                    WHERE id = ?
                    `,
        [
          Name,
          Price,
          Description,
          image,
          sku,
          slug,
          category,
          publication_date,
          id,
        ],
        (err) => {
          if (err) {
            console.log(err);
            return res.send(err.message);
          }
          req.session.message = "Product updated";
          res.redirect("/admin");
        },
      );
    });
  },
);
router.post("/products/delete/:id", isAdmin, (req, res) => {
  const { id } = req.params;

  db.get("SELECT * FROM products WHERE id = ?", [id], (err, product) => {
    if (err) {
      console.log(err);
      return res.send(err.message);
    }

    if (product.image) {
      const imagePath = "public" + product.image;

      fs.unlink(imagePath, (err) => {
        if (err) {
          console.log(err);
        }
      });
    }

    db.run("DELETE FROM products WHERE id = ?", [id], (err) => {
      if (err) {
        console.log(err);
        return res.send(err.message);
      }
      req.session.message = "Product deleted";
      res.redirect("/admin");
    });
  });
});

module.exports = router;
