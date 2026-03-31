import sqlite3
from pathlib import Path

db_path = Path('instance') / 'ecommerce.db'
conn = sqlite3.connect(str(db_path))
cur = conn.cursor()

cur.execute('DELETE FROM order_items')
cur.execute('DELETE FROM products')
conn.commit()
print('Cleared products and order_items tables')
print('Remaining products:', cur.execute('SELECT COUNT(*) FROM products').fetchone()[0])
conn.close()