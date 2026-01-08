const db = require('../config/db');
const bcrypt = require('bcryptjs');

console.log('Checking users for plain-text passwords...');

db.query('SELECT id, username, password FROM users', (err, rows) => {
    if (err) {
        console.error('DB error', err);
        process.exit(1);
    }

    const tasks = [];
    rows.forEach(r => {
        const pw = r.password || '';
        if (!pw.startsWith('$2')) {
            // not a bcrypt hash, hash and update
            const hashed = bcrypt.hashSync(pw || (r.username || 'password'), 10);
            tasks.push(new Promise((res, rej) => {
                db.query('UPDATE users SET password=? WHERE id=?', [hashed, r.id], (err2) => {
                    if (err2) return rej(err2);
                    console.log(`Updated password for user id=${r.id} (${r.username})`);
                    res();
                });
            }));
        }
    });

    Promise.all(tasks).then(() => {
        console.log('Done.');
        process.exit(0);
    }).catch(e => {
        console.error('Error updating passwords', e);
        process.exit(1);
    });
});
