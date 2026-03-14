-- ============================================================
-- Smart Stock - Supabase Database Schema
-- Project: E-Commerce / Smart Stock
-- Created: 2026-03-13
-- ============================================================
-- Run this entire script in your Supabase SQL Editor
-- (Go to: Dashboard > SQL Editor > New Query > Paste & Run)
-- ============================================================


-- ============================================================
-- 1. CATEGORIES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
    id         TEXT PRIMARY KEY,          -- e.g. "fruits", "dairy"
    name       TEXT NOT NULL,
    icon       TEXT,                      -- emoji icon
    image      TEXT,                      -- image URL
    color      TEXT,                      -- hex color e.g. "#ff6b6b"
    bg_color   TEXT,                      -- hex bg color e.g. "#fff0f0"
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. PRODUCTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
    id         SERIAL PRIMARY KEY,
    name       TEXT NOT NULL,
    image      TEXT,
    price      NUMERIC(10, 2) NOT NULL,
    mrp        NUMERIC(10, 2),
    discount   INTEGER DEFAULT 0,         -- percentage e.g. 25
    category   TEXT REFERENCES categories(id) ON DELETE SET NULL,
    stock      INTEGER NOT NULL DEFAULT 0,
    unit       TEXT,                      -- e.g. "500g", "1L", "4 pcs"
    rating     NUMERIC(2, 1) DEFAULT 0,
    reviews    INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. USERS TABLE (extends Supabase Auth)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    mobile     TEXT UNIQUE NOT NULL,
    name       TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. ORDERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
    id              SERIAL PRIMARY KEY,
    user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
    total_amount    NUMERIC(10, 2) NOT NULL,
    payment_method  TEXT,                 -- e.g. "upi", "card", "cod"
    payment_status  TEXT DEFAULT 'pending', -- pending | paid | failed
    status          TEXT DEFAULT 'placed',  -- placed | processing | delivered | cancelled
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. ORDER ITEMS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
    id          SERIAL PRIMARY KEY,
    order_id    INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    product_id  INTEGER REFERENCES products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,           -- snapshot at time of order
    quantity    INTEGER NOT NULL DEFAULT 1,
    price       NUMERIC(10, 2) NOT NULL,  -- price at time of order
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. REFILL LOGS TABLE (Admin - Stock Management)
-- ============================================================
CREATE TABLE IF NOT EXISTS refill_logs (
    id            SERIAL PRIMARY KEY,
    product_id    INTEGER REFERENCES products(id) ON DELETE SET NULL,
    product_name  TEXT NOT NULL,
    category      TEXT,
    refill_amount INTEGER NOT NULL,
    stock_before  INTEGER NOT NULL,
    stock_after   INTEGER NOT NULL,
    refill_by     TEXT DEFAULT 'Admin',
    refill_date   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 7. CART TABLE (Optional: persist cart server-side)
-- ============================================================
CREATE TABLE IF NOT EXISTS carts (
    id          SERIAL PRIMARY KEY,
    user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
    product_id  INTEGER REFERENCES products(id) ON DELETE CASCADE,
    quantity    INTEGER NOT NULL DEFAULT 1,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, product_id)           -- one row per product per user
);


-- ============================================================
-- AUTO-UPDATE updated_at TRIGGER (reusable function)
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_carts_updated_at
    BEFORE UPDATE ON carts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- ROW LEVEL SECURITY (RLS) - Enable for all tables
-- ============================================================
ALTER TABLE categories   ENABLE ROW LEVEL SECURITY;
ALTER TABLE products     ENABLE ROW LEVEL SECURITY;
ALTER TABLE users        ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders       ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items  ENABLE ROW LEVEL SECURITY;
ALTER TABLE refill_logs  ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts        ENABLE ROW LEVEL SECURITY;

-- Public read access for categories and products (anyone can browse)
CREATE POLICY "Public read categories"  ON categories  FOR SELECT USING (true);
CREATE POLICY "Public read products"    ON products    FOR SELECT USING (true);

-- Allow anon/any user to update product stock (for purchase + admin refill)
CREATE POLICY "Allow stock update"      ON products    FOR UPDATE USING (true) WITH CHECK (true);

-- Users can only read/write their own data
CREATE POLICY "Users read own profile"   ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users read own orders"    ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create own orders"  ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users read own order items" ON order_items FOR SELECT
    USING (order_id IN (SELECT id FROM orders WHERE user_id = auth.uid()));

CREATE POLICY "Users read own cart"   ON carts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users manage own cart" ON carts FOR ALL   USING (auth.uid() = user_id);

-- Allow anon to insert refill logs (for admin dashboard refill button)
CREATE POLICY "Allow insert refill logs" ON refill_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow read refill logs"   ON refill_logs FOR SELECT USING (true);


-- ============================================================
-- SEED DATA - CATEGORIES (from categories.json)
-- ============================================================
INSERT INTO categories (id, name, icon, image, color, bg_color) VALUES
('fruits',     'Fruits & Vegetables',     '🍎', 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=200&h=200&fit=crop', '#ff6b6b', '#fff0f0'),
('dairy',      'Dairy, Bread & Eggs',     '🥛', 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&h=200&fit=crop', '#339af0', '#f0f8ff'),
('grains',     'Atta, Rice, Oil & Dals',  '🌾', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200&h=200&fit=crop', '#d97706', '#fffbeb'),
('vegetables', 'Meat & Fish',             '🥦', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop', '#51cf66', '#f0fff4'),
('snacks',     'Snacks & Munchies',       '🍿', 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=200&h=200&fit=crop', '#e879f9', '#fdf4ff'),
('bakery',     'Breakfast & Sauces',      '🍞', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop', '#f59e0b', '#fffbeb'),
('beverages',  'Tea, Coffee & More',      '☕', 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=200&h=200&fit=crop', '#7c3aed', '#f5f3ff'),
('household',  'Household Essentials',    '🧹', 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=200&h=200&fit=crop', '#0ea5e9', '#f0f9ff'),
('health',     'Health & Wellness',       '💊', 'https://images.unsplash.com/photo-1550572017-edd951b55104?w=200&h=200&fit=crop', '#10b981', '#ecfdf5'),
('drinks',     'Cold Drinks',             '🥤', 'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=200&h=200&fit=crop', '#f43f5e', '#fff1f2'),
('desserts',   'Desserts & Sweets',       '🍮', 'https://images.unsplash.com/photo-1593701461250-d7b22dfd3a77?w=200&h=200&fit=crop', '#db2777', '#fdf2f8'),
('chocolates', 'Chocolates',              '🍫', 'https://images.unsplash.com/photo-1606914469633-bd8f2b506467?w=200&h=200&fit=crop', '#92400e', '#fffbeb'),
('sweets',     'Traditional Sweets',       '🍬', 'https://images.unsplash.com/photo-1699708263762-00ca477760bd?w=200&h=200&fit=crop', '#be185d', '#fdf2f8'),
('iftar',      'Iftar Specials',           '🌙', 'https://images.unsplash.com/photo-1711645973621-fc4929ed9d5a?w=200&h=200&fit=crop', '#7c3aed', '#f5f3ff'),
('biryani',    'Biryani',                  '🍛', 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=200&h=200&fit=crop', '#b45309', '#fffbeb')
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- SEED DATA - PRODUCTS (from products.json - all 45 products)
-- ============================================================
INSERT INTO products (id, name, image, price, mrp, discount, category, stock, unit, rating, reviews) VALUES
(1,  'Fresh Organic Bananas',          'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop',  49,  65,  25, 'fruits',     15, '500g',      4.5, 128),
(2,  'Red Apples Premium',             'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop',   129, 180,  28, 'fruits',      8, '1kg',       4.3,  96),
(3,  'Orange Delight Pack',            'https://images.unsplash.com/photo-1547514701-42782101795e?w=400&h=400&fit=crop',    89, 120,  26, 'fruits',      2, '6 pcs',     4.6, 203),
(4,  'Fresh Spinach Bunch',            'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop',  35,  50,  30, 'vegetables', 20, '250g',      4.2,  75),
(5,  'Cherry Tomatoes',                'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&h=400&fit=crop',    69,  90,  23, 'vegetables', 12, '500g',      4.4, 112),
(6,  'Broccoli Head Fresh',            'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&h=400&fit=crop',  79, 100,  21, 'vegetables',  0, '1 head',    4.1,  54),
(7,  'Full Cream Milk',                'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop',    68,  80,  15, 'dairy',      30, '1L',        4.7, 342),
(8,  'Greek Yogurt Plain',             'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=400&fit=crop',  89, 110,  19, 'dairy',      18, '400g',      4.5, 189),
(9,  'Cheddar Cheese Block',           'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&h=400&fit=crop', 249, 320,  22, 'dairy',       4, '200g',      4.6, 156),
(10, 'Whole Wheat Bread',              'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=400&fit=crop',  55,  70,  21, 'bakery',     25, '400g',      4.3,  98),
(11, 'Croissants Pack',                'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=400&fit=crop',   149, 200,  25, 'bakery',      1, '4 pcs',     4.8, 267),
(12, 'Basmati Rice Premium',           'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop', 199, 260,  23, 'grains',     50, '1kg',       4.6, 445),
(13, 'Oats Rolled Premium',            'https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=400&h=400&fit=crop', 179, 230,  22, 'grains',     35, '1kg',       4.4, 223),
(14, 'Almond Trail Mix',               'https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=400&h=400&fit=crop', 299, 399,  25, 'snacks',     22, '250g',      4.7, 178),
(15, 'Potato Chips Classic',           'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&h=400&fit=crop',  40,  50,  20, 'snacks',     40, '100g',      4.2, 512),
(16, 'Cold Brew Coffee',               'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=400&fit=crop', 149, 199,  25, 'beverages',  15, '250ml',     4.5, 134),
(17, 'Mango Juice Pack',               'https://images.unsplash.com/photo-1546173159-315724a31696?w=400&h=400&fit=crop',   120, 160,  25, 'beverages',  28, '1L',        4.3,  89),
(18, 'Dish Washing Liquid',            'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&h=400&fit=crop',  89, 120,  26, 'household',  60, '500ml',     4.1,  67),
(19, 'Handwash Antibacterial',         'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop', 119, 149,  20, 'household',   3, '500ml',     4.4, 201),
(20, 'Vitamin C Tablets',              'https://images.unsplash.com/photo-1550572017-edd951b55104?w=400&h=400&fit=crop',   299, 399,  25, 'health',     45, '60 tabs',   4.6, 387),
(21, 'Coca-Cola Can',                  'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400&h=400&fit=crop',  45,  60,  25, 'drinks',     60, '330ml',     4.5, 523),
(22, 'Tropicana Orange Juice',         'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=400&fit=crop',  99, 130,  24, 'drinks',     40, '1L',        4.4, 312),
(23, 'Sprite Bottle',                  'https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=400&h=400&fit=crop',  40,  55,  27, 'drinks',     55, '500ml',     4.3, 198),
(24, 'Red Bull Energy Drink',          'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&h=400&fit=crop', 125, 150,  17, 'drinks',     30, '250ml',     4.6, 411),
(25, 'Rose Sharbat Drink',             'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&h=400&fit=crop',  60,  80,  25, 'drinks',     25, '500ml',     4.2, 145),
(26, 'Gulab Jamun',                    'https://images.unsplash.com/photo-1593701461250-d7b22dfd3a77?w=400&h=400&fit=crop', 149, 199,  25, 'desserts',   20, '500g',      4.7, 334),
(27, 'Chocolate Brownie',              'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400&h=400&fit=crop', 199, 249,  20, 'desserts',   15, '4 pcs',     4.8, 289),
(28, 'Rasmalai Classic',               'https://images.unsplash.com/photo-1598511726623-d2e9996898f7?w=400&h=400&fit=crop', 179, 220,  19, 'desserts',   10, '250g',      4.6, 217),
(29, 'Halwa Sooji Special',            'https://images.unsplash.com/photo-1666114134783-b0acadecc31e?w=400&h=400&fit=crop', 120, 160,  25, 'desserts',   18, '300g',      4.4, 163),
(30, 'Iftar Delight Box',              'https://images.unsplash.com/photo-1711645973621-fc4929ed9d5a?w=400&h=400&fit=crop', 599, 799,  25, 'iftar',      12, '1 box',     4.9, 456),
(31, 'Khalid''s Special Biryani',      'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=400&h=400&fit=crop', 349, 449,  22, 'biryani',    20, '1 kg',      4.9, 872),
(32, 'Khalid''s Mutton Biryani',       'https://images.unsplash.com/photo-1563379091339-03246963d96a?w=400&h=400&fit=crop', 449, 550,  18, 'biryani',    15, '1 kg',      4.9, 634),
(33, 'Kunafa Classic',                 'https://images.unsplash.com/photo-1567244394476-cd3a920b65bb?w=400&h=400&fit=crop', 299, 399,  25, 'desserts',    8, '500g',      4.8, 391),
(34, 'Kunafa with Cream',              'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=400&h=400&fit=crop', 349, 449,  22, 'desserts',    6, '500g',      4.9, 278),
(35, 'KitKat Chunky',                  'https://images.unsplash.com/photo-1606914469633-bd8f2b506467?w=400&h=400&fit=crop',  65,  80,  19, 'chocolates', 50, '40g',       4.6, 712),
(36, 'KitKat Fingers 4-Pack',          'https://images.unsplash.com/photo-1620486391927-2d13c50f3815?w=400&h=400&fit=crop',  99, 130,  24, 'chocolates', 45, '4 bars',    4.7, 543),
(37, 'Nutties Chocolate Coated Nuts',  'https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=400&h=400&fit=crop', 149, 199,  25, 'chocolates', 35, '150g',      4.5, 287),
(38, 'Dairy Milk Silk',                'https://images.unsplash.com/photo-1572978577954-0b789bb5a7ec?w=400&h=400&fit=crop', 189, 230,  18, 'chocolates', 40, '150g',      4.8, 921),
(39, 'Dairy Milk Fruit & Nut',         'https://images.unsplash.com/photo-1519450560993-46e1f489dbb5?w=400&h=400&fit=crop',  99, 130,  24, 'chocolates', 38, '90g',       4.7, 678),
(40, 'Nutella Hazelnut Spread',        'https://images.unsplash.com/photo-1605271835-fd79c29e0b64?w=400&h=400&fit=crop',   399, 499,  20, 'chocolates', 25, '350g',      4.9, 1124),
(41, 'Nutella Mini Jars Pack',         'https://images.unsplash.com/photo-1557142046-c704a3adf364?w=400&h=400&fit=crop',   199, 260,  23, 'chocolates', 20, '3 x 25g',   4.8, 432),
(42, 'Milkinis Chocolate Bars',        'https://images.unsplash.com/photo-1575377222312-dd1a63a51638?w=400&h=400&fit=crop', 120, 160,  25, 'chocolates', 30, '6 bars',    4.5, 356),
(43, 'BG Naidu Kaju Katli',            'https://images.unsplash.com/photo-1699708263762-00ca477760bd?w=400&h=400&fit=crop', 499, 649,  23, 'sweets',     10, '500g',      4.9, 567),
(44, 'BG Naidu Mysore Pak',            'https://images.unsplash.com/photo-1593511666636-5f6b94b0db0c?w=400&h=400&fit=crop', 399, 520,  23, 'sweets',     12, '500g',      4.8, 489),
(45, 'BG Naidu Assorted Sweet Box',    'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&h=400&fit=crop',   799, 999,  20, 'sweets',      8, '1 kg',      4.9, 723)
ON CONFLICT (id) DO NOTHING;

-- Reset the sequence so new products get id > 45
SELECT setval('products_id_seq', 45, true);


-- ============================================================
-- SEED DATA - REFILL LOGS (from refillLogs.json)
-- ============================================================
INSERT INTO refill_logs (id, product_id, product_name, category, refill_amount, stock_before, stock_after, refill_by, refill_date) VALUES
(1, 3,  'Orange Delight Pack',     'fruits',    50, 0,  50,  'Admin - Nivetha', '2026-02-20T10:30:00Z'),
(2, 6,  'Broccoli Head Fresh',     'vegetables',30, 2,  32,  'Admin - Nivetha', '2026-02-22T14:15:00Z'),
(3, 9,  'Cheddar Cheese Block',    'dairy',     20, 1,  21,  'Admin - Nivetha', '2026-02-24T09:00:00Z'),
(4, 11, 'Croissants Pack',         'bakery',    40, 3,  43,  'Admin - Nivetha', '2026-02-26T11:45:00Z'),
(5, 19, 'Handwash Antibacterial',  'household', 25, 0,  25,  'Admin - Nivetha', '2026-02-27T08:30:00Z')
ON CONFLICT (id) DO NOTHING;

SELECT setval('refill_logs_id_seq', 5, true);


-- ============================================================
-- USEFUL VIEWS
-- ============================================================

-- Products with category details
CREATE OR REPLACE VIEW v_products_full AS
SELECT
    p.*,
    c.name  AS category_name,
    c.icon  AS category_icon,
    c.color AS category_color
FROM products p
LEFT JOIN categories c ON p.category = c.id;

-- Low stock products (stock <= 5)
CREATE OR REPLACE VIEW v_low_stock AS
SELECT id, name, category, stock, unit
FROM products
WHERE stock <= 5
ORDER BY stock ASC;

-- Order summary with user info
CREATE OR REPLACE VIEW v_order_summary AS
SELECT
    o.id          AS order_id,
    u.mobile,
    u.name        AS user_name,
    o.total_amount,
    o.payment_method,
    o.payment_status,
    o.status,
    o.created_at
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
ORDER BY o.created_at DESC;


-- ============================================================
-- END OF SCHEMA
-- ============================================================
