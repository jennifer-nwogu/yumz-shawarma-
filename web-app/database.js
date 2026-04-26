const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');

const file = path.join(__dirname, 'db.json');
const adapter = new JSONFile(file);

const defaultData = {
  inventory: [
    { id: 'S001', name: 'Chicken Shawarma', price: 10.0, quantity: 50 },
    { id: 'S002', name: 'Beef Shawarma', price: 12.0, quantity: 40 },
    { id: 'D001', name: 'Coke', price: 2.0, quantity: 100 },
    { id: 'SD001', name: 'Fries', price: 3.0, quantity: 30 }
  ],
  orders: []
};

const db = new Low(adapter, defaultData);


async function init() {
  await db.read();
  db.data = db.data || defaultData;
  if (!db.data.inventory || !Array.isArray(db.data.inventory)) {
    db.data.inventory = defaultData.inventory;
  }
  if (!db.data.orders || !Array.isArray(db.data.orders)) {
    db.data.orders = [];
  }
  await db.write();
}

function getInventory() {
  return db.data.inventory;
}

function addItem(item) {
  db.data.inventory.push(item);
  return db.write();
}

function getOrders() {
  return db.data.orders;
}

function createOrder(order) {
  db.data.orders.push(order);
  return db.write();
}

module.exports = {
  init,
  getInventory,
  addItem,
  getOrders,
  createOrder
};
