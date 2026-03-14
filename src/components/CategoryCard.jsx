import { Link } from 'react-router-dom';

export default function CategoryCard({ category }) {
    return (
        <Link
            to={`/category/${category.id}`}
            id={`category-${category.id}`}
            className="flex flex-col items-center gap-2 group"
        >
            {/* Square image tile – Zepto style */}
            <div className="category-tile w-full group-hover:scale-105 transition-transform duration-200">
                <img
                    src={category.image}
                    alt={category.name}
                    className="w-4/5 h-4/5 object-contain"
                    loading="lazy"
                    onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                    }}
                />
                {/* Fallback emoji */}
                <span className="text-3xl hidden items-center justify-center w-full h-full">
                    {category.icon}
                </span>
            </div>
            <p className="text-xs font-semibold text-gray-700 text-center leading-tight">{category.name}</p>
        </Link>
    );
}
