import { useLayoutEffect, useRef } from "react";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Exact critically damped spring step. Keep momentum when the target changes.
export function useDock(open, visible) {
  const spring = useRef({ x: 1, v: 0 });
  useLayoutEffect(() => {
    const node = document.querySelector("nav");
    if (!visible || !node) return;
    const s = spring.current,
      target = Number(open);
    let frame,
      last = performance.now();
    function step(now) {
      const dt = Math.max(0, (now - last) / 1000),
        w = 16,
        delta = s.x - target,
        m = s.v + w * delta,
        decay = Math.exp(-w * dt);
      last = now;
      s.x = target + (delta + m * dt) * decay;
      s.v = (s.v - w * m * dt) * decay;
      if (
        reduced() ||
        (Math.abs(s.x - target) < 0.0006 && Math.abs(s.v) < 0.012)
      ) {
        s.x = target;
        s.v = 0;
      } else frame = requestAnimationFrame(step);
      node.style.setProperty("--p", s.x);
    }
    step(last);
    return () => cancelAnimationFrame(frame);
  }, [open, visible]);
}

export function watchScroll(setOpen) {
  const pos = () =>
    Math.max(
      0,
      Math.min(scrollY, document.documentElement.scrollHeight - innerHeight),
    );
  let last = pos(),
    distance = 0,
    until = 0;
  const hold = () => {
    until = performance.now() + 440;
    distance = 0;
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("nav")) hold();
  });
  window.addEventListener(
    "scroll",
    () => {
      const y = pos(),
        delta = y - last;
      last = y;
      if (!delta) return;
      if (
        document.querySelector("dialog[open]") ||
        performance.now() < until ||
        document.activeElement.matches("input,select,textarea")
      ) {
        distance = 0;
        return;
      }
      if (distance * delta < 0) distance = 0;
      distance += delta;
      if (y < 40 || distance < -38) {
        setOpen(true);
        distance = 0;
      } else if (y > 100 && distance > 76) {
        setOpen(false);
        distance = 0;
      }
    },
    { passive: true },
  );
}

export async function launch() {
  const splash = document.querySelector("#splash"),
    flower = splash.querySelector("svg"),
    root = document.getElementById("root");
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const finish = () => {
    splash.hidden = true;
    root.inert = false;
    document.body.classList.remove("booting", "arriving");
  };
  try {
    if (reduced()) {
      await wait(450);
      return;
    }
    const hero = new Image();
    if (document.querySelector(".hero")) hero.src = "hero.webp?v=3";
    await Promise.all([
      wait(
        Math.max(
          0,
          1550 -
            (flower.querySelector("circle").getAnimations()[0]?.currentTime ||
              0),
        ),
      ),
      Promise.race([
        wait(2400),
        Promise.allSettled([document.fonts.ready, hero.decode()]),
      ]),
    ]);
    const a = flower.getBoundingClientRect(),
      b = document.querySelector(".brand img").getBoundingClientRect();
    const x = b.x + b.width / 2 - a.x - a.width / 2,
      y = b.y + b.height / 2 - a.y - a.height / 2;
    document.body.classList.replace("booting", "arriving");
    await flower.animate(
      [
        { transform: "none" },
        {
          transform:
            "translate3d(" +
            x +
            "px," +
            y +
            "px,0) scale(" +
            b.width / a.width +
            ")",
        },
      ],
      { duration: 660, easing: "cubic-bezier(.62,0,.18,1)", fill: "forwards" },
    ).finished;
  } finally {
    finish();
  }
}
