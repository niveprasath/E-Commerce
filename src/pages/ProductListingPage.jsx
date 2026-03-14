import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, ChevronDown } from 'lucide-react';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/SkeletonLoader';
import { useSupabaseData } from '../hooks/useSupabaseData';

const SORT_OPTIONS = [
    { value: 'default', label: 'Recommended' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'discount', label: 'Highest Discount' },
    { value: 'rating', label: 'Top Rated' },
];

export default function ProductListingPage() {
    const { products: productsData, categories: categoriesData, loading } = useSupabaseData();
    const [searchParams] = useSearchParams();
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('default');

    // Re-sync search state whenever the URL ?search= param changes
    useEffect(() => {
        const paramSearch = searchParams.get('search') || '';
        setSearch(paramSearch);
    }, [searchParams]);

    const filtered = productsData
        .filter((p) => {
            const matchSearch = search
                ? p.name.toLowerCase().includes(search.toLowerCase()) ||
                p.category.toLowerCase().includes(search.toLowerCase())
                : true;
            const matchCat = selectedCategory === 'all' ? true : p.category === selectedCategory;
            return matchSearch && matchCat;
        })
        .sort((a, b) => {
            if (sortBy === 'price_asc') return a.price - b.price;
            if (sortBy === 'price_desc') return b.price - a.price;
            if (sortBy === 'discount') return b.discount - a.discount;
            if (sortBy === 'rating') return b.rating - a.rating;
            return 0;
        });

    return (
        <Layout>
            <div className="fade-in">
                {/* Sticky filter bar */}
                <div className="sticky top-[88px] z-30 bg-white border-b border-gray-100 px-4 pt-3 pb-2 space-y-2">
                    {/* Search – with clickable search icon and clear button */}
                    <div className="relative">
                        {/* Clickable search icon (left) */}
                        <button
                            type="button"
                            aria-label="Search"
                            onClick={() => { /* search filters live, no action needed */ }}
                            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#9b19f5] transition-colors"
                        >
                            <Search size={16} />
                        </button>
                        <input
                            id="product-search"
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search for apple, milk, bread..."
                            className="w-full pl-9 pr-9 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#9b19f5]/25 focus:border-[#9b19f5] transition-all"
                            autoFocus={!!searchParams.get('search')}
                        />
                        {/* Clear (X) button – appears when there is text */}
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    {/* Sort + Category chips */}
                    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                        {/* Sort dropdown */}
                        <div className="relative flex-shrink-0">
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="appearance-none pl-3 pr-7 py-1.5 text-xs font-semibold border border-gray-200 rounded-full focus:outline-none focus:border-[#9b19f5] bg-white cursor-pointer"
                            >
                                {SORT_OPTIONS.map((o) => (
                                    <option key={o.value} value={o.value}>{o.label}</option>
                                ))}
                            </select>
                            <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>

                        {/* Category pills */}
                        {[{ id: 'all', name: 'All', icon: '🛍️' }, ...categoriesData].map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all flex-shrink-0 ${selectedCategory === cat.id
                                    ? 'bg-[#9b19f5] text-white border-[#9b19f5]'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-[#9b19f5]/50'
                                    }`}
                            >
                                <span>{cat.icon}</span> {cat.name}
                            </button>
                        ))}
                    </div>

                    <p className="text-xs text-gray-400">
                        {search && <span className="font-semibold text-gray-600">Results for "{search}" · </span>}
                        {filtered.length} product{filtered.length !== 1 ? 's' : ''}
                    </p>
                </div>

                {/* Grid */}
                <div className="px-4 py-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {loading
                            ? Array.from({ length: 10 }).map((_, i) => <ProductCardSkeleton key={i} />)
                            : filtered.length > 0
                                ? filtered.map((p) => <ProductCard key={p.id} product={p} />)
                                : (
                                    <div className="col-span-2 sm:col-span-3 text-center py-20">
                                        <div className="text-5xl mb-3">🔍</div>
                                        <h3 className="font-bold text-gray-700">No products found</h3>
                                        <button onClick={() => { setSearch(''); setSelectedCategory('all'); }}
                                            className="mt-3 text-[#9b19f5] font-semibold text-sm underline">
                                            Clear Filters
                                        </button>
                                    </div>
                                )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
