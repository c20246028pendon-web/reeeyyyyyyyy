import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function initAnimations() {
  const html = document.documentElement;

  // 1. Set initial theme state so the first Toggle click switches immediately
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    html.classList.remove("dark");
  } else {
    html.classList.add("dark");
  }

  // 2. Navbar & Hero Entrance Timeline
  const headerTl = gsap.timeline({
    defaults: { duration: 0.45, ease: "power2.out", clearProps: "filter" }
  });

  if (document.querySelector("#header-dot")) {
    headerTl.from("#header-dot", {
      opacity: 0,
      backgroundColor: "#ffffff"
    });
  }

  if (document.querySelector("#brand-title")) {
    headerTl.from("#brand-title", {
      opacity: 0,
      letterSpacing: "10px",
      filter: "blur(8px)"
    });
  }

  if (document.querySelector("nav a")) {
    headerTl.from(
      "nav a",
      {
        opacity: 0,
        filter: "blur(4px)",
        stagger: 0.15
      },
      "-=0.2"
    );
  }

  if (document.querySelector("#replayBtn, #Toggle")) {
    headerTl.from(
      "#replayBtn, #Toggle",
      {
        opacity: 0,
        filter: "blur(4px)",
        stagger: 0.15
      },
      "-=0.2"
    );
  }

  if (document.querySelector(".pill-badge")) {
    headerTl.from(".pill-badge", {
      opacity: 0,
      clipPath: "inset(0% 100% 0% 0%)"
    });
  }

  // 3. Scroll Progress Bar & Direction Indicator
  const progressBar = document.querySelector("#scroll-progress-bar");
  const scrollPct = document.getElementById("scroll-pct");
  const scrollDir = document.getElementById("scroll-dir");

  if (progressBar || scrollPct || scrollDir) {
    gsap.to("#scroll-progress-bar", {
      clipPath: "inset(0% 0% 0% 0%)",
      ease: "none",
      scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.2,
        onUpdate: (self) => {
          const pct = Math.round(self.progress * 100);
          if (scrollPct) scrollPct.textContent = `${pct}%`;
          if (scrollDir) {
            scrollDir.textContent = self.direction === 1 ? "DOWN ↓" : "UP ↑";
          }
        }
      }
    });
  }

  // 4. Section ScrollTrigger Animations
  const sections = ["#projects", "#services", "#contact"];
  sections.forEach((secId) => {
    if (!document.querySelector(secId)) return;

    gsap.from(secId, {
      opacity: 0,
      filter: "blur(12px)",
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 0.7,
      ease: "power2.out",
      clearProps: "filter",
      scrollTrigger: {
        trigger: secId,
        start: "top 85%",
        toggleActions: "play none none reverse"
      }
    });

    const innerTargets = `${secId} .btn-primary, ${secId} input, ${secId} textarea`;
    if (document.querySelector(innerTargets)) {
      gsap.from(innerTargets, {
        opacity: 0,
        filter: "blur(4px)",
        stagger: 0.1,
        duration: 0.4,
        ease: "power2.out",
        clearProps: "filter",
        scrollTrigger: {
          trigger: secId,
          start: "top 75%",
          toggleActions: "play none none reverse"
        }
      });
    }
  });

  // 5. Refresh / Replay Button (#replayBtn)
  const replayButton = document.getElementById("replayBtn");
  if (replayButton) {
    replayButton.onclick = () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      headerTl.restart();
      ScrollTrigger.refresh(true);
    };
  }

  // 6. Dark/Light Mode Toggle Button (#Toggle)
  const toggleButton = document.getElementById("Toggle");
  let rotationAngle = 0;

  if (toggleButton) {
    toggleButton.onclick = () => {
      const isDark = html.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");

      rotationAngle += 360;
      gsap.to(toggleButton, {
        rotation: rotationAngle,
        duration: 0.6,
        ease: "back.out(1.7)"
      });
    };
  }

  ScrollTrigger.refresh();
}

// Run safely on initial load and Astro page transitions
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAnimations);
} else {
  initAnimations();
}
document.addEventListener("astro:page-load", initAnimations);