import { Link } from 'react-router-dom';
import { Home, ShoppingBag } from 'lucide-react';

export default function NotFoundPage() {
    return (
        <div className="min-h-screen bg-[#f8f7ff] flex flex-col items-center justify-center px-6 text-center">
            <div className="fade-in">
                {/* Big 404 */}
                <div className="relative mb-6">
                    <span className="text-[120px] sm:text-[160px] font-black text-purple-100 leading-none select-none">404</span>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-6xl">🛒</span>
                    </div>
                </div>

                <h1 className="text-2xl font-black text-gray-900 mb-2">Oops! Page not found</h1>
                <p className="text-gray-400 text-sm mb-8 max-w-xs mx-auto">
                    The page you're looking for seems to have vanished. Let's get you back on track!
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                        to="/home"
                        id="go-home-btn"
                        className="flex items-center justify-center gap-2 gradient-purple text-white font-bold px-6 py-3 rounded-2xl shadow-lg"
                    >
                        <Home size={18} /> Go to Home
                    </Link>
                    <Link
                        to="/products"
                        id="browse-products-btn"
                        className="flex items-center justify-center gap-2 bg-white text-[#7c3aed] border border-purple-200 font-bold px-6 py-3 rounded-2xl hover:bg-purple-50 transition-colors"
                    >
                        <ShoppingBag size={18} /> Browse Products
                    </Link>
                </div>
            </div>
        </div>
    );
}
