import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FallingLeaves } from "falling-leaves";
 
gsap.registerPlugin(ScrollTrigger);
 
let ctx = null;          // gsap.context so everything can be cleaned up on page swap
let initialized = false; // prevents double init (DOMContentLoaded + astro:page-load)
let leaves = null;       // create the falling leaves only once
 
// ---------- Theme ----------
function applyTheme() {
  const html = document.documentElement;
  // Default to dark unless the visitor explicitly chose light
  if (localStorage.getItem("theme") === "light") {
    html.classList.remove("dark");
  } else {
    html.classList.add("dark");
  }
}
 
// ---------- Main ----------
function initAnimations() {
  if (initialized) return;
  initialized = true;
 
  const html = document.documentElement;
  applyTheme();
 
  ctx = gsap.context(() => {
    // 1. Navbar & hero entrance
    const headerTl = gsap.timeline({
      defaults: { duration: 0.45, ease: "power2.out", clearProps: "filter" },
    });
 
    if (document.querySelector("#header-dot")) {
      headerTl.from("#header-dot", { opacity: 0, backgroundColor: "#ffffff" });
    }
    if (document.querySelector("#brand-title")) {
      headerTl.from("#brand-title", {
        opacity: 0,
        letterSpacing: "10px",
        filter: "blur(8px)",
      });
    }
    if (document.querySelector("nav a")) {
      headerTl.from(
        "nav a",
        { opacity: 0, filter: "blur(4px)", stagger: 0.15 },
        "-=0.2"
      );
    }
    if (document.querySelector("#replayBtn, #Toggle")) {
      // fromTo with an explicit end state: the buttons always finish at
      // opacity 1, even if CSS or a restarted timeline left them at 0
      headerTl.fromTo(
        "#replayBtn, #Toggle",
        { opacity: 0, filter: "blur(4px)" },
        {
          opacity: 1,
          filter: "blur(0px)",
          stagger: 0.15,
          clearProps: "opacity,filter,visibility",
        },
        "-=0.2"
      );
    }
    if (document.querySelector(".pill-badge")) {
      headerTl.from(".pill-badge", {
        opacity: 0,
        clipPath: "inset(0% 100% 0% 0%)",
        clearProps: "clipPath,filter",
      });
    }
 
    // 2. Scroll progress bar & direction indicator
    const progressBar = document.querySelector("#scroll-progress-bar");
    const scrollPct = document.getElementById("scroll-pct");
    const scrollDir = document.getElementById("scroll-dir");
 
    if (progressBar) {
      // fromTo so it doesn't depend on a clip-path set in CSS
      gsap.fromTo(
        progressBar,
        { clipPath: "inset(0% 100% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.2,
          },
        }
      );
    }
 
    if (scrollPct || scrollDir) {
      ScrollTrigger.create({
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (scrollPct) scrollPct.textContent = `${Math.round(self.progress * 100)}%`;
          if (scrollDir) scrollDir.textContent = self.direction === 1 ? "DOWN ↓" : "UP ↑";
        },
      });
    }
 
    // 3. Section reveal animations
    ["#projects", "#services", "#contact"].forEach((secId) => {
      if (!document.querySelector(secId)) return;
 
      gsap.from(secId, {
        opacity: 0,
        filter: "blur(12px)",
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.7,
        ease: "power2.out",
        clearProps: "filter,clipPath",
        scrollTrigger: {
          trigger: secId,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
 
      const inner = `${secId} .btn-primary:not([type="submit"]), ${secId} input, ${secId} textarea`;
      if (document.querySelector(inner)) {
        gsap.from(inner, {
          opacity: 0,
          filter: "blur(4px)",
          stagger: 0.1,
          duration: 0.4,
          ease: "power2.out",
          clearProps: "filter",
          scrollTrigger: {
            trigger: secId,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        });
      }
    });
 
    // Safety net: if anything interrupts the intro, never leave the buttons hidden
    gsap.delayedCall(headerTl.duration() + 0.5, () => {
      gsap.set("#replayBtn, #Toggle", { opacity: 1, filter: "none", visibility: "visible" });
    });
 
    // 4. Replay button
    const replayButton = document.getElementById("replayBtn");
    if (replayButton) {
      replayButton.onclick = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        headerTl.restart();
        ScrollTrigger.refresh();
      };
    }
 
    // 5. Dark / light toggle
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
          ease: "back.out(1.7)",
        });
      };
    }
  });
 
  // Recalculate positions once fonts/images have loaded
  const refresh = () => requestAnimationFrame(() => ScrollTrigger.refresh());
  window.addEventListener("load", refresh, { once: true });
  if (document.fonts) document.fonts.ready.then(refresh);
  ScrollTrigger.refresh();
 
  // Falling leaves (only once, survives page transitions)
  if (!leaves) {
    leaves = new FallingLeaves({
      shapes: ["maple", "oak", "ginkgo", "birch", "oval"],
    });
  }
}
 
// ---------- Lifecycle ----------
// Clean up before Astro swaps the page so the next init starts fresh
document.addEventListener("astro:before-swap", () => {
  ctx?.revert();
  ctx = null;
  initialized = false;
});
 
// The <html> class is replaced during a swap, so re-apply the theme
document.addEventListener("astro:after-swap", applyTheme);
 
// Fires on first load AND after every Astro page transition
document.addEventListener("astro:page-load", initAnimations);
 
// Fallback for non-Astro pages / if astro:page-load never fires
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAnimations);
} else {
  initAnimations();
}
 