import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Package, RefreshCw, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import Layout from '../components/Layout';
import { useStock } from '../context/StockContext';
import { useSupabaseData, useRefillLogs } from '../hooks/useSupabaseData';
import { supabase } from '../lib/supabase';

function StockBadge({ stock }) {
    if (stock === 0) return <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full"><AlertTriangle size={10} /> Out</span>;
    if (stock <= 5) return <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full"><AlertTriangle size={10} /> Low</span>;
    return <span className="inline-flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full"><CheckCircle size={10} /> OK</span>;
}

function StockBar({ stock, max = 60 }) {
    const pct = Math.min(100, (stock / max) * 100);
    const color = stock === 0 ? 'bg-red-500' : stock <= 5 ? 'bg-orange-400' : 'bg-green-500';
    return (
        <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
        </div>
    );
}

export default function AdminDashboard() {
    const { getStock, refillStock } = useStock();
    const { products: rawProducts, loading: productsLoading } = useSupabaseData();
    const { refillLogs, loading: logsLoading, refetch: refetchLogs } = useRefillLogs();
    const [refillMessage, setRefillMessage] = useState('');

    const handleRefill = async (product) => {
        const stockBefore = getStock(product);
        const stockAfter = stockBefore + 50;

        // Update Supabase products table + local state
        await refillStock(product.id, product.stock, 50);

        // Insert refill log into Supabase
        const { error } = await supabase.from('refill_logs').insert({
            product_id: product.id,
            product_name: product.name,
            category: product.category,
            refill_amount: 50,
            stock_before: stockBefore,
            stock_after: stockAfter,
            refill_by: 'Admin - Nivetha',
            refill_date: new Date().toISOString(),
        });

        if (error) {
            console.error('Failed to save refill log:', error.message);
        } else {
            refetchLogs(); // Refresh log list from Supabase
        }

        setRefillMessage(`✅ Refilled ${product.name} with 50 units!`);
        setTimeout(() => setRefillMessage(''), 3000);
    };

    const products = rawProducts.map((p) => ({ ...p, currentStock: getStock(p) }));
    const totalProducts = products.length;
    const outOfStock = products.filter((p) => p.currentStock === 0).length;
    const lowStock = products.filter((p) => p.currentStock > 0 && p.currentStock <= 5).length;
    const totalValue = products.reduce((sum, p) => sum + p.price * p.currentStock, 0);

    // Map Supabase snake_case to camelCase for the log table display
    const mappedLogs = refillLogs.map((log) => ({
        id: log.id,
        productName: log.product_name,
        refillAmount: log.refill_amount,
        stockBefore: log.stock_before,
        stockAfter: log.stock_after,
        refillDate: log.refill_date,
    }));

    return (
        <Layout>
            <div className="fade-in">
                {/* Header */}
                <div className="px-4 pt-4 pb-4 bg-gradient-to-r from-[#7c3aed] to-[#a855f7]">
                    <div className="flex items-center gap-3 mb-1">
                        <LayoutDashboard size={22} className="text-white" />
                        <h1 className="text-xl font-black text-white">Admin Dashboard</h1>
                    </div>
                    <p className="text-purple-200 text-sm">SmartStock Enterprise · Inventory Management</p>
                </div>

                {/* Stats Cards */}
                <div className="px-4 -mt-2 mb-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                        {[
                            { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
                            { label: 'Out of Stock', value: outOfStock, icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50' },
                            { label: 'Low Stock', value: lowStock, icon: TrendingUp, color: 'text-orange-500', bg: 'bg-orange-50' },
                            { label: 'Inventory Value', value: `₹${totalValue.toLocaleString()}`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
                        ].map((stat) => (
                            <div key={stat.label} className="bg-white rounded-2xl p-3 card-shadow">
                                <div className={`w-8 h-8 ${stat.bg} rounded-xl flex items-center justify-center mb-2`}>
                                    <stat.icon size={16} className={stat.color} />
                                </div>
                                <div className={`font-black text-lg ${stat.color}`}>{stat.value}</div>
                                <div className="text-gray-400 text-xs">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Refill success message */}
                {refillMessage && (
                    <div className="mx-4 mb-4 bg-green-50 border border-green-200 rounded-2xl p-3 text-green-700 text-sm font-semibold slide-up">
                        {refillMessage}
                    </div>
                )}

                {/* Product Table */}
                <div className="px-4 mb-6">
                    <h2 className="font-black text-gray-800 mb-3 flex items-center gap-2">
                        <Package size={18} className="text-[#7c3aed]" /> Product Inventory
                    </h2>
                    <div className="bg-white rounded-2xl overflow-hidden card-shadow">
                        {productsLoading ? (
                            <div className="p-8 text-center text-gray-400 text-sm">Loading products from database…</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-purple-50 text-left">
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Product</th>
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Category</th>
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Price</th>
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Stock</th>
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Status</th>
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {products.map((product) => {
                                            const isLow = product.currentStock <= 5;
                                            return (
                                                <tr
                                                    key={product.id}
                                                    className={`hover:bg-gray-50 transition-colors ${isLow ? 'bg-red-50/30' : ''}`}
                                                >
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-2">
                                                            <img src={product.image} alt={product.name} className="w-8 h-8 rounded-lg object-cover" />
                                                            <span className="font-semibold text-gray-800 text-xs line-clamp-1 max-w-[120px]">{product.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-500 text-xs capitalize">{product.category}</td>
                                                    <td className="px-4 py-3 font-bold text-[#7c3aed] text-xs">₹{product.price}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="space-y-1">
                                                            <span className={`font-black text-sm ${isLow ? 'text-red-500' : 'text-gray-800'}`}>{product.currentStock}</span>
                                                            <StockBar stock={product.currentStock} />
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3"><StockBadge stock={product.currentStock} /></td>
                                                    <td className="px-4 py-3">
                                                        <button
                                                            id={`refill-btn-${product.id}`}
                                                            onClick={() => handleRefill(product)}
                                                            className="flex items-center gap-1 bg-[#7c3aed] hover:bg-[#5b21b6] text-white text-xs px-2.5 py-1.5 rounded-xl transition-all btn-bounce"
                                                        >
                                                            <RefreshCw size={10} /> Refill
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Refill Log Table */}
                <div className="px-4 mb-6">
                    <h2 className="font-black text-gray-800 mb-3 flex items-center gap-2">
                        <RefreshCw size={18} className="text-[#7c3aed]" /> Refill Log
                        <span className="ml-auto text-xs font-normal text-purple-500 bg-purple-50 px-2 py-0.5 rounded-full">Live · Supabase</span>
                    </h2>
                    <div className="bg-white rounded-2xl overflow-hidden card-shadow">
                        {logsLoading ? (
                            <div className="p-8 text-center text-gray-400 text-sm">Loading logs from database…</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-purple-50">
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 text-left">Product</th>
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 text-left">Amount</th>
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 text-left">Before</th>
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 text-left">After</th>
                                            <th className="px-4 py-3 text-xs font-bold text-gray-500 text-left">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {mappedLogs.map((log) => (
                                            <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-4 py-3 font-semibold text-gray-800 text-xs">{log.productName}</td>
                                                <td className="px-4 py-3 text-green-600 font-bold text-xs">+{log.refillAmount}</td>
                                                <td className="px-4 py-3 text-gray-500 text-xs">{log.stockBefore}</td>
                                                <td className="px-4 py-3 text-[#7c3aed] font-bold text-xs">{log.stockAfter}</td>
                                                <td className="px-4 py-3 text-gray-400 text-xs">
                                                    {new Date(log.refillDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
