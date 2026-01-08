const db = require('../config/db');
const bcrypt = require('bcryptjs');

async function run() {
    // create tables if not exist
    const queries = [
        `CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(100) UNIQUE,
            password VARCHAR(255),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB;`,

        `CREATE TABLE IF NOT EXISTS bukus (
            id INT AUTO_INCREMENT PRIMARY KEY,
            judul VARCHAR(255),
            penulis VARCHAR(255),
            tahun VARCHAR(20),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB;`,

        `CREATE TABLE IF NOT EXISTS orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            buku_id INT,
            created_at DATETIME,
            status VARCHAR(50),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
            FOREIGN KEY (buku_id) REFERENCES bukus(id) ON DELETE SET NULL
        ) ENGINE=InnoDB;`
    ];

    for (const q of queries) {
        await new Promise((res, rej) => db.query(q, (err) => err ? rej(err) : res()));
    }

    // ensure columns for price and stock exist
    const alterQueries = [
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'user';",
        "ALTER TABLE bukus ADD COLUMN IF NOT EXISTS price DECIMAL(10,2) DEFAULT 0;",
        "ALTER TABLE bukus ADD COLUMN IF NOT EXISTS stock INT DEFAULT 0;",
        "ALTER TABLE bukus ADD COLUMN IF NOT EXISTS image VARCHAR(255) DEFAULT NULL;",
        "ALTER TABLE bukus ADD COLUMN IF NOT EXISTS is_promo TINYINT(1) DEFAULT 0;"
    ];
    for (const q of alterQueries) {
        try {
            await new Promise((res, rej) => db.query(q, (err) => err ? rej(err) : res()));
        } catch (e) {
            // ignore alter errors
        }
    }

    // insert sample books if table empty
    const count = await new Promise((res, rej) => db.query('SELECT COUNT(*) as c FROM bukus', (err, r) => err ? rej(err) : res(r[0].c)));
    if (count === 0) {
        const sample = [
            ['Atomic Habits', 'James Clear', '2018', 120000.00, 10],
            ['Rich Dad Poor Dad', 'Robert Kiyosaki', '1997', 90000.00, 8],
            ['Clean Code', 'Robert C. Martin', '2008', 150000.00, 5],
            ['Laravel untuk Pemula', 'Anonim', '2020', 80000.00, 12],
            ['Node.js Mastery', 'John Doe', '2021', 100000.00, 7],
            ['Design Patterns', 'Gamma et al.', '1994', 130000.00, 4]
        ];

        for (const b of sample) {
            await new Promise((res, rej) => db.query('INSERT INTO bukus (judul, penulis, tahun, price, stock) VALUES (?, ?, ?, ?, ?)', b, (err) => err ? rej(err) : res()));
        }
        console.log('Inserted sample bukus');
    } else {
        console.log('Buku table already has data');
    }

    // create sample user if not exists
    const users = await new Promise((res, rej) => db.query('SELECT COUNT(*) as c FROM users', (err, r) => err ? rej(err) : res(r[0].c)));
    if (users === 0) {
        const pw = bcrypt.hashSync('password123', 10);
        await new Promise((res, rej) => db.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['admin', pw, 'admin'], (err) => err ? rej(err) : res()));
        console.log('Inserted sample user: admin / password123');
    } else {
        // ensure admin user has role admin
        try {
            await new Promise((res, rej) => db.query("UPDATE users SET role='admin' WHERE username='admin'", (err) => err ? rej(err) : res()));
        } catch (e) {}
        console.log('Users table already has data');
    }

    console.log('Seed finished');
    process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
