 import React from 'react';
 export default function ReceiptModal({ receipt, onClose }) {
 if (!receipt) return null;
 return (
 <div className="modal">
 <div className="modal-content">
 <h2>Receipt</h2>
 <div>ID: {receipt.receiptId}</div>
 <div>Total: ₹{receipt.total}</div>
 <div>Time: {new Date(receipt.timestamp).toLocaleString()}</div>
 <button onClick={onClose}>Close</button>
 </div>
 </div>
 );
 }
 