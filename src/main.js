import { TIMEPIECES, CALIBER_LAYERS } from './data/timepieces.js';
import { Watch3DStage } from './three/HeroWatchScene.js';

window.__TIMESHIFT_BOOTED__ = true;

const STORAGE_KEY = 'timeshift_vvip_vault_v1';

const FINISH_LABELS = {
    'rose-gold': '18K 5N ROSE GOLD',
    platinum: '950 PLATINUM · COBALT',
    obsidian: 'FORGED OBSIDIAN DLC'
};

// Application State
const state = {
    vaultBag: loadVaultBag(),
    activeCategory: 'all',
    filteredPieces: [...TIMEPIECES],
    carouselIndex: 0,
    activeLoupePiece: null,
    loupeSize: '',
    loupeStrap: '',
    heroWatch: null,
    caliberWatch: null
};

function loadVaultBag() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveVaultBag() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.vaultBag));
    } catch {
        // Ignore storage quota errors
    }
}

function formatUSD(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(amount);
}

/* ==========================================================================
   TOAST NOTIFICATIONS
   ========================================================================== */
function showToast(message) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;

    const el = document.createElement('div');
    el.className = 'vvip-toast';
    el.innerHTML = `<span class="vvip-toast-dot"></span><span>${message}</span>`;
    stack.appendChild(el);

    setTimeout(() => {
        el.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
        el.style.opacity = '0';
        el.style.transform = 'translateY(10px)';
        setTimeout(() => el.remove(), 360);
    }, 3400);
}

/* ==========================================================================
   CINEMATIC VAULT CURTAIN PRELOADER
   ========================================================================== */
function initPreloader() {
    const preloader = document.getElementById('vaultPreloader');
    const fill = document.getElementById('loaderFill');
    const pct = document.getElementById('loaderPercent');
    const skipBtn = document.getElementById('skipLoaderBtn');

    if (!preloader) {
        document.body.classList.remove('locked');
        return;
    }

    document.body.classList.add('locked');
    let opened = false;
    let progress = 0;

    const openVault = () => {
        if (opened) return;
        opened = true;
        if (fill) fill.style.width = '100%';
        if (pct) pct.textContent = '100%';
        preloader.classList.add('is-opening');
        document.body.classList.remove('locked');
        setTimeout(() => {
            preloader.classList.add('is-done');
        }, 1050);
    };

    if (skipBtn) {
        skipBtn.addEventListener('click', openVault);
    }

    const startTime = performance.now();
    const duration = 1250; // Fast, confident luxury pacing

    function step(now) {
        if (opened) return;
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);
        // Smooth ease-out curve
        progress = (1 - Math.pow(1 - t, 3)) * 100;
        if (fill) fill.style.width = `${progress.toFixed(1)}%`;
        if (pct) pct.textContent = `${String(Math.round(progress)).padStart(2, '0')}%`;

        if (t < 1) {
            requestAnimationFrame(step);
        } else {
            setTimeout(openVault, 180);
        }
    }

    requestAnimationFrame(step);
}

/* ==========================================================================
   LIVE GENEVA HOROLOGICAL CLOCK & AMBIENT CURSOR AURA
   ========================================================================== */
function initGenevaClock() {
    const el = document.getElementById('genevaLiveTime');
    if (!el) return;

    const update = () => {
        try {
            const formatted = new Intl.DateTimeFormat('en-GB', {
                timeZone: 'Europe/Zurich',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            }).format(new Date());
            el.textContent = `${formatted} CET`;
        } catch {
            el.textContent = new Date().toTimeString().slice(0, 8);
        }
    };
    update();
    setInterval(update, 1000);
}

function initCursorAura() {
    const aura = document.getElementById('cursorAura');
    if (!aura || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let ax = window.innerWidth / 2;
    let ay = window.innerHeight / 2;
    let tx = ax;
    let ty = ay;

    window.addEventListener(
        'pointermove',
        (e) => {
            tx = e.clientX;
            ty = e.clientY;
            aura.classList.add('active');
        },
        { passive: true }
    );

    const tick = () => {
        ax += (tx - ax) * 0.1;
        ay += (ty - ay) * 0.1;
        aura.style.left = `${ax}px`;
        aura.style.top = `${ay}px`;
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

/* ==========================================================================
   NAVIGATION BAR & SCROLL REVEALS
   ========================================================================== */
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('navMobileToggle');
    const links = document.getElementById('navLinks');

    window.addEventListener(
        'scroll',
        () => {
            if (!navbar) return;
            navbar.classList.toggle('scrolled', window.scrollY > 40);
        },
        { passive: true }
    );

    if (toggle && links) {
        toggle.addEventListener('click', () => {
            const isOpen = links.classList.toggle('open');
            toggle.classList.toggle('active', isOpen);
            toggle.setAttribute('aria-expanded', String(isOpen));
        });

        links.querySelectorAll('a').forEach((a) => {
            a.addEventListener('click', () => {
                links.classList.remove('open');
                toggle.classList.remove('active');
                toggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Reveal-up scroll observer
    const revealEls = document.querySelectorAll('.reveal-up');
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   3D WEBGL STAGES (HERO TOURBILLON + CALIBER ANATOMY LAB)
   ========================================================================== */
function initThreeStages() {
    const heroHost = document.getElementById('heroWatchStage');
    const caliberHost = document.getElementById('caliberWatchStage');

    if (heroHost) {
        state.heroWatch = new Watch3DStage(heroHost, {
            initialMode: 'assembled',
            initialFinish: 'rose-gold',
            showAstrolabe: true,
            cameraZ: 5.5,
            watchScale: 1.04,
            offsetX: 0
        });
    }

    if (caliberHost) {
        state.caliberWatch = new Watch3DStage(caliberHost, {
            initialMode: 'exploded',
            initialFinish: 'rose-gold',
            showAstrolabe: false,
            cameraZ: 6.1,
            watchScale: 0.96,
            offsetX: 0
        });
    }

    // Hero 3D Mode buttons
    const modeBtns = document.querySelectorAll('[data-watch-mode]');
    modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.watchMode;
            modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
            if (state.heroWatch) state.heroWatch.setMode(mode);
        });
    });

    // Hero Precious Metal Finish swatches
    const swatchBtns = document.querySelectorAll('[data-finish]');
    const finishLabel = document.getElementById('heroFinishLabel');
    swatchBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const finish = btn.dataset.finish;
            swatchBtns.forEach((b) => b.classList.toggle('active', b === btn));
            if (finishLabel && FINISH_LABELS[finish]) {
                finishLabel.textContent = FINISH_LABELS[finish];
            }
            if (state.heroWatch) state.heroWatch.setFinish(finish);
            if (state.caliberWatch) state.caliberWatch.setFinish(finish);
        });
    });

    // Populate Caliber Anatomy Interactive Layer Cards
    const layersList = document.getElementById('caliberLayersList');
    const activeTitleEl = document.getElementById('caliberActiveTitle');
    const activeSpecEl = document.getElementById('caliberActiveSpec');

    if (layersList) {
        layersList.innerHTML = CALIBER_LAYERS.map(
            (layer, idx) => `
            <button type="button" class="caliber-layer-card ${idx === 2 ? 'active' : ''}" data-layer-idx="${idx}">
                <div class="caliber-layer-top">
                    <div class="caliber-layer-title-group">
                        <span class="caliber-layer-idx">${layer.index}</span>
                        <span class="caliber-layer-name">${layer.name}</span>
                    </div>
                    <span class="caliber-layer-tag">${layer.tag}</span>
                </div>
                <div class="caliber-layer-spec">${layer.spec}</div>
                <p class="caliber-layer-detail">${layer.detail}</p>
            </button>
        `
        ).join('');

        const cards = layersList.querySelectorAll('.caliber-layer-card');
        cards.forEach((card) => {
            card.addEventListener('click', () => {
                const idx = Number(card.dataset.layerIdx);
                const layer = CALIBER_LAYERS[idx];
                cards.forEach((c) => c.classList.toggle('active', c === card));
                if (activeTitleEl) {
                    activeTitleEl.textContent = `${layer.index} · ${layer.name.toUpperCase()}`;
                }
                if (activeSpecEl) {
                    activeSpecEl.textContent = layer.spec.toUpperCase();
                }
                if (state.caliberWatch) {
                    state.caliberWatch.focusCaliberLayer(idx);
                }
            });
        });
    }
}

/* ==========================================================================
   3D SPATIAL VAULT CAROUSEL (DYNAMIC FILTERING + CURSOR 3D TILT)
   ========================================================================== */
function initVaultCarousel() {
    const track = document.getElementById('carouselTrack');
    const wrapper = document.getElementById('vaultCarousel');
    const prevBtn = document.getElementById('carouselPrevBtn');
    const nextBtn = document.getElementById('carouselNextBtn');
    const dotsContainer = document.getElementById('carouselDots');
    const currentNumEl = document.getElementById('carouselCurrentNum');
    const totalNumEl = document.getElementById('carouselTotalNum');
    const progressFill = document.getElementById('carouselProgressFill');
    const filterTabs = document.querySelectorAll('.filter-tab');

    if (!track || !wrapper) return;

    let autoPlayTimer = null;
    let isPointerDown = false;
    let startX = 0;
    let dragDelta = 0;

    function getMetrics() {
        const w = window.innerWidth;
        if (w <= 520) return { spread: 155, zDist: 65, rot: 20 };
        if (w <= 820) return { spread: 230, zDist: 95, rot: 26 };
        if (w <= 1180) return { spread: 300, zDist: 120, rot: 30 };
        return { spread: 360, zDist: 145, rot: 34 };
    }

    function renderSlidesDOM() {
        const pieces = state.filteredPieces;
        state.carouselIndex = 0;

        track.innerHTML = pieces
            .map(
                (p, i) => `
            <article class="vault-slide" data-slide-idx="${i}" data-piece-id="${p.id}">
                <div class="vault-card">
                    <div class="card-glare"></div>
                    <div class="card-halo card-halo--${p.glow}"></div>
                    <div class="vault-card-head">
                        <span class="card-edition-badge">${p.edition}</span>
                        <span class="card-caliber-code">${p.caliber}</span>
                    </div>
                    <div class="vault-card-visual" data-open-loupe="${p.id}">
                        <img src="${p.image}" alt="${p.name} Luxury Timepiece" loading="lazy">
                    </div>
                    <div class="vault-card-body">
                        <span class="card-category">${p.categoryLabel} · ${p.reference}</span>
                        <h3 class="card-title">${p.name}</h3>
                        <p class="card-desc">${p.description}</p>
                        <div class="card-chips">
                            ${p.chips.map((c) => `<span class="card-chip">${c}</span>`).join('')}
                        </div>
                        <div class="card-footer">
                            <div class="card-price-block">
                                <span class="card-price-label">Private Allocation</span>
                                <span class="card-price">${p.priceFormatted}</span>
                            </div>
                            <div class="card-actions">
                                <button type="button" class="card-loupe-btn" data-open-loupe="${p.id}" title="Inspect with 2.4× Loupe" aria-label="Inspect ${p.name}">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                        <circle cx="11" cy="11" r="7"/>
                                        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                    </svg>
                                </button>
                                <button type="button" class="card-reserve-btn" data-quick-reserve="${p.id}">
                                    <span>Reserve</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </article>
        `
            )
            .join('');

        // Pagination dots
        if (dotsContainer) {
            dotsContainer.innerHTML = pieces
                .map(
                    (_, i) =>
                        `<button type="button" class="carousel-dot ${i === 0 ? 'active' : ''}" data-dot-idx="${i}" aria-label="Show timepiece ${i + 1}"></button>`
                )
                .join('');

            dotsContainer.querySelectorAll('.carousel-dot').forEach((dot) => {
                dot.addEventListener('click', () => {
                    goTo(Number(dot.dataset.dotIdx));
                    resetAutoPlay();
                });
            });
        }

        if (totalNumEl) {
            totalNumEl.textContent = String(pieces.length).padStart(2, '0');
        }

        bindSlideInteractions();
        positionSlides();
    }

    function bindSlideInteractions() {
        const slides = track.querySelectorAll('.vault-slide');
        slides.forEach((slide, idx) => {
            const card = slide.querySelector('.vault-card');

            // Clicking non-active slide smoothly rotates it to center
            slide.addEventListener('click', (e) => {
                if (e.target.closest('button')) return;
                if (idx !== state.carouselIndex) {
                    goTo(idx);
                    resetAutoPlay();
                } else if (e.target.closest('[data-open-loupe]')) {
                    openLoupeModal(slide.dataset.pieceId);
                }
            });

            // 3D Micro-Tilt & Moving Specular Crystal Glare on active card
            if (card) {
                card.addEventListener('pointermove', (e) => {
                    if (!slide.classList.contains('is-active')) return;
                    const rect = card.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width;
                    const y = (e.clientY - rect.top) / rect.height;
                    const rotY = (x - 0.5) * 14;
                    const rotX = (0.5 - y) * 11;
                    card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
                    card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
                    card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
                });

                card.addEventListener('pointerleave', () => {
                    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
                });
            }
        });

        // Loupe buttons & Quick Reserve buttons
        track.querySelectorAll('button[data-open-loupe]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openLoupeModal(btn.dataset.openLoupe);
            });
        });

        track.querySelectorAll('button[data-quick-reserve]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const piece = TIMEPIECES.find((p) => p.id === btn.dataset.quickReserve);
                if (piece) {
                    addToVaultBag(piece, piece.sizes[0], piece.straps[0], '');
                }
            });
        });
    }

    function positionSlides() {
        const slides = Array.from(track.querySelectorAll('.vault-slide'));
        const total = slides.length;
        if (!total) return;

        const { spread, zDist, rot } = getMetrics();

        slides.forEach((slide, i) => {
            let offset = i - state.carouselIndex;
            if (total > 2) {
                if (offset > total / 2) offset -= total;
                if (offset < -total / 2) offset += total;
            }

            const abs = Math.abs(offset);
            const card = slide.querySelector('.vault-card');
            if (abs !== 0 && card) {
                card.style.transform = 'rotateX(0deg) rotateY(0deg)';
            }

            if (abs === 0) {
                slide.style.transform = `translateX(0px) translateZ(${zDist}px) rotateY(0deg) scale(1.03)`;
                slide.style.zIndex = '20';
                slide.style.opacity = '1';
                slide.style.pointerEvents = 'auto';
                slide.style.filter = 'brightness(1)';
                slide.classList.add('is-active');
            } else if (abs === 1) {
                const dir = offset > 0 ? 1 : -1;
                slide.style.transform = `translateX(${dir * spread}px) translateZ(-20px) rotateY(${-dir * rot}deg) scale(0.84)`;
                slide.style.zIndex = '12';
                slide.style.opacity = '0.72';
                slide.style.pointerEvents = 'auto';
                slide.style.filter = 'brightness(0.72)';
                slide.classList.remove('is-active');
            } else if (abs === 2) {
                const dir = offset > 0 ? 1 : -1;
                slide.style.transform = `translateX(${dir * spread * 1.66}px) translateZ(${-zDist}px) rotateY(${-dir * (rot + 10)}deg) scale(0.68)`;
                slide.style.zIndex = '6';
                slide.style.opacity = '0.32';
                slide.style.pointerEvents = 'none';
                slide.style.filter = 'brightness(0.45)';
                slide.classList.remove('is-active');
            } else {
                const dir = offset > 0 ? 1 : -1;
                slide.style.transform = `translateX(${dir * spread * 2.1}px) translateZ(${-zDist * 2}px) rotateY(${-dir * 48}deg) scale(0.55)`;
                slide.style.zIndex = '1';
                slide.style.opacity = '0';
                slide.style.pointerEvents = 'none';
                slide.style.filter = 'brightness(0.25)';
                slide.classList.remove('is-active');
            }
        });

        if (currentNumEl) {
            currentNumEl.textContent = String(state.carouselIndex + 1).padStart(2, '0');
        }
        if (progressFill) {
            progressFill.style.width = `${((state.carouselIndex + 1) / total) * 100}%`;
        }
        if (dotsContainer) {
            dotsContainer.querySelectorAll('.carousel-dot').forEach((d, idx) => {
                d.classList.toggle('active', idx === state.carouselIndex);
            });
        }
    }

    function goTo(idx) {
        const total = state.filteredPieces.length;
        if (!total) return;
        state.carouselIndex = (idx + total) % total;
        positionSlides();
    }

    const next = () => goTo(state.carouselIndex + 1);
    const prev = () => goTo(state.carouselIndex - 1);

    function startAutoPlay() {
        clearInterval(autoPlayTimer);
        autoPlayTimer = setInterval(next, 7500);
    }

    function pauseAutoPlay() {
        clearInterval(autoPlayTimer);
    }

    function resetAutoPlay() {
        pauseAutoPlay();
        startAutoPlay();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { prev(); resetAutoPlay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { next(); resetAutoPlay(); });

    // Category filter tabs
    filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const cat = tab.dataset.category;
            state.activeCategory = cat;
            filterTabs.forEach((t) => {
                const isActive = t === tab;
                t.classList.toggle('active', isActive);
                t.setAttribute('aria-selected', String(isActive));
            });

            state.filteredPieces =
                cat === 'all' ? [...TIMEPIECES] : TIMEPIECES.filter((p) => p.category === cat);
            renderSlidesDOM();
            resetAutoPlay();
        });
    });

    // Drag & Swipe support
    wrapper.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        isPointerDown = true;
        startX = e.clientX;
        dragDelta = 0;
        pauseAutoPlay();
    });

    window.addEventListener('pointermove', (e) => {
        if (!isPointerDown) return;
        dragDelta = e.clientX - startX;
    });

    window.addEventListener('pointerup', () => {
        if (!isPointerDown) return;
        isPointerDown = false;
        if (dragDelta < -48) next();
        else if (dragDelta > 48) prev();
        dragDelta = 0;
        startAutoPlay();
    });

    // Keyboard navigation when carousel is visible
    document.addEventListener('keydown', (e) => {
        if (document.querySelector('.modal-backdrop.open')) return;
        const rect = wrapper.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.8 && rect.bottom > window.innerHeight * 0.2) {
            if (e.key === 'ArrowLeft') { prev(); resetAutoPlay(); }
            if (e.key === 'ArrowRight') { next(); resetAutoPlay(); }
        }
    });

    wrapper.addEventListener('mouseenter', pauseAutoPlay);
    wrapper.addEventListener('mouseleave', startAutoPlay);
    window.addEventListener('resize', positionSlides);

    renderSlidesDOM();
    startAutoPlay();
}

/* ==========================================================================
   RARE VAULT ALLOCATIONS GRID (WITH 3D MOUSE-TILT CARDS)
   ========================================================================== */
function initVaultArchiveGrid() {
    const grid = document.getElementById('vaultArchiveGrid');
    if (!grid) return;

    const highlights = TIMEPIECES.filter((p) => p.vaultHighlight);

    grid.innerHTML = highlights
        .map(
            (p) => `
        <article class="archive-card" data-tilt-card>
            <div class="archive-badge">${p.vaultBadge}</div>
            <div class="archive-img-wrap" data-open-loupe="${p.id}">
                <img src="${p.image}" alt="${p.name}" loading="lazy">
            </div>
            <div class="archive-ref">${p.reference} · ${p.caliber}</div>
            <h3 class="archive-name">${p.name}</h3>
            <div class="archive-avail">${p.availability}</div>
            <div class="archive-footer">
                <span class="archive-price">${p.priceFormatted}</span>
                <div class="card-actions">
                    <button type="button" class="card-loupe-btn" data-open-loupe="${p.id}" aria-label="Inspect ${p.name}">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                            <circle cx="11" cy="11" r="7"/>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                        </svg>
                    </button>
                    <button type="button" class="card-reserve-btn" data-quick-reserve="${p.id}">
                        <span>Reserve</span>
                    </button>
                </div>
            </div>
        </article>
    `
        )
        .join('');

    // 3D Tilt interaction on archive cards
    grid.querySelectorAll('[data-tilt-card]').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(900px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener('pointerleave', () => {
            card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });

    grid.querySelectorAll('[data-open-loupe]').forEach((el) => {
        el.addEventListener('click', () => openLoupeModal(el.dataset.openLoupe));
    });

    grid.querySelectorAll('[data-quick-reserve]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const piece = TIMEPIECES.find((p) => p.id === btn.dataset.quickReserve);
            if (piece) addToVaultBag(piece, piece.sizes[0], piece.straps[0], '');
        });
    });
}

/* ==========================================================================
   3D INTERACTIVE HOLOGRAPHIC VVIP SOVEREIGN PASS CARD
   ========================================================================== */
function initSovereignCard3D() {
    const card = document.getElementById('sovereignCard3D');
    if (!card) return;

    card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotY = (x - 0.5) * 26;
        const rotX = (0.5 - y) * 20;

        card.style.setProperty('--cx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--cy', `${(y * 100).toFixed(1)}%`);
        card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(1.02)`;
    });

    card.addEventListener('pointerleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
        card.style.setProperty('--cx', '50%');
        card.style.setProperty('--cy', '50%');
    });
}

/* ==========================================================================
   PRIVATE LOUPE INSPECTOR MODAL (2.4× OPTICAL LOUPE + BESPOKE CONFIG)
   ========================================================================== */
function openLoupeModal(pieceId) {
    const piece = TIMEPIECES.find((p) => p.id === pieceId);
    const backdrop = document.getElementById('loupeModalBackdrop');
    if (!piece || !backdrop) return;

    state.activeLoupePiece = piece;
    state.loupeSize = piece.sizes[0];
    state.loupeStrap = piece.straps[0];

    const imgEl = document.getElementById('loupeImage');
    const lensEl = document.getElementById('opticalLoupeLens');
    if (imgEl) {
        imgEl.src = piece.image;
        imgEl.alt = piece.name;
    }
    if (lensEl) {
        lensEl.style.backgroundImage = `url("${piece.image}")`;
    }

    document.getElementById('loupeReference').textContent = piece.reference;
    document.getElementById('loupeCaliber').textContent = piece.caliber;
    document.getElementById('loupeTitle').textContent = piece.name;
    document.getElementById('loupePrice').textContent = piece.priceFormatted;
    document.getElementById('loupeAvail').textContent = piece.availability;
    document.getElementById('loupeDesc').textContent = piece.description;

    const specsGrid = document.getElementById('loupeSpecsGrid');
    const specEntries = [
        ['Case', piece.specs.case],
        ['Movement', piece.specs.movement],
        ['Frequency', piece.specs.frequency],
        ['Power Reserve', piece.specs.powerReserve],
        ['Architecture', piece.specs.jewels],
        ['Dial Finish', piece.specs.dial]
    ];
    specsGrid.innerHTML = specEntries
        .map(
            ([label, val]) => `
        <div>
            <div class="spec-row-label">${label}</div>
            <div class="spec-row-val">${val}</div>
        </div>
    `
        )
        .join('');

    // Sizes
    const sizesRow = document.getElementById('loupeSizesRow');
    sizesRow.innerHTML = piece.sizes
        .map(
            (sz, i) =>
                `<button type="button" class="option-pill ${i === 0 ? 'active' : ''}" data-size-val="${sz}">${sz}</button>`
        )
        .join('');
    sizesRow.querySelectorAll('.option-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
            state.loupeSize = btn.dataset.sizeVal;
            sizesRow.querySelectorAll('.option-pill').forEach((b) => b.classList.toggle('active', b === btn));
        });
    });

    // Straps
    const strapsRow = document.getElementById('loupeStrapsRow');
    strapsRow.innerHTML = piece.straps
        .map(
            (st, i) =>
                `<button type="button" class="option-pill ${i === 0 ? 'active' : ''}" data-strap-val="${st}">${st}</button>`
        )
        .join('');
    strapsRow.querySelectorAll('.option-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
            state.loupeStrap = btn.dataset.strapVal;
            strapsRow.querySelectorAll('.option-pill').forEach((b) => b.classList.toggle('active', b === btn));
        });
    });

    // Reset engraving input
    const engInput = document.getElementById('loupeEngravingInput');
    const engPreview = document.getElementById('engravingPreview');
    if (engInput) engInput.value = '';
    if (engPreview) engPreview.textContent = 'Caseback: TIMESHIFT · GENÈVE';

    backdrop.classList.add('open');
    document.body.classList.add('locked');
}

function closeLoupeModal() {
    const backdrop = document.getElementById('loupeModalBackdrop');
    if (backdrop) backdrop.classList.remove('open');
    if (!document.getElementById('vaultDrawer')?.classList.contains('open')) {
        document.body.classList.remove('locked');
    }
}

function initLoupeModal() {
    const backdrop = document.getElementById('loupeModalBackdrop');
    const closeBtn = document.getElementById('closeLoupeModalBtn');
    const stage = document.getElementById('loupeStage');
    const img = document.getElementById('loupeImage');
    const lens = document.getElementById('opticalLoupeLens');
    const engInput = document.getElementById('loupeEngravingInput');
    const engPreview = document.getElementById('engravingPreview');
    const reserveBtn = document.getElementById('loupeReserveBtn');
    const bookSalonBtn = document.getElementById('loupeBookSalonBtn');

    if (closeBtn) closeBtn.addEventListener('click', closeLoupeModal);
    if (backdrop) {
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeLoupeModal();
        });
    }

    // 2.4x Optical Loupe Lens math
    if (stage && img && lens) {
        const zoom = 2.4;
        stage.addEventListener('pointermove', (e) => {
            const imgRect = img.getBoundingClientRect();
            const stageRect = stage.getBoundingClientRect();
            if (!imgRect.width || !imgRect.height) return;

            const relX = e.clientX - imgRect.left;
            const relY = e.clientY - imgRect.top;

            if (relX < 0 || relX > imgRect.width || relY < 0 || relY > imgRect.height) {
                lens.classList.remove('active');
                return;
            }

            lens.classList.add('active');
            lens.style.left = `${e.clientX - stageRect.left}px`;
            lens.style.top = `${e.clientY - stageRect.top}px`;

            const bgW = imgRect.width * zoom;
            const bgH = imgRect.height * zoom;
            const lensHalf = lens.offsetWidth / 2;
            const bgX = -(relX * zoom - lensHalf);
            const bgY = -(relY * zoom - lensHalf);

            lens.style.backgroundSize = `${bgW}px ${bgH}px`;
            lens.style.backgroundPosition = `${bgX}px ${bgY}px`;
        });

        stage.addEventListener('pointerleave', () => {
            lens.classList.remove('active');
        });
    }

    if (engInput && engPreview) {
        engInput.addEventListener('input', () => {
            const val = engInput.value.trim();
            engPreview.textContent = val ? `Engraved: “${val}”` : 'Caseback: TIMESHIFT · GENÈVE';
        });
    }

    if (reserveBtn) {
        reserveBtn.addEventListener('click', () => {
            if (!state.activeLoupePiece) return;
            const engraving = engInput ? engInput.value.trim() : '';
            addToVaultBag(state.activeLoupePiece, state.loupeSize, state.loupeStrap, engraving);
            closeLoupeModal();
            openVaultDrawer();
        });
    }

    if (bookSalonBtn) {
        bookSalonBtn.addEventListener('click', () => {
            const name = state.activeLoupePiece?.name;
            closeLoupeModal();
            const salonSection = document.getElementById('salon');
            if (salonSection) salonSection.scrollIntoView({ behavior: 'smooth' });
            if (name) showToast(`Private salon viewing pre-selected for ${name}`);
        });
    }
}

/* ==========================================================================
   SLIDE-OVER PRIVATE VAULT BAG DRAWER
   ========================================================================== */
function addToVaultBag(piece, size, strap, engraving) {
    const key = `${piece.id}|${size}|${strap}|${engraving}`;
    const existing = state.vaultBag.find((item) => item.key === key);

    if (existing) {
        existing.qty += 1;
    } else {
        state.vaultBag.push({
            key,
            id: piece.id,
            name: piece.name,
            reference: piece.reference,
            price: piece.price,
            image: piece.image,
            size,
            strap,
            engraving,
            qty: 1
        });
    }

    saveVaultBag();
    renderVaultBag();
    pulseVaultBadge();
    showToast(`${piece.name} reserved in your Private Vault`);
}

function pulseVaultBadge() {
    const badge = document.getElementById('vaultBagCount');
    if (!badge) return;
    badge.classList.remove('pulse');
    void badge.offsetWidth;
    badge.classList.add('pulse');
    setTimeout(() => badge.classList.remove('pulse'), 400);
}

function renderVaultBag() {
    const countEl = document.getElementById('vaultBagCount');
    const itemsEl = document.getElementById('vaultDrawerItems');
    const totalEl = document.getElementById('vaultTotalVal');

    const totalCount = state.vaultBag.reduce((sum, i) => sum + i.qty, 0);
    const totalPrice = state.vaultBag.reduce((sum, i) => sum + i.price * i.qty, 0);

    if (countEl) countEl.textContent = String(totalCount);
    if (totalEl) totalEl.textContent = formatUSD(totalPrice);
    if (!itemsEl) return;

    if (!state.vaultBag.length) {
        itemsEl.innerHTML = `
            <div class="vault-empty-state">
                <p>Your Private Vault is Empty</p>
                <span>Explore the Sovereign Collections to reserve numbered haute horlogerie allocations.</span>
            </div>
        `;
        return;
    }

    itemsEl.innerHTML = state.vaultBag
        .map(
            (item, idx) => `
        <div class="vault-item-row">
            <div class="vault-item-thumb">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div>
                <div class="vault-item-name">${item.name}</div>
                <div class="vault-item-meta">
                    ${item.reference} · ${item.size}<br>
                    ${item.strap}${item.engraving ? `<br>Engraving: “${item.engraving}”` : ''}
                </div>
                <div class="vault-item-controls">
                    <span class="vault-item-price">${formatUSD(item.price * item.qty)}</span>
                    <div style="display:flex;align-items:center;">
                        <div class="qty-pill">
                            <button type="button" data-vault-dec="${idx}" aria-label="Decrease quantity">−</button>
                            <span>${item.qty}</span>
                            <button type="button" data-vault-inc="${idx}" aria-label="Increase quantity">+</button>
                        </div>
                        <button type="button" class="vault-remove-btn" data-vault-rem="${idx}">Remove</button>
                    </div>
                </div>
            </div>
        </div>
    `
        )
        .join('');

    itemsEl.querySelectorAll('[data-vault-inc]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.vaultInc);
            if (state.vaultBag[idx]) {
                state.vaultBag[idx].qty += 1;
                saveVaultBag();
                renderVaultBag();
            }
        });
    });

    itemsEl.querySelectorAll('[data-vault-dec]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.vaultDec);
            if (state.vaultBag[idx]) {
                if (state.vaultBag[idx].qty > 1) state.vaultBag[idx].qty -= 1;
                else state.vaultBag.splice(idx, 1);
                saveVaultBag();
                renderVaultBag();
            }
        });
    });

    itemsEl.querySelectorAll('[data-vault-rem]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.vaultRem);
            state.vaultBag.splice(idx, 1);
            saveVaultBag();
            renderVaultBag();
        });
    });
}

function openVaultDrawer() {
    document.getElementById('vaultDrawer')?.classList.add('open');
    document.getElementById('vaultDrawerBackdrop')?.classList.add('open');
    document.body.classList.add('locked');
}

function closeVaultDrawer() {
    document.getElementById('vaultDrawer')?.classList.remove('open');
    document.getElementById('vaultDrawerBackdrop')?.classList.remove('open');
    if (!document.getElementById('loupeModalBackdrop')?.classList.contains('open')) {
        document.body.classList.remove('locked');
    }
}

function initVaultDrawer() {
    document.getElementById('openVaultBagBtn')?.addEventListener('click', openVaultDrawer);
    document.getElementById('closeVaultDrawerBtn')?.addEventListener('click', closeVaultDrawer);
    document.getElementById('vaultDrawerBackdrop')?.addEventListener('click', closeVaultDrawer);

    document.getElementById('confirmAllocationBtn')?.addEventListener('click', () => {
        if (!state.vaultBag.length) {
            showToast('Select a timepiece to request an allocation.');
            return;
        }
        const refNum = `TS-ALLOC-${Math.floor(1000 + Math.random() * 9000)}`;
        const count = state.vaultBag.reduce((s, i) => s + i.qty, 0);
        state.vaultBag = [];
        saveVaultBag();
        renderVaultBag();
        closeVaultDrawer();
        showToast(`Allocation ${refNum} confirmed for ${count} timepiece(s). Concierge notified.`);
    });

    // Global Escape key handler
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLoupeModal();
            closeVaultDrawer();
        }
    });

    renderVaultBag();
}

/* ==========================================================================
   PRIVATE SALON CONCIERGE FORM
   ========================================================================== */
function initSalonConcierge() {
    const selector = document.getElementById('boutiqueSelector');
    const boutiqueInput = document.getElementById('salonBoutiqueInput');
    const form = document.getElementById('salonForm');
    const confirmation = document.getElementById('salonConfirmation');
    const confirmText = document.getElementById('salonConfirmationText');

    if (selector && boutiqueInput) {
        selector.querySelectorAll('.boutique-pill').forEach((pill) => {
            pill.addEventListener('click', () => {
                selector.querySelectorAll('.boutique-pill').forEach((p) => p.classList.toggle('active', p === pill));
                boutiqueInput.value = pill.dataset.boutique;
            });
        });
    }

    if (form && confirmation && confirmText) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('salonName')?.value.trim() || 'Distinguished Patron';
            const salon = boutiqueInput?.value || 'Geneva · Rue du Rhône';
            const interest = document.getElementById('salonInterest')?.value || 'Private Salon Viewing';
            const dossierCode = `TS-SALON-${Math.floor(1000 + Math.random() * 9000)}`;

            form.style.display = 'none';
            confirmText.textContent = `Thank you, ${name}. Your ${interest} at ${salon} has been assigned Dossier ${dossierCode}. Our Head of Private Clients will contact you within two hours.`;
            confirmation.classList.add('visible');
            showToast(`Private Salon Dossier ${dossierCode} issued.`);
        });
    }
}

/* ==========================================================================
   BOOTSTRAP
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initGenevaClock();
    initCursorAura();
    initNavigation();
    initThreeStages();
    initVaultCarousel();
    initVaultArchiveGrid();
    initSovereignCard3D();
    initLoupeModal();
    initVaultDrawer();
    initSalonConcierge();
});
