const db = require('../config/db');
const bcrypt = require('bcryptjs');

const username = process.env.ADMIN_USER || 'admin';
const password = process.env.ADMIN_PASS || 'password123';
const role = 'admin';

const hashed = bcrypt.hashSync(password, 10);

// check if user exists
db.query('SELECT * FROM users WHERE username=?', [username], (err, result) => {
    if (err) {
        console.error('DB error', err);
        process.exit(1);
    }

    if (result && result.length > 0) {
        const id = result[0].id;
        db.query('UPDATE users SET password=?, role=? WHERE id=?', [hashed, role, id], (err2) => {
            if (err2) { console.error('Update error', err2); process.exit(1); }
            console.log(`Updated admin user '${username}' (id=${id}) with new password.`);
            process.exit(0);
        });
    } else {
        db.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hashed, role], (err3) => {
            if (err3) { console.error('Insert error', err3); process.exit(1); }
            console.log(`Created admin user '${username}' with password '${password}'.`);
            process.exit(0);
        });
    }
});
