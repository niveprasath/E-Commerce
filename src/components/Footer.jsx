import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Instagram, Twitter, Facebook, Youtube } from 'lucide-react';

const LINKS = {
    Company: [
        { label: 'About Us', to: '#' },
        { label: 'Careers', to: '#' },
        { label: 'Blog', to: '#' },
        { label: 'Press', to: '#' },
    ],
    Explore: [
        { label: 'All Products', to: '/products' },
        { label: 'Fresh Fruits', to: '/category/fruits' },
        { label: 'Dairy & Eggs', to: '/category/dairy' },
        { label: 'Snacks', to: '/category/snacks' },
    ],
    Support: [
        { label: 'Help Center', to: '#' },
        { label: 'Contact Us', to: '#' },
        { label: 'Returns Policy', to: '#' },
        { label: 'Privacy Policy', to: '#' },
    ],
};

// Payment badge pill
function PayBadge({ icon, label, color = 'gray' }) {
    return (
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold bg-white`}
            style={{ borderColor: '#e5e7eb', color: '#374151' }}>
            <span className="text-base leading-none">{icon}</span>
            <span>{label}</span>
        </div>
    );
}

export default function Footer() {
    return (
        <footer className="bg-gray-950 text-gray-300 mt-10">
            {/* Payment methods banner */}
            <div className="border-b border-gray-800">
                <div className="max-w-screen-xl mx-auto page-x py-5">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">We Accept</p>
                    <div className="flex flex-wrap gap-2">
                        <PayBadge icon="💵" label="Cash on Delivery" />
                        <PayBadge icon="📱" label="UPI" />
                        <PayBadge icon="💳" label="Debit Card" />
                        <PayBadge icon="💳" label="Credit Card" />
                        <PayBadge icon="🏦" label="Net Banking" />
                        <PayBadge icon="👛" label="Wallets" />
                    </div>
                    {/* Payment logos row */}
                    <div className="flex flex-wrap items-center gap-3 mt-3">
                        {/* UPI */}
                        <span className="bg-white text-[#2b2b8a] font-black text-xs px-2 py-1 rounded border border-gray-200">
                            UPI
                        </span>
                        {/* GPay */}
                        <span className="bg-white font-black text-xs px-2 py-1 rounded border border-gray-200 text-gray-700">G Pay</span>
                        {/* PhonePe */}
                        <span className="bg-[#5f259f] text-white font-bold text-xs px-2 py-1 rounded">PhonePe</span>
                        {/* Paytm */}
                        <span className="bg-[#002970] text-[#00b9f1] font-black text-xs px-2 py-1 rounded">Paytm</span>
                        {/* Visa */}
                        <div className="bg-white px-2 py-1 rounded border border-gray-200">
                            <span className="text-[#1a1f71] font-black italic text-sm">VISA</span>
                        </div>
                        {/* Mastercard dots */}
                        <div className="bg-white px-2 py-1 rounded border border-gray-200 flex items-center">
                            <div className="w-4 h-4 rounded-full bg-red-500 -mr-1.5" />
                            <div className="w-4 h-4 rounded-full bg-yellow-400" />
                        </div>
                        {/* RuPay */}
                        <div className="bg-white px-2 py-1 rounded border border-gray-200">
                            <span className="text-[#003087] font-black text-xs">Ru<span className="text-[#e31837]">Pay</span></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main footer content */}
            <div className="max-w-screen-xl mx-auto page-x py-10">
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8">
                    {/* Brand column */}
                    <div className="col-span-2 sm:col-span-2 md:col-span-1">
                        <span className="zepto-logo text-3xl" style={{ color: '#9b19f5' }}>smartstock</span>
                        <p className="text-gray-400 text-sm mt-2 leading-relaxed max-w-xs">
                            Get groceries delivered in 10 minutes. Fresh produce, dairy, bakery & more at your doorstep.
                        </p>
                        <div className="mt-4 space-y-1.5 text-sm text-gray-400">
                            <div className="flex items-center gap-2">
                                <MapPin size={13} className="text-[#9b19f5] flex-shrink-0" />
                                <span>Chennai, Tamil Nadu, India</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Phone size={13} className="text-[#9b19f5] flex-shrink-0" />
                                <span>+91 98765 43210</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Mail size={13} className="text-[#9b19f5] flex-shrink-0" />
                                <span>support@smartstock.in</span>
                            </div>
                        </div>
                    </div>

                    {/* Link columns */}
                    {Object.entries(LINKS).map(([heading, links]) => (
                        <div key={heading}>
                            <h4 className="text-white font-bold text-sm mb-3">{heading}</h4>
                            <ul className="space-y-2">
                                {links.map(({ label, to }) => (
                                    <li key={label}>
                                        <Link
                                            to={to}
                                            className="text-gray-400 text-sm hover:text-[#9b19f5] transition-colors"
                                        >
                                            {label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Divider */}
                <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-gray-500 text-xs">
                        © 2025 SmartStock Enterprise. All rights reserved.
                    </p>
                    {/* Social icons */}
                    <div className="flex items-center gap-3">
                        {[
                            { Icon: Instagram, href: '#', color: '#e1306c' },
                            { Icon: Twitter, href: '#', color: '#1da1f2' },
                            { Icon: Facebook, href: '#', color: '#1877f2' },
                            { Icon: Youtube, href: '#', color: '#ff0000' },
                        ].map(({ Icon, href, color }, i) => (
                            <a
                                key={i}
                                href={href}
                                className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-gray-700 transition-colors"
                                style={{ color }}
                            >
                                <Icon size={15} />
                            </a>
                        ))}
                    </div>
                    <p className="text-gray-600 text-xs">FSSAI Lic. No.: 12345678901234</p>
                </div>
            </div>
        </footer>
    );
}
