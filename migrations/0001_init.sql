CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  size_label TEXT NOT NULL DEFAULT '',
  style TEXT NOT NULL DEFAULT '',
  colour TEXT NOT NULL DEFAULT '',
  material TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 1,
  published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_products_category ON products(category_id, published);

CREATE TABLE images (
  id TEXT PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  mime TEXT NOT NULL,
  width INTEGER,
  height INTEGER,
  bytes BLOB NOT NULL,
  thumb BLOB,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_images_product ON images(product_id, position);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE login_attempts (
  ip TEXT NOT NULL,
  at INTEGER NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  pay_token TEXT NOT NULL DEFAULT '',
  payment_method TEXT NOT NULL DEFAULT '',
  mpesa_phone TEXT NOT NULL DEFAULT '',
  mpesa_checkout_id TEXT NOT NULL DEFAULT '',
  mpesa_receipt TEXT NOT NULL DEFAULT '',
  payment_note TEXT NOT NULL DEFAULT '',
  payment_started_at INTEGER NOT NULL DEFAULT 0,
  last_query_at INTEGER NOT NULL DEFAULT 0,
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_orders_checkout ON orders(mpesa_checkout_id);
CREATE INDEX idx_orders_status ON orders(status, payment_started_at);

CREATE TABLE order_items (
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

CREATE TABLE order_attempts (
  ip TEXT NOT NULL,
  at INTEGER NOT NULL
);

INSERT INTO categories (name, slug, position) VALUES
  ('Enamel Bangles', 'enamel-bangles', 0),
  ('Acrylic Bangles', 'acrylic-bangles', 1),
  ('Cloisonné Wave Bangles', 'cloisonne-wave-bangles', 2),
  ('Arm Cuffs', 'arm-cuffs', 3);

INSERT INTO settings (key, value) VALUES
  ('whatsapp_number', '254105446284'),
  ('contact_email', 'austinedearan@gmail.com');
