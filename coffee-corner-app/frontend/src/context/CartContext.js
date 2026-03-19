import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('cc_cart');
    if (saved) setCart(JSON.parse(saved));
  }, []);

  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cc_cart', JSON.stringify(newCart));
  };

  const addToCart = (item) => {
    const existing = cart.find(i => i.name === item.name && i.price === item.price);
    let updated;
    if (existing) {
      updated = cart.map(i =>
        i.name === item.name && i.price === item.price
          ? { ...i, quantity: i.quantity + 1 }
          : i
      );
    } else {
      updated = [...cart, { ...item, quantity: 1 }];
    }
    saveCart(updated);
  };

  const removeFromCart = (index) => {
    const updated = cart.filter((_, i) => i !== index);
    saveCart(updated);
  };

  const changeQty = (index, delta) => {
    const updated = cart.map((item, i) =>
      i === index ? { ...item, quantity: item.quantity + delta } : item
    ).filter(item => item.quantity > 0);
    saveCart(updated);
  };

  const clearCart = () => saveCart([]);

  const calculateItemTotal = (item) => {
    // Exact same names as backend OFFER_ITEMS
    const OFFER_ITEMS = [
      'Classic Espresso Shot',
      'Midnight Brew',
      'Classic Italian Affogato',
      'Signature Italian Macchiato'
    ];

    if (OFFER_ITEMS.includes(item.name)) {
      if (item.price < 200) {
        // BOGO
        const chargedQty = Math.ceil(item.quantity / 2);
        return item.price * chargedQty;
      } else {
        // B2G1
        const freeUnits = Math.floor(item.quantity / 3);
        const chargedQty = item.quantity - freeUnits;
        return item.price * chargedQty;
      }
    }
    return item.price * item.quantity;
  };

  const total = cart.reduce((sum, i) => sum + calculateItemTotal(i), 0);
  const count = cart.reduce((sum, i) => sum + i.quantity, 0);

  const totalSavings = cart.reduce((sum, i) => {
    const original = i.price * i.quantity;
    const discounted = calculateItemTotal(i);
    return sum + (original - discounted);
  }, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, changeQty, clearCart, total, count, totalSavings }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
