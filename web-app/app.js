const express = require('express');
const app = express();
const port = 3000;

// Set view engine
app.set('view engine', 'ejs');
app.set('views', './views');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// In-memory data
let inventory = [
    { id: 'S001', name: 'Chicken Shawarma', price: 10.0, quantity: 50 },
    { id: 'S002', name: 'Beef Shawarma', price: 12.0, quantity: 40 },
    { id: 'D001', name: 'Coke', price: 2.0, quantity: 100 },
    { id: 'SD001', name: 'Fries', price: 3.0, quantity: 30 }
];

let orders = [];
let customers = [];

// Routes
app.get('/', (req, res) => {
    res.render('index');
});

app.get('/inventory', (req, res) => {
    res.render('inventory', { inventory });
});

app.post('/inventory/add', (req, res) => {
    const { id, name, price, quantity } = req.body;
    inventory.push({ id, name, price: parseFloat(price), quantity: parseInt(quantity) });
    res.redirect('/inventory');
});

app.get('/sales', (req, res) => {
    res.render('sales', { inventory, customers });
});

app.post('/sales/order', (req, res) => {
    const { customerId, customerName, customerContact, items } = req.body;
    // Simple order creation
    const order = {
        id: 'ORD' + (orders.length + 1),
        customer: { id: customerId, name: customerName, contact: customerContact },
        items: JSON.parse(items),
        total: 0,
        date: new Date()
    };
    // Calculate total and reduce inventory
    for (const [itemId, qty] of Object.entries(order.items)) {
        const item = inventory.find(i => i.id === itemId);
        if (item && item.quantity >= qty) {
            order.total += item.price * qty;
            item.quantity -= qty;
        }
    }
    orders.push(order);
    res.redirect('/orders');
});

app.get('/orders', (req, res) => {
    res.render('orders', { orders });
});

app.listen(port, () => {
    console.log(`Shawarma Web App listening at http://localhost:${port}`);
});