 import React, { useEffect, useState } from 'react';
 import { fetchProducts, fetchCart, addToCart, removeFromCart, checkout } from
 './api';
 import Products from './components/Products';
 import Cart from './components/Cart';
 import ReceiptModal from './components/ReceiptModal';
 export default function App(){
 const [products, setProducts] = useState([]);
 const [cart, setCart] = useState({ items: [], total: 0 });
 const [receipt, setReceipt] = useState(null);
 const [form, setForm] = useState({ name:'', email:'' });
 useEffect(()=>{ loadProducts(); loadCart(); }, []);
 async function loadProducts(){
 const p = await fetchProducts(); setProducts(p);
 }
 async function loadCart(){
 const c = await fetchCart(); setCart(c);
 }
 async function handleAdd(productId){
 await addToCart(productId, 1);
 await loadCart();
 }
 async function handleRemove(id){
 await removeFromCart(id);
 await loadCart();
 }
 // front-end qty update: naive approach -> remove and re-add with new qty
 async function handleUpdateQty(cartId, qty){
 // For simplicity we remove and re-add by productId
 const item = cart.items.find(i => i.id === cartId);
 if (!item) return;
 // delete existing
 await removeFromCart(cartId);
 // add new qty
 await addToCart(item.productId, qty);
 await loadCart();
 }
 async function handleCheckout(e){
 e.preventDefault();
 if (cart.items.length === 0) return alert('Cart empty');
 const payload = { cartItems: cart.items.map(i => ({ productId: i.productId,
 qty: i.qty })), name: form.name, email: form.email };
 const res = await checkout(payload.cartItems, payload.name, payload.email);
 if (res && res.receipt) {
 setReceipt(res.receipt);
 setCart({ items: [], total: 0 });
 setForm({ name:'', email:'' });
 } else {
 alert('Checkout failed');
 }
 }

 return (
 <div className="container">
 <header>
 <h1>Vibe Mock Store</h1>
 </header>
 <main>
 <section className="left">
 <Products products={products} onAdd={handleAdd} />
 </section>
 <aside className="right">
 <Cart cart={cart} onRemove={handleRemove}
 onUpdateQty={handleUpdateQty} />
 <form className="checkout" onSubmit={handleCheckout}>
 <h4>Checkout</h4>
 <input required placeholder="Name" value={form.name}
 onChange={e=>setForm({...form, name:e.target.value})} />
 <input required placeholder="Email" type="email" value={form.email}
 onChange={e=>setForm({...form, email:e.target.value})} />
 <button type="submit">Place Order</button>
 </form>
 </aside>
 </main>
 <ReceiptModal receipt={receipt} onClose={()=>setReceipt(null)} />
 </div>
 );
 }