// Scroll reveal animation
function reveal() {
    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach(element => {
        const windowHeight = window.innerHeight;
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < windowHeight - elementVisible) {
            element.classList.add('active');
        }
    });
    
    // Also handle collection cards and product cards that might need reveal
    const collectionCards = document.querySelectorAll('.collection-card:not(.reveal)');
    const productCards = document.querySelectorAll('.product-card:not(.reveal)');
    
    [...collectionCards, ...productCards].forEach(card => {
        const windowHeight = window.innerHeight;
        const cardTop = card.getBoundingClientRect().top;
        const cardVisible = 200;
        
        // Cards already have their own fade-in animation, but we can enhance visibility
        if (cardTop < windowHeight - cardVisible && !card.classList.contains('visible')) {
            card.classList.add('visible');
        }
    });
}

// Use Intersection Observer for better performance
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -150px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            // Stop observing once animated
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all reveal elements
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.reveal').forEach(el => {
        observer.observe(el);
    });
    // Initial check for elements already in view
    reveal();
});

window.addEventListener('scroll', reveal);
reveal(); // Initial check

// Cart functionality
let cartCount = 0;
let currentQuantity = 1;

function addToCart(productName, price) {
    cartCount++;
    const cartCounter = document.getElementById('cartCounter');
    cartCounter.textContent = cartCount;
    
    // Trigger bounce animation
    cartCounter.classList.remove('updated');
    // Force reflow to restart animation
    void cartCounter.offsetWidth;
    cartCounter.classList.add('updated');
    
    // Remove animation class after animation completes
    setTimeout(() => {
        cartCounter.classList.remove('updated');
    }, 500);
    
    // Show notification
    showNotification(`${productName} added to cart!`);
}

function addToCartFromModal() {
    const title = document.getElementById('modalTitle').textContent;
    const price = document.getElementById('modalPrice').textContent;
    const qty = currentQuantity;
    
    cartCount += qty;
    const cartCounter = document.getElementById('cartCounter');
    cartCounter.textContent = cartCount;
    
    // Trigger bounce animation
    cartCounter.classList.remove('updated');
    // Force reflow to restart animation
    void cartCounter.offsetWidth;
    cartCounter.classList.add('updated');
    
    // Remove animation class after animation completes
    setTimeout(() => {
        cartCounter.classList.remove('updated');
    }, 500);
    
    closeModal();
    showNotification(`${qty}x ${title} added to cart!`);
}

function showNotification(message) {
    // Create notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%);
        color: #000;
        padding: 1rem 2rem;
        border-radius: 50px;
        font-weight: 600;
        box-shadow: 0 10px 30px rgba(212, 175, 55, 0.3);
        z-index: 10001;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Quick View Modal
function openQuickView(title, price, productIdOrImage) {
    const modal = document.getElementById('quickViewModal');
    if (!modal) return;
    
    const titleEl = document.getElementById('modalTitle');
    const priceEl = document.getElementById('modalPrice');
    if (titleEl) titleEl.textContent = title;
    if (priceEl) priceEl.textContent = price;
    
    // If an image URL is provided, display the watch image in the modal
    if (productIdOrImage && typeof productIdOrImage === 'string' && productIdOrImage.includes('/')) {
        const mainImgContainer = modal.querySelector('.modal-main-image');
        if (mainImgContainer) {
            mainImgContainer.innerHTML = `<img src="${productIdOrImage}" alt="${title}" style="max-width: 85%; max-height: 280px; object-fit: contain; filter: drop-shadow(0 15px 30px rgba(0,0,0,0.85));">`;
        }
    }
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('quickViewModal');
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
    currentQuantity = 1;
    const qtyVal = document.getElementById('quantityValue');
    if (qtyVal) qtyVal.textContent = '1';
}

// Quantity controls
function incrementQuantity() {
    currentQuantity++;
    document.getElementById('quantityValue').textContent = currentQuantity;
}

function decrementQuantity() {
    if (currentQuantity > 1) {
        currentQuantity--;
        document.getElementById('quantityValue').textContent = currentQuantity;
    }
}

// Size selection
document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
    });
});

// Thumbnail gallery
document.querySelectorAll('.modal-thumbnail').forEach((thumb, index) => {
    thumb.addEventListener('click', function() {
        document.querySelectorAll('.modal-thumbnail').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
    });
});

// Size Guide Modal
function openSizeGuide(e) {
    e.preventDefault();
    document.getElementById('sizeGuideModal').classList.add('active');
}

function closeSizeGuide() {
    document.getElementById('sizeGuideModal').classList.remove('active');
}

// Close modals on outside click
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Close modals on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
});

// Newsletter form
document.getElementById('newsletterForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = this.querySelector('input[type="email"]').value;
    
    // Hide form and show success message
    this.style.display = 'none';
    document.getElementById('newsletterSuccess').classList.add('active');
    
    // Reset after 5 seconds
    setTimeout(() => {
        this.style.display = 'block';
        document.getElementById('newsletterSuccess').classList.remove('active');
        this.reset();
    }, 5000);
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
const navbarToggle = document.getElementById('navbarToggle');
const navbarMenu = document.getElementById('navbarMenu');
const navbarOverlay = document.getElementById('navbarOverlay');
const menuLinks = document.querySelectorAll('.menu-link');

function toggleMobileMenu() {
    navbarToggle.classList.toggle('active');
    navbarMenu.classList.toggle('active');
    navbarOverlay.classList.toggle('active');
    document.body.style.overflow = navbarMenu.classList.contains('active') ? 'hidden' : '';
}

function closeMobileMenu() {
    navbarToggle.classList.remove('active');
    navbarMenu.classList.remove('active');
    navbarOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

if (navbarToggle) {
    navbarToggle.addEventListener('click', toggleMobileMenu);
}

if (navbarOverlay) {
    navbarOverlay.addEventListener('click', closeMobileMenu);
}

// Close mobile menu when clicking on menu links
menuLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (window.innerWidth <= 767) {
            closeMobileMenu();
        }
    });
});

// Close mobile menu on window resize
window.addEventListener('resize', () => {
    if (window.innerWidth > 767) {
        closeMobileMenu();
    }
});

/* ============================================
   3D LUXURY WATCH CAROUSEL SHOWCASE ENGINE
   ============================================ */
function initLuxuryCarousel() {
    const stage = document.getElementById('carouselStage');
    const wrapper = document.getElementById('luxuryCarousel');
    if (!stage || !wrapper) return;

    const slides = Array.from(stage.querySelectorAll('.carousel-slide'));
    if (!slides.length) return;

    const total = slides.length;
    let currentIndex = 0;
    let isDragging = false;
    let startX = 0;
    let currentTranslate = 0;
    let autoPlayTimer = null;

    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const activeNum = document.getElementById('activeSlideNum');
    const timelineFill = document.getElementById('carouselTimelineFill');
    const dotsContainer = document.getElementById('carouselDots');

    // Generate pagination dots
    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.className = `carousel-dot ${i === 0 ? 'active' : ''}`;
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-label', `Navigate to timepiece ${i + 1}`);
            dot.addEventListener('click', () => {
                goToSlide(i);
                resetAutoPlay();
            });
            dotsContainer.appendChild(dot);
        });
    }

    function getMetrics() {
        const width = window.innerWidth;
        if (width <= 480) {
            return { spread: 135, zDistance: 45, rotateDeg: 18 };
        } else if (width <= 768) {
            return { spread: 190, zDistance: 70, rotateDeg: 22 };
        } else if (width <= 1100) {
            return { spread: 240, zDistance: 95, rotateDeg: 28 };
        } else {
            return { spread: 290, zDistance: 120, rotateDeg: 32 };
        }
    }

    function render() {
        const { spread, zDistance, rotateDeg } = getMetrics();

        slides.forEach((slide, i) => {
            let offset = i - currentIndex;

            // Circular wrapping for infinite carousel depth
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const absOffset = Math.abs(offset);

            if (absOffset === 0) {
                // Center / Active Timepiece
                slide.style.transform = `translateX(0px) translateZ(${zDistance}px) rotateY(0deg) scale(1.05)`;
                slide.style.zIndex = '12';
                slide.style.opacity = '1';
                slide.style.pointerEvents = 'auto';
                slide.style.filter = 'drop-shadow(0 25px 40px rgba(0, 0, 0, 0.85)) brightness(1)';
                slide.classList.add('is-active');
            } else if (absOffset === 1) {
                // Immediate Flanking Timepieces
                const dir = offset > 0 ? 1 : -1;
                slide.style.transform = `translateX(${dir * spread}px) translateZ(0px) rotateY(${-dir * rotateDeg}deg) scale(0.88)`;
                slide.style.zIndex = '8';
                slide.style.opacity = '0.78';
                slide.style.pointerEvents = 'auto';
                slide.style.filter = 'drop-shadow(0 15px 30px rgba(0, 0, 0, 0.75)) brightness(0.8)';
                slide.classList.remove('is-active');
            } else if (absOffset === 2) {
                // Secondary Outer Timepieces
                const dir = offset > 0 ? 1 : -1;
                slide.style.transform = `translateX(${dir * spread * 1.72}px) translateZ(${-zDistance}px) rotateY(${-dir * (rotateDeg + 10)}deg) scale(0.72)`;
                slide.style.zIndex = '5';
                slide.style.opacity = '0.38';
                slide.style.pointerEvents = 'none';
                slide.style.filter = 'drop-shadow(0 10px 20px rgba(0, 0, 0, 0.6)) brightness(0.5)';
                slide.classList.remove('is-active');
            } else {
                // Hidden Background Timepieces
                const dir = offset > 0 ? 1 : -1;
                slide.style.transform = `translateX(${dir * spread * 2.15}px) translateZ(${-zDistance * 2}px) rotateY(${-dir * 45}deg) scale(0.58)`;
                slide.style.zIndex = '1';
                slide.style.opacity = '0';
                slide.style.pointerEvents = 'none';
                slide.style.filter = 'brightness(0.3)';
                slide.classList.remove('is-active');
            }
        });

        // Update live index counter
        if (activeNum) {
            activeNum.textContent = String(currentIndex + 1).padStart(2, '0');
        }

        // Update timeline progress bar
        if (timelineFill) {
            timelineFill.style.width = `${((currentIndex + 1) / total) * 100}%`;
        }

        // Update pagination dots
        if (dotsContainer) {
            const dots = dotsContainer.querySelectorAll('.carousel-dot');
            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === currentIndex);
            });
        }
    }

    function goToSlide(index) {
        currentIndex = (index + total) % total;
        render();
    }

    function nextSlide() {
        goToSlide(currentIndex + 1);
    }

    function prevSlide() {
        goToSlide(currentIndex - 1);
    }

    // Direct click on adjacent cards rotates them into focus
    slides.forEach((slide, i) => {
        slide.addEventListener('click', (e) => {
            if (!e.target.closest('button') && !e.target.closest('a')) {
                if (i !== currentIndex) {
                    goToSlide(i);
                    resetAutoPlay();
                }
            }
        });
    });

    // Arrow Nav Buttons
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoPlay();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoPlay();
        });
    }

    // Touch & Swipe Controls
    wrapper.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
        pauseAutoPlay();
    }, { passive: true });

    wrapper.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        currentTranslate = e.touches[0].clientX - startX;
    }, { passive: true });

    wrapper.addEventListener('touchend', () => {
        if (!isDragging) return;
        isDragging = false;
        if (currentTranslate < -40) {
            nextSlide();
        } else if (currentTranslate > 40) {
            prevSlide();
        }
        currentTranslate = 0;
        resumeAutoPlay();
    });

    // Mouse Drag Controls
    let mouseStartX = 0;
    let isMouseDown = false;

    wrapper.addEventListener('mousedown', (e) => {
        if (e.target.closest('button') || e.target.closest('a')) return;
        mouseStartX = e.clientX;
        isMouseDown = true;
        pauseAutoPlay();
    });

    window.addEventListener('mousemove', (e) => {
        if (!isMouseDown) return;
        currentTranslate = e.clientX - mouseStartX;
    });

    window.addEventListener('mouseup', () => {
        if (!isMouseDown) return;
        isMouseDown = false;
        if (currentTranslate < -50) {
            nextSlide();
        } else if (currentTranslate > 50) {
            prevSlide();
        }
        currentTranslate = 0;
        resumeAutoPlay();
    });

    // Keyboard Arrow Keys Navigation
    document.addEventListener('keydown', (e) => {
        const rect = wrapper.getBoundingClientRect();
        const isInView = rect.top < window.innerHeight && rect.bottom > 0;
        if (isInView) {
            if (e.key === 'ArrowLeft') {
                prevSlide();
                resetAutoPlay();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
                resetAutoPlay();
            }
        }
    });

    // Category Filter Pills Navigation
    const filterPills = document.querySelectorAll('.filter-pill');
    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => {
                p.classList.remove('active');
                p.setAttribute('aria-selected', 'false');
            });
            pill.classList.add('active');
            pill.setAttribute('aria-selected', 'true');

            const filter = pill.dataset.filter;
            if (filter !== 'all') {
                const targetIdx = slides.findIndex(s => s.dataset.category === filter);
                if (targetIdx !== -1) {
                    goToSlide(targetIdx);
                    resetAutoPlay();
                }
            }
        });
    });

    // Auto-Play Timer (8 seconds interval for relaxed luxury pacing)
    function startAutoPlay() {
        if (autoPlayTimer) clearInterval(autoPlayTimer);
        autoPlayTimer = setInterval(nextSlide, 8000);
    }

    function pauseAutoPlay() {
        if (autoPlayTimer) clearInterval(autoPlayTimer);
    }

    function resumeAutoPlay() {
        startAutoPlay();
    }

    function resetAutoPlay() {
        pauseAutoPlay();
        startAutoPlay();
    }

    wrapper.addEventListener('mouseenter', pauseAutoPlay);
    wrapper.addEventListener('mouseleave', resumeAutoPlay);

    window.addEventListener('resize', () => {
        render();
    });

    // Initial positioning render
    render();
    startAutoPlay();
}

// Global window exposure for inline event handlers
window.addToCart = addToCart;
window.addToCartFromModal = addToCartFromModal;
window.openQuickView = openQuickView;
window.closeModal = closeModal;
window.openSizeGuide = openSizeGuide;
window.closeSizeGuide = closeSizeGuide;
window.incrementQuantity = incrementQuantity;
window.decrementQuantity = decrementQuantity;

// Initialize Carousel when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLuxuryCarousel);
} else {
    initLuxuryCarousel();
}
