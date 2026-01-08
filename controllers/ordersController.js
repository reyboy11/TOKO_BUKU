const db = require('../config/db');

exports.list = (req, res) => {
    const userId = req.session && req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

        db.query('SELECT o.id as order_id, o.created_at, o.status, b.* FROM orders o LEFT JOIN bukus b ON o.buku_id=b.id WHERE o.user_id=?', [userId], (err, result) => {
            if (err) {
                console.error(err);
                return res.render('orders/index', { orders: [], checkout: req.query.checkout });
            }
            res.render('orders/index', { orders: result, checkout: req.query.checkout });
    });
};

exports.delete = (req, res) => {
    const userId = req.session && req.session.user ? req.session.user.id : null;
    const orderId = req.params.id;
    if (!userId) return res.redirect('/login');

    db.query('SELECT * FROM orders WHERE id=? AND user_id=?', [orderId, userId], (err, result) => {
        if (err || !result || result.length === 0) return res.redirect('/orders');
        db.query('DELETE FROM orders WHERE id=?', [orderId], (err2) => {
            if (err2) console.error(err2);
            res.redirect('/orders');
        });
    });
};

exports.pay = (req, res) => {
    const userId = req.session && req.session.user ? req.session.user.id : null;
    const orderId = req.params.id;
    if (!userId) return res.redirect('/login');

    // Ensure order belongs to user
    db.query('SELECT * FROM orders WHERE id=? AND user_id=?', [orderId, userId], (err, result) => {
        if (err || !result || result.length === 0) return res.redirect('/orders');

        db.query('UPDATE orders SET status=? WHERE id=?', ['paid', orderId], (err2) => {
            if (err2) {
                console.error(err2);
                return res.redirect('/orders');
            }
            res.redirect('/orders?checkout=success');
        });
    });
};
