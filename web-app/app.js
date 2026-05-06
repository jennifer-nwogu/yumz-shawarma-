// ===== DEPENDENCIES =====
const express = require('express');
const session = require('express-session');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const db = require('./database'); // PostgreSQL database module
const { createItem } = require('./itemFactory'); // Factory Pattern for menu items
const app = express();
const port = process.env.PORT || 3001;

// Set view engine
app.set('view engine', 'ejs');
app.set('views', './views');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

// Session configuration
app.use(session({
  secret: 'shawarma_secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Set to true if using HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// ===== AUTHENTICATION MIDDLEWARE =====
// Redirects unauthenticated users to login page
const requireLogin = (req, res, next) => {
  if (!req.session.user) {
    if (req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest' || req.accepts(['json', 'html']) === 'json') {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    return res.redirect('/login');
  }
  next();
};

// Restricts route access based on user role (cashier, kitchen, manager)
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.session.user || !roles.includes(req.session.user.role)) {
      if (req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest' || req.accepts(['json', 'html']) === 'json') {
        return res.status(403).json({ success: false, error: 'Access Denied: Insufficient Permissions' });
      }
      return res.status(403).render('error', { message: 'Access Denied: Insufficient Permissions' });
    }
    next();
  };
};

// Hash password using SHA-256 before storing or comparing
const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex');

// Welcome messages and helper functions
const WELCOME_MESSAGES = {
  general: [
    "🍗 Welcome to Yumz Shawarma - Your taste of happiness!",
    "🥙 Yumz Shawarma - Fresh, Fast, Delicious!",
    "Welcome to Yumz - Where every shawarma tells a story!",
    "🥩 Yumz Shawarma - Premium quality, affordable price!",
    "🌯 Yumz Shawarma - Kigali's #1 Shawarma spot!"
  ],
  morning: "🌅 Good morning! Start your day with Yumz Shawarma!",
  afternoon: "☀️ Good afternoon! Craving something delicious? Yumz has you covered!",
  evening: "🌙 Good evening! Dinner time = Yumz time!",
  late: "🌃 Late night hunger? Yumz Shawarma delivers!"
};

const randomChoice = (items) => items[Math.floor(Math.random() * items.length)];

const getTimeBasedWelcome = () => {
  const hour = new Date().getHours();
  if (hour < 12) return WELCOME_MESSAGES.morning;
  if (hour < 17) return WELCOME_MESSAGES.afternoon;
  if (hour < 22) return WELCOME_MESSAGES.evening;
  return WELCOME_MESSAGES.late;
};

const getUserWelcome = (username, role) => {
  const timeMsg = getTimeBasedWelcome();
  const randomMsg = randomChoice(WELCOME_MESSAGES.general);
  if (role === 'cashier') {
    return `💰 ${timeMsg} Ready to take orders, ${username}!`;
  } else if (role === 'kitchen') {
    return `👨‍🍳 ${randomMsg} Kitchen team is ready, ${username}!`;
  } else if (role === 'manager') {
    return `📊 Welcome back, Manager ${username}! Here's your Yumz dashboard.`;
  }
  return `🥙 ${randomMsg} Welcome, ${username}!`;
};

app.get('/api/welcome', (req, res) => {
  let message;
  if (req.session.user) {
    const username = req.session.user.username || req.session.user.full_name || 'Guest';
    message = getUserWelcome(username, req.session.user.role);
  } else {
    message = `${randomChoice(WELCOME_MESSAGES.general)} Please login to continue.`;
  }

  const now = new Date();
  res.json({
    message,
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }),
    date: now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  });
});

// Login routes
app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const passwordHash = hashPassword(password);
  
  try {
    const user = await db.authenticateUser(username, passwordHash);
    if (user) {
      req.session.user = user;
      // Redirect based on role
      if (user.role === 'kitchen') {
        return res.redirect('/kitchen');
      } else if (user.role === 'cashier') {
        return res.redirect('/cashier');
      } else {
        return res.redirect('/manager');
      }
    } else {
      res.render('login', { error: 'Invalid username or password' });
    }
  } catch (err) {
    console.error('Login error:', err);
    res.render('login', { error: 'Login failed. Please try again.' });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.send('Logout failed');
    }
    res.redirect('/login');
  });
});

// Home page
app.get('/', (req, res) => {
  if (req.session.user) {
    if (req.session.user.role === 'kitchen') {
      return res.redirect('/kitchen');
    } else if (req.session.user.role === 'cashier') {
      return res.redirect('/cashier');
    } else {
      return res.redirect('/manager');
    }
  }
  res.redirect('/login');
});

// CASHIER ROUTES
app.get('/cashier', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  const inventory = await db.getInventory();
  res.render('cashier/dashboard', { user: req.session.user, inventory });
});

app.get('/cashier/new-order', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  const inventory = await db.getInventory();
  res.render('cashier/new-order', { user: req.session.user, inventory });
});

app.post('/cashier/create-order', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    const { customerName, customerContact, orderType, deliveryAddress, items, subtotal, tax, total } = req.body;
    const parsedItems = JSON.parse(items);
    
    // Generate a unique order ID using current timestamp
    const orderId = 'ORD' + Date.now();
    
    const notes = `Type: ${orderType || 'pickup'}${deliveryAddress ? ` | Address: ${deliveryAddress}` : ''}`;
    
    const orderData = {
      id: orderId,
      customer_name: customerName || 'Walk-in Customer',
      customer_contact: customerContact || '',
      items: parsedItems,
      subtotal: parseFloat(subtotal),
      tax: parseFloat(tax),
      total: parseFloat(total),
      payment_method: null,
      cashier_id: req.session.user.id,
      notes
    };

    await db.createOrder(orderData);
    await db.logAction('ORDER_CREATED', req.session.user.id, orderId, { total, items: parsedItems.length, orderType });
    
    res.json({ success: true, orderId });
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

app.get('/cashier/payment/:orderId', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    const order = await db.getOrderWithItems(req.params.orderId);
    if (!order) {
      return res.status(404).render('error', { message: 'Order not found' });
    }
    res.render('cashier/payment', { user: req.session.user, order });
  } catch (err) {
    res.status(500).render('error', { message: 'Error loading payment page' });
  }
});

app.post('/cashier/process-payment', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    const { orderId, paymentMethod, paymentReference } = req.body;
    
    await db.updatePaymentStatus(orderId, 'completed', paymentMethod, paymentReference || null);
    await db.logAction('PAYMENT_PROCESSED', req.session.user.id, orderId, { paymentMethod, paymentReference });
    
    res.json({ success: true, orderId });
  } catch (err) {
    console.error('Payment error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

app.get('/cashier/receipt/:orderId', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    const order = await db.getOrderWithItems(req.params.orderId);
    if (!order) {
      return res.status(404).render('error', { message: 'Order not found' });
    }
    res.render('cashier/receipt', { user: req.session.user, order });
  } catch (err) {
    res.status(500).render('error', { message: 'Error loading receipt' });
  }
});

app.get('/cashier/orders', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    const orders = await db.getOrders();
    res.render('cashier/orders', { user: req.session.user, orders });
  } catch (err) {
    res.status(500).render('error', { message: 'Error loading orders' });
  }
});

// ===== KITCHEN ROUTES =====
// Kitchen staff view: shows orders grouped by status (pending, cooking, ready)
app.get('/kitchen', requireLogin, requireRole(['kitchen', 'manager']), async (req, res) => {
  try {
    console.log('Kitchen route: fetching orders...');
    const pendingOrders = await db.getOrders('pending');
    console.log('Kitchen route: got pending orders:', pendingOrders.length);
    const cookingOrders = await db.getOrders('cooking');
    const readyOrders = await db.getOrders('ready');
    
    res.render('kitchen/dashboard', {
      user: req.session.user,
      pending: pendingOrders,
      cooking: cookingOrders,
      ready: readyOrders
    });
  } catch (err) {
    console.error('Kitchen display error:', err.message);
    console.error('Kitchen display full error:', err);
    res.status(500).send(`<h1>Kitchen Error</h1><p>${err.message}</p><pre>${err.stack}</pre>`);
  }
});

app.post('/kitchen/update-status', requireLogin, requireRole(['kitchen', 'manager']), async (req, res) => {
  try {
    const { orderId, status } = req.body;
    const validStatuses = ['cooking', 'ready', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid order status' });
    }

    const updatedOrder = await db.updateOrderStatus(orderId, status);
    if (!updatedOrder) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    await db.logAction('ORDER_STATUS_UPDATED', req.session.user.id, orderId, { status });
    res.json({ success: true, order: updatedOrder });
  } catch (err) {
    console.error('Kitchen status update error:', err);
    res.status(500).json({ success: false, error: 'Server error updating order status' });
  }
});

// ===== MANAGER ROUTES =====
// Manager dashboard: shows summary stats (revenue, orders, low stock)
app.get('/manager', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    console.log('Manager route: fetching data...');
    const orders = await db.getOrders();
    console.log('Manager route: got orders:', orders.length);
    const inventory = await db.getInventory();
    console.log('Manager route: got inventory:', inventory.length);
    
    // Calculate summary
    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const totalRevenue = orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + parseFloat(o.total), 0);
    const lowStockItems = inventory.filter(i => i.quantity <= (i.min_quantity || 10));
    
    res.render('manager/dashboard', {
      user: req.session.user,
      totalOrders,
      completedOrders,
      totalRevenue,
      lowStockItems,
      inventory
    });
  } catch (err) {
    console.error('Manager dashboard error:', err.message);
    console.error('Manager dashboard full error:', err);
    res.status(500).send(`<h1>Manager Error</h1><p>${err.message}</p><pre>${err.stack}</pre>`);
  }
});

app.get('/manager/inventory', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const inventory = await db.getInventory();
    res.render('manager/inventory', { user: req.session.user, inventory });
  } catch (err) {
    res.status(500).render('error', { message: 'Error loading inventory' });
  }
});

app.post('/manager/add-inventory-item', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const { id, name, price, quantity, category } = req.body;
    // Use Factory Pattern to create the correct item type before saving
    const newItem = createItem(category, { id, name, price: parseFloat(price), quantity: parseInt(quantity) });
    await db.addItem(newItem);
    await db.logAction('INVENTORY_ITEM_ADDED', req.session.user.id, null, { id, name, quantity });
    res.redirect('/manager/inventory');
  } catch (err) {
    console.error('Add item error:', err);
    res.status(400).render('error', { message: 'Failed to add item: ' + err.message });
  }
});

app.get('/manager/reports', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const orders = await db.getOrders();
    const itemCounts = await db.getOrderItemCounts();
    const itemCountMap = {};
    itemCounts.forEach(r => { itemCountMap[r.order_id] = parseInt(r.item_count); });
    const ordersWithCounts = orders.map(o => ({ ...o, item_count: itemCountMap[o.id] || 0 }));
    
    // Calculate report metrics
    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.status === 'completed');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + parseFloat(o.total), 0);
    const avgOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;
    const paymentMethods = {};
    
    completedOrders.forEach(o => {
      paymentMethods[o.payment_method || 'unknown'] = (paymentMethods[o.payment_method || 'unknown'] || 0) + 1;
    });
    
    res.render('manager/reports', {
      user: req.session.user,
      totalOrders,
      completedOrders: completedOrders.length,
      totalRevenue,
      avgOrderValue,
      paymentMethods,
      orders: ordersWithCounts
    });
  } catch (err) {
    res.status(500).render('error', { message: 'Error loading reports' });
  }
});

// ===== INVENTORY MANAGEMENT ROUTES =====
// API for inventory check
app.get('/api/inventory/:itemId', requireLogin, async (req, res) => {
  try {
    const item = await db.getInventoryItem(req.params.itemId);
    if (item) {
      res.json({ success: true, item });
    } else {
      res.status(404).json({ success: false, error: 'Item not found' });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update inventory item
app.post('/manager/update-inventory-item/:itemId', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const { name, price, quantity, category, min_quantity } = req.body;
    const updates = {
      name,
      price: parseFloat(price),
      quantity: parseInt(quantity),
      category,
      // Only include min_quantity if it was provided and is a valid number
      ...(min_quantity ? { min_quantity: parseInt(min_quantity) } : {})
    };
    
    const updatedItem = await db.updateInventoryItem(req.params.itemId, updates);
    await db.logAction('INVENTORY_ITEM_UPDATED', req.session.user.id, null, { itemId: req.params.itemId, updates });
    
    if (req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest') {
      res.json({ success: true, item: updatedItem });
    } else {
      res.redirect('/manager/inventory');
    }
  } catch (err) {
    console.error('Update item error:', err);
    if (req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest') {
      res.status(400).json({ success: false, error: err.message });
    } else {
      res.status(400).render('error', { message: 'Failed to update item: ' + err.message });
    }
  }
});

// Delete inventory item
app.post('/manager/delete-inventory-item/:itemId', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    await db.deleteInventoryItem(req.params.itemId);
    await db.logAction('INVENTORY_ITEM_DELETED', req.session.user.id, null, { itemId: req.params.itemId });
    
    if (req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest') {
      res.json({ success: true });
    } else {
      res.redirect('/manager/inventory');
    }
  } catch (err) {
    console.error('Delete item error:', err);
    if (req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest') {
      res.status(400).json({ success: false, error: err.message });
    } else {
      res.status(400).render('error', { message: 'Failed to delete item: ' + err.message });
    }
  }
});

// Get low stock items
app.get('/api/inventory/low-stock', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const lowStockItems = await db.getLowStockItems();
    res.json({ success: true, items: lowStockItems });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ===== SEARCH ROUTES =====

// Search inventory
app.get('/search/inventory', requireLogin, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length === 0) {
      return res.json({ success: false, error: 'Search term is required' });
    }
    
    const results = await db.searchInventory(q);
    res.json({ success: true, results });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Search orders
app.get('/search/orders', requireLogin, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length === 0) {
      return res.json({ success: false, error: 'Search term is required' });
    }
    
    const results = await db.searchOrders(q);
    res.json({ success: true, results });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Search customers
app.get('/search/customers', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length === 0) {
      return res.json({ success: false, error: 'Search term is required' });
    }
    
    const results = await db.searchCustomers(q);
    res.json({ success: true, results });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ===== CUSTOMER MANAGEMENT ROUTES =====

// Get all customers
app.get('/manager/customers', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const customers = await db.getCustomers();
    res.render('manager/customers', { user: req.session.user, customers });
  } catch (err) {
    res.status(500).render('error', { message: 'Error loading customers: ' + err.message });
  }
});

// Create customer
app.post('/api/customers', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    const { name, contact, email, address } = req.body;
    
    // Input validation
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Customer name is required' });
    }
    
    const customer = await db.createCustomer({ name, contact, email, address });
    await db.logAction('CUSTOMER_CREATED', req.session.user.id, null, { customerId: customer.id, name });
    
    res.json({ success: true, customer });
  } catch (err) {
    console.error('Create customer error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

// Get customer by ID
app.get('/api/customers/:customerId', requireLogin, async (req, res) => {
  try {
    const customer = await db.getCustomer(req.params.customerId);
    if (customer) {
      res.json({ success: true, customer });
    } else {
      res.status(404).json({ success: false, error: 'Customer not found' });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update customer
app.put('/api/customers/:customerId', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    const { name, contact, email, address } = req.body;
    const updates = { name, contact, email, address };
    
    const customer = await db.updateCustomer(req.params.customerId, updates);
    await db.logAction('CUSTOMER_UPDATED', req.session.user.id, null, { customerId: req.params.customerId });
    
    res.json({ success: true, customer });
  } catch (err) {
    console.error('Update customer error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

// Delete customer
app.delete('/api/customers/:customerId', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    await db.deleteCustomer(req.params.customerId);
    await db.logAction('CUSTOMER_DELETED', req.session.user.id, null, { customerId: req.params.customerId });
    
    res.json({ success: true });
  } catch (err) {
    console.error('Delete customer error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

// ===== USER MANAGEMENT ROUTES =====

// Get all users (manager only)
app.get('/manager/users', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const users = await db.getUsers();
    res.render('manager/users', { user: req.session.user, users });
  } catch (err) {
    res.status(500).render('error', { message: 'Error loading users: ' + err.message });
  }
});

// Create user
app.post('/api/users', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const { username, password, full_name, role } = req.body;
    
    // Input validation
    if (!username || username.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Username is required' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
    }
    if (!['cashier', 'kitchen', 'manager'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' });
    }
    
    const user = await db.createUser({ username, password, full_name, role });
    await db.logAction('USER_CREATED', req.session.user.id, null, { userId: user.id, username });
    
    res.json({ success: true, user });
  } catch (err) {
    console.error('Create user error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

// Update user
app.put('/api/users/:userId', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const { full_name, role, is_active } = req.body;
    const updates = { full_name, role, is_active };
    
    const user = await db.updateUser(req.params.userId, updates);
    await db.logAction('USER_UPDATED', req.session.user.id, null, { userId: req.params.userId });
    
    res.json({ success: true, user });
  } catch (err) {
    console.error('Update user error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

// Delete user (deactivate)
app.delete('/api/users/:userId', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    // Prevent self-deletion
    if (req.params.userId === req.session.user.id) {
      return res.status(400).json({ success: false, error: 'Cannot delete your own account' });
    }
    
    await db.deleteUser(req.params.userId);
    await db.logAction('USER_DELETED', req.session.user.id, null, { userId: req.params.userId });
    
    res.json({ success: true });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

// Update user password
app.post('/api/users/:userId/change-password', requireLogin, async (req, res) => {
  try {
    const { newPassword, confirmPassword } = req.body;
    
    // Validate that user can only change their own password (or is manager)
    if (req.params.userId !== req.session.user.id && req.session.user.role !== 'manager') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }
    
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
    }
    
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Passwords do not match' });
    }
    
    await db.updateUserPassword(req.params.userId, newPassword);
    await db.logAction('USER_PASSWORD_CHANGED', req.session.user.id, null, { userId: req.params.userId });
    
    res.json({ success: true });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

// ===== ORDER MANAGEMENT ROUTES (ENHANCEMENTS) =====

// Get orders by date range
app.get('/api/orders/by-date-range', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res.status(400).json({ success: false, error: 'Start and end dates are required' });
    }
    
    const orders = await db.getOrdersByDateRange(new Date(startDate), new Date(endDate));
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get sales report by period
app.get('/api/sales/by-period', requireLogin, requireRole(['manager']), async (req, res) => {
  try {
    const { period } = req.query;
    if (!period) {
      return res.status(400).json({ success: false, error: 'Period is required' });
    }
    
    const salesData = await db.getSalesByPeriod(period);
    res.json({ success: true, data: salesData });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update order (customer details)
app.put('/api/orders/:orderId', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    const { customer_name, customer_contact, notes } = req.body;
    const updates = { customer_name, customer_contact, notes };
    
    const order = await db.updateOrder(req.params.orderId, updates);
    await db.logAction('ORDER_UPDATED', req.session.user.id, req.params.orderId, { updates });
    
    res.json({ success: true, order });
  } catch (err) {
    console.error('Update order error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

// Cancel/delete order
app.delete('/api/orders/:orderId', requireLogin, requireRole(['cashier', 'manager']), async (req, res) => {
  try {
    // Get order first to check status
    const order = await db.getOrderWithItems(req.params.orderId);
    
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    
    // Only allow deletion of pending orders
    if (order.status !== 'pending') {
      return res.status(400).json({ success: false, error: 'Can only cancel pending orders' });
    }
    
    await db.deleteOrder(req.params.orderId);
    await db.logAction('ORDER_CANCELLED', req.session.user.id, req.params.orderId, {});
    
    res.json({ success: true });
  } catch (err) {
    console.error('Cancel order error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
});

// ===== SERVER STARTUP =====
// Initialize database tables then start the Express server
async function start() {
  await db.init();
  app.listen(port, () => {
    console.log(`Yumz Shawarma Web App listening at http://localhost:${port}`);
    console.log('Default Users:');
    console.log('  Manager - username: admin, password: admin123');
    console.log('  Cashier - username: cashier, password: cashier123');
    console.log('  Kitchen - username: kitchen, password: kitchen123');
  });
}

start();