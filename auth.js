/* ============================================================
   Porag Apps — demo authentication (front-end only)
   Users are stored in localStorage of THIS browser only.
   Passwords are never stored in plain text: they are hashed
   with SHA-256 (crypto.subtle) plus a per-user random salt.
   ============================================================ */
(function () {
    'use strict';

    var USERS_KEY = 'porag_users';
    var SESSION_KEY = 'porag_session';

    function getUsers() {
        try {
            var raw = localStorage.getItem(USERS_KEY);
            var users = raw ? JSON.parse(raw) : [];
            return Array.isArray(users) ? users : [];
        } catch (e) {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function findUser(email) {
        var target = String(email || '').trim().toLowerCase();
        var users = getUsers();
        for (var i = 0; i < users.length; i++) {
            if (users[i].email === target) return users[i];
        }
        return null;
    }

    function randomSalt() {
        var bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        return Array.prototype.map.call(bytes, function (b) {
            return ('0' + b.toString(16)).slice(-2);
        }).join('');
    }

    async function hashPassword(password, salt) {
        var data = new TextEncoder().encode(salt + '::' + password);
        var digest = await crypto.subtle.digest('SHA-256', data);
        return Array.prototype.map.call(new Uint8Array(digest), function (b) {
            return ('0' + b.toString(16)).slice(-2);
        }).join('');
    }

    function validEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    async function register(name, email, password) {
        name = String(name || '').trim();
        email = String(email || '').trim().toLowerCase();
        password = String(password || '');

        if (!name || !email || !password) {
            return { ok: false, error: 'Please fill in all fields.' };
        }
        if (!validEmail(email)) {
            return { ok: false, error: 'Please enter a valid email address.' };
        }
        if (password.length < 6) {
            return { ok: false, error: 'Password must be at least 6 characters long.' };
        }
        if (findUser(email)) {
            return { ok: false, error: 'An account with this email already exists. Please log in instead.' };
        }

        var salt = randomSalt();
        var hash = await hashPassword(password, salt);
        var user = {
            name: name,
            email: email,
            salt: salt,
            hash: hash,
            createdAt: new Date().toISOString()
        };
        var users = getUsers();
        users.push(user);
        saveUsers(users);
        return { ok: true, user: publicUser(user) };
    }

    async function login(email, password) {
        email = String(email || '').trim().toLowerCase();
        password = String(password || '');

        if (!email || !password) {
            return { ok: false, error: 'Please enter your email and password.' };
        }
        var user = findUser(email);
        if (!user) {
            return { ok: false, error: 'No account found with this email. Please register first.' };
        }
        var hash = await hashPassword(password, user.salt);
        if (hash !== user.hash) {
            return { ok: false, error: 'Incorrect password. Please try again.' };
        }
        var pub = publicUser(user);
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(pub));
        return { ok: true, user: pub };
    }

    function publicUser(user) {
        return { name: user.name, email: user.email, createdAt: user.createdAt };
    }

    function currentUser() {
        try {
            var raw = sessionStorage.getItem(SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function logout() {
        sessionStorage.removeItem(SESSION_KEY);
    }

    window.PoragAuth = {
        register: register,
        login: login,
        logout: logout,
        currentUser: currentUser
    };
})();
