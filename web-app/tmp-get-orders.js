const db = require('./database');

(async () => {
  try {
    const orders = await db.getOrders();
    console.log('getOrders success', orders.length);
    const pending = await db.getOrders('pending');
    console.log('getOrders pending success', pending.length);
  } catch (err) {
    console.error('getOrders failed', err.message);
    console.error(err.stack);
  } finally {
    process.exit(0);
  }
})();
