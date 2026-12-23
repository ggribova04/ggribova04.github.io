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

const copyEmailButton = document.querySelector(".contact-copy");
const copyToast = document.querySelector(".copy-toast");
let copyToastTimer;

if (copyEmailButton && copyToast) {
  copyEmailButton.addEventListener("click", async () => {
    const address = copyEmailButton.querySelector(".contact-address").textContent.trim();
    let message = "Адрес скопирован";

    try {
      await navigator.clipboard.writeText(address);
    } catch {
      message = "Не удалось скопировать адрес. Его можно выделить и скопировать вручную.";
    }

    clearTimeout(copyToastTimer);
    copyToast.textContent = message;
    copyToast.classList.add("is-visible");
    copyToastTimer = setTimeout(() => {
      copyToast.classList.remove("is-visible");
      copyToastTimer = setTimeout(() => {
        copyToast.textContent = "";
      }, 180);
    }, 2000);
  });
}

const mobileProjects = window.matchMedia("(max-width: 640px)");
document.querySelectorAll(".project--case-study").forEach((project, index) => {
  const gallery = project.querySelector(".project-gallery");
  const copy = project.querySelector(".project-copy");
  const features = copy.querySelector(".project-features");
  const tags = copy.querySelector(".project-tags");
  const heading = features.querySelector("h4");
  const list = heading.nextElementSibling;
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.textContent = heading.textContent;
  list.id = `project-features-${index + 1}`;
  toggle.setAttribute("aria-controls", list.id);

  function setExpanded(expanded) {
    toggle.setAttribute("aria-expanded", String(expanded));
    list.hidden = !expanded;
  }

  function updateLayout() {
    if (mobileProjects.matches) {
      copy.after(gallery);
      gallery.after(features, tags);
      heading.replaceChildren(toggle);
    } else {
      copy.before(gallery);
      copy.append(features, tags);
      heading.textContent = toggle.textContent;
    }
    setExpanded(!mobileProjects.matches);
  }

  toggle.addEventListener("click", () => setExpanded(list.hidden));
  mobileProjects.addEventListener("change", updateLayout);
  updateLayout();
});

const viewer = document.querySelector(".viewer");
if (viewer && typeof viewer.showModal === "function") {
  const image = viewer.querySelector(".viewer-image");
  const caption = viewer.querySelector("[aria-live]");
  let slides = [];
  let current = 0;
  let swipeStart = null;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    const source = slides[current];
    image.src = source.src;
    image.alt = source.alt;
    const title = source.closest("figure").querySelector("figcaption").textContent;
    caption.textContent = `${current + 1} / ${slides.length}\u2003${title}`;
  }

  document.querySelectorAll(".project-gallery").forEach((gallery) => {
    const screenshots = gallery.querySelectorAll(".project-screenshot");
    screenshots.forEach((screenshot, index) => {
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "zoom-trigger";
      trigger.setAttribute("aria-label", `Увеличить – ${screenshot.alt}`);
      trigger.setAttribute("aria-haspopup", "dialog");
      screenshot.replaceWith(trigger);
      trigger.append(screenshot);
      trigger.addEventListener("click", () => {
        slides = screenshots;
        showSlide(index);
        viewer.showModal();
      });
    });
  });

  viewer.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => showSlide(current + Number(button.dataset.step)));
  });
  viewer.querySelector(".viewer-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target !== image && !event.target.closest("button")) {
      viewer.close();
    }
  });
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showSlide(current - 1);
    if (event.key === "ArrowRight") showSlide(current + 1);
  });
  image.addEventListener("touchstart", (event) => {
    swipeStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener("touchend", (event) => {
    if (!swipeStart) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - swipeStart.clientX;
    const dy = end.clientY - swipeStart.clientY;
    swipeStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      showSlide(current + (dx < 0 ? 1 : -1));
    }
  });
}
