import { useCart } from '../context/CartContext';

// Format time MM:SS
function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

export default function ProductCard({ product }) {
    const { cart, addToCart, updateQuantity } = useCart();
    const cartItem = cart.find((item) => item.id === product.id);
    const quantity = cartItem ? cartItem.quantity : 0;

    const isOutOfStock = product.stock === 0;
    const isLowStock = product.stock > 0 && product.stock <= 2;
    const savings = product.mrp - product.price;
    const discountPct = product.discount;

    const handleAdd = () => {
        if (!isOutOfStock) addToCart(product);
    };
    const handleIncrease = () => updateQuantity(product.id, quantity + 1);
    const handleDecrease = () => updateQuantity(product.id, quantity - 1);

    return (
        <div className="product-card fade-in flex flex-col">
            {/* Discount badge */}
            {discountPct > 0 && !isOutOfStock && (
                <div className="discount-badge">{discountPct}% OFF</div>
            )}
            {/* Low stock badge */}
            {isLowStock && (
                <div className="low-stock-badge">Only {product.stock} left!</div>
            )}

            {/* Image area */}
            <div className="relative bg-gray-50 flex items-center justify-center" style={{ aspectRatio: '1/1', padding: '10px' }}>
                <img
                    src={product.image}
                    alt={product.name}
                    className={`w-full h-full object-cover rounded-lg transition-transform duration-300 hover:scale-105 ${isOutOfStock ? 'grayscale opacity-60' : ''}`}
                    loading="lazy"
                    style={{ maxHeight: '130px', objectFit: 'contain' }}
                />
                {isOutOfStock && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="bg-black/60 text-white text-xs font-bold px-2.5 py-1 rounded-lg">Out of Stock</span>
                    </div>
                )}

                {/* ADD / Qty button – positioned at bottom-right of image like Zepto */}
                <div className="absolute bottom-2 right-2">
                    {isOutOfStock ? null : quantity === 0 ? (
                        <button
                            id={`add-to-cart-${product.id}`}
                            onClick={handleAdd}
                            className="btn-add-zepto"
                        >
                            ADD
                        </button>
                    ) : (
                        <div className="qty-selector">
                            <button onClick={handleDecrease} className="qty-btn">−</button>
                            <span className="qty-num">{quantity}</span>
                            <button onClick={handleIncrease} className="qty-btn">+</button>
                        </div>
                    )}
                </div>
            </div>

            {/* Product info */}
            <div className="p-3 flex flex-col gap-1 flex-1">
                {/* Unit */}
                <p className="text-gray-400 text-xs">{product.unit}</p>
                {/* Name */}
                <h3 className="text-gray-900 font-semibold text-sm leading-snug line-clamp-2">{product.name}</h3>

                {/* Price row - Zepto style: green pill + strike MRP */}
                <div className="flex items-center gap-2 mt-auto pt-1">
                    <div className="flex items-center">
                        <span className="price-pill">₹{product.price}</span>
                        <span className="text-gray-400 text-xs line-through ml-2">₹{product.mrp}</span>
                    </div>
                </div>

                {/* Savings */}
                {savings > 0 && (
                    <p className="savings-text">₹{savings} OFF</p>
                )}

                {/* Timer */}
                {cartItem && (
                    <p className={`text-xs font-medium mt-0.5 ${cartItem.timeRemaining <= 120 ? 'text-red-500 animate-pulse' : 'text-[#9b19f5]'}`}>
                        🔒 {formatTime(cartItem.timeRemaining)}
                    </p>
                )}
            </div>
        </div>
    );
}
