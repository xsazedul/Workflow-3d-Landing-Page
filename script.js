/* ========================================
   NexFlow — JavaScript
   Handles: scroll animations, navbar,
   FAQ accordion, stat counter, 3D tilt,
   mobile menu, smooth scroll
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // ---- Navbar scroll effect ----
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    const handleNavScroll = () => {
        const scrollY = window.scrollY;
        if (scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        lastScroll = scrollY;
    };

    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll(); // initial check

    // ---- Mobile menu toggle ----
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinks = document.getElementById('nav-links');
    let menuOpen = false;

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            menuOpen = !menuOpen;
            navLinks.classList.toggle('open', menuOpen);
            mobileToggle.classList.toggle('active', menuOpen);
            document.body.style.overflow = menuOpen ? 'hidden' : '';
        });

        // Close menu on link click
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (menuOpen) {
                    menuOpen = false;
                    navLinks.classList.remove('open');
                    mobileToggle.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        });
    }

    // ---- Smooth scroll for anchor links ----
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const offset = navbar.offsetHeight + 20;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // ---- Intersection Observer for scroll animations ----
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Don't unobserve so re-entry works, but for perf we can unobserve
                // scrollObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        scrollObserver.observe(el);
    });

    // ---- Stat counter animation ----
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    let statAnimated = false;

    const animateCounter = (el) => {
        const target = parseInt(el.getAttribute('data-target'));
        const duration = 2000;
        const start = performance.now();

        const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

        const update = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeOutQuart(progress);
            const current = Math.floor(easedProgress * target);

            el.textContent = current.toLocaleString();

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target.toLocaleString();
            }
        };

        requestAnimationFrame(update);
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !statAnimated) {
                statAnimated = true;
                statNumbers.forEach(el => animateCounter(el));
                statsObserver.disconnect();
            }
        });
    }, { threshold: 0.3 });

    statNumbers.forEach(el => statsObserver.observe(el));

    // ---- 3D Tilt effect on hero card ----
    const heroCard = document.querySelector('.hero-3d-card');

    if (heroCard) {
        const heroVisual = document.querySelector('.hero-visual');

        const handleMouseMove = (e) => {
            // Only enable tilt on larger screens
            if (window.innerWidth < 768) return;

            const rect = heroVisual.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;

            heroCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        };

        const handleMouseLeave = () => {
            heroCard.style.transition = 'transform 0.6s ease-out';
            heroCard.style.transform = 'rotateX(0) rotateY(0)';
            setTimeout(() => {
                heroCard.style.transition = 'transform 0.15s ease-out';
            }, 600);
        };

        if (heroVisual) {
            heroVisual.addEventListener('mousemove', handleMouseMove);
            heroVisual.addEventListener('mouseleave', handleMouseLeave);
            heroCard.style.transition = 'transform 0.15s ease-out';
        }
    }

    // ---- FAQ accordion ----
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const btn = item.querySelector('.faq-question');
        if (!btn) return;

        btn.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Close all others
            faqItems.forEach(other => {
                if (other !== item) {
                    other.classList.remove('active');
                    const otherBtn = other.querySelector('.faq-question');
                    if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                }
            });

            // Toggle current
            item.classList.toggle('active', !isActive);
            btn.setAttribute('aria-expanded', String(!isActive));
        });
    });

    // ---- Chart bar animation on scroll ----
    const chartBars = document.querySelectorAll('.chart-bar');
    if (chartBars.length > 0) {
        // Reset animation initially
        chartBars.forEach(bar => {
            bar.style.animationPlayState = 'paused';
        });

        const chartObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    chartBars.forEach(bar => {
                        bar.style.animationPlayState = 'running';
                    });
                    chartObserver.disconnect();
                }
            });
        }, { threshold: 0.3 });

        const chartContainer = document.querySelector('.mockup-chart');
        if (chartContainer) {
            chartObserver.observe(chartContainer);
        }
    }

    // ---- Parallax on background shapes ----
    const shapes = document.querySelectorAll('.bg-shapes .shape');
    let ticking = false;

    const handleParallax = () => {
        if (window.innerWidth < 768) return;

        const scrollY = window.scrollY;
        shapes.forEach((shape, i) => {
            const speed = 0.02 + (i * 0.01);
            const yPos = scrollY * speed;
            shape.style.transform = `translateY(${yPos}px)`;
        });
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(handleParallax);
            ticking = true;
        }
    }, { passive: true });

    // ---- Newsletter form handling ----
    const ctaSubmit = document.getElementById('cta-submit');
    const ctaEmail = document.getElementById('cta-email');

    if (ctaSubmit && ctaEmail) {
        ctaSubmit.addEventListener('click', (e) => {
            e.preventDefault();
            const email = ctaEmail.value.trim();

            if (!email) {
                ctaEmail.focus();
                ctaEmail.style.outline = '2px solid #ef4444';
                setTimeout(() => {
                    ctaEmail.style.outline = '';
                }, 2000);
                return;
            }

            if (!isValidEmail(email)) {
                ctaEmail.style.outline = '2px solid #ef4444';
                setTimeout(() => {
                    ctaEmail.style.outline = '';
                }, 2000);
                return;
            }

            // Success animation
            const originalText = ctaSubmit.querySelector('span').textContent;
            ctaSubmit.querySelector('span').textContent = '✓ Subscribed!';
            ctaSubmit.style.background = '#10b981';
            ctaEmail.value = '';

            setTimeout(() => {
                ctaSubmit.querySelector('span').textContent = originalText;
                ctaSubmit.style.background = '';
            }, 3000);
        });
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // ---- Add subtle hover glow to feature cards ----
    document.querySelectorAll('.feature-card, .step-card, .pricing-card:not(.pricing-featured)').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            if (window.innerWidth < 768) return;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
            card.style.background = `radial-gradient(400px circle at ${x}px ${y}px, rgba(124,58,237,0.04), transparent 40%), #fff`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.background = '';
        });
    });

    // ---- Ripple effect on buttons ----
    document.querySelectorAll('.btn-primary, .btn-nav').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('span');
            ripple.style.cssText = `
                position: absolute;
                width: 0;
                height: 0;
                border-radius: 50%;
                background: rgba(255,255,255,0.3);
                transform: translate(-50%, -50%);
                left: ${x}px;
                top: ${y}px;
                animation: ripple 0.6s ease-out forwards;
                pointer-events: none;
            `;

            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });

    // Add ripple keyframes
    if (!document.getElementById('ripple-styles')) {
        const style = document.createElement('style');
        style.id = 'ripple-styles';
        style.textContent = `
            @keyframes ripple {
                to {
                    width: 300px;
                    height: 300px;
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // ---- Staggered animation for grid children ----
    const grids = document.querySelectorAll('.features-grid, .steps-grid, .pricing-grid, .faq-grid');
    grids.forEach(grid => {
        const children = grid.querySelectorAll('.animate-on-scroll');
        children.forEach((child, i) => {
            child.style.transitionDelay = `${i * 0.1}s`;
        });
    });

    // ---- Typing / cursor blink on hero badge ----
    const heroBadge = document.querySelector('.hero-badge');
    if (heroBadge) {
        heroBadge.style.opacity = '0';
        heroBadge.style.transform = 'translateY(10px)';
        setTimeout(() => {
            heroBadge.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            heroBadge.style.opacity = '1';
            heroBadge.style.transform = 'translateY(0)';
        }, 300);
    }
});
