import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ShoppingCart, Trash2, Clock, ArrowRight, ShoppingBag,
    CheckCircle, ChevronDown, Zap, Tag, Shield, Gift, X,
    AlertCircle, RefreshCw
} from 'lucide-react';
import Layout from '../components/Layout';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

const PAYMENT_OPTIONS = [
    { id: 'cash',       label: 'Cash on Delivery',    sublabel: 'Pay when your order arrives',   icon: '💵' },
    { id: 'upi',        label: 'UPI',                 sublabel: 'GPay, PhonePe, Paytm, BHIM',    icon: '📱' },
    { id: 'card',       label: 'Debit / Credit Card',  sublabel: 'Visa, Mastercard, RuPay',       icon: '💳' },
    { id: 'netbanking', label: 'Net Banking',          sublabel: 'All major banks supported',      icon: '🏦' },
    { id: 'wallet',     label: 'Wallets',              sublabel: 'Amazon Pay, Freecharge & more', icon: '👛' },
];

const BANKS = ['State Bank of India','HDFC Bank','ICICI Bank','Axis Bank','Kotak Mahindra Bank','Punjab National Bank'];

const COUPONS = {
    FIRST10:  { type: 'percent', value: 10, label: '10% off on first order',    minOrder: 0   },
    SAVE50:   { type: 'flat',    value: 50, label: '₹50 off above ₹299',        minOrder: 299 },
    ZEPTOWIN: { type: 'percent', value: 15, label: '15% off (max ₹100)',         minOrder: 199, maxOff: 100 },
    FREESHIP: { type: 'ship',    value: 0,  label: 'Free Delivery',              minOrder: 0   },
};

function PaymentSubForm({ method }) {
    const cls = 'w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]/20 focus:border-[#6d28d9] bg-white transition-all';
    if (method === 'upi') return (
        <div className="mt-3 space-y-2">
            <div className="flex gap-2">
                <input id="upi-id-input" type="text" placeholder="yourname@upi" className={`${cls} flex-1`} />
                <button className="px-4 py-2 text-sm font-bold text-white rounded-lg bg-[#6d28d9]">Verify</button>
            </div>
            <div className="flex gap-2 flex-wrap">
                {['GPay','PhonePe','Paytm','BHIM'].map(a => (
                    <button key={a} className="px-3 py-1 text-xs font-semibold border border-gray-200 rounded-full hover:border-[#6d28d9] hover:text-[#6d28d9] bg-white">{a}</button>
                ))}
            </div>
        </div>
    );
    if (method === 'card') return (
        <div className="mt-3 space-y-3">
            <input id="card-number" type="text" placeholder="Card Number" maxLength={19} className={cls} />
            <div className="grid grid-cols-2 gap-3">
                <input id="card-expiry" type="text" placeholder="MM / YY" className={cls} />
                <input id="card-cvv" type="password" placeholder="CVV" maxLength={3} className={cls} />
            </div>
            <input id="card-name" type="text" placeholder="Name on card" className={cls} />
        </div>
    );
    if (method === 'netbanking') return (
        <div className="mt-3 relative">
            <select id="bank-select" className={`${cls} pr-8 appearance-none cursor-pointer`}>
                <option value="">-- Choose bank --</option>
                {BANKS.map(b => <option key={b}>{b}</option>)}
            </select>
            <ChevronDown className="w-[13px] h-[13px] sm:w-[16px] sm:h-[16px] absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
    );
    if (method === 'wallet') return (
        <div className="mt-3 flex gap-2 flex-wrap">
            {[{name:'Amazon Pay',color:'#ff9900'},{name:'Freecharge',color:'#00b232'},{name:'MobiKwik',color:'#1d3a6b'}].map(({name,color}) => (
                <label key={name} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg cursor-pointer hover:border-[#6d28d9] bg-white">
                    <input type="radio" name="wallet-choice" className="accent-[#6d28d9]" />
                    <span className="text-sm font-semibold" style={{color}}>{name}</span>
                </label>
            ))}
        </div>
    );
    return (
        <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-green-700 text-xs font-medium">✅ No advance payment needed. Pay at delivery.</p>
        </div>
    );
}

export default function CartPage() {
    const { cart, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart();
    const { user } = useAuth();
    const [paymentMethod, setPaymentMethod] = useState('upi');
    const [ordered, setOrdered]     = useState(false);
    const [placing, setPlacing]     = useState(false);
    const [orderId, setOrderId]     = useState(null);
    const [finalTotal, setFinalTotal] = useState(0);  // snapshot before cart clears

    const [couponInput, setCouponInput]     = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponError, setCouponError]     = useState('');
    const [couponSuccess, setCouponSuccess] = useState('');

    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [cancelled, setCancelled] = useState(false);

    const isFirstOrder = !localStorage.getItem('ss_has_ordered');

    useEffect(() => {
        const handler = (e) => alert(`🔒 Lock expired for "${e.detail.name}". Item removed.`);
        window.addEventListener('cartLockExpired', handler);
        return () => window.removeEventListener('cartLockExpired', handler);
    }, []);

    // ── Coupon helpers ─────────────────────────────────────────
    const computeDiscount = (coupon, total) => {
        if (!coupon) return 0;
        if (coupon.type === 'percent') {
            const d = Math.round(total * coupon.value / 100);
            return coupon.maxOff ? Math.min(d, coupon.maxOff) : d;
        }
        if (coupon.type === 'flat') return coupon.value;
        return 0;
    };

    const applyCoupon = () => {
        const code = couponInput.trim().toUpperCase();
        setCouponError(''); setCouponSuccess('');
        if (!code) { setCouponError('Enter a coupon code'); return; }
        const coupon = COUPONS[code];
        if (!coupon) { setCouponError('Invalid code. Try FIRST10, SAVE50, ZEPTOWIN or FREESHIP'); return; }
        if (coupon.minOrder && cartTotal < coupon.minOrder) {
            setCouponError(`Min. order ₹${coupon.minOrder} needed`);
            return;
        }
        if (code === 'FIRST10' && localStorage.getItem('ss_has_ordered')) {
            setCouponError('FIRST10 is only for your first order');
            return;
        }
        setAppliedCoupon({ code, ...coupon });
        setCouponSuccess(`🎉 "${code}" applied — ${coupon.label}`);
        setCouponInput('');
    };

    const removeCoupon = () => { setAppliedCoupon(null); setCouponError(''); setCouponSuccess(''); };

    // Live bill computation (before placing)
    const couponDiscount = computeDiscount(appliedCoupon, cartTotal);
    const freeShipping   = appliedCoupon?.type === 'ship';
    const savings        = cart.reduce((s, i) => s + (i.mrp - i.price) * i.quantity, 0);
    const deliveryFee    = (cartTotal > 299 || freeShipping) ? 0 : 25;
    const totalToPay     = Math.max(0, cartTotal - couponDiscount + deliveryFee);
    const totalItems     = cart.reduce((s, i) => s + i.quantity, 0);

    // ── Place Order ────────────────────────────────────────────
    const placeOrder = async () => {
        setPlacing(true);
        const id = 'SS' + Date.now().toString().slice(-6);
        setOrderId(id);
        setFinalTotal(totalToPay); // snapshot before cart clears
        try {
            const productIds = cart.map(i => i.id);
            const { data: dbProducts } = await supabase
                .from('products').select('id, stock').in('id', productIds);
            if (dbProducts) {
                const stockMap = {};
                dbProducts.forEach(p => { stockMap[p.id] = p.stock; });
                const updatePromises = cart.map(async item => {
                    const newStock = Math.max(0, (stockMap[item.id] ?? 0) - item.quantity);
                    const { error } = await supabase.from('products')
                        .update({ stock: newStock })
                        .eq('id', item.id);
                    if (error) {
                        throw new Error(`Failed to update stock for ${item.name}: ${error.message}`);
                    }
                });
                await Promise.all(updatePromises);
                
                // Track Order in Supabase
                const { error: orderError } = await supabase.from('orders').insert([{
                    total_amount: totalToPay,
                    payment_method: paymentMethod,
                    payment_status: paymentMethod === 'cash' ? 'pending' : 'paid',
                    status: 'processing'
                }]);
                
                if (orderError) {
                    console.warn("Order was placed locally but couldn't sync to Supabase:", orderError.message);
                    if (orderError.message.includes('row-level security')) {
                        console.warn("Please disable RLS on the 'orders' table in Supabase.");
                    }
                }
            }
        } catch (err) {
            console.error('Order error:', err.message);
            alert('Could not update stock: ' + err.message);
            setPlacing(false);
            return;
        } finally {
            clearCart();
            localStorage.setItem('ss_has_ordered', '1');
            setOrdered(true);
            setPlacing(false);
        }
    };

    // ── CANCELLED SCREEN ───────────────────────────────────────
    if (ordered && cancelled) return (
        <Layout>
            <div className="flex flex-col items-center justify-center min-h-[65vh] px-6 fade-in text-center">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                    <RefreshCw className="w-[38px] h-[38px] sm:w-[46px] sm:h-[46px] text-orange-500" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-1">Order Cancelled</h2>
                <p className="text-gray-500 text-sm mb-3">Order <span className="font-bold text-gray-800">#{orderId}</span> cancelled.</p>
                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mb-6 max-w-sm w-full text-left">
                    <p className="text-sm font-bold text-orange-800 mb-1">💰 Refund Information</p>
                    <p className="text-sm text-orange-700">
                        Your refund of <strong>₹{finalTotal}</strong> will be credited within <strong>3–4 business days</strong> to your original payment method.
                    </p>
                    <p className="text-xs text-orange-500 mt-2">
                        You will receive an SMS / email confirmation once the refund is initiated.
                    </p>
                </div>
                <Link to="/home"
                    className="flex items-center gap-2 text-white font-bold px-7 py-3 rounded-xl gradient-purple shadow-lg">
                    <ShoppingBag className="w-[17px] h-[17px] sm:w-[20px] sm:h-[20px]" /> Shop Again
                </Link>
            </div>
        </Layout>
    );

    // ── ORDER SUCCESS SCREEN ───────────────────────────────────
    if (ordered) return (
        <Layout>
            <div className="flex flex-col items-center justify-center min-h-[65vh] px-6 fade-in text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="w-[44px] h-[44px] sm:w-[53px] sm:h-[53px] text-green-500" />
                </div>
                <div className="delivery-badge mb-3"><Zap className="w-[11px] h-[11px] sm:w-[13px] sm:h-[13px]" /> Arriving in ~10 min</div>
                <h2 className="text-2xl font-black text-gray-900 mb-1">Order Placed! 🎉</h2>
                <p className="text-gray-400 text-sm mb-0.5">
                    Order ID: <span className="font-bold text-gray-700">#{orderId}</span>
                </p>
                <p className="text-gray-400 text-sm mb-4">
                    Payment: <span className="font-bold text-gray-700">{PAYMENT_OPTIONS.find(o => o.id === paymentMethod)?.label}</span>
                </p>
                <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3 mb-5 max-w-sm w-full">
                    <p className="text-[#6d28d9] text-sm font-bold">🎁 Reward for your next order!</p>
                    <p className="text-xs text-purple-500 mt-0.5">
                        Use <span className="font-mono font-black">SAVE50</span> for ₹50 off on orders above ₹299
                    </p>
                </div>
                <div className="flex gap-3 flex-wrap justify-center">
                    <Link to="/home"
                        className="flex items-center gap-2 text-white font-bold px-5 py-3 rounded-xl gradient-purple shadow-lg text-sm">
                        <ShoppingBag className="w-[16px] h-[16px] sm:w-[19px] sm:h-[19px]" /> Continue Shopping
                    </Link>
                    <button id="cancel-order-btn"
                        onClick={() => setShowCancelConfirm(true)}
                        className="flex items-center gap-1.5 text-red-500 font-semibold px-5 py-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 transition-colors text-sm">
                        <X className="w-[15px] h-[15px] sm:w-[18px] sm:h-[18px]" /> Cancel Order
                    </button>
                </div>
            </div>

            {/* Cancel Confirmation Modal */}
            {showCancelConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
                    style={{ background: 'rgba(0,0,0,0.5)' }}
                    onClick={() => setShowCancelConfirm(false)}>
                    <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl slide-up"
                        onClick={e => e.stopPropagation()}>
                        <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                            <AlertCircle className="w-[28px] h-[28px] sm:w-[34px] sm:h-[34px] text-red-500" />
                        </div>
                        <h3 className="text-lg font-black text-gray-900 text-center mb-1">Cancel Order?</h3>
                        <p className="text-sm text-gray-400 text-center mb-1">
                            ₹{finalTotal} will be refunded in <strong className="text-gray-700">3–4 business days</strong>.
                        </p>
                        <p className="text-xs text-gray-300 text-center mb-4">Order #{orderId}</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowCancelConfirm(false)}
                                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 text-sm">
                                Keep Order
                            </button>
                            <button id="confirm-cancel-btn"
                                onClick={() => { setShowCancelConfirm(false); setCancelled(true); }}
                                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors text-sm">
                                Yes, Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );

    // ── EMPTY CART ────────────────────────────────────────────
    if (cart.length === 0) return (
        <Layout>
            <div className="flex flex-col items-center justify-center min-h-[65vh] px-6 fade-in text-center">
                <div className="w-28 h-28 bg-purple-50 rounded-full flex items-center justify-center mb-5">
                    <ShoppingCart className="w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] text-purple-200" />
                </div>
                <h2 className="text-xl font-black text-gray-800 mb-1">Your cart is empty</h2>
                <p className="text-gray-400 text-sm mb-6">Add items to get started</p>
                <Link to="/home" id="go-shopping-btn"
                    className="flex items-center gap-2 text-white font-bold px-6 py-3 rounded-xl gradient-purple shadow">
                    <ShoppingBag className="w-[17px] h-[17px] sm:w-[20px] sm:h-[20px]" /> Shop Now
                </Link>
            </div>
        </Layout>
    );

    // ── MAIN CART ─────────────────────────────────────────────
    return (
        <Layout>
            <div className="fade-in max-w-screen-md mx-auto px-3 sm:px-4 pb-40 pt-4">

                {/* ── DELIVERY HEADER ── */}
                <div className="bg-white rounded-2xl p-3 sm:p-4 mb-3 card-shadow flex items-center gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 gradient-purple rounded-xl flex items-center justify-center flex-shrink-0">
                        <Zap className="w-[17px] h-[17px] sm:w-[20px] sm:h-[20px] text-white" />
                    </div>
                    <div>
                        <p className="text-[10px] sm:text-xs text-gray-400 font-semibold uppercase tracking-wide">Delivery in</p>
                        <p className="text-sm sm:text-base font-black text-gray-900">10 – 12 minutes</p>
                    </div>
                    <div className="ml-auto text-right">
                        <p className="text-xs text-gray-400">{totalItems} item{totalItems !== 1 ? 's' : ''}</p>
                        <p className="text-sm font-black text-[#6d28d9]">₹{totalToPay}</p>
                    </div>
                </div>

                {/* ── FIRST ORDER REWARD ── */}
                {isFirstOrder && (
                    <div className="mb-3 rounded-2xl p-3 sm:p-4 flex items-center gap-3"
                        style={{ background: 'linear-gradient(135deg, #6d28d9, #a855f7)' }}>
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Gift className="w-[19px] h-[19px] sm:w-[23px] sm:h-[23px] text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white font-black text-sm">🎉 First Order Reward!</p>
                            <p className="text-purple-200 text-xs mt-0.5">Code <span className="font-mono font-black text-yellow-300">FIRST10</span> — 10% off</p>
                        </div>
                        <button onClick={() => setCouponInput('FIRST10')}
                            className="bg-white text-[#6d28d9] text-xs font-black px-3 py-1.5 rounded-lg hover:bg-purple-50 transition-colors flex-shrink-0">
                            Apply
                        </button>
                    </div>
                )}

                {/* ── OFFER STRIP ── */}
                {savings > 0 && (
                    <div className="offer-strip mb-3">
                        <Tag className="w-[13px] h-[13px] sm:w-[16px] sm:h-[16px] text-green-600 flex-shrink-0" />
                        <span>You save <strong>₹{savings}</strong> on products 🎉</span>
                    </div>
                )}

                {/* ── CART ITEMS ── */}
                <div className="bg-white rounded-2xl card-shadow mb-3 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
                        <h2 className="font-black text-gray-900 text-sm sm:text-base">My Cart</h2>
                        <button onClick={clearCart} className="text-xs text-red-400 font-semibold hover:text-red-600 transition-colors">Clear all</button>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {cart.map(item => {
                            const expiring = item.timeRemaining <= 120;
                            return (
                                <div key={item.id} className={`px-4 py-3 sm:py-4 flex gap-3 ${expiring ? 'bg-red-50/30' : ''}`}>
                                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100">
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-xs sm:text-sm text-gray-900 line-clamp-2 leading-snug">{item.name}</h3>
                                                <p className="text-gray-400 text-xs">{item.unit}</p>
                                            </div>
                                            <button onClick={() => removeFromCart(item.id)} className="text-gray-300 hover:text-red-400 transition-colors p-1 flex-shrink-0">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1.5">
                                            <span className="price-pill">₹{item.price}</span>
                                            <span className="text-gray-400 text-xs line-through">₹{item.mrp}</span>
                                            <span className={`text-xs font-semibold flex items-center gap-0.5 ml-auto ${expiring ? 'text-red-500 animate-pulse' : 'text-[#6d28d9]'}`}>
                                                <Clock className="w-[10px] h-[10px] sm:w-[12px] sm:h-[12px]" /> {formatTime(item.timeRemaining)}{expiring && ' ⚠'}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <div className="qty-selector" style={{ minWidth: '80px' }}>
                                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="qty-btn">−</button>
                                                <span className="qty-num">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="qty-btn">+</button>
                                            </div>
                                            <p className="text-sm font-black text-gray-800">₹{item.price * item.quantity}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ── COUPON ── */}
                <div className="bg-white rounded-2xl card-shadow mb-3 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-50">
                        <h2 className="font-black text-gray-900 text-sm sm:text-base flex items-center gap-2">
                            <Tag className="w-[14px] h-[14px] sm:w-[17px] sm:h-[17px] text-[#6d28d9]" /> Apply Coupon
                        </h2>
                    </div>
                    <div className="px-4 py-3">
                        {appliedCoupon ? (
                            <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                                <div>
                                    <p className="text-green-700 text-sm font-black">✅ {appliedCoupon.code}</p>
                                    <p className="text-green-600 text-xs">{appliedCoupon.label}</p>
                                </div>
                                <button onClick={removeCoupon} className="text-red-400 hover:text-red-600"><X className="w-[15px] h-[15px] sm:w-[18px] sm:h-[18px]" /></button>
                            </div>
                        ) : (
                            <>
                                <div className="flex gap-2">
                                    <input
                                        type="text" value={couponInput}
                                        onChange={e => { setCouponInput(e.target.value.toUpperCase()); setCouponError(''); setCouponSuccess(''); }}
                                        onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                                        placeholder="Enter coupon code"
                                        className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-[#6d28d9]/20 focus:border-[#6d28d9] transition-all"
                                    />
                                    <button onClick={applyCoupon}
                                        className="px-4 py-2 gradient-purple text-white text-sm font-bold rounded-xl hover:opacity-90 transition-opacity">
                                        Apply
                                    </button>
                                </div>
                                {couponError   && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-[11px] h-[11px] sm:w-[13px] sm:h-[13px]" /> {couponError}</p>}
                                {couponSuccess && <p className="text-green-600 text-xs mt-1.5 font-semibold">{couponSuccess}</p>}
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {Object.entries(COUPONS).map(([code]) => (
                                        <button key={code} onClick={() => { setCouponInput(code); setCouponError(''); }}
                                            className="px-2.5 py-1 border border-dashed border-[#6d28d9] text-[#6d28d9] text-xs font-bold rounded-lg hover:bg-purple-50 font-mono">
                                            {code}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* ── BILL ── */}
                <div className="bg-white rounded-2xl card-shadow mb-3 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-50">
                        <h2 className="font-black text-gray-900 text-sm sm:text-base">🧾 Bill Details</h2>
                    </div>
                    <div className="px-4 py-3 space-y-2.5 text-sm">
                        <div className="flex justify-between text-gray-600">
                            <span>Item Total</span><span className="font-semibold text-gray-800">₹{cartTotal}</span>
                        </div>
                        {savings > 0 && (
                            <div className="flex justify-between text-green-600">
                                <span>Product Discount</span><span className="font-semibold">−₹{savings}</span>
                            </div>
                        )}
                        {couponDiscount > 0 && (
                            <div className="flex justify-between text-purple-600">
                                <span>Coupon ({appliedCoupon?.code})</span><span className="font-semibold">−₹{couponDiscount}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-gray-600">
                            <span>Delivery Fee</span>
                            <span className={deliveryFee === 0 ? 'text-green-600 font-bold' : 'font-semibold text-gray-800'}>
                                {deliveryFee === 0 ? 'FREE 🎉' : `₹${deliveryFee}`}
                            </span>
                        </div>
                        {deliveryFee > 0 && (
                            <p className="text-xs text-gray-400 bg-purple-50 px-3 py-1.5 rounded-lg">
                                Add ₹{299 - cartTotal + 1} more for <strong className="text-[#6d28d9]">FREE delivery</strong>
                            </p>
                        )}
                        <div className="flex justify-between text-gray-600">
                            <span>Platform Fee</span><span className="text-green-600 font-semibold">FREE</span>
                        </div>
                        <div className="border-t border-dashed border-gray-200 pt-2.5 flex justify-between font-black text-gray-900 text-base">
                            <span>To Pay</span><span>₹{totalToPay}</span>
                        </div>
                        {(savings + couponDiscount) > 0 && (
                            <div className="bg-green-50 rounded-lg px-3 py-2 text-green-700 text-xs font-bold text-center">
                                🎉 Total savings: ₹{savings + couponDiscount}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── PAYMENT ── */}
                <div className="bg-white rounded-2xl card-shadow mb-3 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-50">
                        <h2 className="font-black text-gray-900 text-sm sm:text-base">💳 Payment Method</h2>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {PAYMENT_OPTIONS.map(opt => {
                            const isSel = paymentMethod === opt.id;
                            return (
                                <div key={opt.id}
                                    className={`px-4 py-3 cursor-pointer transition-colors ${isSel ? 'bg-purple-50' : 'hover:bg-gray-50'}`}
                                    onClick={() => setPaymentMethod(opt.id)}>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="radio" name="payment" value={opt.id}
                                            checked={isSel} onChange={() => setPaymentMethod(opt.id)}
                                            className="accent-[#6d28d9] w-4 h-4 flex-shrink-0" />
                                        <span className="text-lg sm:text-xl leading-none">{opt.icon}</span>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-bold ${isSel ? 'text-[#6d28d9]' : 'text-gray-800'}`}>{opt.label}</p>
                                            <p className="text-xs text-gray-400 truncate">{opt.sublabel}</p>
                                        </div>
                                        {isSel && <CheckCircle className="w-[15px] h-[15px] sm:w-[18px] sm:h-[18px] text-[#6d28d9] flex-shrink-0" />}
                                    </label>
                                    {isSel && <div className="ml-11"><PaymentSubForm method={opt.id} /></div>}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-400 justify-center py-2">
                    <Shield className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] text-green-500 flex-shrink-0" />
                    <span>Safe & Secure Payments. 100% Authentic Products.</span>
                </div>
            </div>

            {/* ── STICKY BOTTOM BAR ── */}
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 px-3 sm:px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
                <div className="max-w-screen-md mx-auto flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-400 leading-tight truncate">
                            {totalItems} item{totalItems !== 1 ? 's' : ''} · <span className="text-green-600 font-bold">Save ₹{savings + couponDiscount}</span>
                        </p>
                        <p className="text-base sm:text-lg font-black text-gray-900 leading-tight">₹{totalToPay}</p>
                    </div>
                    <button id="place-order-btn" onClick={placeOrder} disabled={placing}
                        className="flex items-center justify-center gap-2 text-white font-bold px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl gradient-purple shadow-lg disabled:opacity-60 hover:opacity-90 transition-opacity text-sm btn-bounce flex-shrink-0">
                        {placing ? (
                            <><span className="animate-spin">⏳</span> Placing…</>
                        ) : (
                            <>{PAYMENT_OPTIONS.find(o => o.id === paymentMethod)?.icon} Place Order <ArrowRight className="w-[15px] h-[15px] sm:w-[18px] sm:h-[18px]" /></>
                        )}
                    </button>
                </div>
            </div>
        </Layout>
    );
}
