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
    // Create users table for authentication
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(20) PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        role VARCHAR(20) NOT NULL CHECK (role IN ('cashier', 'kitchen', 'manager')),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create inventory table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS inventory (
        id VARCHAR(10) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        quantity INTEGER NOT NULL,
        min_quantity INTEGER DEFAULT 10,
        category VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Ensure existing inventory table has the expected columns
    await pool.query(`ALTER TABLE inventory ADD COLUMN IF NOT EXISTS category VARCHAR(50)`);
    await pool.query(`ALTER TABLE inventory ADD COLUMN IF NOT EXISTS min_quantity INTEGER DEFAULT 10`);
    await pool.query(`ALTER TABLE inventory ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);

    // Create orders table with enhanced fields
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(20) PRIMARY KEY,
        customer_name VARCHAR(100),
        customer_contact VARCHAR(50),
        status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'cooking', 'ready', 'completed', 'cancelled')),
        payment_method VARCHAR(20) CHECK (payment_method IN ('cash', 'transfer')),
        payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed')),
        payment_reference VARCHAR(100),
        subtotal DECIMAL(10,2) NOT NULL,
        tax DECIMAL(10,2) DEFAULT 0,
        total DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        cashier_id VARCHAR(20),
        kitchen_id VARCHAR(20),
        notes TEXT
      )
    `);

    // Ensure existing orders table has the expected columns
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'cooking', 'ready', 'completed', 'cancelled'))`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method VARCHAR(20) CHECK (payment_method IN ('cash', 'transfer'))`);
    // Migrate: drop old payment_method check constraint and add new one allowing 'transfer'
    await pool.query(`ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check`);
    await pool.query(`ALTER TABLE orders ADD CONSTRAINT orders_payment_method_check CHECK (payment_method IN ('cash', 'transfer'))`);
    // Update any existing 'mobile_money' values to 'transfer'
    await pool.query(`UPDATE orders SET payment_method = 'transfer' WHERE payment_method = 'mobile_money'`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed'))`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_reference VARCHAR(100)`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal DECIMAL(10,2) DEFAULT 0`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS tax DECIMAL(10,2) DEFAULT 0`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS total DECIMAL(10,2) DEFAULT 0`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS cashier_id VARCHAR(20)`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS kitchen_id VARCHAR(20)`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes TEXT`);
    await pool.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_id VARCHAR(20)`);
    await pool.query(`ALTER TABLE orders ALTER COLUMN customer_id DROP NOT NULL`);

    // Create order items table for tracking individual items per order
    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id VARCHAR(20) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        inventory_id VARCHAR(10) NOT NULL REFERENCES inventory(id),
        item_name VARCHAR(100) NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create audit log table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS audit_log (
        id SERIAL PRIMARY KEY,
        action VARCHAR(100) NOT NULL,
        user_id VARCHAR(20),
        order_id VARCHAR(20),
        details JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert default admin user if no users exist
    const userResult = await pool.query('SELECT COUNT(*) FROM users');
    if (parseInt(userResult.rows[0].count) === 0) {
      // Hash the password using a simple approach (in production, use bcrypt)
      const crypto = require('crypto');
      const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex');
      
      const defaultUsers = [
        { id: 'U001', username: 'admin', password: 'admin123', full_name: 'Admin User', role: 'manager' },
        { id: 'U002', username: 'cashier', password: 'cashier123', full_name: 'Cashier User', role: 'cashier' },
        { id: 'U003', username: 'kitchen', password: 'kitchen123', full_name: 'Kitchen Staff', role: 'kitchen' }
      ];

      for (const user of defaultUsers) {
        await pool.query(
          'INSERT INTO users (id, username, password_hash, full_name, role) VALUES ($1, $2, $3, $4, $5)',
          [user.id, user.username, hashPassword(user.password), user.full_name, user.role]
        );
      }
    }

    // Insert default inventory if empty
    const invResult = await pool.query('SELECT COUNT(*) FROM inventory');
    if (parseInt(invResult.rows[0].count) === 0) {
      const defaultItems = [
        { id: 'S001', name: 'Chicken Shawarma', price: 10.0, quantity: 50, category: 'Main' },
        { id: 'S002', name: 'Beef Shawarma', price: 12.0, quantity: 40, category: 'Main' },
        { id: 'S003', name: 'Vegetarian Shawarma', price: 8.0, quantity: 30, category: 'Main' },
        { id: 'D001', name: 'Coke', price: 2.0, quantity: 100, category: 'Drink' },
        { id: 'D002', name: 'Sprite', price: 2.0, quantity: 80, category: 'Drink' },
        { id: 'SD001', name: 'Fries', price: 3.0, quantity: 30, category: 'Side' },
        { id: 'SD002', name: 'Coleslaw', price: 2.5, quantity: 25, category: 'Side' }
      ];

      for (const item of defaultItems) {
        await pool.query(
          'INSERT INTO inventory (id, name, price, quantity, category) VALUES ($1, $2, $3, $4, $5)',
          [item.id, item.name, item.price, item.quantity, item.category]
        );
      }
    }

    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Database initialization error:', err);
  }
}

async function getInventory() {
  // Fetch all inventory items with actual category and min_quantity from the database
  const result = await pool.query(
    'SELECT id, name, price, quantity, COALESCE(category, \'Other\') AS category, COALESCE(min_quantity, 10) AS min_quantity, created_at FROM inventory ORDER BY name'
  );
  return result.rows;
}

async function addItem(item) {
  await pool.query(
    'INSERT INTO inventory (id, name, price, quantity, category) VALUES ($1, $2, $3, $4, $5)',
    [item.id, item.name, item.price, item.quantity, item.category]
  );
}

async function updateInventoryQuantity(itemId, quantityChange) {
  const result = await pool.query(
    'UPDATE inventory SET quantity = quantity + $1 WHERE id = $2 RETURNING *',
    [quantityChange, itemId]
  );
  return result.rows[0];
}

let ordersTableColumns = null;
async function loadOrdersTableColumns() {
  if (!ordersTableColumns) {
    const result = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'orders'"
    );
    ordersTableColumns = result.rows.map(r => r.column_name);
  }
  return ordersTableColumns;
}

async function getOrders(status = null) {
  const columns = await loadOrdersTableColumns();
  const hasStatus = columns.includes('status');
  const hasCreatedAt = columns.includes('created_at');
  const hasDate = columns.includes('date');

  let query = 'SELECT * FROM orders';
  const params = [];

  if (status && hasStatus) {
    query += ' WHERE status = $1';
    params.push(status);
  }

  if (hasCreatedAt) {
    query += ' ORDER BY created_at DESC';
  } else if (hasDate) {
    query += ' ORDER BY date DESC';
  }

  const result = await pool.query(query, params);
  let rows = result.rows;

  if (status && !hasStatus) {
    rows = rows.filter(order => order.status === status);
  }

  return rows;
}

async function getOrderWithItems(orderId) {
  const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);
  const itemsResult = await pool.query('SELECT * FROM order_items WHERE order_id = $1', [orderId]);
  
  if (orderResult.rows.length === 0) return null;
  
  return {
    ...orderResult.rows[0],
    items: itemsResult.rows
  };
}

async function createOrder(orderData) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Create order
    const orderResult = await client.query(
      `INSERT INTO orders (id, customer_name, customer_contact, status, payment_method, subtotal, tax, total, cashier_id, customer_id, notes) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [orderData.id, orderData.customer_name, orderData.customer_contact, 'pending', orderData.payment_method, 
       orderData.subtotal, orderData.tax, orderData.total, orderData.cashier_id, orderData.customer_id || null, orderData.notes]
    );

    // Add order items
    for (const item of orderData.items) {
      await client.query(
        `INSERT INTO order_items (order_id, inventory_id, item_name, quantity, unit_price, subtotal) 
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [orderData.id, item.inventory_id, item.item_name, item.quantity, item.unit_price, item.subtotal]
      );

      // Deduct from inventory
      await client.query(
        'UPDATE inventory SET quantity = quantity - $1 WHERE id = $2',
        [item.quantity, item.inventory_id]
      );
    }

    await client.query('COMMIT');
    return orderResult.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function updateOrderStatus(orderId, newStatus) {
  const completedAt = newStatus === 'completed' ? new Date() : null;
  const result = await pool.query(
    'UPDATE orders SET status = $1, completed_at = $2 WHERE id = $3 RETURNING *',
    [newStatus, completedAt, orderId]
  );
  return result.rows[0];
}

async function updatePaymentStatus(orderId, paymentStatus, paymentMethod, paymentReference) {
  const result = await pool.query(
    'UPDATE orders SET payment_status = $1, payment_method = $2, payment_reference = $3 WHERE id = $4 RETURNING *',
    [paymentStatus, paymentMethod, paymentReference, orderId]
  );
  return result.rows[0];
}

async function getUserByUsername(username) {
  const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
  return result.rows[0] || null;
}

async function authenticateUser(username, passwordHash) {
  const user = await getUserByUsername(username);
  if (user && user.password_hash === passwordHash) {
    return { id: user.id, username: user.username, full_name: user.full_name, role: user.role };
  }
  return null;
}

async function logAction(action, userId, orderId, details) {
  await pool.query(
    'INSERT INTO audit_log (action, user_id, order_id, details) VALUES ($1, $2, $3, $4)',
    [action, userId, orderId, JSON.stringify(details)]
  );
}

// ===== INVENTORY CRUD OPERATIONS =====

/**
 * Get inventory item by ID
 * @param {string} itemId - The item ID
 * @returns {object} The inventory item or null
 */
async function getInventoryItem(itemId) {
  const result = await pool.query('SELECT * FROM inventory WHERE id = $1', [itemId]);
  return result.rows[0] || null;
}

/**
 * Update inventory item details
 * @param {string} itemId - The item ID
 * @param {object} updates - Object containing fields to update (name, price, quantity, category, min_quantity)
 * @returns {object} The updated inventory item
 */
async function updateInventoryItem(itemId, updates) {
  const allowedFields = ['name', 'price', 'quantity', 'category', 'min_quantity'];
  const fields = [];
  const values = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (allowedFields.includes(key)) {
      fields.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    throw new Error('No valid fields to update');
  }

  values.push(itemId);
  const query = `UPDATE inventory SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
  
  const result = await pool.query(query, values);
  return result.rows[0];
}

/**
 * Delete inventory item
 * @param {string} itemId - The item ID
 * @returns {boolean} True if deletion was successful
 */
async function deleteInventoryItem(itemId) {
  const result = await pool.query('DELETE FROM inventory WHERE id = $1 RETURNING id', [itemId]);
  return result.rows.length > 0;
}

/**
 * Search inventory items by name or category
 * @param {string} searchTerm - The search term
 * @returns {array} Array of matching inventory items
 */
async function searchInventory(searchTerm) {
  const result = await pool.query(
    `SELECT * FROM inventory WHERE name ILIKE $1 OR category ILIKE $1 ORDER BY name`,
    [`%${searchTerm}%`]
  );
  return result.rows;
}

/**
 * Get low stock items
 * @returns {array} Array of items with quantity <= min_quantity
 */
async function getLowStockItems() {
  const result = await pool.query(
    `SELECT * FROM inventory WHERE quantity <= COALESCE(min_quantity, 10) ORDER BY quantity ASC`
  );
  return result.rows;
}

// ===== CUSTOMER CRUD OPERATIONS =====

/**
 * Create customers table if not exists
 */
async function createCustomersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id VARCHAR(20) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      contact VARCHAR(50),
      email VARCHAR(100),
      address TEXT,
      total_orders INTEGER DEFAULT 0,
      total_spent DECIMAL(10,2) DEFAULT 0,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

/**
 * Get all customers
 * @returns {array} Array of all customers
 */
async function getCustomers() {
  await createCustomersTable();
  const result = await pool.query(
    `SELECT * FROM customers WHERE is_active = TRUE ORDER BY name`
  );
  return result.rows;
}

/**
 * Get customer by ID
 * @param {string} customerId - The customer ID
 * @returns {object} The customer or null
 */
async function getCustomer(customerId) {
  await createCustomersTable();
  const result = await pool.query('SELECT * FROM customers WHERE id = $1', [customerId]);
  return result.rows[0] || null;
}

/**
 * Create a new customer
 * @param {object} customerData - Customer data (name, contact, email, address)
 * @returns {object} The created customer
 */
async function createCustomer(customerData) {
  await createCustomersTable();
  const customerId = 'CUST' + Date.now();
  const result = await pool.query(
    `INSERT INTO customers (id, name, contact, email, address) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [customerId, customerData.name, customerData.contact, customerData.email, customerData.address]
  );
  return result.rows[0];
}

/**
 * Update customer details
 * @param {string} customerId - The customer ID
 * @param {object} updates - Customer data to update (name, contact, email, address)
 * @returns {object} The updated customer
 */
async function updateCustomer(customerId, updates) {
  await createCustomersTable();
  const allowedFields = ['name', 'contact', 'email', 'address'];
  const fields = ['updated_at = NOW()'];
  const values = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (allowedFields.includes(key)) {
      fields.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex++;
    }
  }

  values.push(customerId);
  const query = `UPDATE customers SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
  
  const result = await pool.query(query, values);
  return result.rows[0];
}

/**
 * Delete/deactivate customer
 * @param {string} customerId - The customer ID
 * @returns {boolean} True if deletion was successful
 */
async function deleteCustomer(customerId) {
  await createCustomersTable();
  const result = await pool.query(
    'UPDATE customers SET is_active = FALSE WHERE id = $1 RETURNING id',
    [customerId]
  );
  return result.rows.length > 0;
}

/**
 * Search customers by name or contact
 * @param {string} searchTerm - The search term
 * @returns {array} Array of matching customers
 */
async function searchCustomers(searchTerm) {
  await createCustomersTable();
  const result = await pool.query(
    `SELECT * FROM customers WHERE is_active = TRUE AND (name ILIKE $1 OR contact ILIKE $1) ORDER BY name`,
    [`%${searchTerm}%`]
  );
  return result.rows;
}

// ===== USER MANAGEMENT CRUD OPERATIONS =====

/**
 * Get all users
 * @returns {array} Array of all users
 */
async function getUsers() {
  const result = await pool.query(
    `SELECT id, username, full_name, role, is_active, created_at FROM users ORDER BY created_at DESC`
  );
  return result.rows;
}

/**
 * Create a new user
 * @param {object} userData - User data (username, password, full_name, role)
 * @returns {object} The created user
 */
async function createUser(userData) {
  const crypto = require('crypto');
  const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex');
  
  const userId = 'U' + Date.now();
  const result = await pool.query(
    `INSERT INTO users (id, username, password_hash, full_name, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, username, full_name, role, created_at`,
    [userId, userData.username, hashPassword(userData.password), userData.full_name, userData.role]
  );
  return result.rows[0];
}

/**
 * Update user details
 * @param {string} userId - The user ID
 * @param {object} updates - User data to update (full_name, role, is_active)
 * @returns {object} The updated user
 */
async function updateUser(userId, updates) {
  const allowedFields = ['full_name', 'role', 'is_active'];
  const fields = [];
  const values = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (allowedFields.includes(key)) {
      fields.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    throw new Error('No valid fields to update');
  }

  values.push(userId);
  const query = `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING id, username, full_name, role, is_active`;
  
  const result = await pool.query(query, values);
  return result.rows[0];
}

/**
 * Delete/deactivate user
 * @param {string} userId - The user ID
 * @returns {boolean} True if deletion was successful
 */
async function deleteUser(userId) {
  const result = await pool.query(
    'UPDATE users SET is_active = FALSE WHERE id = $1 RETURNING id',
    [userId]
  );
  return result.rows.length > 0;
}

/**
 * Update user password
 * @param {string} userId - The user ID
 * @param {string} newPassword - The new password
 * @returns {boolean} True if update was successful
 */
async function updateUserPassword(userId, newPassword) {
  const crypto = require('crypto');
  const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex');
  
  const result = await pool.query(
    'UPDATE users SET password_hash = $1 WHERE id = $2 RETURNING id',
    [hashPassword(newPassword), userId]
  );
  return result.rows.length > 0;
}

// ===== ORDER CRUD OPERATIONS (ADDITIONAL) =====

/**
 * Update order details
 * @param {string} orderId - The order ID
 * @param {object} updates - Order data to update (customer_name, customer_contact, notes)
 * @returns {object} The updated order
 */
async function updateOrder(orderId, updates) {
  const allowedFields = ['customer_name', 'customer_contact', 'notes'];
  const fields = [];
  const values = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (allowedFields.includes(key)) {
      fields.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    throw new Error('No valid fields to update');
  }

  values.push(orderId);
  const query = `UPDATE orders SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
  
  const result = await pool.query(query, values);
  return result.rows[0];
}

/**
 * Delete/cancel order
 * @param {string} orderId - The order ID
 * @returns {boolean} True if deletion was successful
 */
async function deleteOrder(orderId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Get order items to restore inventory
    const itemsResult = await client.query('SELECT inventory_id, quantity FROM order_items WHERE order_id = $1', [orderId]);
    
    // Restore inventory quantities
    for (const item of itemsResult.rows) {
      await client.query(
        'UPDATE inventory SET quantity = quantity + $1 WHERE id = $2',
        [item.quantity, item.inventory_id]
      );
    }
    
    // Delete order items
    await client.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);
    
    // Delete order
    const result = await client.query('DELETE FROM orders WHERE id = $1 RETURNING id', [orderId]);
    
    await client.query('COMMIT');
    return result.rows.length > 0;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Search orders by customer name or order ID
 * @param {string} searchTerm - The search term
 * @returns {array} Array of matching orders
 */
async function searchOrders(searchTerm) {
  const result = await pool.query(
    `SELECT * FROM orders WHERE id ILIKE $1 OR customer_name ILIKE $1 ORDER BY created_at DESC`,
    [`%${searchTerm}%`]
  );
  return result.rows;
}

/**
 * Get orders by date range
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {array} Array of orders within the date range
 */
async function getOrdersByDateRange(startDate, endDate) {
  const result = await pool.query(
    `SELECT * FROM orders WHERE created_at >= $1 AND created_at <= $2 ORDER BY created_at DESC`,
    [startDate, endDate]
  );
  return result.rows;
}

/**
 * Get total sales by period
 * @param {string} period - Period: 'today', 'week', 'month', 'year'
 * @returns {object} Sales data
 */
async function getSalesByPeriod(period) {
  let dateFilter = '';
  
  switch(period) {
    case 'today':
      dateFilter = `WHERE DATE(created_at) = DATE(NOW())`;
      break;
    case 'week':
      dateFilter = `WHERE created_at >= DATE_TRUNC('week', NOW()) AND created_at < DATE_TRUNC('week', NOW()) + INTERVAL '7 days'`;
      break;
    case 'month':
      dateFilter = `WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())`;
      break;
    case 'year':
      dateFilter = `WHERE DATE_TRUNC('year', created_at) = DATE_TRUNC('year', NOW())`;
      break;
    default:
      dateFilter = '';
  }

  const result = await pool.query(`
    SELECT 
      COUNT(*) as total_orders,
      SUM(total) as total_revenue,
      AVG(total) as avg_order_value,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders
    FROM orders
    ${dateFilter}
  `);
  
  return result.rows[0] || { total_orders: 0, total_revenue: 0, avg_order_value: 0, completed_orders: 0 };
}

async function getOrderItemCounts() {
  const result = await pool.query(
    'SELECT order_id, COUNT(*) as item_count FROM order_items GROUP BY order_id'
  );
  return result.rows;
}

module.exports = {
  init,
  // Inventory
  getInventory,
  getInventoryItem,
  addItem,
  updateInventoryItem,
  deleteInventoryItem,
  updateInventoryQuantity,
  searchInventory,
  getLowStockItems,
  getOrderItemCounts,
  // Orders
  getOrders,
  getOrderWithItems,
  createOrder,
  updateOrder,
  deleteOrder,
  updateOrderStatus,
  updatePaymentStatus,
  searchOrders,
  getOrdersByDateRange,
  getSalesByPeriod,
  // Customers
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  searchCustomers,
  // Users
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  updateUserPassword,
  getUserByUsername,
  authenticateUser,
  // Logging
  logAction
};
