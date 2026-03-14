import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export default function LoginPage() {
    const [mobile, setMobile] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (mobile.length !== 10 || !/^\d{10}$/.test(mobile)) {
            setError('Please enter a valid 10-digit mobile number');
            return;
        }
        setError('');
        navigate('/otp', { state: { mobile } });
    };

    return (
        <div className="min-h-screen bg-white flex">
            {/* Left panel */}
            <div className="flex-1 flex flex-col items-center justify-center px-8 py-12">
                <div className="mb-10 text-center">
                    <h1 className="zepto-logo text-5xl mb-2">smartstock</h1>
                    <div className="flex items-center justify-center gap-1.5 text-gray-500 text-sm">
                        <Zap size={14} className="text-[#6d28d9]" />
                        <span>Delivery in 10 minutes</span>
                    </div>
                </div>

                <div className="w-full max-w-sm">
                    <div className="bg-white border border-gray-200 rounded-2xl p-7 shadow-lg">
                        <h2 className="text-xl font-black text-gray-900 mb-1">Login / Sign Up</h2>
                        <p className="text-gray-400 text-sm mb-6">Enter your mobile to receive an OTP</p>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <div className="flex border border-gray-300 rounded-xl overflow-hidden focus-within:border-[#6d28d9] focus-within:ring-2 focus-within:ring-[#6d28d9]/20 transition-all">
                                    <div className="bg-gray-50 px-3 flex items-center text-gray-500 text-sm font-semibold border-r border-gray-300">+91</div>
                                    <input
                                        id="mobile-input"
                                        type="tel"
                                        value={mobile}
                                        onChange={e => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        placeholder="Enter mobile number"
                                        className="flex-1 px-4 py-3 text-gray-800 text-base focus:outline-none bg-white"
                                        maxLength={10}
                                        autoFocus
                                    />
                                </div>
                                {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
                            </div>

                            <button id="get-otp-btn" type="submit"
                                className="w-full font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all text-white text-base gradient-purple hover:opacity-90">
                                Continue <ArrowRight size={18} />
                            </button>
                        </form>

                        <p className="mt-4 text-xs text-gray-400 text-center">
                            By continuing, you agree to our{' '}
                            <span className="text-[#6d28d9] font-semibold">Terms & Privacy Policy</span>
                        </p>

                        <div className="mt-4 flex items-center gap-2 text-gray-400 text-xs border-t border-gray-100 pt-4">
                            <ShieldCheck size={14} className="text-green-500 flex-shrink-0" />
                            <span>Your data is safe and encrypted</span>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                        {[{val:'10 lakh+',label:'Happy Customers'},{val:'10 min',label:'Avg Delivery'},{val:'100%',label:'Fresh Products'}].map(b => (
                            <div key={b.label}>
                                <p className="text-[#6d28d9] font-black text-lg">{b.val}</p>
                                <p className="text-gray-400 text-xs">{b.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right panel - purple gradient (desktop) */}
            <div className="hidden lg:flex flex-1 flex-col items-center justify-center relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #6d28d9 50%, #7c3aed 100%)' }}>
                <div className="text-center text-white z-10 px-12">
                    <div className="text-8xl mb-6">🛒</div>
                    <h2 className="text-4xl font-black mb-3 leading-tight">Groceries<br />at warp speed</h2>
                    <p className="text-purple-200 text-lg">200+ products delivered<br />straight to your door</p>
                    <div className="mt-8 flex gap-3 justify-center flex-wrap">
                        {['🍎 Fruits','🥛 Dairy','🍞 Bakery','🍫 Chocolates'].map(item => (
                            <span key={item} className="bg-white/20 text-white text-sm font-semibold px-4 py-2 rounded-full">{item}</span>
                        ))}
                    </div>
                </div>
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full" />
                <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/10 rounded-full" />
            </div>
        </div>
    );
}
