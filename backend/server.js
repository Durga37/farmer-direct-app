// ================= IMPORTS =================
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ================= APP SETUP =================
const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = "secret123"; // learning purpose

app.use(cors());
app.use(express.json());

// ================= MONGODB =================
mongoose
  mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err));

// ================= SCHEMAS =================
const UserSchema = new mongoose.Schema({
  username: String,
  password: String,
  role: String, // farmer | customer
});

const ProductSchema = new mongoose.Schema({
  name: String,
  price: String,
  quantity: String,
});

const OrderSchema = new mongoose.Schema({
  productName: String,
  price: String,
  quantity: String,
  customerUsername: String,
});


// ================= MODELS =================
const User = mongoose.model("User", UserSchema);
const Product = mongoose.model("Product", ProductSchema);
const Order = mongoose.model("Order", OrderSchema);

// ================= ROUTES =================

// Test
app.get("/", (req, res) => {
  res.send("Backend running");
});

// ---------- AUTH ----------

// REGISTER
app.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  const exists = await User.findOne({ username });
  if (exists) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = new User({
    username,
    password: hashedPassword,
    role,
  });

  await user.save();
  res.json({ message: "User registered successfully" });
});

// LOGIN
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(400).json({ message: "Invalid password" });
  }

  const token = jwt.sign(
    { id: user._id, role: user.role, username: user.username },
    SECRET_KEY
  );

  res.json({
    message: "Login successful",
    role: user.role,
    token,
    username: user.username,
  });
});

// ---------- PRODUCTS ----------

// Add product
app.post("/products", async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  res.json({ message: "Product added" });
});

// Get products
app.get("/products", async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

// ---------- ORDERS ----------

// Place order
app.post("/orders", async (req, res) => {
  const { productName, price, quantity, customerUsername } = req.body;

  const order = new Order({
    productName,
    price,
    quantity,
    customerUsername,
  });

  app.get("/orders/customer/:username", async (req, res) => {
  const orders = await Order.find({
    customerUsername: req.params.username,
  });
  res.json(orders);
});

app.get("/orders/farmer", async (req, res) => {
  const orders = await Order.find();
  res.json(orders);
});

  await order.save();
  res.json({ message: "Order placed successfully" });
});


// View orders
app.get("/orders", async (req, res) => {
  const orders = await Order.find();
  res.json(orders);
});

// ================= START =================
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
