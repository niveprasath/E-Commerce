import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User, MapPin, ChevronDown, LogOut, LayoutDashboard, X, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import LocationModal from './LocationModal';

const NAV_TABS = [
    { id: 'all',        label: 'All',        icon: '🛍️', path: '/products' },
    { id: 'fruits',     label: 'Fresh',      icon: '🍎', path: '/category/fruits' },
    { id: 'dairy',      label: 'Dairy',      icon: '🥛', path: '/category/dairy' },
    { id: 'drinks',     label: 'Drinks',     icon: '🥤', path: '/category/drinks' },
    { id: 'bakery',     label: 'Bakery',     icon: '🍞', path: '/category/bakery' },
    { id: 'snacks',     label: 'Snacks',     icon: '🍿', path: '/category/snacks' },
    { id: 'chocolates', label: 'Chocolates', icon: '🍫', path: '/category/chocolates' },
    { id: 'desserts',   label: 'Desserts',   icon: '🍮', path: '/category/desserts' },
    { id: 'biryani',    label: 'Biryani',    icon: '🍛', path: '/category/biryani' },
    { id: 'beverages',  label: 'Beverages',  icon: '☕', path: '/category/beverages' },
    { id: 'grains',     label: 'Staples',    icon: '🌾', path: '/category/grains' },
    { id: 'household',  label: 'Household',  icon: '🧹', path: '/category/household' },
    { id: 'medical',    label: 'Medical',    icon: '⚕️', path: '/category/medical' },
    { id: 'bouquet',    label: 'Flowers',    icon: '💐', path: '/category/bouquet' },
];

export default function Header() {
    const { cart, cartCount, cartTotal } = useCart();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showLocation, setShowLocation] = useState(false);
    const [selectedDistrict, setSelectedDistrict] = useState(
        () => localStorage.getItem('ss_district') || ''
    );
    const menuRef = useRef(null);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    };
    const handleLogout = () => { logout(); setShowUserMenu(false); navigate('/login'); };
    const handleSelectDistrict = (d) => {
        setSelectedDistrict(d);
        localStorage.setItem('ss_district', d);
    };

    useEffect(() => {
        const handler = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setShowUserMenu(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <header className="sticky top-0 z-50 bg-white shadow-sm">

            {/* ── TOP BAR ── */}
            <div className="px-3 sm:px-5 h-14 flex items-center gap-2 sm:gap-3 max-w-screen-xl mx-auto">

                {/* Logo */}
                <Link to="/home" className="flex-shrink-0">
                    <span className="zepto-logo">smartstock</span>
                </Link>

                {/* Delivery time chip — sm+ */}
                <div className="hidden sm:flex items-center gap-1 bg-purple-50 px-2.5 py-1 rounded-lg flex-shrink-0">
                    <Zap className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] text-[#6d28d9]" />
                    <span className="text-xs font-black text-[#6d28d9]">10 min</span>
                </div>

                {/* Location button — md+ */}
                <button
                    onClick={() => setShowLocation(true)}
                    className="hidden md:flex items-center gap-1 text-gray-600 hover:text-[#6d28d9] flex-shrink-0 max-w-[190px] transition-colors group">
                    <MapPin className="w-[13px] h-[13px] sm:w-[16px] sm:h-[16px] text-[#6d28d9] flex-shrink-0" />
                    <span className="text-xs font-semibold truncate group-hover:underline">
                        {selectedDistrict || 'Select Location'}
                    </span>
                    <ChevronDown className="w-[11px] h-[11px] sm:w-[13px] sm:h-[13px] flex-shrink-0 text-gray-400" />
                </button>

                {/* Search */}
                <form onSubmit={handleSearch} className="flex-1 min-w-0">
                    <div className="relative flex items-center">
                        <button type="submit" aria-label="Search"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#6d28d9] transition-colors z-10">
                            <Search className="w-[15px] h-[15px] sm:w-[18px] sm:h-[18px]" />
                        </button>
                        <input
                            id="header-search"
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder='Search "banana", "milk"…'
                            className="w-full pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6d28d9]/25 focus:border-[#6d28d9] transition-all"
                        />
                        {searchQuery && (
                            <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700">
                                <X className="w-[13px] h-[13px] sm:w-[16px] sm:h-[16px]" />
                            </button>
                        )}
                    </div>
                </form>

                {/* ── RIGHT SIDE: Location (mobile) + User + Cart ── */}
                <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">

                    {/* Location icon — mobile only */}
                    <button onClick={() => setShowLocation(true)}
                        className="md:hidden flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 transition-colors">
                        <MapPin className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] text-[#6d28d9]" />
                    </button>

                    {/* User */}
                    {user ? (
                        <div className="relative" ref={menuRef}>
                            <button onClick={() => setShowUserMenu(!showUserMenu)}
                                className="flex items-center gap-1.5 transition-colors p-0.5">
                                <div className="w-7 h-7 gradient-purple rounded-full flex items-center justify-center text-white text-xs font-black flex-shrink-0">
                                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <span className="hidden lg:block text-xs font-semibold text-gray-700">{user.name}</span>
                            </button>
                            {showUserMenu && (
                                <div className="absolute right-0 top-10 bg-white rounded-2xl shadow-2xl border border-gray-100 w-44 z-50 slide-up">
                                    <div className="p-3 border-b border-gray-50">
                                        <p className="text-[10px] text-gray-400 uppercase tracking-wide">Signed in as</p>
                                        <p className="text-sm font-bold text-gray-800">{user.mobile}</p>
                                    </div>
                                    <div className="p-1.5">
                                        <button onClick={() => { navigate('/admin'); setShowUserMenu(false); }}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-purple-50 rounded-xl transition-colors">
                                            <LayoutDashboard className="w-[14px] h-[14px] sm:w-[17px] sm:h-[17px] text-[#6d28d9]" /> Admin Panel
                                        </button>
                                        <button onClick={handleLogout}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                                            <LogOut className="w-[14px] h-[14px] sm:w-[17px] sm:h-[17px]" /> Logout
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link to="/login" className="flex items-center gap-1 text-gray-700 hover:text-[#6d28d9] transition-colors">
                            <User className="w-[19px] h-[19px] sm:w-[23px] sm:h-[23px]" />
                            <span className="text-sm font-semibold hidden sm:block">Login</span>
                        </Link>
                    )}

                    {/* Cart button */}
                    <Link to="/cart" id="cart-header-btn"
                        className="relative flex items-center gap-1.5 bg-[#6d28d9] text-white text-sm font-bold px-2.5 sm:px-3 py-2 rounded-xl hover:bg-[#5b21b6] transition-colors btn-bounce">
                        <div className="relative">
                            <ShoppingCart className="w-[16px] h-[16px] sm:w-[19px] sm:h-[19px] sm:w-[17px] sm:h-[17px]" />
                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-2 w-4 h-4 bg-white text-[#6d28d9] text-[9px] font-black rounded-full flex items-center justify-center badge-pulse">
                                    {cartCount > 9 ? '9+' : cartCount}
                                </span>
                            )}
                        </div>
                        <span className="hidden sm:block">
                            {cartCount === 0 ? 'Cart' : `₹${cartTotal}`}
                        </span>
                    </Link>
                </div>
            </div>

            {/* ── CATEGORY NAV ── */}
            <nav className="border-t border-gray-100 bg-white overflow-x-auto scrollbar-hide">
                <div className="flex items-center px-3 sm:px-5 max-w-screen-xl mx-auto">
                    {NAV_TABS.map(tab => (
                        <NavLink key={tab.id} to={tab.path} id={`nav-tab-${tab.id}`}
                            className={({ isActive }) => `nav-tab ${isActive ? 'active' : ''}`}>
                            <span className="text-sm leading-none">{tab.icon}</span>
                            <span>{tab.label}</span>
                        </NavLink>
                    ))}
                </div>
            </nav>

            {/* Location Modal */}
            <LocationModal
                isOpen={showLocation}
                onClose={() => setShowLocation(false)}
                onSelect={handleSelectDistrict}
                selected={selectedDistrict}
            />
        </header>
    );
}
