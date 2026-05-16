(() => {
    'use strict';

    // ===== Header on scroll =====
    const header = document.getElementById('header');
    const onScroll = () => {
        if (window.scrollY > 24) header.classList.add('is-scrolled');
        else header.classList.remove('is-scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ===== Mobile menu =====
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    const toggleMenu = (open) => {
        const isOpen = open ?? !nav.classList.contains('is-open');
        nav.classList.toggle('is-open', isOpen);
        burger.classList.toggle('is-open', isOpen);
        burger.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
    };
    burger.addEventListener('click', () => toggleMenu());
    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => toggleMenu(false));
    });

    // Close menu on resize to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && nav.classList.contains('is-open')) {
            toggleMenu(false);
        }
    });

    // ===== Reveal on scroll =====
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.dataset.delay || 0;
                    setTimeout(() => entry.target.classList.add('is-visible'), delay);
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

        document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    } else {
        document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
    }

    // ===== Smooth scroll with header offset =====
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (href === '#' || href.length < 2) return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            const offset = 70;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    // ===== Phone mask =====
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        const formatPhone = (value) => {
            const digits = value.replace(/\D/g, '').slice(0, 11);
            if (!digits) return '';
            let normalized = digits;
            if (normalized[0] === '8') normalized = '7' + normalized.slice(1);
            if (normalized[0] !== '7') normalized = '7' + normalized;
            normalized = normalized.slice(0, 11);

            const p = normalized;
            let out = '+7';
            if (p.length > 1) out += ' (' + p.slice(1, 4);
            if (p.length >= 4) out += ') ' + p.slice(4, 7);
            if (p.length >= 7) out += '-' + p.slice(7, 9);
            if (p.length >= 9) out += '-' + p.slice(9, 11);
            return out;
        };
        phoneInput.addEventListener('input', (e) => {
            e.target.value = formatPhone(e.target.value);
        });
        phoneInput.addEventListener('focus', (e) => {
            if (!e.target.value) e.target.value = '+7 ';
        });
        phoneInput.addEventListener('blur', (e) => {
            if (e.target.value === '+7 ' || e.target.value === '+7') e.target.value = '';
        });
    }

    // ===== Form submission =====
    const form = document.getElementById('contactForm');
    const success = document.getElementById('formSuccess');

    if (form) {
        const validate = () => {
            let valid = true;
            const fields = [
                { id: 'name', test: v => v.trim().length >= 2 },
                { id: 'phone', test: v => v.replace(/\D/g, '').length >= 11 },
                { id: 'age', test: v => v.trim() !== '' },
            ];
            fields.forEach(({ id, test }) => {
                const input = document.getElementById(id);
                const group = input.closest('.form-group');
                const ok = test(input.value);
                group.classList.toggle('has-error', !ok);
                if (!ok) valid = false;
            });
            return valid;
        };

        ['name', 'phone', 'age'].forEach(id => {
            const input = document.getElementById(id);
            input.addEventListener('input', () => {
                input.closest('.form-group').classList.remove('has-error');
            });
            input.addEventListener('change', () => {
                input.closest('.form-group').classList.remove('has-error');
            });
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!validate()) {
                const firstError = form.querySelector('.has-error input, .has-error select');
                if (firstError) firstError.focus();
                return;
            }
            const button = form.querySelector('button[type="submit"]');
            button.classList.add('is-loading');
            button.disabled = true;

            // Simulate API call
            await new Promise(r => setTimeout(r, 1200));

            button.classList.remove('is-loading');
            button.disabled = false;
            success.classList.add('is-visible');
            form.querySelectorAll('input, select, textarea').forEach(i => i.value = '');

            setTimeout(() => success.classList.remove('is-visible'), 6000);
        });
    }

    // ===== Parallax on hero floating cards =====
    const heroVisual = document.querySelector('.hero__visual');
    if (heroVisual && window.matchMedia('(min-width: 1025px) and (hover: hover)').matches) {
        const floats = heroVisual.querySelectorAll('.hero__card--float');
        heroVisual.addEventListener('mousemove', (e) => {
            const rect = heroVisual.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            floats.forEach((card, i) => {
                const factor = (i + 1) * 8;
                card.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
            });
        });
        heroVisual.addEventListener('mouseleave', () => {
            floats.forEach(card => card.style.transform = '');
        });
    }

    // ===== FAQ — close others when one opens =====
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        item.addEventListener('toggle', () => {
            if (item.open) {
                faqItems.forEach(other => {
                    if (other !== item && other.open) other.open = false;
                });
            }
        });
    });
})();
