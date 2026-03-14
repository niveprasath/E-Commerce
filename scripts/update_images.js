import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yfbnilkrhmggralqmazj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmYm5pbGtyaG1nZ3JhbHFtYXpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzNjY1NTEsImV4cCI6MjA4ODk0MjU1MX0.8E4j6Qdsa6jf6SOq8_n86HfTcMltO5HyIUkgFi3Mwoo';
const supabase = createClient(supabaseUrl, supabaseKey);

const imageMap = {
    // Medical
    'Dolo 650 Tablets (15s)': 'https://www.netmeds.com/images/product-v1/600x600/405908/dolo_650_tablet_15_s_0.jpg',
    'First Aid Kit Complete': 'https://m.media-amazon.com/images/I/71XGZ5A13yL._SL1500_.jpg',
    'Vicks Vaporub 50g': 'https://www.bigbasket.com/media/uploads/p/l/208573_5-vicks-vaporub-relief-from-cold-cough-headache-body-ache.jpg',
    
    // Household
    'Surf Excel Matic Liquid': 'https://www.bigbasket.com/media/uploads/p/l/1202868_1-surf-excel-matic-top-load-liquid-detergent.jpg',
    'Lizol Floor Cleaner': 'https://www.bigbasket.com/media/uploads/p/l/266946_16-lizol-disinfectant-floor-cleaner-citrus.jpg',
    'Harpic Toilet Cleaner': 'https://www.bigbasket.com/media/uploads/p/l/10000302_12-harpic-power-plus-toilet-cleaner-original.jpg',
    
    // Bouquets & Halwa (Amazon images)
    'Red Roses Elegant Bouquet': 'https://m.media-amazon.com/images/I/71tQ5C1M-fL._SL1000_.jpg',
    'Mixed Floral Arrangement': 'https://m.media-amazon.com/images/I/81xU-mZkSLL._SL1500_.jpg',
    'Yellow Lilies Sunshine': 'https://m.media-amazon.com/images/I/71N1+M+A87L._SL1500_.jpg',
    'Tirunelveli Iruttukadai Halwa': 'https://m.media-amazon.com/images/I/61z-QOEDJkL._SL1000_.jpg',
    'Kovilpatti Kadalai Mittai': 'https://m.media-amazon.com/images/I/81l80v15g2L._SL1500_.jpg',
    'Madurai Malli (Jasmine)': 'https://m.media-amazon.com/images/I/71o0XvXz1VL._SL1500_.jpg',
    'Ooty Varkey Bakery Special': 'https://m.media-amazon.com/images/I/81M6bL2+KFL._SL1500_.jpg',
    'Salem Mangoes (Alphonso)': 'https://m.media-amazon.com/images/I/51r2XQ7D4bL._SL1000_.jpg',

    // Chocolates & Drinks
    'Coca-Cola Can': 'https://www.bigbasket.com/media/uploads/p/l/251006_11-coca-cola-can.jpg',
    'Sprite Bottle': 'https://www.bigbasket.com/media/uploads/p/l/251000_12-sprite-soft-drink-lime-flavour.jpg',
    'Red Bull Energy Drink': 'https://www.bigbasket.com/media/uploads/p/l/10427_10-red-bull-energy-drink.jpg',
    'Dairy Milk Silk': 'https://www.bigbasket.com/media/uploads/p/l/40198064_4-cadbury-dairy-milk-silk-chocolate-bar.jpg',
    'Nutella Hazelnut Spread': 'https://www.bigbasket.com/media/uploads/p/l/259838_19-nutella-hazelnut-spread-with-cocoa.jpg',
    'KitKat Chunky': 'https://www.bigbasket.com/media/uploads/p/l/40101918_2-nestle-kit-kat-chunky-milk-chocolate.jpg',
    
    // Groceries
    'Fresh Organic Bananas': 'https://www.bigbasket.com/media/uploads/p/l/10000031_21-fresho-banana-yelakki.jpg',
    'Red Apples Premium': 'https://www.bigbasket.com/media/uploads/p/l/40033819_29-fresho-apple-shimla.jpg',
    'Full Cream Milk': 'https://www.bigbasket.com/media/uploads/p/l/1202864_1-amul-taaza-toned-milk.jpg',
    'Cheddar Cheese Block': 'https://www.bigbasket.com/media/uploads/p/l/40003112_4-amul-cheese-block.jpg',
    'Whole Wheat Bread': 'https://www.bigbasket.com/media/uploads/p/l/40037482_8-britannia-100-whole-wheat-bread.jpg',
    'Basmati Rice Premium': 'https://www.bigbasket.com/media/uploads/p/l/10000404_18-bb-royal-basmati-rice-everyday-super.jpg'
};

async function updateImages() {
    let updated = 0;
    for (const [name, imageUrl] of Object.entries(imageMap)) {
        const { data, error } = await supabase.from('products').update({ image: imageUrl }).eq('name', name);
        if (error) {
            console.error(`Error updating ${name}:`, error.message);
        } else {
            console.log(`Updated image for ${name}`);
            updated++;
        }
    }
    console.log(`Done! Successfully submitted image updates for ${updated} products.`);
}

updateImages();
