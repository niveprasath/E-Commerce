import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yfbnilkrhmggralqmazj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmYm5pbGtyaG1nZ3JhbHFtYXpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzNjY1NTEsImV4cCI6MjA4ODk0MjU1MX0.8E4j6Qdsa6jf6SOq8_n86HfTcMltO5HyIUkgFi3Mwoo';
const supabase = createClient(supabaseUrl, supabaseKey);

async function verify() {
    const { data: dbProducts } = await supabase.from('products').select('id, name, stock').limit(5);
    console.log("Current Stock Levels:");
    dbProducts.forEach(p => console.log(`- ${p.name}: ${p.stock}`));
}
verify();
