 import React from 'react';
 export default function Cart({ cart, onRemove, onUpdateQty }) {
 return (
 <div className="cart">
 <h3>Your Cart</h3>
 {cart.items.length === 0 ? <div>Cart is empty</div> : (
 <>
 <ul>
 {cart.items.map(it => (
 <li key={it.id} className="cart-item">
 <div>{it.name}</div>
 <div>₹{it.price} ×
 <input className="qty" type="number" min="1" value={it.qty}
 onChange={(e)=> onUpdateQty(it.id,Number(e.target.value))} />
 </div>
 <div>Sub: ₹{it.subTotal}</div>
 <button onClick={()=> onRemove(it.id)}>Remove</button>
 </li>
 ))}
 </ul>
 <div className="cart-total">Total: ₹{cart.total}</div>
 </>
 )}
 </div>
 );
 }