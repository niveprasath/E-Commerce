import { NavLink } from 'react-router-dom';
import { Home, Grid, ShoppingCart, LayoutDashboard, User } from 'lucide-react';
import { useCart } from '../context/CartContext';

const navItems = [
    { to: '/home', icon: Home, label: 'Home' },
    { to: '/products', icon: Grid, label: 'Products' },
    { to: '/cart', icon: ShoppingCart, label: 'Cart' },
    { to: '/admin', icon: LayoutDashboard, label: 'Admin' },
];

export default function BottomNavbar() {
    const { cartCount } = useCart();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 flex sm:hidden"
            style={{ boxShadow: '0 -2px 12px rgba(0,0,0,0.08)' }}>
            {navItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                    key={to}
                    to={to}
                    id={`bottom-nav-${label.toLowerCase()}`}
                    className={({ isActive }) =>
                        `flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-all ${isActive ? 'text-[#9b19f5]' : 'text-gray-400 hover:text-[#9b19f5]'
                        }`
                    }
                >
                    {({ isActive }) => (
                        <>
                            <div className="relative">
                                <Icon strokeWidth={isActive ? 2.5 : 1.8} className="w-[21px] h-[21px] sm:w-[25px] sm:h-[25px]" />
                                {label === 'Cart' && cartCount > 0 && (
                                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#9b19f5] text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                                        {cartCount > 9 ? '9+' : cartCount}
                                    </span>
                                )}
                            </div>
                            <span className={`text-[10px] font-semibold`}>{label}</span>
                        </>
                    )}
                </NavLink>
            ))}
        </nav>
    );
}
