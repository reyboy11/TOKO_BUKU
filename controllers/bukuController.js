const db = require('../config/db');

exports.authCheck = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
};

// home renderer: tampilkan promo / terlaris / rekomendasi di halaman utama
exports.home = (req, res) => {
    db.query('SELECT * FROM bukus', (err, result) => {
        const bukus = result || [];

        // sederhana: promo = 1..3, terlaris = 4..6, rekomendasi = acak 3
        const promo = bukus.slice(0, 3);
        const terlaris = bukus.slice(3, 6);
        // random rekomendasi
        const shuffled = bukus.slice().sort(() => 0.5 - Math.random());
        const rekomendasi = shuffled.slice(0, 3);

        res.render('home', {
            title: 'Beranda',
            bukus,
            promo,
            terlaris,
            rekomendasi
        });
    });
};

exports.index = (req, res) => {
    db.query('SELECT * FROM bukus', (err, result) => {
        const msg = req.query.msg;
        const cartMessage = req.session.cartMessage;
        // Clear message setelah ditampilkan
        if(cartMessage) delete req.session.cartMessage;
        
        res.render('buku/index', {
            title: 'Data Buku',
            bukus: result,
            msg: msg,
            cartMessage: cartMessage
        });
    });
};

exports.detail = (req, res) => {
    db.query('SELECT * FROM bukus WHERE id=?', [req.params.id], (err, result) => {
        if(err || !result || result.length === 0) {
            return res.redirect('/buku');
        }
        res.render('buku/detail', {
            title: result[0].judul,
            buku: result[0]
        });
    });
};

exports.create = (req, res) => {
    res.render('buku/create', { title: 'Tambah Buku' });
};

exports.store = (req, res) => {
    const { judul, penulis, tahun, price, stock } = req.body;
    const image = req.file ? req.file.filename : null;
    db.query(
        'INSERT INTO bukus (judul, penulis, tahun, price, stock, image) VALUES (?, ?, ?, ?, ?, ?)',
        [judul, penulis, tahun, price || 0, stock || 0, image],
        (err) => {
            if (err) console.error(err);
            res.redirect('/buku');
        }
    );
};

exports.edit = (req, res) => {
    db.query(
        'SELECT * FROM bukus WHERE id=?',
        [req.params.id],
        (err, result) => {
            res.render('buku/edit', {
                title: 'Edit Buku',
                buku: result[0]
            });
        }
    );
};

exports.update = (req, res) => {
    const { judul, penulis, tahun, price, stock } = req.body;
    const bukuId = req.params.id;

    // get current image to keep if no new upload
    db.query('SELECT image FROM bukus WHERE id=?', [bukuId], (err, result) => {
        const currentImage = (result && result[0]) ? result[0].image : null;
        const newImage = req.file ? req.file.filename : currentImage;

        db.query(
            'UPDATE bukus SET judul=?, penulis=?, tahun=?, price=?, stock=?, image=? WHERE id=?',
            [judul, penulis, tahun, price || 0, stock || 0, newImage, bukuId],
            (err2) => {
                if (err2) console.error(err2);
                res.redirect('/buku');
            }
        );
    });
};

exports.delete = (req, res) => {
    db.query(
        'DELETE FROM bukus WHERE id=?',
        [req.params.id],
        () => res.redirect('/buku')
    );
};

exports.buy = (req, res) => {
    // Minimal flow: require login via authCheck middleware, then redirect with message.
    const bukuId = req.params.id;
    // You can extend here to insert an order record into DB.
    // insert order record (orders table should exist)
    const userId = req.session && req.session.user ? req.session.user.id : null;
    if (!userId) return res.redirect('/login');

    db.query('SELECT * FROM bukus WHERE id=?', [bukuId], (err, result) => {
        if (err || !result || result.length === 0) {
            const msgErr = encodeURIComponent('Buku tidak ditemukan');
            return res.redirect('/buku?msg=' + msgErr);
        }

        const judul = result[0].judul;

        const now = new Date();
        db.query('INSERT INTO orders (user_id, buku_id, created_at, status) VALUES (?, ?, ?, ?)',
            [userId, bukuId, now, 'pending'],
            (err2) => {
                if (err2) {
                    const msgErr = encodeURIComponent('Gagal memproses pesanan');
                    return res.redirect('/buku?msg=' + msgErr);
                }

                const msg = encodeURIComponent('Terima kasih, pesanan Anda untuk: ' + judul + ' berhasil');
                res.redirect('/buku?msg=' + msg);
            }
        );
    });
};
