 const BASE = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';
 export async function fetchProducts() {
 const r = await fetch(`${BASE}/products`);
 return r.json();
 }
 export async function fetchCart() {
 const r = await fetch(`${BASE}/cart`);
 return r.json();
 }
 export async function addToCart(productId, qty=1) {
 const r = await fetch(`${BASE}/cart`, { method: 'POST', headers: {'ContentType':'application/json'}, body: JSON.stringify({ productId, qty }) });
 return r.json();
 }
 export async function removeFromCart(id) {
 const r = await fetch(`${BASE}/cart/${id}`, { method: 'DELETE' });
 return r.json();
 }
 export async function checkout(cartItems, name, email) {
 const r = await fetch(`${BASE}/checkout`, { method: 'POST', headers:
 {'Content-Type':'application/json'}, body: JSON.stringify({ cartItems, name,
 email }) });
 return r.json();
 }