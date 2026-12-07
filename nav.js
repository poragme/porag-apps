/* ============================================================
   Porag Apps — shared header/nav behaviour
   - Builds the auth area of the nav (Login button, or the
     user's first name + Logout) from the current session.
   - Mobile hamburger toggle.
   - Footer year + reveal-on-scroll animations.
   ============================================================ */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        /* ----- Mobile nav toggle ----- */
        var toggle = document.querySelector('.nav-toggle');
        var nav = document.querySelector('.main-nav');
        if (toggle && nav) {
            toggle.addEventListener('click', function () {
                var open = nav.classList.toggle('open');
                toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            });
        }

        /* ----- Auth area ----- */
        var slot = document.getElementById('nav-auth');
        if (slot && window.PoragAuth) {
            var user = PoragAuth.currentUser();
            if (user) {
                var first = String(user.name || '').trim().split(/\s+/)[0] || 'User';
                slot.innerHTML = '';
                var hello = document.createElement('span');
                hello.className = 'nav-hello';
                hello.textContent = 'Hi, ' + first;
                var dash = document.createElement('a');
                dash.className = 'nav-link';
                dash.href = 'dashboard.html';
                dash.textContent = 'Dashboard';
                var out = document.createElement('button');
                out.type = 'button';
                out.className = 'btn-logout';
                out.textContent = 'Logout';
                out.addEventListener('click', function () {
                    PoragAuth.logout();
                    window.location.href = 'index.html';
                });
                slot.appendChild(hello);
                slot.appendChild(dash);
                slot.appendChild(out);
            } else {
                slot.innerHTML = '';
                var loginBtn = document.createElement('a');
                loginBtn.className = 'btn btn-brand btn-sm';
                loginBtn.href = 'login.html';
                loginBtn.textContent = 'Login';
                slot.appendChild(loginBtn);
            }
        }

        /* ----- Header shadow on scroll + back-to-top ----- */
        var header = document.querySelector('.site-header');
        var toTop = document.getElementById('toTop');
        function onScroll() {
            var y = window.scrollY || window.pageYOffset;
            if (header) header.classList.toggle('scrolled', y > 8);
            if (toTop) toTop.classList.toggle('show', y > 600);
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        if (toTop) {
            toTop.addEventListener('click', function () {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        /* ----- Footer year ----- */
        var year = document.getElementById('year');
        if (year) year.textContent = new Date().getFullYear();

        /* ----- Reveal on scroll ----- */
        var items = document.querySelectorAll('.reveal');
        if ('IntersectionObserver' in window && items.length) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });
            items.forEach(function (el) { io.observe(el); });
        } else {
            items.forEach(function (el) { el.classList.add('visible'); });
        }
    });
})();
