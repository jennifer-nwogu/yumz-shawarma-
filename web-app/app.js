const express = require('express');
const db = require('./database');
const app = express();
const port = process.env.PORT || 3001;

// Set view engine
app.set('view engine', 'ejs');
app.set('views', './views');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.render('index');
});

app.get('/inventory', (req, res) => {
    const inventory = db.getInventory();
    res.render('inventory', { inventory });
});

app.post('/inventory/add', async (req, res) => {
    const { id, name, price, quantity } = req.body;
    await db.addItem({ id, name, price: parseFloat(price), quantity: parseInt(quantity) });
    res.redirect('/inventory');
});

app.get('/sales', (req, res) => {
    const inventory = db.getInventory();
    res.render('sales', { inventory });
});

app.post('/sales/order', async (req, res) => {
    const { customerId, customerName, customerContact, items } = req.body;
    const orderItems = JSON.parse(items);
    const inventory = db.getInventory();
    const order = {
        id: 'ORD' + (db.getOrders().length + 1),
        customer: { id: customerId, name: customerName, contact: customerContact },
        items: orderItems,
        total: 0,
        date: new Date().toISOString()
    };

    for (const [itemId, qty] of Object.entries(orderItems)) {
        const item = inventory.find(i => i.id === itemId);
        if (item && item.quantity >= qty) {
            order.total += item.price * qty;
            item.quantity -= qty;
        }
    }

    await db.createOrder(order);
    res.redirect('/orders');
});

app.get('/orders', (req, res) => {
    const orders = db.getOrders();
    res.render('orders', { orders });
});

async function start() {
    await db.init();
    app.listen(port, () => {
        console.log(`Shawarma Web App listening at http://localhost:${port}`);
    });
}

start();