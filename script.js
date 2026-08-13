(() => {
  const header = document.querySelector(".site-header");

  if (!header) {
    return;
  }

  const wordmark = header.querySelector(".wordmark");
  const aboutSection = document.querySelector("#about");
  const trackedSections = [
    "top",
    "about",
    "projects",
    "skills",
    "education",
    "contacts",
  ]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const headerLinks = Array.from(
    header.querySelectorAll('nav a[href^="#"], .header-contact[href^="#"]'),
  );
  const sectionToHeaderTarget = {
    about: "about",
    projects: "projects",
    skills: "skills",
    education: "education",
    contacts: "contacts",
  };
  const mobileHeaderQuery = window.matchMedia("(max-width: 640px)");
  const wordmarkRevealScroll = 600;
  let updateRequested = false;

  const setWordmarkVisibility = (isOnHero) => {
    const shouldHideWordmark = isOnHero && !mobileHeaderQuery.matches;

    header.classList.toggle("is-on-hero", shouldHideWordmark);

    if (!wordmark) {
      return;
    }

    if (shouldHideWordmark) {
      wordmark.setAttribute("aria-hidden", "true");
      wordmark.setAttribute("tabindex", "-1");
    } else {
      wordmark.removeAttribute("aria-hidden");
      wordmark.removeAttribute("tabindex");
    }
  };

  const setActiveLink = (targetId) => {
    headerLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${targetId}`;
      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateHeader = () => {
    updateRequested = false;

    const scrollPaddingTop =
      Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      header.offsetHeight;
    const sectionBoundary = aboutSection
      ? aboutSection.offsetTop - scrollPaddingTop
      : window.innerHeight;
    const heroBoundary = Math.min(wordmarkRevealScroll, sectionBoundary);
    const isOnHero = window.scrollY < Math.max(0, heroBoundary);
    const viewportMarker = window.scrollY + Math.min(window.innerHeight * 0.36, 320);
    let currentSectionId = "top";

    trackedSections.forEach((section) => {
      if (section.offsetTop <= viewportMarker) {
        currentSectionId = section.id;
      }
    });

    setWordmarkVisibility(isOnHero);
    setActiveLink(isOnHero ? null : sectionToHeaderTarget[currentSectionId]);
  };

  const requestHeaderUpdate = () => {
    if (updateRequested) {
      return;
    }

    updateRequested = true;
    window.requestAnimationFrame(updateHeader);
  };

  window.addEventListener("scroll", requestHeaderUpdate, { passive: true });
  window.addEventListener("resize", requestHeaderUpdate);
  window.addEventListener("hashchange", requestHeaderUpdate);
  updateHeader();
})();
