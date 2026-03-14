import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/SkeletonLoader';
import { useSupabaseData } from '../hooks/useSupabaseData';

export default function CategoryPage() {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const { products: productsData, categories: categoriesData } = useSupabaseData();
    const category = categoriesData.find((c) => c.id === id);
    const products = productsData.filter((p) => p.category === id);

    useEffect(() => {
        setLoading(true);
        const t = setTimeout(() => setLoading(false), 700);
        return () => clearTimeout(t);
    }, [id]);

    return (
        <Layout>
            <div className="fade-in">
                {/* Header */}
                <div className="px-4 py-4 border-b border-gray-100 flex items-center gap-3">
                    <Link to="/home" className="text-[#9b19f5] hover:opacity-70 transition-opacity">
                        <ArrowLeft size={20} />
                    </Link>
                    {category ? (
                        <div className="flex items-center gap-3">
                            <img
                                src={category.image}
                                alt={category.name}
                                className="w-10 h-10 rounded-xl object-cover bg-gray-50"
                            />
                            <div>
                                <h1 className="font-black text-gray-900 text-lg">{category.name}</h1>
                                <p className="text-gray-400 text-xs">{products.length} products</p>
                            </div>
                        </div>
                    ) : (
                        <h1 className="font-black text-gray-900 text-lg">Category</h1>
                    )}
                </div>

                {/* Products */}
                <div className="px-4 py-4">
                    {!category ? (
                        <div className="text-center py-20">
                            <div className="text-5xl mb-3">🔍</div>
                            <h2 className="font-bold text-gray-700">Category not found</h2>
                            <Link to="/home" className="mt-3 inline-block text-[#9b19f5] font-semibold">Go Home</Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                            {loading
                                ? Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)
                                : products.length > 0
                                    ? products.map((p) => <ProductCard key={p.id} product={p} />)
                                    : (
                                        <div className="col-span-2 text-center py-16">
                                            <div className="text-4xl mb-2">📦</div>
                                            <p className="text-gray-400 font-medium">No products yet</p>
                                        </div>
                                    )}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
