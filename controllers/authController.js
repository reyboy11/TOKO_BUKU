const db = require('../config/db');
const bcrypt = require('bcryptjs');

exports.loginForm = (req, res) => {
    const prefill = req.query && req.query.prefill ? req.query.prefill : '';
    res.render('auth/login', { title: 'Login', prefill });
};

exports.registerForm = (req, res) => {
    res.render('auth/register', { title: 'Register' });
};

exports.loginProcess = (req, res) => {
    const { username, password } = req.body;

    db.query(
        'SELECT * FROM users WHERE username=?',
        [username],
        (err, result) => {
            if (err) return res.render('auth/login', { title: 'Login', error: 'Terjadi kesalahan' });

            if (result && result.length > 0) {
                const user = result[0];
                const match = bcrypt.compareSync(password, user.password);
                if (match) {
                    req.session.user = user;
                    return res.redirect('/');
                }
            }

            res.render('auth/login', {
                title: 'Login',
                error: 'Username atau password salah'
            });
        }
    );
};

exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
};

exports.registerProcess = (req, res) => {
    const { username, password } = req.body;

    // cek apakah username sudah ada
    db.query('SELECT * FROM users WHERE username=?', [username], (err, result) => {
        if (err) {
            return res.render('auth/register', { error: 'Terjadi kesalahan' });
        }

        if (result && result.length > 0) {
            return res.render('auth/register', { error: 'Username sudah terdaftar' });
        }

        // hash password sebelum simpan
        const hashed = bcrypt.hashSync(password, 10);

        db.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashed], (err2) => {
            if (err2) return res.render('auth/register', { error: 'Gagal mendaftar' });
            res.redirect('/login');
        });
    });
};

exports.isAdmin = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'admin') return next();
    return res.status(403).send('Akses ditolak: butuh hak admin');
};

exports.isLoggedIn = (req, res, next) => {
    if (req.session && req.session.user) return next();
    return res.redirect('/login');
};

exports.profileForm = (req, res) => {
    const user = req.session.user;
    res.render('auth/profile', { title: 'Profil', user });
};

exports.profileUpdate = (req, res) => {
    const user = req.session.user;
    const { username, password } = req.body;

    if (!user) return res.redirect('/login');

    // cek username unik (kecuali milik user sendiri)
    db.query('SELECT * FROM users WHERE username=? AND id<>?', [username, user.id], (err, result) => {
        if (err) return res.render('auth/profile', { error: 'Terjadi kesalahan', user });
        if (result && result.length > 0) return res.render('auth/profile', { error: 'Username sudah dipakai', user });

        const doUpdate = () => {
            db.query('UPDATE users SET username=? WHERE id=?', [username, user.id], (err2) => {
                if (err2) return res.render('auth/profile', { error: 'Gagal menyimpan', user });
                // refresh session user
                req.session.user.username = username;
                res.render('auth/profile', { success: 'Profil diperbarui', user: req.session.user });
            });
        };

        if (password && password.length > 0) {
            const hashed = require('bcryptjs').hashSync(password, 10);
            db.query('UPDATE users SET password=? WHERE id=?', [hashed, user.id], (err3) => {
                if (err3) return res.render('auth/profile', { error: 'Gagal menyimpan password', user });
                doUpdate();
            });
        } else {
            doUpdate();
        }
    });
};
