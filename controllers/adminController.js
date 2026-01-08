const db = require('../config/db');

exports.index = (req, res) => {
    db.query('SELECT * FROM bukus ORDER BY id DESC', (err, bukus) => {
        if (err) return res.status(500).send('DB error');
        db.query('SELECT o.id, o.user_id, o.buku_id, o.created_at, o.status, b.judul, u.username FROM orders o LEFT JOIN bukus b ON o.buku_id=b.id LEFT JOIN users u ON o.user_id=u.id ORDER BY o.created_at DESC', (err2, orders) => {
            if (err2) return res.status(500).send('DB error');
            res.render('admin/index', { title: 'Admin Dashboard', bukus, orders });
        });
    });
};

exports.togglePromo = (req, res) => {
    const id = req.params.id;
    db.query('SELECT is_promo FROM bukus WHERE id=?', [id], (err, r) => {
        if (err || !r || r.length === 0) return res.redirect('/admin');
        const cur = r[0].is_promo ? 1 : 0;
        const next = cur ? 0 : 1;
        db.query('UPDATE bukus SET is_promo=? WHERE id=?', [next, id], (err2) => res.redirect('/admin'));
    });
};

exports.updateStock = (req, res) => {
    const id = req.params.id;
    const stock = parseInt(req.body.stock) || 0;
    db.query('UPDATE bukus SET stock=? WHERE id=?', [stock, id], (err) => res.redirect('/admin'));
};
