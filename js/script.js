/**
 * ==========================================================================
 * BERAT EMIN HIÇYILMAZ - PORTFOLIO JAVASCRIPT
 * Sayfa etkileşimleri, animasyonlar ve UI davranışları
 * ==========================================================================
 */

(function () {
    'use strict';

    /* --------------------------------------------------------------------------
       DOM ELEMENT REFERANSLARI
       Sayfa yüklendiğinde kullanılacak elementleri seç
       -------------------------------------------------------------------------- */
    const DOM = {
        loader: document.getElementById('loader'),
        header: document.getElementById('header'),
        navToggle: document.getElementById('nav-toggle'),
        navMenu: document.getElementById('nav-menu'),
        navLinks: document.querySelectorAll('.nav-link'),
        scrollIndicator: document.getElementById('scroll-indicator'),
        scrollIndicatorBar: document.querySelector('.scroll-indicator-bar'),
        reveals: document.querySelectorAll('.reveal'),
        skillCards: document.querySelectorAll('.skill-card'),
        statNumbers: document.querySelectorAll('.stat-number'),
        floatingAi: document.getElementById('floating-ai'),
        aiPanel: document.getElementById('ai-panel'),
        aiPanelClose: document.getElementById('ai-panel-close'),
        aiActions: document.querySelectorAll('.ai-action'),
        yearEl: document.getElementById('year'),
    };

    /* --------------------------------------------------------------------------
       SAYFA YÜKLEME ANİMASYONU
       Loader tamamlandıktan sonra içeriği göster
       -------------------------------------------------------------------------- */
    function initLoader() {
        document.body.classList.add('loading');

        // Minimum yükleme süresi - animasyonun görünmesi için
        const minLoadTime = 1800;

        window.addEventListener('load', function () {
            setTimeout(function () {
                if (DOM.loader) {
                    DOM.loader.classList.add('hidden');
                }
                document.body.classList.remove('loading');
                document.body.classList.add('loaded');

                // Hero reveal animasyonlarını tetikle
                triggerHeroReveals();
            }, minLoadTime);
        });

        // Yedek: load eventi gecikirse yine de kapat
        setTimeout(function () {
            if (DOM.loader && !DOM.loader.classList.contains('hidden')) {
                DOM.loader.classList.add('hidden');
                document.body.classList.remove('loading');
                document.body.classList.add('loaded');
                triggerHeroReveals();
            }
        }, 4000);
    }

    /**
     * Hero bölümündeki reveal öğelerini hemen görünür yap
     */
    function triggerHeroReveals() {
        const heroReveals = document.querySelectorAll('#hero .reveal');
        heroReveals.forEach(function (el, index) {
            setTimeout(function () {
                el.classList.add('revealed');
            }, index * 100);
        });
    }

    /* --------------------------------------------------------------------------
       STICKY NAVBAR VE SCROLL DAVRANIŞI
       Kaydırma sırasında header stilini güncelle
       -------------------------------------------------------------------------- */
    function initScrollEffects() {
        let lastScroll = 0;

        function onScroll() {
            const scrollY = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

            // Sticky header arka planı
            if (DOM.header) {
                if (scrollY > 50) {
                    DOM.header.classList.add('scrolled');
                } else {
                    DOM.header.classList.remove('scrolled');
                }
            }

            // Scroll indicator (üst çubuk)
            if (DOM.scrollIndicatorBar) {
                DOM.scrollIndicatorBar.style.width = scrollPercent + '%';
            }

            lastScroll = scrollY;
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* --------------------------------------------------------------------------
       MOBİL NAVİGASYON MENÜSÜ
       Hamburger menü aç/kapa
       -------------------------------------------------------------------------- */
    function initMobileNav() {
        if (!DOM.navToggle || !DOM.navMenu) return;

        DOM.navToggle.addEventListener('click', function () {
            const isActive = DOM.navMenu.classList.toggle('active');
            DOM.navToggle.classList.toggle('active');
            DOM.navToggle.setAttribute('aria-expanded', isActive);
        });

        // Menü linkine tıklanınca menüyü kapat
        DOM.navLinks.forEach(function (link) {
            link.addEventListener('click', function () {
                DOM.navMenu.classList.remove('active');
                DOM.navToggle.classList.remove('active');
                DOM.navToggle.setAttribute('aria-expanded', 'false');
            });
        });

        // Dışarı tıklanınca menüyü kapat
        document.addEventListener('click', function (e) {
            if (
                DOM.navMenu.classList.contains('active') &&
                !DOM.navMenu.contains(e.target) &&
                !DOM.navToggle.contains(e.target)
            ) {
                DOM.navMenu.classList.remove('active');
                DOM.navToggle.classList.remove('active');
                DOM.navToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    /* --------------------------------------------------------------------------
       AKTİF NAVİGASYON LİNKİ
       Görünür bölüme göre menüde aktif linki güncelle
       -------------------------------------------------------------------------- */
    function initActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');

        function updateActiveLink() {
            const scrollPos = window.scrollY + 120;

            sections.forEach(function (section) {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = section.getAttribute('id');

                if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                    DOM.navLinks.forEach(function (link) {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === '#' + sectionId) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }

        window.addEventListener('scroll', updateActiveLink, { passive: true });
        updateActiveLink();
    }

    /* --------------------------------------------------------------------------
       SCROLL REVEAL ANİMASYONLARI
       Intersection Observer ile öğeleri görünürken animasyonla göster
       -------------------------------------------------------------------------- */
    function initScrollReveal() {
        if (!('IntersectionObserver' in window)) {
            // Destek yoksa tüm reveal öğelerini göster
            DOM.reveals.forEach(function (el) {
                el.classList.add('revealed');
            });
            DOM.skillCards.forEach(function (card) {
                card.classList.add('revealed');
            });
            return;
        }

        const revealOptions = {
            root: null,
            rootMargin: '0px 0px -80px 0px',
            threshold: 0.15,
        };

        const revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, revealOptions);

        DOM.reveals.forEach(function (el) {
            // Hero öğeleri loader sonrası ayrı işlenir
            if (!el.closest('#hero')) {
                revealObserver.observe(el);
            }
        });

        // Skill kartları için ayrı observer (bar animasyonu)
        const skillObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    skillObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        DOM.skillCards.forEach(function (card) {
            skillObserver.observe(card);
        });
    }

    /* --------------------------------------------------------------------------
       İSTATİSTİK SAYAÇ ANİMASYONU
       Hakkımda bölümündeki sayıları animasyonlu artır
       -------------------------------------------------------------------------- */
    function initCounterAnimation() {
        if (!DOM.statNumbers.length) return;

        function animateCounter(el) {
            const target = parseInt(el.getAttribute('data-count'), 10);
            const duration = 2000;
            const startTime = performance.now();

            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Easing: ease-out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.floor(eased * target);
                el.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    el.textContent = target;
                }
            }

            requestAnimationFrame(update);
        }

        const counterObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        DOM.statNumbers.forEach(function (stat) {
            counterObserver.observe(stat);
        });
    }

    /* --------------------------------------------------------------------------
       SMOOTH SCROLL - Dahili linkler
       Tüm # anchor linklerinde yumuşak kaydırma
       -------------------------------------------------------------------------- */
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#') return;

                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                    });
                }
            });
        });
    }

    /* --------------------------------------------------------------------------
       FLOATING AI YARDIM BUTONU VE PANEL
       Sağ alttaki asistan paneli aç/kapa
       -------------------------------------------------------------------------- */
    function initAiAssistant() {
        if (!DOM.floatingAi || !DOM.aiPanel) return;

        function openPanel() {
            DOM.aiPanel.classList.add('active');
            DOM.aiPanel.setAttribute('aria-hidden', 'false');
        }

        function closePanel() {
            DOM.aiPanel.classList.remove('active');
            DOM.aiPanel.setAttribute('aria-hidden', 'true');
        }

        DOM.floatingAi.addEventListener('click', function () {
            if (DOM.aiPanel.classList.contains('active')) {
                closePanel();
            } else {
                openPanel();
            }
        });

        if (DOM.aiPanelClose) {
            DOM.aiPanelClose.addEventListener('click', closePanel);
        }

        // Hızlı navigasyon butonları
        DOM.aiActions.forEach(function (btn) {
            btn.addEventListener('click', function () {
                const target = this.getAttribute('data-target');
                const el = document.querySelector(target);
                if (el) {
                    closePanel();
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // Panel dışına tıklanınca kapat
        document.addEventListener('click', function (e) {
            if (
                DOM.aiPanel.classList.contains('active') &&
                !DOM.aiPanel.contains(e.target) &&
                !DOM.floatingAi.contains(e.target)
            ) {
                closePanel();
            }
        });

        // ESC tuşu ile kapat
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && DOM.aiPanel.classList.contains('active')) {
                closePanel();
            }
        });
    }

    /* --------------------------------------------------------------------------
       FOOTER YIL GÜNCELLEMESİ
       Telif satırındaki yılı otomatik ayarla
       -------------------------------------------------------------------------- */
    function initFooterYear() {
        if (DOM.yearEl) {
            DOM.yearEl.textContent = new Date().getFullYear();
        }
    }

    /* --------------------------------------------------------------------------
       PARALLAX EFEKTİ - Arka plan daireleri
       Fare hareketine hafif tepki (isteğe bağlı performans dostu)
       -------------------------------------------------------------------------- */
    function initParallaxCircles() {
        const circles = document.querySelectorAll('.circle');
        if (!circles.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        let ticking = false;

        document.addEventListener('mousemove', function (e) {
            if (ticking) return;

            ticking = true;
            requestAnimationFrame(function () {
                const x = (e.clientX / window.innerWidth - 0.5) * 20;
                const y = (e.clientY / window.innerHeight - 0.5) * 20;

                circles.forEach(function (circle, i) {
                    const factor = (i + 1) * 0.5;
                    circle.style.transform = 'translate(' + x * factor + 'px, ' + y * factor + 'px)';
                });

                ticking = false;
            });
        });
    }

    /* --------------------------------------------------------------------------
       PROJE KARTLARI - Klavye erişilebilirliği
       Enter ile linklere odaklanma desteği
       -------------------------------------------------------------------------- */
    function initAccessibility() {
        document.querySelectorAll('.project-card, .contact-card').forEach(function (card) {
            if (card.tagName === 'A') return;
            card.setAttribute('tabindex', '0');
        });
    }

    /* --------------------------------------------------------------------------
       UYGULAMA BAŞLATMA
       Tüm modülleri sırayla başlat
       -------------------------------------------------------------------------- */
    function init() {
        initLoader();
        initScrollEffects();
        initMobileNav();
        initActiveNavLink();
        initScrollReveal();
        initCounterAnimation();
        initSmoothScroll();
        initAiAssistant();
        initFooterYear();
        initParallaxCircles();
        initAccessibility();
    }

    // DOM hazır olduğunda çalıştır
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
