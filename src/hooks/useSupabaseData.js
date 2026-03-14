import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

/**
 * Fetches products and categories from Supabase.
 * Falls back to empty arrays on error.
 */
export function useSupabaseData() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                const [{ data: productsData, error: pErr }, { data: categoriesData, error: cErr }] =
                    await Promise.all([
                        supabase.from('products').select('*').order('id'),
                        supabase.from('categories').select('*').order('id'),
                    ]);

                if (pErr) throw pErr;
                if (cErr) throw cErr;

                setProducts(productsData || []);
                setCategories(categoriesData || []);
            } catch (err) {
                console.error('Supabase fetch error:', err.message);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    return { products, categories, loading, error };
}

/**
 * Fetches refill logs from Supabase, newest first.
 */
export function useRefillLogs() {
    const [refillLogs, setRefillLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        const { data, error } = await supabase
            .from('refill_logs')
            .select('*')
            .order('refill_date', { ascending: false });

        if (!error) setRefillLogs(data || []);
        setLoading(false);
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    return { refillLogs, loading, refetch: fetchLogs };
}
