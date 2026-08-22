const menuIcon = document.querySelector("#menu-icon");
const navLinks = document.querySelector(".nav-links");
const navItems = document.querySelectorAll(".nav-links a");

menuIcon.onclick = () => {
  navLinks.classList.toggle("active");
};


// =========================
// Active section on scroll
// =========================

const sections = document.querySelectorAll("section");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {

        navItems.forEach((link) => {
          link.classList.remove("active");
        });

        const activeLink = document.querySelector(
          `.nav-links a[href="#${entry.target.id}"]`
        );

        if (activeLink) {
          activeLink.classList.add("active");
        }
      }
    });
  },
  {
    threshold: 0.3
  }
);

sections.forEach((section) => {
  observer.observe(section);
});


// Close mobile menu after clicking
navItems.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
  });
});

const galleryImages = document.querySelectorAll(".project-gallery img");

galleryImages.forEach((image) => {
  image.addEventListener("click", (event) => {
    event.stopPropagation();

    galleryImages.forEach((img) => {
      img.classList.remove("active-image");
    });

    image.classList.add("active-image");
  });
});