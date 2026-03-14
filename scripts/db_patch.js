import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yfbnilkrhmggralqmazj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmYm5pbGtyaG1nZ3JhbHFtYXpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzNjY1NTEsImV4cCI6MjA4ODk0MjU1MX0.8E4j6Qdsa6jf6SOq8_n86HfTcMltO5HyIUkgFi3Mwoo';
const supabase = createClient(supabaseUrl, supabaseKey);

async function runPatch() {
    try {
        console.log("Adding Categories...");
        await supabase.from('categories').upsert([
            { id: 'medical',  name: 'Pharmacy & Medical', icon: '⚕️', image: 'https://images.unsplash.com/photo-1576091160550-2173eff3e8fc?w=200&h=200&fit=crop', color: '#ef4444', bg_color: '#fef2f2' },
            { id: 'bouquet',  name: 'Fresh Flowers',      icon: '💐', image: 'https://images.unsplash.com/photo-1563241598-a28a30ef1d13?w=200&h=200&fit=crop', color: '#ec4899', bg_color: '#fdf2f8' }
        ], { onConflict: 'id' });
        console.log("✅ Categories Added");

        const productsToAdd = [
            // Medical
            { name: 'Dolo 650 Tablets (15s)', image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop', price: 30, mrp: 35, category: 'medical', stock: 100, unit: '1 strip' },
            { name: 'First Aid Kit Complete', image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=400&h=400&fit=crop', price: 499, mrp: 599, category: 'medical', stock: 20, unit: '1 kit' },
            { name: 'Vicks Vaporub 50g',      image: 'https://images.unsplash.com/photo-1550572017-edd951b55104?w=400&h=400&fit=crop', price: 155, mrp: 170, category: 'medical', stock: 45, unit: '50g' },
            
            // Household 
            { name: 'Surf Excel Matic Liquid',image: 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=400&h=400&fit=crop', price: 349, mrp: 410, category: 'household', stock: 35, unit: '1 L' },
            { name: 'Lizol Floor Cleaner',    image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&h=400&fit=crop', price: 189, mrp: 215, category: 'household', stock: 50, unit: '1 L' },
            { name: 'Harpic Toilet Cleaner',  image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&h=400&fit=crop', price: 199, mrp: 220, category: 'household', stock: 40, unit: '1 L' },
            
            // Bouquet
            { name: 'Red Roses Elegant Bouquet',image: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?w=400&h=400&fit=crop', price: 499, mrp: 699, category: 'bouquet', stock: 10, unit: '1 bouquet' },
            { name: 'Mixed Floral Arrangement', image: 'https://images.unsplash.com/photo-1563241598-a28a30ef1d13?w=400&h=400&fit=crop', price: 799, mrp: 999, category: 'bouquet', stock: 5, unit: '1 bouquet' },
            { name: 'Yellow Lilies Sunshine',   image: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400&h=400&fit=crop', price: 599, mrp: 799, category: 'bouquet', stock: 8, unit: '1 bunch' },

            // Famous District Items
            { name: 'Tirunelveli Iruttukadai Halwa', image: 'https://images.unsplash.com/photo-1666114134783-b0acadecc31e?w=400&h=400&fit=crop', price: 350, mrp: 400, category: 'sweets', stock: 25, unit: '500g' },
            { name: 'Kovilpatti Kadalai Mittai',     image: 'https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=400&h=400&fit=crop', price: 120, mrp: 150, category: 'snacks', stock: 60, unit: '250g' },
            { name: 'Madurai Malli (Jasmine)',       image: 'https://images.unsplash.com/photo-1558350315-8aa00e8e4590?w=400&h=400&fit=crop', price: 199, mrp: 250, category: 'bouquet', stock: 15, unit: '1 string' },
            { name: 'Ooty Varkey Bakery Special',    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=400&fit=crop', price: 210, mrp: 260, category: 'bakery', stock: 30, unit: '500g' },
            { name: 'Salem Mangoes (Alphonso)',      image: 'https://images.unsplash.com/photo-1553279768-865429fd416b?w=400&h=400&fit=crop', price: 549, mrp: 650, category: 'fruits', stock: 45, unit: '1 kg' }
        ];

        let addedCount = 0;
        for (const p of productsToAdd) {
            const { data } = await supabase.from('products').select('id').eq('name', p.name).single();
            if (!data) {
                p.discount = Math.round(((p.mrp - p.price) / p.mrp) * 100);
                p.rating = 4.8;
                p.reviews = 120;
                await supabase.from('products').insert(p);
                addedCount++;
            }
        }
        console.log("✅ Added " + addedCount + " new products");
    } catch (e) {
        console.error("❌ Error patching DB:", e);
    }
}

runPatch();
