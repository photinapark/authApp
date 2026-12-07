/* EXPRESS SETUP */

const express = require('express');
const app = express();

app.use('/css', express.static(__dirname + '/css'));

const bodyParser = require('body-parser');
const expressSession = require('express-session')({
    secret: 'secret',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false,
        maxAge: 60000
    }
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(expressSession);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('App listening on port ' + port));

/* PASSPORT SETUP */

const passport = require('passport');

app.use(passport.initialize());
app.use(passport.session());

const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose').default;

mongoose.connect('mongodb://127.0.0.1:27017/MyDatabase');

const Schema = mongoose.Schema;

const UserDetail = new Schema({
    username: String,
    password: String
});

UserDetail.plugin(passportLocalMongoose);

const UserDetails = mongoose.model('userInfo', UserDetail, 'userInfo');

/* LOCAL AUTHENTICATION */

passport.use(UserDetails.createStrategy());

passport.serializeUser(UserDetails.serializeUser());
passport.deserializeUser(UserDetails.deserializeUser());

/* ROUTES */

const connectEnsureLogin = require('connect-ensure-login');

app.get('/login', function(req, res) {
    res.sendFile('html/login.html', { root: __dirname });
});

app.post('/login', passport.authenticate('local', {
    failureRedirect: '/login?info=Invalid username or password'
}), function(req, res) {
    res.redirect('/');
});

app.get('/', connectEnsureLogin.ensureLoggedIn(), function(req, res) {
    res.sendFile('html/index.html', { root: __dirname });
});

app.get('/private', connectEnsureLogin.ensureLoggedIn(), function(req, res) {
    res.sendFile('html/private.html', { root: __dirname });
});

app.get('/logout', function(req, res) {
    req.logout(function(err) {
        if (err) {
            return res.status(500).send('Logout failed');
        }
        res.sendFile('html/logout.html', { root: __dirname });
    });
});

app.get('/user', connectEnsureLogin.ensureLoggedIn(), function(req, res) {
    res.send({ username: req.user.username });
});

/* REGISTER SOME USERS */

//UserDetails.register({ username: 'paul', active: false }, 'paul');
//UserDetails.register({ username: 'joy', active: false }, 'joy');
//UserDetails.register({ username: 'ray', active: false }, 'ray');