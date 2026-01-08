const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const expressLayouts = require('express-ejs-layouts');

const bukuRoutes = require('./routes/bukuRoutes');
const authRoutes = require('./routes/authRoutes');
const ordersRoutes = require('./routes/ordersRoutes');
const cartRoutes = require('./routes/cartRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(expressLayouts);
app.set('layout', 'layout');

// middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(session({
    secret: 'tokobuku_secret',
    resave: false,
    saveUninitialized: true
}));

// expose session user to all views
app.use((req, res, next) => {
    res.locals.user = req.session.user;
    next();
});

// routes
app.use('/', authRoutes);
app.use('/buku', bukuRoutes);
app.use('/orders', ordersRoutes);
app.use('/cart', cartRoutes);
app.use('/admin', adminRoutes);

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});

server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} sudah dipakai. hentikan proses lain atau gunakan PORT berbeda.`);
        process.exit(1);
    }
    throw err;
});
