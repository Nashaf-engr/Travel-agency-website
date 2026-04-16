const body = document.body;
const header = document.getElementById("siteHeader");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const themeToggle = document.getElementById("themeToggle");
const themeToggleIcon = themeToggle.querySelector(".theme-toggle__icon");
const loader = document.getElementById("pageLoader");
const modal = document.getElementById("bookingModal");
const openBookingButtons = document.querySelectorAll("[data-open-booking]");
const closeBookingButtons = document.querySelectorAll("[data-close-booking]");
const contactForm = document.getElementById("contactForm");
const bookingForm = document.getElementById("bookingForm");
const formStatus = document.getElementById("formStatus");
const bookingStatus = document.getElementById("bookingStatus");
const testimonialCards = Array.from(document.querySelectorAll(".testimonial-card"));
const prevButton = document.getElementById("prevTestimonial");
const nextButton = document.getElementById("nextTestimonial");

let currentTestimonial = 0;
let testimonialInterval;

const moonIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M20.2 14.1A8.7 8.7 0 0 1 9.9 3.8a.55.55 0 0 0-.77-.63A10.2 10.2 0 1 0 20.83 14.9a.55.55 0 0 0-.63-.78Z"
    ></path>
  </svg>
`;

const sunIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0-5a.75.75 0 0 1 .75.75v2.1a.75.75 0 0 1-1.5 0v-2.1A.75.75 0 0 1 12 2Zm0 16.15a.75.75 0 0 1 .75.75V21a.75.75 0 0 1-1.5 0v-2.1a.75.75 0 0 1 .75-.75ZM4.57 3.5a.75.75 0 0 1 1.06 0l1.48 1.49a.75.75 0 1 1-1.06 1.06L4.57 4.56a.75.75 0 0 1 0-1.06Zm12.32 12.32a.75.75 0 0 1 1.06 0l1.49 1.48a.75.75 0 1 1-1.06 1.06l-1.49-1.48a.75.75 0 0 1 0-1.06ZM2 12c0-.41.34-.75.75-.75h2.1a.75.75 0 0 1 0 1.5h-2.1A.75.75 0 0 1 2 12Zm16.15 0c0-.41.34-.75.75-.75H21a.75.75 0 0 1 0 1.5h-2.1a.75.75 0 0 1-.75-.75ZM4.57 20.5a.75.75 0 0 1 0-1.06l1.48-1.49a.75.75 0 1 1 1.06 1.06L5.63 20.5a.75.75 0 0 1-1.06 0Zm12.32-12.32a.75.75 0 0 1 0-1.06l1.49-1.49a.75.75 0 1 1 1.06 1.06l-1.49 1.49a.75.75 0 0 1-1.06 0Z"
    ></path>
  </svg>
`;

// Update header styling once the page begins scrolling.
function setScrolledHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

function toggleMenu(forceState) {
  const shouldOpen = typeof forceState === "boolean" ? forceState : !navMenu.classList.contains("is-open");
  navMenu.classList.toggle("is-open", shouldOpen);
  navToggle.setAttribute("aria-expanded", String(shouldOpen));
}

function setTheme(theme) {
  const isDark = theme === "dark";
  body.classList.toggle("dark-mode", isDark);
  themeToggleIcon.innerHTML = isDark ? sunIcon : moonIcon;
  localStorage.setItem("azure-escape-theme", theme);
}

function initTheme() {
  const savedTheme = localStorage.getItem("azure-escape-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(savedTheme || (prefersDark ? "dark" : "light"));
}

function openModal() {
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  body.style.overflow = "";
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.style.color = isError ? "#ff6b6b" : "";
}

function handleContactSubmit(event) {
  event.preventDefault();

  const name = contactForm.name.value.trim();
  const email = contactForm.email.value.trim();
  const message = contactForm.message.value.trim();

  if (!name || !email || !message) {
    setStatus(formStatus, "Please complete all fields before sending your message.", true);
    return;
  }

  if (!validateEmail(email)) {
    setStatus(formStatus, "Please enter a valid email address.", true);
    return;
  }

  setStatus(formStatus, "Thanks! Your message has been prepared. Connect this form to your backend or email service to go live.");
  contactForm.reset();
}

function handleBookingSubmit(event) {
  event.preventDefault();

  const formData = new FormData(bookingForm);
  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("bookingEmail") || "").trim();
  const destination = String(formData.get("destination") || "").trim();
  const travelDate = String(formData.get("travelDate") || "").trim();

  if (!fullName || !email || !destination || !travelDate) {
    setStatus(bookingStatus, "Please fill in every booking detail.", true);
    return;
  }

  if (!validateEmail(email)) {
    setStatus(bookingStatus, "Please enter a valid booking email.", true);
    return;
  }

  setStatus(bookingStatus, `Your request for ${destination} on ${travelDate} is ready. Hook this form to your CRM or API to receive live bookings.`);
  bookingForm.reset();
}

function showTestimonial(index) {
  currentTestimonial = (index + testimonialCards.length) % testimonialCards.length;
  testimonialCards.forEach((card, cardIndex) => {
    card.classList.toggle("is-active", cardIndex === currentTestimonial);
  });
}

function startTestimonialAutoplay() {
  clearInterval(testimonialInterval);
  testimonialInterval = setInterval(() => {
    showTestimonial(currentTestimonial + 1);
  }, 5000);
}

// Reveal sections as they enter the viewport for a soft editorial feel.
function initRevealAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

window.addEventListener("load", () => {
  window.setTimeout(() => loader.classList.add("is-hidden"), 800);
});

window.addEventListener("scroll", setScrolledHeader);
navToggle.addEventListener("click", () => toggleMenu());
themeToggle.addEventListener("click", () => {
  const nextTheme = body.classList.contains("dark-mode") ? "light" : "dark";
  setTheme(nextTheme);
});

document.querySelectorAll(".nav-menu a").forEach((link) => {
  link.addEventListener("click", () => toggleMenu(false));
});

openBookingButtons.forEach((button) => button.addEventListener("click", openModal));
closeBookingButtons.forEach((button) => button.addEventListener("click", closeModal));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    toggleMenu(false);
  }
});

contactForm.addEventListener("submit", handleContactSubmit);
bookingForm.addEventListener("submit", handleBookingSubmit);

prevButton.addEventListener("click", () => {
  showTestimonial(currentTestimonial - 1);
  startTestimonialAutoplay();
});

nextButton.addEventListener("click", () => {
  showTestimonial(currentTestimonial + 1);
  startTestimonialAutoplay();
});

initTheme();
setScrolledHeader();
showTestimonial(0);
startTestimonialAutoplay();
initRevealAnimations();
