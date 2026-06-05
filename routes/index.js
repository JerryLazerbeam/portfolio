const express = require("express");
const router = express.Router();
const db = require("../data/db");

/* GET home page. */
router.get("/", function (req, res, next) {
  res.render("index", { title: "Oskar Henze" });
});

router.get("/works", (req, res) => {
  res.render("works");
});


router.get("/about", (req, res) => {
  res.render("about");
});

router.get("/contact", (req, res) => {
  res.render("contact");
});

module.exports = router;
