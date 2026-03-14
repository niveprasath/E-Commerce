import { createContext, useContext, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const StockContext = createContext(null);

export function StockProvider({ children }) {
    // Track local stock overrides (for refill simulation and lock expiry)
    const [stockOverrides, setStockOverrides] = useState({});

    const getStock = useCallback((product) => {
        if (stockOverrides[product.id] !== undefined) return stockOverrides[product.id];
        return product.stock;
    }, [stockOverrides]);

    const refillStock = useCallback(async (productId, currentStock, amount = 50) => {
        const newStock = (stockOverrides[productId] ?? currentStock) + amount;

        // Update local state immediately (optimistic)
        setStockOverrides((prev) => ({
            ...prev,
            [productId]: newStock,
        }));

        // Persist to Supabase
        const { error } = await supabase
            .from('products')
            .update({ stock: newStock, updated_at: new Date().toISOString() })
            .eq('id', productId);

        if (error) {
            console.error('Failed to update stock in Supabase:', error.message);
        }
    }, [stockOverrides]);

    const decrementStock = useCallback((productId, currentStock) => {
        setStockOverrides((prev) => ({
            ...prev,
            [productId]: Math.max(0, (prev[productId] ?? currentStock) - 1),
        }));
    }, []);

    const restoreStock = useCallback((productId, currentStock, quantity) => {
        setStockOverrides((prev) => ({
            ...prev,
            [productId]: (prev[productId] ?? currentStock) + quantity,
        }));
    }, []);

    return (
        <StockContext.Provider value={{ getStock, refillStock, decrementStock, restoreStock, stockOverrides }}>
            {children}
        </StockContext.Provider>
    );
}

export function useStock() {
    const ctx = useContext(StockContext);
    if (!ctx) throw new Error('useStock must be used within StockProvider');
    return ctx;
}
