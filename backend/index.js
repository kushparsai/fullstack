 const express = require('express');
 const sqlite3 = require('sqlite3').verbose();
 const path = require('path');
 const cors = require('cors');
 const bodyParser = require('body-parser');
 const { nanoid } = require('nanoid');
 const app = express();
 app.use(cors());
 app.use(bodyParser.json());
 const DB_PATH = path.join(__dirname, 'db.sqlite');
 const db = new sqlite3.Database(DB_PATH);
 // Initialize tables and sample products
 db.serialize(() => {
 db.run(`CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT,
    price REAL
  )`);
 db.run(`CREATE TABLE IF NOT EXISTS cart (
    id TEXT PRIMARY KEY,
    productId TEXT,
    qty INTEGER
  )`);
  // Insert sample products if not present
 const sample = [
 ['p1','Wireless Headphones', 59.99],
 ['p2','Bluetooth Speaker', 39.99],
 ['p3','Smart Watch', 129.99],
 ['p4','USB-C Charger', 19.99],
 ['p5','Laptop Sleeve', 24.50],
 ['p6','Portable SSD 500GB', 79.00]
 ];
 sample.forEach(([id, name, price]) => {
 db.run(`INSERT OR IGNORE INTO products (id,name,price) VALUES (?,?,?)`,
 [id,name,price]);
 });
 });
 // GET /api/products
 app.get('/api/products', (req, res) => {
 db.all(`SELECT id, name, price FROM products`, (err, rows) => {
 if (err) return res.status(500).json({ error: err.message });
 res.json(rows);
 });
 });
 // POST /api/cart { productId, qty }
 app.post('/api/cart', (req, res) => {
 const { productId, qty } = req.body;
 if (!productId || !qty || qty <= 0) return res.status(400).json({ error:
 'productId and positive qty required' });
 // If same product exists in cart, increment qty
 db.get(`SELECT id, qty FROM cart WHERE productId = ?`, [productId], (err,
 row) => {
 if (err) return res.status(500).json({ error: err.message });
 if (row) {
 const newQty = row.qty + qty;
 db.run(`UPDATE cart SET qty = ? WHERE id = ?`, [newQty, row.id],
 function(err) {
 if (err) return res.status(500).json({ error: err.message });
 res.json({ id: row.id, productId, qty: newQty });
 });
 } else {
 const id = nanoid();
 db.run(`INSERT INTO cart (id, productId, qty) VALUES (?,?,?)`, [id,
 productId, qty], function(err) {
 if (err) return res.status(500).json({ error: err.message });
 res.json({ id, productId, qty });
 });
 }
 });
 });
 // DELETE /api/cart/:id
 app.delete('/api/cart/:id', (req, res) => {
 const { id } = req.params;
 db.run(`DELETE FROM cart WHERE id = ?`, [id], function(err) {
 if (err) return res.status(500).json({ error: err.message });
 if (this.changes === 0) return res.status(404).json({ error: 'not found' });
 res.json({ success: true });
 });
 });
 // GET /api/cart -> returns items joined with product details + total
 app.get('/api/cart', (req, res) => {
 const sql = `SELECT c.id as cartId, c.productId, c.qty, p.name, p.price
               FROM cart c JOIN products p ON c.productId = p.id`;
 db.all(sql, [], (err, rows) => {
 if (err) return res.status(500).json({ error: err.message });
 let total = 0;
 const items = rows.map(r => {
 const sub = r.price * r.qty;
 total += sub;
 return { id: r.cartId, productId: r.productId, name: r.name, price:
 r.price, qty: r.qty, subTotal: Number(sub.toFixed(2)) };
 });
 res.json({ items, total: Number(total.toFixed(2)) });
 });
 });
 // POST /api/checkout { cartItems, name, email }
 app.post('/api/checkout', (req, res) => {
 const { cartItems, name, email } = req.body;
 if (!Array.isArray(cartItems) || cartItems.length === 0) return
 res.status(400).json({ error: 'cartItems required' });
 // calculate total using DB to ensure prices
 const ids = cartItems.map(ci => `'${ci.productId}'`).join(',');
 const sql = `SELECT id, price FROM products WHERE id IN (${ids})`;
 db.all(sql, [], (err, rows) => {
 if (err) return res.status(500).json({ error: err.message });
 const priceMap = {};
 rows.forEach(r => priceMap[r.id] = r.price);
 let total = 0;
 for (const ci of cartItems) {
 const p = priceMap[ci.productId];
 if (!p) return res.status(400).json({ error: `product ${ci.productId} not found` });
 total += p * (ci.qty || 1);
 }
 total = Number(total.toFixed(2));
 // clear cart
 db.run(`DELETE FROM cart`, [], function(clearErr) {
 if (clearErr) console.error('Failed to clear cart:', clearErr);
 const receipt = { receiptId: nanoid(8), total, timestamp: new
 Date().toISOString(), name: name || null, email: email || null };
 res.json({ receipt });
 });
 });
 });
 const PORT = process.env.PORT || 4000;
 app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}
 `));