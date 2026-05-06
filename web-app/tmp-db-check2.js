const { Pool } = require('pg');
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'shawarma_db',
  password: 'admin',
  port: 5432,
});

(async () => {
  try {
    const schema = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name='orders' ORDER BY ordinal_position");
    console.log('columns:');
    schema.rows.forEach(r => console.log(r.column_name, r.data_type));
    const searchPath = await pool.query('SHOW search_path');
    console.log('search_path:', searchPath.rows[0].search_path);
    const currentSchema = await pool.query('SELECT current_schema()');
    console.log('current_schema:', currentSchema.rows[0].current_schema);
    try {
      const orders = await pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 1');
      console.log('orders count', orders.rowCount);
    } catch (err) {
      console.error('orders query error', err.message);
      console.error(err.stack);
    }
  } catch (err) {
    console.error('db check failed', err.message);
    console.error(err.stack);
  } finally {
    await pool.end();
    process.exit(0);
  }
})();
