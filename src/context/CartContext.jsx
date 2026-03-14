import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext(null);

const LOCK_DURATION = 7 * 60; // 7 minutes in seconds

export function CartProvider({ children }) {
    const [cart, setCart] = useState(() => {
        try {
            const saved = localStorage.getItem('smartstock_cart');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    // Persist cart to localStorage
    useEffect(() => {
        localStorage.setItem('smartstock_cart', JSON.stringify(cart));
    }, [cart]);

    // Countdown timer tick every second
    useEffect(() => {
        if (cart.length === 0) return;

        const interval = setInterval(() => {
            setCart((prev) => {
                const now = Date.now();
                const updated = prev.map((item) => {
                    const elapsed = Math.floor((now - item.addedAt) / 1000);
                    const remaining = LOCK_DURATION - elapsed;
                    return { ...item, timeRemaining: Math.max(0, remaining) };
                });

                // Find expired items
                const expired = updated.filter((item) => item.timeRemaining === 0);
                if (expired.length > 0) {
                    // Notify for expired items via custom event
                    expired.forEach((item) => {
                        window.dispatchEvent(new CustomEvent('cartLockExpired', { detail: item }));
                    });
                    return updated.filter((item) => item.timeRemaining > 0);
                }
                return updated;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [cart.length]);

    const addToCart = useCallback((product) => {
        setCart((prev) => {
            const existing = prev.find((item) => item.id === product.id);
            if (existing) {
                return prev.map((item) =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [
                ...prev,
                {
                    ...product,
                    quantity: 1,
                    addedAt: Date.now(),
                    timeRemaining: LOCK_DURATION,
                },
            ];
        });
    }, []);

    const removeFromCart = useCallback((productId) => {
        setCart((prev) => prev.filter((item) => item.id !== productId));
    }, []);

    const updateQuantity = useCallback((productId, quantity) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        setCart((prev) =>
            prev.map((item) => (item.id === productId ? { ...item, quantity } : item))
        );
    }, [removeFromCart]);

    const clearCart = useCallback(() => {
        setCart([]);
    }, []);

    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within CartProvider');
    return ctx;
}
