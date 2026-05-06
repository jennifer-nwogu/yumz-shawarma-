const db = require('./database');
const { Pool } = require('pg');

(async () => {
  try {
    const result = await db.pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name='orders' ORDER BY ordinal_position");
    console.log('columns:');
    result.rows.forEach(r => console.log(r.column_name, r.data_type));
    const path = await db.pool.query('SHOW search_path');
    console.log('search_path:', path.rows[0].search_path);
    const cur = await db.pool.query('SELECT current_schema()');
    console.log('current_schema:', cur.rows[0].current_schema);
    try {
      const o = await db.getOrders();
      console.log('getOrders success', o.length);
    } catch (err) {
      console.error('getOrders failed:', err.message);
      console.error(err.stack);
    }
  } catch (err) {
    console.error('db check failed:', err);
  } finally {
    process.exit(0);
  }
})();
