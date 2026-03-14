import fs from 'fs';

const files = [
    'src/components/BottomNavbar.jsx',
    'src/components/Header.jsx',
    'src/pages/HomePage.jsx',
    'src/pages/CartPage.jsx'
];

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    
    // Search for <IconName size={NUMBER} ... /> or similar
    const regex = /<([A-Z][A-Za-z]*)([^>]*)size=\{([0-9]+)\}([^>]*)(\/?)>/g;
    
    content = content.replace(regex, (match, iconName, before, sizeStr, after, slash) => {
        const knownIcons = ['Home', 'Grid', 'ShoppingCart', 'LayoutDashboard', 'User', 'ChevronRight', 'ChevronLeft', 'Zap', 'Shield', 'Clock', 'Search', 'MapPin', 'ChevronDown', 'LogOut', 'X', 'AlertCircle', 'Trash2', 'ArrowRight', 'CheckCircle', 'Tag', 'Gift', 'RefreshCw', 'ShoppingBag'];
        if (!knownIcons.includes(iconName) && iconName !== 'Icon') return match;

        const size = parseInt(sizeStr);
        const smSize = Math.round(size * 1.2); 
        const responsiveClass = `w-[${size}px] h-[${size}px] sm:w-[${smSize}px] sm:h-[${smSize}px]`;
        
        let attrs = before + after;
        if (attrs.includes('className="')) {
            attrs = attrs.replace(/className="/, `className="${responsiveClass} `);
        } else {
            attrs += ` className="${responsiveClass}" `;
        }
        
        attrs = attrs.replace(/\s+/g, ' ');
        // Ensure self-closing slash is correctly placed
        slash = slash || (attrs.trim().endsWith('/') ? '' : '/');
        if (attrs.trim().endsWith('/')) attrs = attrs.trim().slice(0, -1);
        
        return `<${iconName} ${attrs.trim()} ${slash}>`;
    });
    
    fs.writeFileSync(file, content);
});
console.log('Icons updated successfully!');
