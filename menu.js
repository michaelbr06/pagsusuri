const menuToggle = document.querySelector(".menu-toggle");
const menuDropdown = document.querySelector(".menu-dropdown");

if (menuToggle && menuDropdown) {
  const closeMenu = () => {
    menuDropdown.classList.add("hidden");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  const toggleMenu = () => {
    const isHidden = menuDropdown.classList.toggle("hidden");
    menuToggle.setAttribute("aria-expanded", String(!isHidden));
  };

  menuToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleMenu();
  });

  menuDropdown.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      !menuDropdown.classList.contains("hidden") &&
      !menuDropdown.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menuDropdown.classList.contains("hidden")) {
      closeMenu();
      menuToggle.focus();
    }
  });
}
