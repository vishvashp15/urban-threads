import sqlite3, pathlib
path = pathlib.Path('instance') / 'ecommerce.db'
conn = sqlite3.connect(path)
c = conn.cursor()
print('products:', c.execute('SELECT COUNT(*) FROM products').fetchone()[0])
print('order_items:', c.execute('SELECT COUNT(*) FROM order_items').fetchone()[0])
conn.close()