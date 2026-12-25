// Moving about as in a game, with the pointer left free: hold it and drag to turn, WASD or the
// arrows to walk, Q and E to turn, point at a thing to have it named and click to read about it.
//
// The engine's player offers mouse look under pointer lock, and drag-to-look where a browser
// refuses the lock. This always takes the second, never goes back behind the start screen, and
// adds what it lacks: turning keys, pointing, and leaving the page's own panels usable.

const LOOK_PER_COUNT = 0.003; // radians the engine turns for one count of pointer movement
const TURN_RAD_PER_S = 2.2;
const CLICK_PX = 5;
const HOVER_MS = 80;
const TURN = { KeyQ: -1, ArrowLeft: -1, KeyE: 1, ArrowRight: 1 };
const WALK = { ArrowUp: "KeyW", ArrowDown: "KeyS" };

const HELP = [
  ["Drag", "look around"],
  ["W A S D · ↑ ↓", "walk"],
  ["Q E · ← →", "turn"],
  ["Shift", "run"],
  ["Space / C", "jump or rise / sink"],
  ["F", "walk, fly, orbit (wheel zooms)"],
  ["H", "hide / show UI (clean view)"],
  ["[ / ]", "previous / next tour stop"],
  ["Click", "read about what you point at"],
];

/** The direction, in the world, of the ray under a point of the view. */
function ray(raw, canvas, x, y) {
  const [, , , qx, qy, qz, qw, fov] = raw.camera();
  const box = canvas.getBoundingClientRect();
  const t = Math.tan((fov * Math.PI) / 360);
  const v = [(((x - box.left) / box.width) * 2 - 1) * t * (box.width / box.height), (1 - ((y - box.top) / box.height) * 2) * t, -1];
  const c = [2 * (qy * v[2] - qz * v[1]), 2 * (qz * v[0] - qx * v[2]), 2 * (qx * v[1] - qy * v[0])];
  const d = [v[0] + qw * c[0] + (qy * c[2] - qz * c[1]), v[1] + qw * c[1] + (qz * c[0] - qx * c[2]), v[2] + qw * c[2] + (qx * c[1] - qy * c[0])];
  const n = Math.hypot(...d);
  return d.map((k) => k / n);
}

export function controls({ player, edit, root, el, closePanel, onShowWelcome, onToggleClean }) {
  const input = player.input;
  const canvas = document.getElementById("view");
  const control = (value) => edit("Control", "MikControl", value).catch((e) => console.warn("mikdash:", e.message ?? e));

  // Never take the pointer, and never fall back to the start screen when the window loses focus.
  input.capture = async () => input.play();
  input.release = () => {
    input.keys.clear();
    input.mouse.clear();
    input.touchHeld.clear();
  };
  // Browsers only start sound after the visitor has done something, and warn if asked sooner, as
  // starting play on load would. A change of period reloads the page after that has happened.
  const sound = player.sound;
  const start = sound.start.bind(sound);
  const acted = () => navigator.userActivation?.hasBeenActive !== false;
  sound.start = () => (acted() || sessionStorage.getItem("mik-heard")) && start();
  for (const kind of ["pointerdown", "pointerup", "keydown"]) {
    addEventListener(kind, () => {
      if (acted()) sessionStorage.setItem("mik-heard", "1");
      sound.start();
    }, true);
  }
  input.play();

  const label = el("div", { id: "mik-focus", class: "card", hidden: true });
  const help = el("div", { id: "mik-help", class: "card", hidden: true },
    el("table", {}, ...HELP.map(([keys, what]) => el("tr", {}, el("th", {}, keys), el("td", {}, what)))),
    el("div", { class: "help-actions" },
      el("button", { onclick: () => (help.hidden = true) }, "Got it"),
      onShowWelcome ? el("button", { onclick: () => { help.hidden = true; onShowWelcome(); } }, "Creator's note") : null,
      el("a", { href: "credits.html", target: "_blank", rel: "noopener" }, "Sources & credits")));
  root.append(label, help);

  // Keys. Those meant for a control of the page are kept from the game.
  const turning = new Set();
  let sinking = false;
  const sink = (on) => {
    if (on !== sinking) control({ sink: (sinking = on) });
  };
  const inField = (t) => t instanceof Element && t.closest("input, select, textarea");
  const onButton = (e) => (e.code === "Enter" || e.code === "Space") && e.target instanceof Element && e.target.closest("button, summary, a");
  addEventListener("keydown", (e) => {
    if (inField(e.target) || onButton(e) || e.code === "Tab" || /^F\d+$/.test(e.code)) return e.stopImmediatePropagation();
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === "Escape") {
      help.hidden = true;
      closePanel();
      return e.stopImmediatePropagation();
    }
    if (e.code === "KeyH" && onToggleClean) {
      onToggleClean();
      return e.stopImmediatePropagation();
    }
    if (e.code in TURN || e.code in WALK || e.code.startsWith("Key")) help.hidden = true;
    if (e.code in TURN) turning.add(e.code);
    else if (e.code in WALK) input.keys.add(WALK[e.code]);
    else if (e.code === "KeyC") sink(true);
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  addEventListener("keyup", (e) => {
    turning.delete(e.code);
    if (e.code in WALK) input.keys.delete(WALK[e.code]);
    if (e.code === "KeyC") sink(false);
  }, true);
  addEventListener("blur", () => {
    turning.clear();
    sink(false);
  });
  let last = performance.now();
  const turn = (now) => {
    const way = Math.sign([...turning].reduce((sum, code) => sum + TURN[code], 0));
    input.dx += (way * TURN_RAD_PER_S * Math.min(0.1, (now - last) / 1000)) / LOOK_PER_COUNT;
    last = now;
    requestAnimationFrame(turn);
  };
  requestAnimationFrame(turn);

  // The pointer. `over` is where it is: on the view, on a panel, or not in use.
  let over = null;
  let at = [0, 0];
  let press = null;
  let hovered = 0;
  let clicks = 0;
  let named = "";
  const aim = (x, y) => {
    const [aim_x, aim_y, aim_z] = ray(player.viewport.raw, canvas, x, y);
    return { aim_x, aim_y, aim_z };
  };
  const middle = { aim_x: 0, aim_y: 0, aim_z: 0 };
  const place = () => {
    label.hidden = !named || over === "panel" || press?.moved >= CLICK_PX;
    if (label.hidden) return;
    label.textContent = `${named} — ${over === "view" ? "click" : "press Enter"} to learn`;
    label.classList.toggle("at-pointer", over === "view");
    label.style.left = over === "view" ? `${Math.min(at[0] + 14, innerWidth - label.offsetWidth - 8)}px` : "";
    label.style.top = over === "view" ? `${Math.min(at[1] + 18, innerHeight - label.offsetHeight - 8)}px` : "";
  };
  addEventListener("mousedown", (e) => {
    press = { x: e.clientX, y: e.clientY, moved: 0, view: e.target === canvas };
    if (!press.view) {
      over = "panel";
      return place();
    }
    canvas.classList.add("dragging");
    document.activeElement?.blur?.();
  }, true);
  addEventListener("mousemove", (e) => {
    at = [e.clientX, e.clientY];
    if (press && !e.buttons) press = null;
    if (press) press.moved = Math.max(press.moved, Math.hypot(e.clientX - press.x, e.clientY - press.y));
    // A drag that began on a panel (a slider, say) is the panel's and turns nothing.
    if (press && !press.view) return e.stopImmediatePropagation();
    if (press && (e.buttons & 3) === 2) {
      input.dx += e.movementX;
      input.dy += e.movementY;
    }
    const where = e.target === canvas ? "view" : "panel";
    if (where !== over && where === "panel") control(middle);
    over = where;
    if (over === "view" && !e.buttons && performance.now() - hovered > HOVER_MS) {
      hovered = performance.now();
      control(aim(...at));
    }
    place();
  }, true);
  addEventListener("mouseup", (e) => {
    canvas.classList.remove("dragging");
    if (press?.view && press.moved < CLICK_PX && e.button === 0 && e.target === canvas) control({ ...aim(e.clientX, e.clientY), clicks: ++clicks });
    press = null;
  }, true);
  document.addEventListener("mouseleave", () => {
    over = null;
    control(middle);
    place();
  });
  // A tap is a click too.
  let tap = null;
  canvas.addEventListener("pointerdown", (e) => (tap = e.pointerType === "touch" ? [e.clientX, e.clientY] : null));
  canvas.addEventListener("pointerup", (e) => {
    if (tap && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) < CLICK_PX) control({ ...aim(e.clientX, e.clientY), clicks: ++clicks });
    tap = null;
  });

  // The engine reads keys and the wheel from the whole window; the panels keep their own, so that
  // they scroll. A control used with the pointer lets go of the keyboard again.
  root.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
  root.addEventListener("click", (e) => {
    if (e.detail > 0) e.target.closest?.("button, summary")?.blur();
  });
  root.addEventListener("change", (e) => e.target.matches("select") && e.target.blur());
  root.addEventListener("pointerup", (e) => e.target.matches("input[type=range]") && e.target.blur());

  return {
    /** Names what is pointed at (or in the middle of the view); "" for nothing. */
    name(text) {
      named = text;
      place();
    },
    /** Shows or hides the list of controls; with no argument, the other of the two. */
    help(show = help.hidden) {
      help.hidden = !show;
    },
  };
}
