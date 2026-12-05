require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "development_secret_change_me";
const DATA_DIR = path.join(__dirname, "data");
const UPLOAD_DIR = path.join(__dirname, "uploads");
const DB_FILE = path.join(DATA_DIR, "database.json");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(UPLOAD_DIR));
app.use(express.static(path.join(__dirname, "public")));

function readDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch { return { users: [], products: [], orders: [] }; }
}
function writeDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }

async function seed() {
  const db = readDB();
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@agrimart.in").toLowerCase();
  if (!db.users.some(u => u.email === adminEmail)) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@12345", 10);
    db.users.push({
      id: "admin-" + Date.now(),
      name: process.env.ADMIN_NAME || "AgriMart Owner",
      email: adminEmail,
      passwordHash,
      role: "admin",
      createdAt: new Date().toISOString()
    });
  }
  if (db.products.length === 0) {
    db.products = [
      { id:"p1", name:"Fresh Red Tomatoes", category:"Vegetables", price:35, unit:"kg", description:"Farm-fresh, carefully sorted tomatoes.", sellerName:"Rahul Patil", sellerRole:"farmer", location:"Nashik, Maharashtra", imageUrl:"https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=900&q=85", stock:80, createdAt:new Date().toISOString() },
      { id:"p2", name:"Sweet Bananas", category:"Fruits", price:50, unit:"dozen", description:"Naturally ripened bananas from a local farm.", sellerName:"Asha Farms", sellerRole:"farmer", location:"Nashik, Maharashtra", imageUrl:"https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=85", stock:40, createdAt:new Date().toISOString() },
      { id:"p3", name:"Organic Wheat", category:"Grains", price:42, unit:"kg", description:"Clean and quality wheat grains.", sellerName:"Sagar Jadhav", sellerRole:"farmer", location:"Pune, Maharashtra", imageUrl:"https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=85", stock:120, createdAt:new Date().toISOString() },
      { id:"p4", name:"NPK Fertilizer", category:"Fertilizers", price:650, unit:"bag", description:"Balanced crop nutrients. Follow label directions.", sellerName:"Green Agro Shop", sellerRole:"seller", location:"Nashik, Maharashtra", imageUrl:"https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=900&q=85", stock:25, createdAt:new Date().toISOString() },
      { id:"p5", name:"Fresh Spinach", category:"Vegetables", price:25, unit:"bunch", description:"Tender leafy greens harvested fresh.", sellerName:"Meena Farms", sellerRole:"farmer", location:"Sinnar, Maharashtra", imageUrl:"https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=900&q=85", stock:55, createdAt:new Date().toISOString() },
      { id:"p6", name:"Red Apples", category:"Fruits", price:140, unit:"kg", description:"Crisp apples packed with freshness.", sellerName:"Hillview Orchard", sellerRole:"farmer", location:"Himachal Pradesh", imageUrl:"https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=85", stock:30, createdAt:new Date().toISOString() },
      { id:"p7", name:"Organic Vermicompost", category:"Fertilizers", price:180, unit:"bag", description:"Organic soil conditioner for garden and farm use.", sellerName:"Kisan Krushi Seva", sellerRole:"seller", location:"Nashik, Maharashtra", imageUrl:"https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=900&q=85", stock:60, createdAt:new Date().toISOString() },
      { id:"p8", name:"Farm Fresh Potatoes", category:"Vegetables", price:28, unit:"kg", description:"Good quality potatoes from local growers.", sellerName:"Vijay More", sellerRole:"farmer", location:"Dindori, Maharashtra", imageUrl:"https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=85", stock:100, createdAt:new Date().toISOString() }
    ];
  }
  writeDB(db);
}
seed();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, "product-" + Date.now() + "-" + Math.round(Math.random()*1e6) + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg","image/png","image/webp"].includes(file.mimetype)) return cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    cb(null, true);
  }
});

function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ message: "Please sign in first." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch { return res.status(401).json({ message: "Session expired. Please sign in again." }); }
}
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admin access only." });
  next();
}

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, role, phone, location } = req.body;
    if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: "Name, email and password (minimum 6 characters) are required." });
    if (!["customer","farmer","seller"].includes(role)) return res.status(400).json({ message: "Choose customer, farmer or seller account." });
    const db = readDB();
    const normalizedEmail = email.toLowerCase().trim();
    if (db.users.some(u => u.email === normalizedEmail)) return res.status(409).json({ message: "Email is already registered." });
    const user = { id:"u-" + Date.now(), name:name.trim(), email:normalizedEmail, passwordHash:await bcrypt.hash(password,10), role, phone:phone||"", location:location||"", createdAt:new Date().toISOString() };
    db.users.push(user); writeDB(db);
    const token = jwt.sign({ id:user.id, name:user.name, email:user.email, role:user.role }, JWT_SECRET, { expiresIn:"7d" });
    res.status(201).json({ token, user:{ id:user.id, name:user.name, email:user.email, role:user.role } });
  } catch (e) { res.status(500).json({ message:"Could not create account." }); }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email === String(email||"").toLowerCase().trim());
  if (!user || !(await bcrypt.compare(password||"", user.passwordHash))) return res.status(401).json({ message:"Incorrect email or password." });
  const token = jwt.sign({ id:user.id, name:user.name, email:user.email, role:user.role }, JWT_SECRET, { expiresIn:"7d" });
  res.json({ token, user:{ id:user.id, name:user.name, email:user.email, role:user.role } });
});

app.get("/api/auth/me", auth, (req,res) => res.json({ user:req.user }));

app.get("/api/products", (req,res) => {
  const db = readDB();
  let list = db.products;
  if (req.query.category && req.query.category !== "All") list = list.filter(p => p.category === req.query.category);
  if (req.query.search) {
    const s = String(req.query.search).toLowerCase();
    list = list.filter(p => [p.name,p.description,p.category,p.sellerName,p.location].join(" ").toLowerCase().includes(s));
  }
  res.json({ products:list.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)) });
});

app.post("/api/products", auth, upload.single("image"), (req,res) => {
  try {
    if (!["farmer","seller","admin"].includes(req.user.role)) return res.status(403).json({ message:"Only farmers and agri-shop sellers can list products." });
    const { name, category, price, unit, description, stock, location } = req.body;
    if (!name || !category || !price || !unit || !description) return res.status(400).json({ message:"Please complete all required product fields." });
    if (!["Fruits","Vegetables","Grains","Fertilizers","Seeds","Other"].includes(category)) return res.status(400).json({ message:"Invalid category." });
    const db = readDB();
    const product = {
      id:"p-" + Date.now(),
      name:name.trim(), category, price:Number(price), unit, description:description.trim(),
      sellerId:req.user.id, sellerName:req.user.name, sellerRole:req.user.role,
      location:location || "", stock:Math.max(0,Number(stock)||0),
      imageUrl:req.file ? "/uploads/" + req.file.filename : "",
      createdAt:new Date().toISOString()
    };
    if (!Number.isFinite(product.price) || product.price <= 0) return res.status(400).json({ message:"Enter a valid price." });
    db.products.push(product); writeDB(db);
    res.status(201).json({ product });
  } catch (e) { res.status(500).json({ message:"Could not publish product." }); }
});

app.delete("/api/products/:id", auth, (req,res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ message:"Product not found." });
  if (req.user.role !== "admin" && product.sellerId !== req.user.id) return res.status(403).json({ message:"You can only delete your own listing." });
  if (product.imageUrl && product.imageUrl.startsWith("/uploads/")) {
    const imagePath = path.join(UPLOAD_DIR, path.basename(product.imageUrl));
    if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
  }
  db.products = db.products.filter(p => p.id !== req.params.id); writeDB(db);
  res.json({ message:"Product deleted." });
});

app.post("/api/orders", auth, (req,res) => {
  const { items, address, phone, note } = req.body;
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ message:"Your cart is empty." });
  const db = readDB();
  const lines = [];
  let total = 0;
  for (const item of items) {
    const p = db.products.find(x => x.id === item.productId);
    const qty = Math.max(1, Number(item.quantity)||1);
    if (!p) continue;
    lines.push({ productId:p.id, name:p.name, sellerName:p.sellerName, price:p.price, unit:p.unit, quantity:qty });
    total += p.price * qty;
  }
  if (!lines.length) return res.status(400).json({ message:"No valid products in cart." });
  const order = { id:"o-" + Date.now(), userId:req.user.id, customerName:req.user.name, phone:phone||"", address:address||"", note:note||"", items:lines, total, status:"Received (demo)", createdAt:new Date().toISOString() };
  db.orders.push(order); writeDB(db);
  res.status(201).json({ order });
});

app.get("/api/admin/summary", auth, adminOnly, (_req,res) => {
  const db = readDB();
  res.json({ users:db.users.length, products:db.products.length, orders:db.orders.length, recentOrders:db.orders.slice(-8).reverse(), productsList:db.products.slice().reverse() });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") return res.status(400).json({ message:"Image must be 4 MB or smaller." });
  res.status(400).json({ message:err.message || "Request error." });
});

app.get("*", (req,res) => res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT, () => console.log(`\n🌱 AgriMart AI is running at http://localhost:${PORT}\n`));
