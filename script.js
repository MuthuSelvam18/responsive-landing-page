/* ==========================================================
   MANUFACTURING CAROUSEL CLASS (mobile step-by-step view)
   Defined outside DOMContentLoaded so it can be referenced
   by window.manufacturingCarousel after DOM is ready.
   ========================================================== */

class ManufacturingCarousel {
  constructor() {
    this.currentSlide = 0;
    this.totalSlides  = 8;
    this.isAnimating  = false;

    this.slides = [
      { title: "Raw Material",    step: 1 },
      { title: "Extrusion",       step: 2 },
      { title: "Cooling",         step: 3 },
      { title: "Sizing",          step: 4 },
      { title: "Quality Control", step: 5 },
      { title: "Marking",         step: 6 },
      { title: "Cutting",         step: 7 },
      { title: "Packaging",       step: 8 },
    ];

    this.init();
  }

  init() {
    this.bindEvents();
    this.updateUI();
    this.setupSwipeGestures();
    this.setupKeyboardNavigation();
  }

  bindEvents() {
    document.getElementById("prevBtn").addEventListener("click", () => this.previousSlide());
    document.getElementById("nextBtn").addEventListener("click", () => this.nextSlide());
  }

  setupSwipeGestures() {
    const container = document.querySelector(".carousel-content");
    if (!container) return;

    let startX = 0, startY = 0, startTime = 0;

    container.addEventListener("touchstart", (e) => {
      startX    = e.touches[0].clientX;
      startY    = e.touches[0].clientY;
      startTime = Date.now();
    }, { passive: true });

    container.addEventListener("touchend", (e) => {
      this.handleSwipe(
        startX, startY,
        e.changedTouches[0].clientX,
        e.changedTouches[0].clientY,
        Date.now() - startTime
      );
    }, { passive: true });
  }

  handleSwipe(startX, startY, endX, endY, duration) {
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50 && duration < 300) {
      deltaX > 0 ? this.previousSlide() : this.nextSlide();
    }
  }

  setupKeyboardNavigation() {
    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft")  { e.preventDefault(); this.previousSlide(); }
      if (e.key === "ArrowRight") { e.preventDefault(); this.nextSlide();     }
    });
  }

  nextSlide()     { if (!this.isAnimating && this.currentSlide < this.totalSlides - 1) this.goToSlide(this.currentSlide + 1, "next"); }
  previousSlide() { if (!this.isAnimating && this.currentSlide > 0)                    this.goToSlide(this.currentSlide - 1, "prev"); }

  goToSlide(index, direction = "next") {
    if (this.isAnimating || index === this.currentSlide || index < 0 || index >= this.totalSlides) return;
    this.isAnimating = true;
    this.animateSlide(this.currentSlide, index, direction);
    this.currentSlide = index;
    this.updateUI();
    setTimeout(() => { this.isAnimating = false; }, 400);
  }

  animateSlide(fromIndex, toIndex, direction) {
    const slides     = document.querySelectorAll(".slide");
    const fromSlide  = slides[fromIndex];
    const toSlide    = slides[toIndex];

    toSlide.style.transform = direction === "next" ? "translateX(100%)" : "translateX(-100%)";
    toSlide.style.opacity   = "0";
    toSlide.style.position  = "absolute";
    toSlide.style.top       = "0";
    toSlide.style.left      = "0";
    toSlide.style.width     = "100%";
    toSlide.offsetHeight; // force reflow

    requestAnimationFrame(() => {
      fromSlide.style.transform = direction === "next" ? "translateX(-100%)" : "translateX(100%)";
      fromSlide.style.opacity   = "0";
      toSlide.style.transform   = "translateX(0)";
      toSlide.style.opacity     = "1";

      setTimeout(() => {
        slides.forEach((slide, i) => {
          slide.classList.remove("active");
          if (i === toIndex) {
            slide.classList.add("active");
            slide.style.position  = "relative";
            slide.style.transform = "";
            slide.style.opacity   = "";
          } else {
            slide.style.position  = "absolute";
            slide.style.transform = "translateX(100%)";
            slide.style.opacity   = "0";
          }
        });
      }, 400);
    });
  }

  updateUI() {
    const data    = this.slides[this.currentSlide];
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");

    document.getElementById("stepBadge").textContent = `Step ${data.step}/8: ${data.title}`;
    prevBtn.disabled     = this.currentSlide === 0;
    nextBtn.disabled     = this.currentSlide === this.totalSlides - 1;
    prevBtn.style.opacity = prevBtn.disabled ? "0.5" : "1";
    nextBtn.style.opacity = nextBtn.disabled ? "0.5" : "1";
  }

  goToStep(stepNumber) {
    if (stepNumber >= 1 && stepNumber <= this.totalSlides) {
      this.goToSlide(stepNumber - 1, stepNumber > this.currentSlide + 1 ? "next" : "prev");
    }
  }

  getCurrentStep() {
    return { step: this.currentSlide + 1, title: this.slides[this.currentSlide].title, total: this.totalSlides };
  }
}


/* ==========================================================
   COMPANY LOGOS — responsive count
   Defined as a standalone function so resize can call it.
   ========================================================== */

function handleCompanyLogos() {
  const companyLogos = document.querySelector(".company-logos");
  if (!companyLogos) return;
  const logoImages  = companyLogos.querySelectorAll("img");
  if (logoImages.length === 0) return;

  const w = window.innerWidth;
  const limit = w >= 1240 ? 6 : w >= 1000 ? 5 : w >= 550 ? 4 : 3;

  logoImages.forEach((img, i) => {
    img.style.display = i < limit ? "block" : "none";
  });
}

window.addEventListener("resize", handleCompanyLogos);


/* ==========================================================
   MAIN INITIALISATION — single DOMContentLoaded
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* --------------------------------------------------------
     1. STICKY HEADER
     Slides in from top after scrolling past the product
     section; slides back out when scrolling back up.
  -------------------------------------------------------- */

  const header           = document.getElementById("mainHeader");
  const productSection   = document.querySelector(".product-detail-section");
  const stickyProductBar = document.getElementById("stickyProductBar");
  const stickyThumb      = document.getElementById("stickyProductThumb");
  let   stickyActive     = false;

  /* Position the product bar directly below the header */
  function positionProductBar() {
    if (stickyProductBar) {
      stickyProductBar.style.top = header.offsetHeight + "px";
    }
  }
  positionProductBar();
  window.addEventListener("resize", positionProductBar);

  window.addEventListener("scroll", () => {
    if (!productSection) return;
    const sectionBottom = productSection.getBoundingClientRect().bottom;

    if (sectionBottom <= 0) {
      if (!stickyActive) {
        stickyActive = true;
        header.style.transform = "translateY(-100%)";
        header.classList.add("sticky");
        positionProductBar();
        /* Double rAF: first frame sets the off-screen position,
           second frame triggers the CSS transition to slide in. */
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            header.style.transform = "translateY(0)";
            if (stickyProductBar) stickyProductBar.classList.add("visible");
          });
        });
      }
    } else {
      if (stickyActive) {
        stickyActive = false;
        header.style.transform = "translateY(-100%)";
        if (stickyProductBar) stickyProductBar.classList.remove("visible");
        setTimeout(() => {
          header.classList.remove("sticky");
          header.style.transform = "";
        }, 300);
      }
    }
  });


  /* --------------------------------------------------------
     2. IMAGE CAROUSEL (main product images)
     Arrows and thumbnail clicks update the main image.
  -------------------------------------------------------- */

  const mainProductImage = document.querySelector(".main-product-image");
  const thumbnails       = document.querySelectorAll(".thumbnail");
  const leftArrow        = document.querySelector(".left-arrow");
  const rightArrow       = document.querySelector(".right-arrow");
  let   currentIndex     = 0;

  if (mainProductImage && thumbnails.length > 0) {
    function updateImage(index) {
      thumbnails.forEach((t) => t.classList.remove("active"));
      thumbnails[index].classList.add("active");
      mainProductImage.src = thumbnails[index].src;
      currentIndex = index;
      /* Keep the sticky bar thumbnail in sync */
      if (stickyThumb) stickyThumb.src = thumbnails[index].src;
    }

    thumbnails.forEach((thumb, i) => {
      thumb.addEventListener("click", () => updateImage(i));
    });

    if (rightArrow) {
      rightArrow.addEventListener("click", () => {
        currentIndex = (currentIndex + 1) % thumbnails.length;
        updateImage(currentIndex);
      });
    }

    if (leftArrow) {
      leftArrow.addEventListener("click", () => {
        currentIndex = (currentIndex - 1 + thumbnails.length) % thumbnails.length;
        updateImage(currentIndex);
      });
    }
  }


  /* --------------------------------------------------------
     3. IMAGE ZOOM PREVIEW
     Shows a magnified view beside whichever carousel image
     the user hovers — main image AND each thumbnail.
     Uses position:fixed so getBoundingClientRect() coords
     map directly to the viewport.
  -------------------------------------------------------- */

  const mainImageContainer = document.querySelector(".main-image-container");
  const zoomPreview        = document.querySelector(".thumbnail-zoom-preview");

  function showZoom(e, imageEl, anchorRect) {
    const rect     = anchorRect || imageEl.getBoundingClientRect();
    const x        = e.clientX - rect.left;
    const y        = e.clientY - rect.top;
    const xPercent = (x / rect.width)  * 100;
    const yPercent = (y / rect.height) * 100;

    zoomPreview.style.display         = "block";
    zoomPreview.style.backgroundImage = `url(${imageEl.src})`;
    zoomPreview.style.backgroundPosition = `${xPercent}% ${yPercent}%`;

    const previewW = 250;
    const previewH = 250;
    let left = rect.right + 20;
    let top  = rect.top;

    /* Clamp so preview never escapes the viewport */
    if (left + previewW > window.innerWidth)  left = rect.left - previewW - 20;
    if (top  + previewH > window.innerHeight) top  = window.innerHeight - previewH - 10;
    if (top  < 0) top = 10;

    zoomPreview.style.left = left + "px";
    zoomPreview.style.top  = top  + "px";
  }

  if (mainImageContainer && zoomPreview && mainProductImage) {
    /* Zoom on main image */
    mainImageContainer.addEventListener("mousemove", (e) => {
      showZoom(e, mainProductImage, mainImageContainer.getBoundingClientRect());
    });
    mainImageContainer.addEventListener("mouseleave", () => {
      zoomPreview.style.display = "none";
    });

    /* Zoom on thumbnails — PDF requires "any carousel image" */
    thumbnails.forEach((thumb) => {
      thumb.addEventListener("mousemove", (e) => {
        showZoom(e, thumb, thumb.getBoundingClientRect());
      });
      thumb.addEventListener("mouseleave", () => {
        zoomPreview.style.display = "none";
      });
    });
  }


  /* Mobile/tablet shows logo only — no hamburger per Figma design */


  /* --------------------------------------------------------
     5. PRODUCTS DROPDOWN TOGGLE
  -------------------------------------------------------- */

  const dropdown     = document.querySelector(".dropdown");
  const dropdownMenu = dropdown ? dropdown.querySelector(".dropdown-menu") : null;

  if (dropdown && dropdownMenu) {
    dropdown.querySelector(".dropdown-toggle").addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropdownMenu.classList.toggle("show");
    });

    document.addEventListener("click", (e) => {
      if (!dropdown.contains(e.target)) dropdownMenu.classList.remove("show");
    });
  }


  /* --------------------------------------------------------
     6. COMPANY LOGOS — init responsive count
  -------------------------------------------------------- */

  handleCompanyLogos();


  /* --------------------------------------------------------
     7. FAQ ACCORDION
  -------------------------------------------------------- */

  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");

    question.addEventListener("click", () => {
      const isActive = item.classList.contains("active");

      /* Close all */
      faqItems.forEach((faqItem) => {
        faqItem.classList.remove("active");
        faqItem.querySelector(".faq-question").setAttribute("aria-expanded", "false");
      });

      /* Open clicked if it was closed */
      if (!isActive) {
        item.classList.add("active");
        question.setAttribute("aria-expanded", "true");
      }
    });
  });


  /* --------------------------------------------------------
     8. EMAIL CATALOGUE FORM
  -------------------------------------------------------- */

  const emailInput = document.querySelector(".email-input");
  const sendButton = document.querySelector(".send-catalogue-btn");

  if (sendButton && emailInput) {
    sendButton.addEventListener("click", () => {
      const email = emailInput.value.trim();
      if (!email)            { alert("Please enter your email address");  emailInput.focus(); return; }
      if (!isValidEmail(email)) { alert("Please enter a valid email address"); emailInput.focus(); return; }

      const originalText    = sendButton.textContent;
      sendButton.textContent = "SENDING...";
      sendButton.disabled    = true;

      setTimeout(() => {
        sendButton.textContent = "SENT ✓";
        setTimeout(() => {
          sendButton.textContent = originalText;
          sendButton.disabled    = false;
          emailInput.value       = "";
          alert("Catalogue sent successfully! Check your email.");
        }, 2000);
      }, 1500);
    });

    emailInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") sendButton.click();
    });
  }


  /* --------------------------------------------------------
     9. APPLICATIONS CAROUSEL
  -------------------------------------------------------- */

  const appCarouselTrack = document.querySelector(".applications-carousel .carousel-track");
  const appPrevBtn       = document.querySelector(".applications-section .prev-btn");
  const appNextBtn       = document.querySelector(".applications-section .next-btn");
  const appCards         = document.querySelectorAll(".application-card");

  if (appCarouselTrack && appCards.length > 0) {
    let appIndex = 0;
    const cardWidth = appCards[0].offsetWidth + 12;

    function updateAppCarousel() {
      appCarouselTrack.style.transform = `translateX(${-appIndex * cardWidth}px)`;
      const maxIdx = Math.max(0, appCards.length - Math.floor(appCarouselTrack.parentElement.offsetWidth / cardWidth));
      if (appPrevBtn) appPrevBtn.disabled = appIndex === 0;
      if (appNextBtn) appNextBtn.disabled = appIndex >= maxIdx;
    }

    if (appPrevBtn) appPrevBtn.addEventListener("click", () => { if (appIndex > 0) { appIndex--; updateAppCarousel(); } });
    if (appNextBtn) appNextBtn.addEventListener("click", () => {
      const maxIdx = Math.max(0, appCards.length - Math.floor(appCarouselTrack.parentElement.offsetWidth / cardWidth));
      if (appIndex < maxIdx) { appIndex++; updateAppCarousel(); }
    });

    updateAppCarousel();

    window.addEventListener("resize", () => {
      const maxIdx = Math.max(0, appCards.length - Math.floor(appCarouselTrack.parentElement.offsetWidth / cardWidth));
      if (appIndex > maxIdx) appIndex = maxIdx;
      updateAppCarousel();
    });

    /* Drag-to-scroll on desktop */
    let isDragging = false, dragStartX, dragScrollLeft;
    appCarouselTrack.addEventListener("mousedown",  (e) => { isDragging = true;  appCarouselTrack.style.cursor = "grabbing"; dragStartX = e.pageX - appCarouselTrack.offsetLeft; dragScrollLeft = appCarouselTrack.scrollLeft; });
    appCarouselTrack.addEventListener("mouseleave", ()  => { isDragging = false; appCarouselTrack.style.cursor = "grab"; });
    appCarouselTrack.addEventListener("mouseup",    ()  => { isDragging = false; appCarouselTrack.style.cursor = "grab"; });
    appCarouselTrack.addEventListener("mousemove",  (e) => {
      if (!isDragging) return;
      e.preventDefault();
      appCarouselTrack.scrollLeft = dragScrollLeft - (e.pageX - appCarouselTrack.offsetLeft - dragStartX) * 2;
    });
  }


  /* --------------------------------------------------------
     10. MANUFACTURING PROCESS TABS (desktop)
  -------------------------------------------------------- */

  const tabButtons  = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetTab = button.getAttribute("data-tab");
      tabButtons.forEach( (btn)     => btn.classList.remove("active"));
      tabContents.forEach((content) => content.classList.remove("active"));
      button.classList.add("active");
      const target = document.getElementById(targetTab);
      if (target) target.classList.add("active");
    });
  });


  /* --------------------------------------------------------
     11. CONTACT FORM SUBMISSION
  -------------------------------------------------------- */

  const contactForm = document.querySelector(".contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const submitBtn  = contactForm.querySelector(".request-quote-btn");
      const origText   = submitBtn.textContent;
      submitBtn.disabled    = true;
      submitBtn.textContent = "Submitting...";

      setTimeout(() => {
        submitBtn.textContent = "Quote Requested ✓";
        setTimeout(() => {
          submitBtn.textContent = origText;
          submitBtn.disabled    = false;
          contactForm.reset();
        }, 2000);
      }, 1500);
    });
  }


  /* --------------------------------------------------------
     12. DOWNLOAD BUTTONS
  -------------------------------------------------------- */

  document.querySelectorAll(".download-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.dataset.file) return;
      const origHTML          = btn.innerHTML;
      btn.innerHTML           = "Downloading…";
      btn.style.pointerEvents = "none";
      setTimeout(() => {
        btn.innerHTML           = origHTML;
        btn.style.pointerEvents = "";
      }, 1500);
    });
  });


  /* --------------------------------------------------------
     13. TESTIMONIALS CAROUSEL (drag + touch swipe)
  -------------------------------------------------------- */

  const testimonialsCarousel = document.querySelector(".testimonials-carousel");
  const testTrack            = testimonialsCarousel ? testimonialsCarousel.querySelector(".carousel-track") : null;

  if (testTrack) {
    let testDragging = false, testStartX, testScrollLeft;

    testTrack.addEventListener("mousedown",  (e) => { testDragging = true;  testTrack.classList.add("active-drag");    testStartX = e.pageX - testTrack.offsetLeft; testScrollLeft = testTrack.scrollLeft; });
    testTrack.addEventListener("mouseleave", ()  => { testDragging = false; testTrack.classList.remove("active-drag"); });
    testTrack.addEventListener("mouseup",    ()  => { testDragging = false; testTrack.classList.remove("active-drag"); });
    testTrack.addEventListener("mousemove",  (e) => {
      if (!testDragging) return;
      e.preventDefault();
      testTrack.scrollLeft = testScrollLeft - (e.pageX - testTrack.offsetLeft - testStartX) * 1.5;
    });

    testTrack.addEventListener("touchstart", (e) => { testDragging = true;  testStartX = e.touches[0].pageX - testTrack.offsetLeft; testScrollLeft = testTrack.scrollLeft; });
    testTrack.addEventListener("touchend",   ()  => { testDragging = false; });
    testTrack.addEventListener("touchmove",  (e) => {
      if (!testDragging) return;
      testTrack.scrollLeft = testScrollLeft - (e.touches[0].pageX - testTrack.offsetLeft - testStartX) * 1.5;
    });
  }


  /* --------------------------------------------------------
     14. PORTFOLIO — Learn More buttons
  -------------------------------------------------------- */

  document.querySelectorAll(".learn-more-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const cardTitle = button.closest(".portfolio-card").querySelector("h3").textContent;
      alert(`Learn More: ${cardTitle}`);
    });
  });


  /* --------------------------------------------------------
     15. CTA — Talk to an Expert
  -------------------------------------------------------- */

  const talkToExpertBtn = document.querySelector(".talk-to-expert-btn");
  if (talkToExpertBtn) {
    talkToExpertBtn.addEventListener("click", () => {
      alert("Connecting you with an expert! Please wait...");
    });
  }


  /* --------------------------------------------------------
     16. MANUFACTURING CAROUSEL (mobile step view)
  -------------------------------------------------------- */

  window.manufacturingCarousel = new ManufacturingCarousel();


  /* --------------------------------------------------------
     17. MODALS
     Modal 1 (emailCatalogueModal)  — Download Full Technical Datasheet
     Modal 2 (requestQuoteModal)    — Get Custom Quote / Request a Quote
  -------------------------------------------------------- */

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    const firstInput = modal.querySelector("input");
    if (firstInput) setTimeout(() => firstInput.focus(), 100);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }

  /* Triggers */
  document.querySelector(".download-button")?.addEventListener("click", () => openModal("emailCatalogueModal"));
  document.querySelector(".primary-button")?.addEventListener("click",  () => openModal("requestQuoteModal"));
  document.querySelector(".quote-button")?.addEventListener("click",    () => openModal("requestQuoteModal"));

  /* Close on X button */
  document.querySelectorAll(".modal-close").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.closest(".modal-overlay")));
  });

  /* Close on backdrop click */
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal(overlay);
    });
  });

  /* Close on Escape key */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay.active").forEach(closeModal);
    }
  });

  /* Modal 1 form submit */
  document.getElementById("emailCatalogueForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const btn      = e.target.querySelector(".modal-submit-btn");
    const origText = btn.textContent;
    btn.disabled    = true;
    btn.textContent = "Sending...";
    setTimeout(() => {
      btn.textContent = "Sent ✓";
      setTimeout(() => {
        closeModal(document.getElementById("emailCatalogueModal"));
        e.target.reset();
        btn.textContent = origText;
        btn.disabled    = false;
      }, 1200);
    }, 1500);
  });

  /* Modal 2 form submit */
  document.getElementById("requestQuoteForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const btn      = e.target.querySelector(".modal-submit-btn");
    const origText = btn.textContent;
    btn.disabled    = true;
    btn.textContent = "Submitting...";
    setTimeout(() => {
      btn.textContent = "Submitted ✓";
      setTimeout(() => {
        closeModal(document.getElementById("requestQuoteModal"));
        e.target.reset();
        btn.textContent = origText;
        btn.disabled    = false;
      }, 1200);
    }, 1500);
  });


  /* --------------------------------------------------------
     UTILITY
  -------------------------------------------------------- */

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

}); /* end DOMContentLoaded */


/* ==========================================================
   PAGE VISIBILITY — stop any running animations when tab
   is hidden to avoid stale state on return.
   ========================================================== */

document.addEventListener("visibilitychange", () => {
  if (document.hidden && window.manufacturingCarousel) {
    window.manufacturingCarousel.isAnimating = false;
  }
});


/* ==========================================================
   CONTEXT MENU — prevent long-press menu inside carousel
   ========================================================== */

document.addEventListener("contextmenu", (e) => {
  if (e.target.closest(".carousel-card")) e.preventDefault();
});
