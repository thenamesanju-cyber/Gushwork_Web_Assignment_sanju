/**
 * Mangalam HDPE Pipes - Interactive Features
 * 
 * Features:
 * 1. Sticky Header - appears/disappears on scroll direction
 * 2. Image Carousel - navigation, thumbnails, auto-play
 * 3. Image Zoom - hover-based magnified preview
 * 4. Mobile hamburger menu
 */

document.addEventListener('DOMContentLoaded', () => {
  // ============================================================
  // 1. STICKY HEADER - Show on scroll down past first fold,
  //    hide when scrolling back to top
  // ============================================================
  const stickyHeader = document.getElementById('stickyHeader');
  const productSection = document.getElementById('productSection');
  let lastScrollY = 0;
  let ticking = false;

  /**
   * Determines whether to show or hide the sticky header
   * based on scroll position and direction.
   */
  function handleStickyHeader() {
    const currentScrollY = window.scrollY;
    // Height of the first fold (product section offset + its height)
    const firstFoldEnd = productSection
      ? productSection.offsetTop + productSection.offsetHeight * 0.3
      : 400;

    if (currentScrollY > firstFoldEnd) {
      // Past first fold: show header when scrolling down
      stickyHeader.classList.add('visible');
    } else {
      // Within first fold: hide header
      stickyHeader.classList.remove('visible');
    }

    // Hide header if user scrolls back to the very top
    if (currentScrollY < 100) {
      stickyHeader.classList.remove('visible');
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(handleStickyHeader);
      ticking = true;
    }
  }, { passive: true });

  // ============================================================
  // 2. IMAGE CAROUSEL
  // ============================================================
  const images = [
    'assets/images/img1.png',
    'assets/images/img2.png',
    'assets/images/img3.png',
    'assets/images/img4.png',
    'assets/images/img5.png'
  ];

  let currentIndex = 0;
  let autoPlayInterval = null;

  const mainImage = document.getElementById('mainCarouselImage');
  const zoomImage = document.getElementById('zoomImage');
  const counter = document.getElementById('carouselCounter');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const thumbnails = document.querySelectorAll('.thumbnail');
  const dots = document.querySelectorAll('.dot');

  /**
   * Updates the carousel to display the image at the given index.
   * @param {number} index - The image index (0-based)
   */
  function goToSlide(index) {
    // Wrap around
    if (index < 0) index = images.length - 1;
    if (index >= images.length) index = 0;
    currentIndex = index;

    // Fade transition
    mainImage.style.opacity = '0';
    setTimeout(() => {
      mainImage.src = images[currentIndex];
      mainImage.alt = `Premium HDPE Pipes - Image ${currentIndex + 1} of ${images.length}`;
      if (zoomImage) zoomImage.src = images[currentIndex];
      mainImage.style.opacity = '1';
    }, 150);

    // Update counter
    counter.textContent = `${currentIndex + 1} / ${images.length}`;

    // Update active thumbnail
    thumbnails.forEach((thumb, i) => {
      thumb.classList.toggle('active', i === currentIndex);
      thumb.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false');
    });

    // Update active dot (mobile)
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  // Arrow click handlers
  prevBtn.addEventListener('click', () => {
    goToSlide(currentIndex - 1);
    resetAutoPlay();
  });

  nextBtn.addEventListener('click', () => {
    goToSlide(currentIndex + 1);
    resetAutoPlay();
  });

  // Thumbnail click handlers
  thumbnails.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const idx = parseInt(thumb.dataset.index, 10);
      goToSlide(idx);
      resetAutoPlay();
    });
  });

  // Dot click handlers (mobile)
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.dataset.index, 10);
      goToSlide(idx);
      resetAutoPlay();
    });
  });

  // Keyboard navigation for carousel
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      goToSlide(currentIndex - 1);
      resetAutoPlay();
    }
    if (e.key === 'ArrowRight') {
      goToSlide(currentIndex + 1);
      resetAutoPlay();
    }
  });

  // Auto-play carousel every 5 seconds
  function startAutoPlay() {
    autoPlayInterval = setInterval(() => {
      goToSlide(currentIndex + 1);
    }, 5000);
  }

  function resetAutoPlay() {
    clearInterval(autoPlayInterval);
    startAutoPlay();
  }

  startAutoPlay();

  // Touch swipe support for mobile
  let touchStartX = 0;
  let touchEndX = 0;
  const carouselMain = document.getElementById('carouselMain');

  carouselMain.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carouselMain.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToSlide(currentIndex + 1); // swipe left = next
      } else {
        goToSlide(currentIndex - 1); // swipe right = prev
      }
      resetAutoPlay();
    }
  }, { passive: true });

  // ============================================================
  // 3. IMAGE ZOOM ON HOVER
  // ============================================================
  const zoomPreview = document.getElementById('zoomPreview');

  // Only enable zoom on desktop (viewport > 1024px)
  function isDesktop() {
    return window.innerWidth > 1024;
  }

  /**
   * On mouse move over the main carousel image,
   * positions the zoomed image to follow the cursor.
   */
  carouselMain.addEventListener('mousemove', (e) => {
    if (!isDesktop()) return;

    const rect = carouselMain.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; // 0 to 1
    const y = (e.clientY - rect.top) / rect.height;  // 0 to 1

    // Show zoom preview
    zoomPreview.classList.add('active');
    zoomImage.src = images[currentIndex];

    // Position the zoomed image (scale 2x, centered on cursor)
    const zoomX = x * 100;
    const zoomY = y * 100;
    zoomImage.style.transformOrigin = `${zoomX}% ${zoomY}%`;
    zoomImage.style.transform = `scale(1)`;
    zoomImage.style.objectPosition = `${zoomX}% ${zoomY}%`;
  });

  carouselMain.addEventListener('mouseenter', () => {
    if (!isDesktop()) return;
    zoomPreview.classList.add('active');
  });

  carouselMain.addEventListener('mouseleave', () => {
    zoomPreview.classList.remove('active');
  });

  // ============================================================
  // 4. MOBILE HAMBURGER MENU
  // ============================================================
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburgerBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburgerBtn.classList.toggle('active');
    hamburgerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close mobile menu on link click
  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburgerBtn.classList.remove('active');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // ============================================================
  // 5. SCROLL-TRIGGERED ANIMATIONS (Intersection Observer)
  // ============================================================
  const animateElements = document.querySelectorAll(
    '.detail-card, .trusted-title, .footer-col'
  );

  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animateElements.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
});
