const db = require('../config/db');

function getCart(req){
    if(!req.session.cart) req.session.cart = {};
    return req.session.cart;
}

exports.add = (req, res) => {
    const bukuId = req.params.id;
    const qty = parseInt(req.body.qty) || 1;
    const cart = getCart(req);
    const oldQty = cart[bukuId] || 0;
    cart[bukuId] = oldQty + qty;
    req.session.cart = cart;
    
    // Store notification
    req.session.cartMessage = `✅ Ditambahkan ke keranjang (+${qty} item)`;
    res.redirect('/buku');
};

exports.view = (req, res) => {
    const cart = getCart(req);
    const ids = Object.keys(cart);
    if(ids.length === 0) return res.render('cart/index', { items: [] });

    db.query('SELECT * FROM bukus WHERE id IN ('+ ids.map(()=>'?').join(',') +')', ids, (err, results) => {
        if(err) { console.error(err); return res.render('cart/index', { items: [] }); }
        const items = results.map(b => ({
            buku: b,
            qty: cart[b.id] || 0,
            subtotal: (b.price || 0) * (cart[b.id] || 0)
        }));
        res.render('cart/index', { items });
    });
};

exports.update = (req, res) => {
    const bukuId = req.params.id;
    const qty = parseInt(req.body.qty) || 0;
    const cart = getCart(req);
    if(qty <= 0) delete cart[bukuId]; else cart[bukuId] = qty;
    req.session.cart = cart;
    res.redirect('/cart');
};

exports.remove = (req, res) => {
    const bukuId = req.params.id;
    const cart = getCart(req);
    delete cart[bukuId];
    req.session.cart = cart;
    res.redirect('/cart');
};

exports.checkout = (req, res) => {
    const cart = getCart(req);
    const userId = req.session && req.session.user ? req.session.user.id : null;
    if(!userId) return res.redirect('/login');
    const ids = Object.keys(cart);
    if(ids.length === 0) return res.redirect('/cart');

    // load books and validate stock
    db.query('SELECT * FROM bukus WHERE id IN ('+ ids.map(()=>'?').join(',') +')', ids, (err, results) => {
        if(err) { console.error(err); return res.redirect('/cart'); }
        // check stock
        for(const b of results){
            const need = cart[b.id] || 0;
            if(need > b.stock){
                // insufficient stock
                return res.render('cart/index', { items: results.map(r=>({ buku:r, qty: cart[r.id] || 0, subtotal: (r.price||0)*(cart[r.id]||0)})), error: 'Stok tidak mencukupi untuk ' + b.judul });
            }
        }

        // insert orders and decrement stock
        const now = new Date();
        const tasks = [];
        for(const b of results){
            const qty = cart[b.id] || 0;
            if(qty<=0) continue;
            tasks.push(new Promise((resTask,rejTask)=>{
                db.query('INSERT INTO orders (user_id, buku_id, created_at, status) VALUES (?, ?, ?, ?)', [userId, b.id, now, 'paid'], (err2) => {
                    if(err2) return rejTask(err2);
                    db.query('UPDATE bukus SET stock = stock - ? WHERE id=?', [qty, b.id], (err3)=>{
                        if(err3) return rejTask(err3);
                        resTask();
                    });
                });
            }));
        }

        Promise.all(tasks).then(()=>{
            // clear cart
            req.session.cart = {};
            req.session.checkoutSuccess = true;
            res.redirect('/orders?checkout=success');
        }).catch(e=>{ console.error(e); res.redirect('/cart'); });
    });
};
