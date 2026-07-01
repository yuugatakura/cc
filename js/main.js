(function () {
  "use strict";

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* Header scroll state */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile nav toggle */
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* Scroll reveal */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length) {
    var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry, i) {
            if (entry.isIntersecting) {
              setTimeout(function () {
                entry.target.classList.add("is-visible");
              }, i * 40);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
      );
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* Portfolio filter */
  var filterBar = document.querySelector(".filter-bar");
  if (filterBar) {
    var cards = document.querySelectorAll("[data-category]");
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter-btn");
      if (!btn) return;
      filterBar.querySelectorAll(".filter-btn").forEach(function (b) {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      var filter = btn.dataset.filter;
      cards.forEach(function (card) {
        var match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  }

  /* Lightbox */
  var lightbox = document.querySelector(".lightbox");
  if (lightbox) {
    var lbArt = lightbox.querySelector(".lightbox-art");
    var lbTitle = lightbox.querySelector(".lightbox-title");
    var lbCategory = lightbox.querySelector(".lightbox-category");
    var lbDesc = lightbox.querySelector(".lightbox-desc");
    var lastFocused = null;

    var openLightbox = function (card) {
      var art = card.querySelector(".art-tile");
      lbArt.className = "lightbox-art art-tile " + (art ? Array.from(art.classList).find(function (c) { return c.indexOf("tone-") === 0; }) : "");
      lbTitle.textContent = card.dataset.title || "";
      lbCategory.textContent = card.dataset.category || "";
      lbDesc.textContent = card.dataset.desc || "";
      lastFocused = document.activeElement;
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      lightbox.querySelector(".lightbox-close").focus();
    };
    var closeLightbox = function () {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocused) lastFocused.focus();
    };

    document.querySelectorAll(".project-card").forEach(function (card) {
      card.addEventListener("click", function () { openLightbox(card); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(card);
        }
      });
    });
    lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
    });
  }

  /* Testimonial carousel */
  var track = document.querySelector(".testimonial-track");
  if (track) {
    var slides = track.querySelectorAll(".testimonial-slide");
    var dotsWrap = document.querySelector(".testimonial-dots");
    var current = 0;
    var timer;

    var goTo = function (index) {
      slides[current].classList.remove("is-active");
      dotsWrap.children[current].classList.remove("is-active");
      current = (index + slides.length) % slides.length;
      slides[current].classList.add("is-active");
      dotsWrap.children[current].classList.add("is-active");
    };

    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "Show testimonial " + (i + 1));
        if (i === 0) dot.classList.add("is-active");
        dot.addEventListener("click", function () {
          goTo(i);
          resetTimer();
        });
        dotsWrap.appendChild(dot);
      });
    }

    var resetTimer = function () {
      clearInterval(timer);
      timer = setInterval(function () { goTo(current + 1); }, 6000);
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      resetTimer();
    }
  }

  /* Form validation (contact + newsletter) — client-side only */
  var validators = {
    required: function (v) { return v.trim().length > 0; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
  };

  function setFieldError(field, message) {
    var errorEl = field.parentElement.querySelector(".field-error");
    if (message) {
      field.setAttribute("aria-invalid", "true");
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add("is-visible");
      }
    } else {
      field.removeAttribute("aria-invalid");
      if (errorEl) {
        errorEl.textContent = "";
        errorEl.classList.remove("is-visible");
      }
    }
  }

  function validateField(field) {
    var rules = (field.dataset.validate || "").split(" ").filter(Boolean);
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      if (rule === "required" && !validators.required(field.value)) {
        setFieldError(field, "This field is required.");
        return false;
      }
      if (rule === "email" && field.value.trim() && !validators.email(field.value)) {
        setFieldError(field, "Please enter a valid email address.");
        return false;
      }
    }
    setFieldError(field, "");
    return true;
  }

  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    var statusEl = contactForm.querySelector(".form-status");
    var fields = contactForm.querySelectorAll("[data-validate]");

    fields.forEach(function (field) {
      field.addEventListener("blur", function () { validateField(field); });
    });

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      fields.forEach(function (field) {
        if (!validateField(field)) valid = false;
      });
      if (!valid) {
        var firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      var submitBtn = contactForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      setTimeout(function () {
        contactForm.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message";
        statusEl.classList.add("is-visible");
        statusEl.setAttribute("role", "status");
        statusEl.focus();
        setTimeout(function () { statusEl.classList.remove("is-visible"); }, 6000);
      }, 900);
    });
  }

  document.querySelectorAll(".newsletter-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input[type=email]");
      if (input && validators.email(input.value)) {
        input.value = "Thank you for subscribing!";
        input.disabled = true;
      }
    });
  });
})();
