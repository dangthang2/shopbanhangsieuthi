// src/database.ts
import SQLite, { SQLiteDatabase } from "react-native-sqlite-storage";

SQLite.enablePromise(true);

// ============================
// KẾT NỐI DATABASE
// ============================
export const getDBConnection = async (): Promise<SQLiteDatabase> => {
  try {
    const db = await SQLite.openDatabase({
      name: "shop.db",
      location: "default",
    });
    return db;
  } catch (error) {
    console.error("❌ Không thể mở DB:", error);
    throw error;
  }
};

// ============================
// TẠO BẢNG (MIGRATION)
// ============================
export const createTables = async (db: SQLiteDatabase): Promise<void> => {
  try {
    // users
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL
      )
    `);

    // categories
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      )
    `);

    // products
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        description TEXT DEFAULT '',
        imageUri TEXT DEFAULT '',
        categoryId INTEGER,
        quantity INTEGER DEFAULT 0,
        FOREIGN KEY (categoryId) REFERENCES categories(id)
      )
    `);

    // ✅ thêm cột quantity nếu DB cũ chưa có
    await db.executeSql(`
      ALTER TABLE products ADD COLUMN quantity INTEGER DEFAULT 0
    `).catch(() => {
      // Nếu đã có cột thì bỏ qua
    });

    // orders
   // database.ts - trong createTables()
await db.executeSql(`
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customerName TEXT,
  address TEXT,
  phone TEXT,
  productId INTEGER,
  userId INTEGER,
  quantity INTEGER DEFAULT 1, -- ✅ thêm
  createdAt TEXT,
  status TEXT DEFAULT 'Chờ xử lý',
  FOREIGN KEY (productId) REFERENCES products(id),
  FOREIGN KEY (userId) REFERENCES users(id)
)
`);


    // comments
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        productId INTEGER NOT NULL,
        username TEXT NOT NULL,
        content TEXT NOT NULL,
        reply TEXT DEFAULT '',
        createdAt TEXT,
        FOREIGN KEY (productId) REFERENCES products(id)
      )
    `);



    console.log("✅ Tạo bảng / migration thành công");
  } catch (error) {
    console.error("❌ Tạo bảng thất bại:", error);
    throw error;
  }
};

// ============================
// TYPES
// ============================
export type User = {
  id: number;
  username: string;
  password: string;
  role: "admin" | "user";
};

export type Category = {
  id: number;
  name: string;
};

export type Product = {
  id: number;
  name: string;
  price: number;
  description: string;
  imageUri: string;
  categoryId: number | null;
  quantity: number;
};
export type Order = {
  id: number;
  customerName: string;
  address: string;
  phone: string;
  productId: number;
  userId?: number | null;
  quantity: number; // ✅ thêm
  createdAt: string;
  status: string;
};



export type OrderWithDetails = Order & {
  productName?: string | null;
  username?: string | null;
  price?: number | null;
  imageUri?: string | null; // ảnh sản phẩm
  quantity?: number | null;  // số lượng sản phẩm
};



export type Comment = {
  id: number;
  productId: number;
  username: string;
  content: string;
  reply?: string | null;
  createdAt: string;
};

// ============================
// USERS CRUD
// ============================
export const insertUser = async (
  db: SQLiteDatabase,
  username: string,
  password: string,
  role: "admin" | "user"
) => {
  await db.executeSql(
    `INSERT INTO users (username, password, role) VALUES (?, ?, ?)`,
    [username, password, role]
  );
};

export const getUser = async (
  db: SQLiteDatabase,
  username: string,
  password: string
): Promise<User | null> => {
  const [results] = await db.executeSql(
    `SELECT * FROM users WHERE username = ? AND password = ? LIMIT 1`,
    [username, password]
  );
  return results.rows.length > 0 ? (results.rows.item(0) as User) : null;
};

export const getAllUsers = async (db: SQLiteDatabase): Promise<User[]> => {
  const [results] = await db.executeSql(`SELECT * FROM users`);
  const users: User[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    users.push(results.rows.item(i) as User);
  }
  return users;
};

export const updateUser = async (
  db: SQLiteDatabase,
  id: number,
  username: string,
  password: string,
  role: "admin" | "user"
) => {
  await db.executeSql(
    `UPDATE users SET username = ?, password = ?, role = ? WHERE id = ?`,
    [username, password, role, id]
  );
};

export const deleteUser = async (db: SQLiteDatabase, id: number) => {
  await db.executeSql(`DELETE FROM users WHERE id = ?`, [id]);
};

// ============================
// CATEGORIES CRUD
// ============================
export const insertCategory = async (db: SQLiteDatabase, name: string) => {
  await db.executeSql(`INSERT INTO categories (name) VALUES (?)`, [name]);
};

export const getAllCategories = async (
  db: SQLiteDatabase
): Promise<Category[]> => {
  const [results] = await db.executeSql(`SELECT * FROM categories`);
  const categories: Category[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    categories.push(results.rows.item(i) as Category);
  }
  return categories;
};

export const updateCategory = async (
  db: SQLiteDatabase,
  id: number,
  name: string
) => {
  await db.executeSql(`UPDATE categories SET name = ? WHERE id = ?`, [
    name,
    id,
  ]);
};

export const deleteCategory = async (db: SQLiteDatabase, id: number) => {
  await db.executeSql(
    `UPDATE products SET categoryId = NULL WHERE categoryId = ?`,
    [id]
  );
  await db.executeSql(`DELETE FROM categories WHERE id = ?`, [id]);
};

// ============================
// PRODUCTS CRUD
// ============================
export const insertProduct = async (
  db: SQLiteDatabase,
  name: string,
  price: number,
  description = "",
  imageUri = "",
  categoryId: number | null = null,
  quantity = 0
) => {
  await db.executeSql(
    `INSERT INTO products (name, price, description, imageUri, categoryId, quantity) VALUES (?, ?, ?, ?, ?, ?)`,
    [name, price, description, imageUri, categoryId, quantity]
  );
};

export const updateProduct = async (
  db: SQLiteDatabase,
  id: number,
  name: string,
  price: number,
  description = "",
  imageUri = "",
  categoryId: number | null = null,
  quantity = 0
) => {
  await db.executeSql(
    `UPDATE products SET name = ?, price = ?, description = ?, imageUri = ?, categoryId = ?, quantity = ? WHERE id = ?`,
    [name, price, description, imageUri, categoryId, quantity, id]
  );
};

export const updateProductQuantity = async (
  db: SQLiteDatabase,
  id: number,
  newQty: number
) => {
  await db.executeSql(`UPDATE products SET quantity = ? WHERE id = ?`, [
    newQty,
    id,
  ]);
};

export const reduceProductQuantity = async (
  db: SQLiteDatabase,
  productId: number
): Promise<boolean> => {
  const [results] = await db.executeSql(
    "SELECT quantity FROM products WHERE id = ?",
    [productId]
  );

  if (results.rows.length === 0) return false;

  const qty = results.rows.item(0).quantity;

  if (qty > 0) {
    await db.executeSql(
      "UPDATE products SET quantity = quantity - 1 WHERE id = ?",
      [productId]
    );
    return true;
  }
  return false;
};

export const deleteProduct = async (db: SQLiteDatabase, id: number) => {
  await db.executeSql(`DELETE FROM products WHERE id = ?`, [id]);
};

export const getAllProducts = async (db: SQLiteDatabase): Promise<Product[]> => {
  const [results] = await db.executeSql(`SELECT * FROM products`);
  const products: Product[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    products.push(results.rows.item(i) as Product);
  }
  return products;
};

export const getProductById = async (
  db: SQLiteDatabase,
  id: number
): Promise<Product | null> => {
  const [results] = await db.executeSql(
    `SELECT * FROM products WHERE id = ? LIMIT 1`,
    [id]
  );
  return results.rows.length > 0 ? (results.rows.item(0) as Product) : null;
};

export const getProductsByCategory = async (
  db: SQLiteDatabase,
  categoryId: number
): Promise<Product[]> => {
  const [results] = await db.executeSql(
    `SELECT * FROM products WHERE categoryId = ?`,
    [categoryId]
  );
  const products: Product[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    products.push(results.rows.item(i) as Product);
  }
  return products;
};

export const searchProducts = async (
  db: SQLiteDatabase,
  keyword: string
): Promise<Product[]> => {
  const [results] = await db.executeSql(
    `SELECT * FROM products WHERE name LIKE ?`,
    [`%${keyword}%`]
  );
  const products: Product[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    products.push(results.rows.item(i) as Product);
  }
  return products;
};

// ============================
// ORDERS CRUD
// ============================
export const addOrder = async (
  db: SQLiteDatabase,
  order: Omit<Order, "id" | "createdAt">
) => {
  await db.executeSql(
    `INSERT INTO orders (customerName, address, phone, productId, userId, quantity, createdAt, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      order.customerName,
      order.address,
      order.phone,
      order.productId,
      order.userId ?? null,
      order.quantity ?? 1, // ✅ lưu quantity
      new Date().toISOString(),
      order.status ?? "Chờ xử lý",
    ]
  );
};



export const getAllOrders = async (db: SQLiteDatabase): Promise<Order[]> => {
  const [results] = await db.executeSql(
    `SELECT * FROM orders ORDER BY createdAt DESC`
  );
  const orders: Order[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    orders.push(results.rows.item(i) as Order);
  }
  return orders;
};

export const getOrdersByUser = async (
  db: SQLiteDatabase,
  userId: number
): Promise<Order[]> => {
  const [results] = await db.executeSql(
    `SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC`,
    [userId]
  );
  const orders: Order[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    orders.push(results.rows.item(i) as Order);
  }
  return orders;
};

export const getOrdersWithDetailsByUser = async (
  db: SQLiteDatabase,
  userId: number
): Promise<OrderWithDetails[]> => {
  const [results] = await db.executeSql(
    `
    SELECT o.*, p.name AS productName, p.price AS price, p.imageUri AS imageUri
    FROM orders o
    LEFT JOIN products p ON o.productId = p.id
    WHERE o.userId = ?
    ORDER BY o.createdAt DESC
    `,
    [userId]
  );
  const arr: OrderWithDetails[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    arr.push(results.rows.item(i) as OrderWithDetails);
  }
  return arr;
};

export const getAllOrdersWithDetails = async (
  db: SQLiteDatabase
): Promise<OrderWithDetails[]> => {
  const [results] = await db.executeSql(`
    SELECT o.*, p.name as productName, p.price as price, p.imageUri, u.username as username
    FROM orders o
    LEFT JOIN products p ON o.productId = p.id
    LEFT JOIN users u ON o.userId = u.id
    ORDER BY o.createdAt DESC
  `);
  const arr: OrderWithDetails[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    arr.push(results.rows.item(i) as OrderWithDetails);
  }
  return arr;
};

export const updateOrderStatus = async (
  db: SQLiteDatabase,
  id: number,
  status: string
) => {
  await db.executeSql(`UPDATE orders SET status = ? WHERE id = ?`, [
    status,
    id,
  ]);
};

export const deleteOrder = async (db: SQLiteDatabase, id: number) => {
  await db.executeSql(`DELETE FROM orders WHERE id = ?`, [id]);
};

// ============================
// COMMENTS CRUD
// ============================
export const addComment = async (
  db: SQLiteDatabase,
  productId: number,
  username: string,
  content: string
) => {
  await db.executeSql(
    `INSERT INTO comments (productId, username, content, createdAt) VALUES (?, ?, ?, ?)`,
    [productId, username, content, new Date().toISOString()]
  );
};

export const getCommentsByProduct = async (
  db: SQLiteDatabase,
  productId: number
): Promise<Comment[]> => {
  const [results] = await db.executeSql(
    `SELECT * FROM comments WHERE productId = ? ORDER BY id DESC`,
    [productId]
  );
  const arr: Comment[] = [];
  for (let i = 0; i < results.rows.length; i++) {
    arr.push(results.rows.item(i) as Comment);
  }
  return arr;
};

export const replyComment = async (
  db: SQLiteDatabase,
  id: number,
  reply: string
) => {
  await db.executeSql(`UPDATE comments SET reply = ? WHERE id = ?`, [
    reply,
    id,
  ]);
};
// database.ts

// hủy đơn và trả lại số lượng
export const cancelOrderAndRestoreProduct = async (
  db: SQLiteDatabase,
  orderId: number
): Promise<void> => {
  const [results] = await db.executeSql(`SELECT * FROM orders WHERE id = ?`, [orderId]);

  if (results.rows.length === 0) throw new Error("Đơn hàng không tồn tại");

  const order = results.rows.item(0) as Order;

  if (order.status !== "Chờ xử lý") throw new Error("Đơn hàng đã xử lý");

  // ✅ Trả lại số lượng theo quantity thực
  await db.executeSql(
    `UPDATE products SET quantity = quantity + ? WHERE id = ?`,
    [order.quantity, order.productId]
  );

  await updateOrderStatus(db, orderId, "Đã hủy");
};


// thêm hàm giảm số lượng khi đặt đơn
export const reduceProductQuantityByOrder = async (
  db: SQLiteDatabase,
  productId: number,
  amount: number = 1
): Promise<boolean> => {
  const [results] = await db.executeSql(
    "SELECT quantity FROM products WHERE id = ?",
    [productId]
  );
  if (results.rows.length === 0) return false;

  const qty = results.rows.item(0).quantity;
  if (qty >= amount) {
    await db.executeSql(
      "UPDATE products SET quantity = quantity - ? WHERE id = ?",
      [amount, productId]
    );
    return true;
  }
  return false;
};
// LẤY SỐ LƯỢNG SẢN PHẨM
// ============================
export const getProductQuantity = async (
  db: SQLiteDatabase,
  productId: number
): Promise<number> => {
  try {
    const [results] = await db.executeSql(
      `SELECT quantity FROM products WHERE id = ? LIMIT 1`,
      [productId]
    );

    if (results.rows.length === 0) return 0;

    return results.rows.item(0).quantity;
  } catch (error) {
    console.error("❌ Lỗi lấy số lượng sản phẩm:", error);
    return 0
  }
};
export const getOrderStatsByDate = async (
  db: SQLiteDatabase,
  date: string
): Promise<{ totalOrders: number; totalAmount: number }> => {
  try {
    const query = `
      SELECT COUNT(*) as totalOrders, 
             IFNULL(SUM(totalAmount), 0) as totalAmount
      FROM orders
      WHERE DATE(createdAt) = DATE(?)
    `;
    const results = await db.executeSql(query, [date]);

    if (results[0].rows.length > 0) {
      const row = results[0].rows.item(0);
      return {
        totalOrders: row.totalOrders,
        totalAmount: row.totalAmount,
      };
    }
    return { totalOrders: 0, totalAmount: 0 };
  } catch (error) {
    console.error("Error in getOrderStatsByDate:", error);
    return { totalOrders: 0, totalAmount: 0 };
  }
};


export const deleteComment = async (db: SQLiteDatabase, id: number) => {
  await db.executeSql(`DELETE FROM comments WHERE id = ?`, [id]);
};
