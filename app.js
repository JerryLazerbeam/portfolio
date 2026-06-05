require("./data/db");
const session = require("express-session");
const createError = require("http-errors");
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");

const indexRouter = require("./routes/index");
const usersRouter = require("./routes/users");
const cartRouter = require("./routes/cart");
const storeRouter = require("./routes/store");
const checkoutRouter = require("./routes/checkout");
const ordersRouter = require("./routes/admin/orders");
const app = express();

const adminRoutes = require("./routes/admin/admin");

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: false,
  }),
);
app.use((req, res, next) => {
  res.locals.message = req.session.message;

  delete req.session.message;

  next();
});
app.use((req, res, next) => {
  res.locals.cartCount =
    req.session.cart?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  next();
});
app.use((req, res, next) => {
  res.locals.openMiniCart = req.session.openMiniCart || false;

  req.session.openMiniCart = false;

  next();
});
app.use("/", indexRouter);
app.use("/", cartRouter);
app.use("/users", usersRouter);
app.use("/admin", adminRoutes);
app.use("/", storeRouter);
app.use("/checkout", checkoutRouter);
app.use("/admin/orders", ordersRouter);
// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
