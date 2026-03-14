import { useState, useEffect } from 'react';
import { Search, LocateFixed, X } from 'lucide-react';

const TN_DISTRICTS = [
    'Ariyalur','Chengalpattu','Chennai','Coimbatore','Cuddalore',
    'Dharmapuri','Dindigul','Erode','Kallakurichi','Kancheepuram',
    'Kanyakumari','Karur','Krishnagiri','Madurai','Mayiladuthurai',
    'Nagapattinam','Namakkal','Nilgiris','Perambalur','Pudukkottai',
    'Ramanathapuram','Ranipet','Salem','Sivaganga','Tenkasi',
    'Thanjavur','Tirupattur','Tiruchirappalli','Tirunelveli','Tiruppur',
    'Tiruvallur','Tiruvannamalai','Tiruvarur','Thoothukudi','Vellore',
    'Villupuram','Virudhunagar'
].filter((v, i, arr) => arr.indexOf(v) === i).sort();

const POPULAR = ['Chennai','Coimbatore','Madurai','Salem','Tiruchirappalli','Tirunelveli','Vellore','Erode'];

export default function LocationModal({ isOpen, onClose, onSelect, selected }) {
    const [query, setQuery] = useState('');

    useEffect(() => {
        if (!isOpen) setQuery('');
        document.body.style.overflow = isOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    if (!isOpen) return null;

    const filtered = query.trim()
        ? TN_DISTRICTS.filter(d => d.toLowerCase().includes(query.toLowerCase()))
        : TN_DISTRICTS;

    const handleSelect = (district) => {
        onSelect(district);
        onClose();
    };

    return (
        /* Backdrop */
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-0"
            style={{ background: 'rgba(0,0,0,0.55)' }}
            onClick={onClose}>

            {/* Modal panel */}
            <div className="relative bg-white w-full sm:w-[480px] rounded-[1.5rem] overflow-hidden shadow-2xl slide-up flex flex-col h-[85vh] sm:h-[600px]"
                onClick={e => e.stopPropagation()}>

                {/* Header */}
                <div className="flex items-center justify-between px-6 pt-5 pb-4 flex-shrink-0">
                    <h2 className="text-lg font-black text-gray-900 tracking-tight">Your Location</h2>
                    <button onClick={onClose}
                        className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-200 text-gray-500 hover:bg-gray-300 transition-colors">
                        <X size={14} strokeWidth={3} />
                    </button>
                </div>
                
                <div className="px-6 border-b border-gray-100 pb-4">
                    {/* Search */}
                    <div className="relative">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="Search a new address"
                            className="w-full pl-10 pr-4 py-3 bg-[#f8f9fa] border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all font-medium placeholder-gray-400"
                            autoFocus
                        />
                    </div>
                </div>

                {/* Scrollable Area */}
                <div className="overflow-y-auto flex-1 custom-scrollbar">
                    
                    {/* Use My Current Location Card */}
                    <div className="px-6 pt-5 pb-2">
                        <div className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl shadow-sm hover:border-pink-200 hover:shadow-md transition-all cursor-pointer group bg-white">
                            <div className="flex gap-3">
                                <div className="mt-1">
                                    <LocateFixed size={18} className="text-[#e91e8c]" strokeWidth={2.5} />
                                </div>
                                <div>
                                    <p className="text-[#e91e8c] text-[15px] font-bold">Use My Current Location</p>
                                    <p className="text-gray-400 text-[11px] leading-tight mt-0.5">Enable your current location for better<br/>services</p>
                                </div>
                            </div>
                            <button className="px-3 py-1.5 border border-[#e91e8c] text-[#e91e8c] text-xs font-bold rounded-lg group-hover:bg-pink-50 transition-colors">
                                Enable
                            </button>
                        </div>
                    </div>

                    {/* District Search Results OR Illustration */}
                    {query.trim() && filtered.length > 0 ? (
                        <div className="px-6 py-2 pb-6">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Search Results</p>
                            <div className="flex flex-col gap-1">
                                {filtered.map(district => (
                                    <button key={district} onClick={() => handleSelect(district)}
                                        className="w-full text-left px-4 py-3 text-sm font-semibold rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all text-gray-700">
                                        {district}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : query.trim() && filtered.length === 0 ? (
                        <div className="px-6 py-10 text-center">
                            <p className="text-gray-500 text-sm font-semibold">No location found matching "{query}"</p>
                            <p className="text-xs text-gray-400 mt-1">Try searching for a different district.</p>
                        </div>
                    ) : (
                        <div className="px-6">
                            {!query && (
                                <div className="py-2">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Popular Cities</p>
                                    <div className="flex flex-wrap gap-2">
                                        {POPULAR.map(d => (
                                            <button key={d} onClick={() => handleSelect(d)}
                                                className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${selected === d ? 'bg-pink-50 text-pink-600 border-pink-200' : 'border-gray-200 text-gray-600 hover:border-pink-300 hover:text-pink-500 bg-white'}`}>
                                                {d}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Illustration Matches Screenshot */}
                            <div className="mt-8 flex justify-center items-center pointer-events-none mb-6">
                                <svg width="240" height="180" viewBox="0 0 240 180" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    {/* Background clouds */}
                                    <path d="M190 120C190 115 185 112 180 112C178 105 170 100 162 100C155 100 148 105 146 112C140 112 135 116 135 120H190Z" fill="#F3E8FF"/>
                                    <path d="M110 130C110 125 105 122 100 122C98 115 90 110 82 110C75 110 68 115 66 122C60 122 55 126 55 130H110Z" fill="#F3E8FF"/>
                                    
                                    {/* Map sections (Green & Outline) */}
                                    <path d="M40 155 L90 145 L140 155 L190 145 L190 160 L140 170 L90 160 L40 170 Z" fill="#9333EA"/>
                                    <path d="M40 152 L90 142 L140 152 L190 142 L190 157 L140 167 L90 157 L40 167 Z" fill="#A855F7"/>
                                    <path d="M45 152 L90 145 L140 154 L185 145 L185 155 L140 163 L90 155 L45 163 Z" fill="#BEF264"/>
                                    
                                    {/* Trees/Mini pins */}
                                    <circle cx="65" cy="140" r="4" fill="#E9D5FF" />
                                    <rect x="64" y="144" width="2" height="10" fill="#E9D5FF" />
                                    
                                    <circle cx="120" cy="144" r="3" fill="#E9D5FF" />
                                    <rect x="119" y="147" width="2" height="8" fill="#E9D5FF" />
                                    
                                    <circle cx="170" cy="136" r="4" fill="#E9D5FF" />
                                    <rect x="169" y="140" width="2" height="10" fill="#E9D5FF" />
                                    
                                    {/* Giant Pink Pin */}
                                    <path d="M115 75C95 75 95 105 115 135C135 105 135 75 115 75Z" fill="#E91E8C"/>
                                    <path d="M115 75C100 75 100 95 115 115C130 95 130 75 115 75Z" fill="#FB7185"/>
                                    <circle cx="115" cy="95" r="10" fill="white"/>
                                </svg>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
