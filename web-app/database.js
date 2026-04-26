const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres', // Replace with your PostgreSQL username
  host: 'localhost',
  database: 'shawarma_db', // Replace with your database name
  password: 'admin', // Replace with your password
  port: 5432,
});

async function init() {
  try {
    // Create tables if they don't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS inventory (
        id VARCHAR(10) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        quantity INTEGER NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(20) PRIMARY KEY,
        customer_id VARCHAR(20) NOT NULL,
        customer_name VARCHAR(100) NOT NULL,
        customer_contact VARCHAR(50) NOT NULL,
        items JSONB NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert default inventory if empty
    const result = await pool.query('SELECT COUNT(*) FROM inventory');
    if (parseInt(result.rows[0].count) === 0) {
      const defaultItems = [
        { id: 'S001', name: 'Chicken Shawarma', price: 10.0, quantity: 50 },
        { id: 'S002', name: 'Beef Shawarma', price: 12.0, quantity: 40 },
        { id: 'D001', name: 'Coke', price: 2.0, quantity: 100 },
        { id: 'SD001', name: 'Fries', price: 3.0, quantity: 30 }
      ];

      for (const item of defaultItems) {
        await pool.query(
          'INSERT INTO inventory (id, name, price, quantity) VALUES ($1, $2, $3, $4)',
          [item.id, item.name, item.price, item.quantity]
        );
      }
    }

    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Database initialization error:', err);
  }
}

async function getInventory() {
  const result = await pool.query('SELECT * FROM inventory ORDER BY id');
  return result.rows;
}

async function addItem(item) {
  await pool.query(
    'INSERT INTO inventory (id, name, price, quantity) VALUES ($1, $2, $3, $4)',
    [item.id, item.name, item.price, item.quantity]
  );
}

async function getOrders() {
  const result = await pool.query('SELECT * FROM orders ORDER BY date DESC');
  return result.rows;
}

async function createOrder(order) {
  await pool.query(
    'INSERT INTO orders (id, customer_id, customer_name, customer_contact, items, total, date) VALUES ($1, $2, $3, $4, $5, $6, $7)',
    [order.id, order.customer.id, order.customer.name, order.customer.contact, JSON.stringify(order.items), order.total, order.date]
  );
}

module.exports = {
  init,
  getInventory,
  addItem,
  getOrders,
  createOrder
};
