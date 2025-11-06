 import React from 'react';
 export default function Products({ products, onAdd }) {
 return (
 <div className="products-grid">
 {products.map(p => (
 <div key={p.id} className="card">
 <div className="card-name">{p.name}</div>
 <div className="card-price">₹{p.price}</div>
 <button onClick={() => onAdd(p.id)}>Add to cart</button>
 </div>
 ))}
 </div>
 );
 }