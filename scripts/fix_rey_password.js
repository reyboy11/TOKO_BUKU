const db = require('../config/db');
const bcrypt = require('bcryptjs');

const username = 'rey';
const password = 'rey';

db.query('SELECT id, username, password FROM users WHERE username=?', [username], (err, result) => {
    if (err || !result || result.length === 0) {
        console.error('User not found or error:', err);
        process.exit(1);
    }

    const user = result[0];
    console.log('Current user:', user);
    
    const match = bcrypt.compareSync(password, user.password);
    console.log('Password match result:', match);
    
    if (!match) {
        console.log('Password does not match. Re-hashing password "' + password + '"...');
        const newHash = bcrypt.hashSync(password, 10);
        console.log('New hash:', newHash);
        
        db.query('UPDATE users SET password=? WHERE id=?', [newHash, user.id], (err2) => {
            if (err2) {
                console.error('Update error:', err2);
                process.exit(1);
            }
            console.log('✓ Password for user "' + username + '" has been fixed');
            process.exit(0);
        });
    } else {
        console.log('✓ Password already matches');
        process.exit(0);
    }
});
