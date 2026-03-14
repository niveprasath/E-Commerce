import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FAKE_OTP = '1234';

export default function OTPPage() {
    const [otp, setOtp] = useState(['', '', '', '']);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [resendTimer, setResendTimer] = useState(30);
    const [loading, setLoading] = useState(false);
    const refs = [useRef(), useRef(), useRef(), useRef()];
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const mobile = location.state?.mobile || '9999999999';

    // Resend countdown
    useEffect(() => {
        if (resendTimer === 0) return;
        const t = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
        return () => clearTimeout(t);
    }, [resendTimer]);

    const handleChange = (index, value) => {
        if (!/^\d?$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        setError('');
        if (value && index < 3) refs[index + 1].current?.focus();
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            refs[index - 1].current?.focus();
        }
    };

    const handleVerify = () => {
        const enteredOtp = otp.join('');
        if (enteredOtp.length < 4) { setError('Please enter the complete OTP'); return; }
        if (enteredOtp !== FAKE_OTP) { setError('Invalid OTP. Use 1234 to continue'); return; }
        setLoading(true);
        setSuccess(true);
        setTimeout(() => {
            login(mobile);
            navigate('/home');
        }, 1200);
    };

    const handleResend = () => {
        setOtp(['', '', '', '']);
        setError('');
        setResendTimer(30);
        refs[0].current?.focus();
    };

    return (
        <div className="min-h-screen gradient-purple flex flex-col items-center justify-center p-6">
            {/* Back */}
            <Link to="/login" className="self-start mb-6 text-white/80 hover:text-white flex items-center gap-1 text-sm">
                <ArrowLeft size={16} /> Back
            </Link>

            {/* Logo */}
            <div className="mb-6 text-center fade-in">
                <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-3xl flex items-center justify-center mx-auto mb-3 shadow-xl">
                    <ShieldCheck size={32} className="text-white" />
                </div>
                <h1 className="text-white font-black text-2xl">OTP Verification</h1>
                <p className="text-purple-200 text-sm mt-1">
                    Sent to <span className="font-bold text-white">+91 {mobile}</span>
                </p>
                <p className="text-purple-200 text-xs mt-1">(Hint: use <span className="font-mono font-bold text-yellow-300">1234</span>)</p>
            </div>

            {/* OTP Card */}
            <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl slide-up">
                <h2 className="text-lg font-black text-gray-900 mb-1">Enter OTP</h2>
                <p className="text-xs text-gray-400 mb-6">4-digit code sent to your mobile</p>

                {/* OTP Inputs */}
                <div className="flex gap-3 justify-center mb-4">
                    {otp.map((digit, index) => (
                        <input
                            key={index}
                            id={`otp-input-${index}`}
                            ref={refs[index]}
                            type="tel"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            className={`w-14 h-14 text-center text-2xl font-black rounded-2xl border-2 transition-all duration-200 focus:outline-none
                ${digit ? 'border-[#7c3aed] bg-purple-50 text-[#7c3aed]' : 'border-gray-200 text-gray-800'}
                ${success ? 'border-green-500 bg-green-50 text-green-600' : ''}
                ${error ? 'border-red-400' : ''}
                focus:border-[#7c3aed] focus:ring-2 focus:ring-purple-200`}
                        />
                    ))}
                </div>

                {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}
                {success && <p className="text-green-500 text-sm text-center mb-4 font-semibold">✓ OTP Verified! Redirecting...</p>}

                <button
                    id="verify-otp-btn"
                    onClick={handleVerify}
                    disabled={loading}
                    className="w-full bg-[#7c3aed] hover:bg-[#5b21b6] text-white font-bold py-3.5 rounded-xl transition-all duration-200 btn-bounce shadow-lg shadow-purple-200 disabled:opacity-60"
                >
                    {loading ? 'Verifying...' : 'Verify OTP'}
                </button>

                <div className="mt-4 text-center">
                    {resendTimer > 0 ? (
                        <p className="text-gray-400 text-sm">Resend OTP in <span className="text-[#7c3aed] font-bold">{resendTimer}s</span></p>
                    ) : (
                        <button
                            id="resend-otp-btn"
                            onClick={handleResend}
                            className="flex items-center gap-1 mx-auto text-[#7c3aed] text-sm font-semibold hover:underline"
                        >
                            <RefreshCw size={14} /> Resend OTP
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
