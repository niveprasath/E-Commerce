import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Zap, Shield, Clock } from 'lucide-react';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import { ProductCardSkeleton, CategoryCardSkeleton } from '../components/SkeletonLoader';
import { useSupabaseData } from '../hooks/useSupabaseData';

// ── Horizontal scroll product row ──
function ProductRow({ title, products, seeAllLink, loading }) {
    const scrollRef = useRef(null);
    const scroll = (dir) => scrollRef.current?.scrollBy({ left: dir * 220, behavior: 'smooth' });

    return (
        <section className="mb-6">
            <div className="flex items-center justify-between page-x mb-2.5">
                <h2 className="section-title">{title}</h2>
                <Link to={seeAllLink || '/products'}
                    className="text-[#6d28d9] text-xs font-bold flex items-center gap-0.5 hover:underline">
                    See All <ChevronRight className="w-[13px] h-[13px] sm:w-[16px] sm:h-[16px]" />
                </Link>
            </div>
            <div className="relative">
                <button onClick={() => scroll(-1)}
                    className="hidden sm:flex absolute left-1 top-1/2 -translate-y-1/2 z-10 w-7 h-7 bg-white border border-gray-200 rounded-full items-center justify-center shadow-md hover:shadow-lg transition-all">
                    <ChevronLeft className="w-[14px] h-[14px] sm:w-[17px] sm:h-[17px]" />
                </button>
                <div ref={scrollRef} className="flex gap-2.5 overflow-x-auto scrollbar-hide page-x pb-1">
                    {loading
                        ? Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="flex-shrink-0 w-36 sm:w-40"><ProductCardSkeleton /></div>
                        ))
                        : products.map(p => (
                            <div key={p.id} className="flex-shrink-0 w-36 sm:w-40"><ProductCard product={p} /></div>
                        ))}
                </div>
                <button onClick={() => scroll(1)}
                    className="hidden sm:flex absolute right-1 top-1/2 -translate-y-1/2 z-10 w-7 h-7 bg-white border border-gray-200 rounded-full items-center justify-center shadow-md hover:shadow-lg transition-all">
                    <ChevronRight className="w-[14px] h-[14px] sm:w-[17px] sm:h-[17px]" />
                </button>
            </div>
        </section>
    );
}

export default function HomePage() {
    const { products, categories, loading } = useSupabaseData();

    const bestDeals     = products.filter(p => p.discount >= 25);
    const topRated      = [...products].sort((a, b) => b.rating - a.rating).slice(0, 10);
    const fruitsVeggies = products.filter(p => p.category === 'fruits' || p.category === 'vegetables');
    const dairy         = products.filter(p => p.category === 'dairy');
    const drinks        = products.filter(p => p.category === 'drinks');
    const chocolates    = products.filter(p => p.category === 'chocolates');
    const desserts      = products.filter(p => p.category === 'desserts');
    
    // New Categories added from user prompt
    const medical       = products.filter(p => p.category === 'medical' || p.category === 'health');
    const household     = products.filter(p => p.category === 'household');
    const bouquets      = products.filter(p => p.category === 'bouquet');

    const selectedDistrict = localStorage.getItem('ss_district') || '';
    const famousItems = products.filter(p => [
        'Tirunelveli Iruttukadai Halwa', 
        'Kovilpatti Kadalai Mittai', 
        'Madurai Malli (Jasmine)', 
        'Ooty Varkey Bakery Special', 
        'Salem Mangoes (Alphonso)'
    ].includes(p.name));

    return (
        <Layout>
            <div className="fade-in">

                {/* ── ZEPTO-STYLE DELIVERY STRIP ── */}
                <div className="bg-[#6d28d9] text-white">
                    <div className="max-w-screen-xl mx-auto page-x py-2 flex items-center gap-4 text-xs font-semibold">
                        <div className="flex items-center gap-1.5">
                            <Zap className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] text-yellow-300" />
                            <span>Delivery in <strong>10 minutes</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Shield className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] text-green-300" />
                            <span>100% Fresh Guaranteed</span>
                        </div>
                        <div className="flex items-center gap-1.5 ml-auto">
                            <Clock className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] text-blue-200" />
                            <span>Open 24/7</span>
                        </div>
                    </div>
                </div>

                {/* ── CATEGORY GRID ── */}
                <div className="bg-white py-4 border-b border-gray-100 mb-4">
                    <div className="max-w-screen-xl mx-auto page-x">
                        <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-11 gap-2">
                            {loading
                                ? Array.from({ length: 10 }).map((_, i) => <CategoryCardSkeleton key={i} />)
                                : categories.slice(0, 11).map(cat => <CategoryCard key={cat.id} category={cat} />)}
                        </div>
                    </div>
                </div>

                {/* ── PROMO BANNERS ── */}
                {!loading && (
                    <div className="page-x mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Banner 1 */}
                        <div className="promo-banner cursor-pointer hover:opacity-95 transition-opacity"
                            style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)', minHeight: '130px' }}
                            onClick={() => window.location.href = '/products'}>
                            <div>
                                <div className="delivery-badge mb-2"><Zap className="w-[11px] h-[11px] sm:w-[13px] sm:h-[13px]" /> 10 – 12 min delivery</div>
                                <h3 className="text-white font-black text-xl leading-tight mb-2">
                                    Fresh Groceries<br /><span className="text-[#a78bfa]">At Your Door</span>
                                </h3>
                                <button className="bg-[#6d28d9] text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-[#5b21b6] transition-colors">
                                    Order Now →
                                </button>
                            </div>
                            <div className="absolute right-4 bottom-2 text-5xl opacity-70">🛒</div>
                        </div>

                        {/* Banner 2 */}
                        <div className="promo-banner cursor-pointer hover:opacity-95 transition-opacity"
                            style={{ background: 'linear-gradient(135deg, #06402b 0%, #064e3b 100%)', minHeight: '130px' }}
                            onClick={() => window.location.href = '/category/fruits'}>
                            <div>
                                <p className="text-green-400 text-xs font-bold uppercase tracking-widest mb-1">upto 30% off</p>
                                <h3 className="text-white font-black text-xl leading-tight mb-2">
                                    Farm Fresh<br /><span className="text-green-300">Fruits & Veggies</span>
                                </h3>
                                <button className="bg-green-500 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-green-600 transition-colors">
                                    Shop Fresh →
                                </button>
                            </div>
                            <div className="absolute right-4 bottom-2 text-5xl opacity-80">🥦</div>
                        </div>
                    </div>
                )}

                {/* ── PRODUCT ROWS ── */}
                <ProductRow title="🔥 Best Deals" products={bestDeals} seeAllLink="/products" loading={loading} />

                {!loading && drinks.length > 0 && (
                    <ProductRow title="🥤 Cold Drinks" products={drinks} seeAllLink="/category/drinks" loading={loading} />
                )}

                {/* ── WIDE BANNER ── */}
                {!loading && (
                    <div className="page-x mb-6">
                        <div className="rounded-2xl overflow-hidden"
                            style={{ background: 'linear-gradient(135deg, #581c87 0%, #7c3aed 50%, #a855f7 100%)' }}>
                            <div className="flex items-center justify-between px-6 py-5">
                                <div>
                                    <p className="text-purple-200 text-xs font-bold uppercase tracking-widest mb-1">Zero Fees</p>
                                    <h3 className="text-white font-black text-2xl leading-tight">
                                        ₹0 Delivery<br />₹0 Surge<br />₹0 Platform Fee
                                    </h3>
                                </div>
                                <div className="text-right">
                                    <div className="text-6xl mb-1">⚡</div>
                                    <p className="text-purple-200 text-xs font-semibold">Always & Forever</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {!loading && famousItems.length > 0 && (
                    <ProductRow 
                        title={`✨ Famous in ${selectedDistrict || 'Tamil Nadu'}`} 
                        products={famousItems} 
                        seeAllLink="/products" 
                        loading={loading} 
                    />
                )}

                {!loading && fruitsVeggies.length > 0 && (
                    <ProductRow title="🥬 Fruits & Vegetables" products={fruitsVeggies} seeAllLink="/category/fruits" loading={loading} />
                )}

                {!loading && dairy.length > 0 && (
                    <ProductRow title="🥛 Dairy, Bread & Eggs" products={dairy} seeAllLink="/category/dairy" loading={loading} />
                )}

                {!loading && medical.length > 0 && (
                    <ProductRow title="⚕️ Pharmacy & Medical" products={medical} seeAllLink="/category/medical" loading={loading} />
                )}

                {!loading && bouquets.length > 0 && (
                    <ProductRow title="💐 Fresh Bouquets" products={bouquets} seeAllLink="/category/bouquet" loading={loading} />
                )}

                {!loading && household.length > 0 && (
                    <ProductRow title="🧹 Household Essentials" products={household} seeAllLink="/category/household" loading={loading} />
                )}

                {!loading && chocolates.length > 0 && (
                    <ProductRow title="🍫 Chocolates" products={chocolates} seeAllLink="/category/chocolates" loading={loading} />
                )}

                {!loading && desserts.length > 0 && (
                    <ProductRow title="🍮 Desserts & Sweets" products={desserts} seeAllLink="/category/desserts" loading={loading} />
                )}

                <ProductRow title="⭐ Top Rated" products={topRated} seeAllLink="/products" loading={loading} />

                <div className="h-8" />
            </div>
        </Layout>
    );
}
