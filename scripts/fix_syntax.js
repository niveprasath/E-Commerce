import fs from 'fs';

const files = [
    'src/components/BottomNavbar.jsx',
    'src/components/Header.jsx',
    'src/pages/HomePage.jsx',
    'src/pages/CartPage.jsx'
];

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // Fix <Icon / className="..." > to <Icon className="..." />
    content = content.replace(/\/ className="([^"]+)" \/>/g, 'className="$1" />');
    content = content.replace(/\/ className="([^"]+)" >/g, 'className="$1" />');
    
    // Fix missing trailing slash <Icon ... className="..." >
    const knownIcons = ['Home', 'Grid', 'ShoppingCart', 'LayoutDashboard', 'User', 'ChevronRight', 'ChevronLeft', 'Zap', 'Shield', 'Clock', 'Search', 'MapPin', 'ChevronDown', 'LogOut', 'X', 'AlertCircle', 'Trash2', 'ArrowRight', 'CheckCircle', 'Tag', 'Gift', 'RefreshCw', 'ShoppingBag'];
    
    knownIcons.forEach(icon => {
        const regex = new RegExp('<(' + icon + ')\\b([^>]*?)(?<!/)>', 'g');
        content = content.replace(regex, (match, p1, p2) => {
            return '<' + p1 + p2.trimEnd() + ' />';
        });
    });

    fs.writeFileSync(file, content);
});
console.log('Fixed JSX syntax errors');
