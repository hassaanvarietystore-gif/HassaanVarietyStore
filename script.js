/* ============================================
   HASSAAN VARIETY STORE — Master JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {

  /* ====== LOADER — reveal the page only when images are ready ====== */
  /* Waits for the page (and its eager images) to load so the site
     appears with images already in place — min 700ms, max 3.2s. */
  const loader = document.querySelector('.loader-screen');
  if (loader) {
    const MIN_MS = 700;
    const MAX_MS = 3200;
    const start = performance.now();
    const pageReady = new Promise((resolve) => {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', resolve, { once: true });
        setTimeout(resolve, MAX_MS);
      }
    });
    pageReady.then(() => {
      const remaining = Math.max(0, MIN_MS - (performance.now() - start));
      setTimeout(() => {
        loader.classList.add('hidden');
        setTimeout(() => loader.remove(), 500);
      }, remaining);
    });
  }

  /* ====== ANNOUNCEMENT BAR CLOSE ====== */
  const annClose = document.querySelector('.announcement-close');
  const annBar = document.querySelector('.announcement-bar');
  if (annClose && annBar) {
    annClose.addEventListener('click', () => {
      annBar.classList.add('hidden');
    });
  }

  /* ====== MOBILE MENU ====== */
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
      document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a:not(.mobile-dd-toggle)').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
    /* Mobile dropdown accordion */
    const mddToggle = document.querySelector('.mobile-dd-toggle');
    const mddSub = document.querySelector('.mobile-dd-sub');
    if (mddToggle && mddSub) {
      mddToggle.addEventListener('click', (e) => {
        e.preventDefault();
        mddToggle.classList.toggle('open');
        mddSub.classList.toggle('open');
      });
    }
  }

  /* ====== SCROLL TO TOP ====== */
  const scrollTopBtn = document.querySelector('.float-top');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    });
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ====== SCROLL ANIMATIONS ====== */
  const animElements = document.querySelectorAll('.animate-on-scroll');
  if (animElements.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Stagger delay for cards within same parent
          const siblings = entry.target.parentElement.querySelectorAll('.animate-on-scroll');
          let staggerIndex = 0;
          siblings.forEach((sib, i) => {
            if (sib === entry.target) staggerIndex = i;
          });
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, staggerIndex * 100);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    animElements.forEach(el => observer.observe(el));
  }

  /* ====== PRODUCT FILTER (Products Page) ====== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCategories = document.querySelectorAll('.product-category');
  if (filterBtns.length > 0 && productCategories.length > 0) {
    const applyProductFilter = (filter) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      const activeBtn = document.querySelector(`.filter-btn[data-filter="${filter}"]`) || document.querySelector('.filter-btn[data-filter="all"]');
      if (activeBtn) activeBtn.classList.add('active');
      productCategories.forEach(cat => {
        if (filter === 'all' || cat.getAttribute('data-category') === filter) {
          cat.style.display = 'block';
        } else {
          cat.style.display = 'none';
        }
      });
    };

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        applyProductFilter(btn.getAttribute('data-filter'));
      });
    });

    const pageHash = window.location.hash.replace('#', '');
    if (pageHash) {
      const targetCategory = document.getElementById(pageHash);
      if (targetCategory && targetCategory.classList.contains('product-category')) {
        applyProductFilter(targetCategory.getAttribute('data-category'));
        setTimeout(() => targetCategory.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      }
    }
  }

  /* ====== GALLERY FILTER ====== */
  const galleryBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gal-card, .gallery-item');
  if (galleryBtns.length > 0 && galleryItems.length > 0) {
    galleryBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        galleryBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        galleryItems.forEach(item => {
          if (filter === 'all' || item.getAttribute('data-filter') === filter) {
            item.style.display = 'block';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  /* ====== CONTACT FORM VALIDATION & SUBMIT ====== */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      let valid = true;
      const name = document.getElementById('cf-name');
      const phone = document.getElementById('cf-phone');
      const message = document.getElementById('cf-message');

      // Reset errors
      document.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));

      if (!name.value.trim()) {
        name.closest('.form-group').classList.add('error');
        valid = false;
      }
      if (!phone.value.trim() || phone.value.trim().length < 10) {
        phone.closest('.form-group').classList.add('error');
        valid = false;
      }
      if (!message.value.trim()) {
        message.closest('.form-group').classList.add('error');
        valid = false;
      }

      if (valid) {
        const waNumber = '923207789641';
        const whatsapp = document.getElementById('cf-whatsapp') ? document.getElementById('cf-whatsapp').value : '';
        const area = document.getElementById('cf-area') ? document.getElementById('cf-area').value : '';
        const subject = document.getElementById('cf-subject') ? document.getElementById('cf-subject').value : '';
        const text = `Hi, I'm contacting from Hassaan Variety Store Website.%0A%0A*Name:* ${name.value}%0A*Phone:* ${phone.value}%0A*WhatsApp:* ${whatsapp}%0A*Area:* ${area}%0A*Subject:* ${subject}%0A*Message:* ${message.value}`;
        
        // Show success
        const successMsg = document.querySelector('.form-success');
        if (successMsg) successMsg.classList.add('show');

        // Redirect to WhatsApp after brief delay
        setTimeout(() => {
          window.open(`https://wa.me/${waNumber}?text=${text}`, '_blank');
        }, 1000);

        contactForm.reset();
      }
    });
  }

  /* ====== COUNTER ANIMATION ====== */
  const counters = document.querySelectorAll('.counter-num');
  if (counters.length > 0) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.getAttribute('data-target'));
          let current = 0;
          const increment = target / 50;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              entry.target.textContent = target + (entry.target.getAttribute('data-suffix') || '');
              clearInterval(timer);
            } else {
              entry.target.textContent = Math.floor(current) + (entry.target.getAttribute('data-suffix') || '');
            }
          }, 30);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObserver.observe(c));
  }

});

/* ============================================================
   INSTANT IMAGES — Service Worker + background cache warming
   Registers sw.js which serves every image from cache
   (instant loads) and pre-caches all site images in the
   background so later pages open instantly on first visit.
   ============================================================ */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js')
      .then(function (reg) {
        const askToWarm = function () {
          if (reg.active) reg.active.postMessage({ type: 'warm-images' });
        };
        askToWarm();
        if (navigator.serviceWorker.ready) {
          navigator.serviceWorker.ready.then(function (r) {
            if (r.active) r.active.postMessage({ type: 'warm-images' });
          }).catch(function () {});
        }
      })
      .catch(function () { /* service worker unavailable — site still works */ });
  });
}
