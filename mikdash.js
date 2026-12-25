// The page's side of the reconstruction: what you are looking at, what the sources say about it,
// the daily service as it goes on, and the controls that change interpretation, amah length, way
// of moving, place and time of day.
// It talks to the game only through the engine's commands and events, and reads the same resolved
// parameters (game/education.json) that drew the geometry.

import { controls } from "./controls.js";
import { PACKAGE, periodControls } from "./periods.js";
import { attachTourBridge } from "./tour3d/bridge-client.js";
import { createTourPlayer } from "./tour3d/tour-player.js";

const TOUR_TRACKS = [
  { id: "highlights", name: "Highlights (~10 min)", description: "12 key stops across all four Temples.", stopIds: ["1.1", "1.4", "1.12", "2.1", "2.3", "3.1", "3.7", "3.11", "3.12", "4.2", "4.7", "7.4"] },
  { id: "day-in-the-temple", name: "A Day in the Temple (~9 min)", description: "One weekday on the live clock.", stopIds: ["4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "4.10", "4.11", "4.12"] },
  { id: "yom-kippur", name: "Yom Kippur (~6 min)", description: "The High Priest's week and day.", stopIds: ["5.5", "5.6", "5.7", "5.8", "5.9", "5.10"] },
];

const EYE_M = 1.6;
const EVIDENCE = {
  "primary-text": "Primary text",
  "traditional-interpretation": "Traditional interpretation",
  "historical-account": "Historical account",
  archaeology: "Archaeology",
  inference: "Inference",
  extrapolation: "Artistic extrapolation",
  unknown: "Unknown",
};

const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (k in node) node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return node;
};

const state = { layout: 0, measurement: null, mode: "walk", focus: "", open: "", version: 1, step: -1, playing: true, rate: 1, follow: false, muted: false, walked: "walk", lifted: false };
let data;
let amoris;
let ui;
let hands;

const edit = (entity, component, value) => amoris.command("world.edit", { ops: [{ set: { entity, component, value } }] });
const scale = () => data.measurements.find((m) => m.id === state.measurement).scale;
const tefachCm = () => data.measurements.find((m) => m.id === state.measurement).tefachCm;

function apply() {
  state.version += 1;
  return edit("Control", "MikControl", { layout: state.layout, scale: scale(), version: state.version }).catch(report);
}

function report(error) {
  console.warn("mikdash:", error && (error.message || error));
}

// The viewport keeps the look itself and sends it to the walker, so writing the walker's yaw does
// not turn the view. Turning means handing the viewport the mouse movement that would get there.
const LOOK_PER_COUNT = 0.003;
function face(yaw, pitch = 0) {
  const player = window.amorisPlayer;
  if (!player.look) return;
  const [from, tilt] = player.look;
  const turn = ((((yaw - from + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  const frame = { held: {}, pressed: [], look: [-turn / LOOK_PER_COUNT, -(pitch - tilt) / LOOK_PER_COUNT], pad: null, dt_s: 0 };
  const reply = JSON.parse(player.viewport.raw.seat_frame(JSON.stringify(frame), true, false));
  player.look = reply.look;
  if (reply.actions.length) player.seat.send(reply.actions);
}

function goTo(place) {
  cancelCameraMotion(false);
  if (state.follow) setFollow(false);
  // A viewpoint in the air is flown to; the next place on the ground is walked to again.
  if (place.fly && state.mode === "walk") {
    chooseMode("fly");
    state.lifted = true;
  } else if (!place.fly && state.lifted) chooseMode("walk");
  const k = scale();
  const [x, y, z] = place.p[state.layout];
  return Promise.all([
    edit("Player", "Walker", { vertical_mps: 0 }),
    edit("Player", "Transform", { position: [x * k, y * k + EYE_M + 0.05, z * k] }),
  ]).then(() => face(place.yaw)).catch(report);
}

// Smooth camera gliding, cinematic slow-pan drift, and instant user-takeover detection.
let camAnimToken = 0;
let clockAnimToken = 0;
let takeControlListeners = [];

function cancelCameraMotion(byUser = false) {
  camAnimToken += 1;
  if (byUser) {
    for (const fn of takeControlListeners) {
      try { fn(); } catch {}
    }
  }
}

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const shortestAngle = (from, to) => ((((to - from + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;

async function glideTo(place, { durationMs = 2000, pitch } = {}) {
  cancelCameraMotion(false);
  const token = camAnimToken;
  if (state.follow) await setFollow(false);
  const k = scale();
  const [tx, ty, tz] = place.p[state.layout];
  const target = [tx * k, ty * k + EYE_M + 0.05, tz * k];
  const targetYaw = place.yaw;
  const targetPitch = typeof pitch === "number" ? pitch : (place.fly ? -0.22 : -0.04);

  const { components: playerC } = await amoris.command("world.get", { entity: "Player" });
  if (token !== camAnimToken) return { interrupted: true };
  const start = playerC.Transform.position;
  const look = window.amorisPlayer.look ?? [targetYaw, targetPitch];
  const horizDist = Math.hypot(target[0] - start[0], target[2] - start[2]);

  // Very short move: just turn smoothly in place
  if (horizDist < 0.4 && Math.abs(target[1] - start[1]) < 0.4) {
    await animateLook(targetYaw, targetPitch, Math.min(700, durationMs), token);
    return { ok: true, place: place.id, name: place.name.en, interrupted: token !== camAnimToken };
  }

  // Lift smoothly over walls on longer flights; keep eye-level on nearby pans
  const arcLift = horizDist > 7 ? Math.min(11, (horizDist - 5) * 0.16) : 0;
  const prevMode = state.mode;
  const wantFly = !!place.fly;
  if (state.mode !== "fly") {
    setMode("fly");
    await edit("Control", "MikControl", { mode: "fly" }).catch(report);
  }
  await edit("Player", "Walker", { vertical_mps: 0 }).catch(report);

  const ms = Math.max(600, Math.min(3400, durationMs || Math.round(900 + horizDist * 28)));
  const dYaw = shortestAngle(look[0], targetYaw);
  const dPitch = targetPitch - look[1];
  const tStart = performance.now();

  await new Promise((resolve) => {
    const step = (now) => {
      if (token !== camAnimToken) return resolve();
      const raw = Math.min(1, (now - tStart) / ms);
      const e = easeInOutCubic(raw);
      const lift = arcLift * Math.sin(Math.PI * raw);
      const px = start[0] + (target[0] - start[0]) * e;
      const py = start[1] + (target[1] - start[1]) * e + lift;
      const pz = start[2] + (target[2] - start[2]) * e;
      edit("Player", "Transform", { position: [px, py, pz] }).catch(() => {});
      face(look[0] + dYaw * e, look[1] + dPitch * e);
      if (raw < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });

  if (token !== camAnimToken) {
    // User took control mid-flight: leave them right where they are
    return { ok: true, interrupted: true, place: place.id };
  }
  if (wantFly) {
    state.lifted = true;
  } else if (prevMode === "walk" || state.lifted) {
    state.lifted = false;
    setMode("walk");
    await edit("Control", "MikControl", { mode: "walk" }).catch(report);
  }
  return { ok: true, place: place.id, name: place.name.en };
}

async function animateLook(targetYaw, targetPitch, durationMs = 700, parentToken = null) {
  const token = parentToken ?? (++camAnimToken);
  const look = window.amorisPlayer.look ?? [targetYaw, targetPitch];
  const dYaw = shortestAngle(look[0], targetYaw);
  const dPitch = targetPitch - look[1];
  const tStart = performance.now();
  await new Promise((resolve) => {
    const step = (now) => {
      if (token !== camAnimToken) return resolve();
      const raw = Math.min(1, (now - tStart) / Math.max(150, durationMs));
      const e = easeInOutCubic(raw);
      face(look[0] + dYaw * e, look[1] + dPitch * e);
      if (raw < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

function startDrift({ yaw = 12, pitch = 0, duration = 18 } = {}) {
  cancelCameraMotion(false);
  const token = camAnimToken;
  const look = window.amorisPlayer.look;
  if (!look) return { ok: false };
  const [y0, p0] = look;
  const dy = (yaw * Math.PI) / 180;
  const dp = (pitch * Math.PI) / 180;
  const ms = Math.max(2000, duration * 1000);
  const tStart = performance.now();
  const tick = (now) => {
    if (token !== camAnimToken) return;
    const raw = Math.min(1, (now - tStart) / ms);
    const e = easeInOutCubic(raw);
    face(y0 + dy * e, p0 + dp * e);
    if (raw < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return { ok: true };
}

async function animateHourTo(targetHour, { durationMs = 1700, preferForward = true } = {}) {
  const token = ++clockAnimToken;
  const start = Number(ui.hour.value);
  const clamped = Math.max(0, Math.min(23.95, targetHour));
  let delta = clamped - start;
  if (Math.abs(delta) < 0.18) {
    await atHour(clamped);
    return true;
  }
  // When advancing in time, prefer sweeping forward through the day (including past midnight if close)
  if (preferForward && delta < -6) delta += 24;
  else if (delta > 14) delta -= 24;
  else if (delta < -14) delta += 24;

  const tStart = performance.now();
  let lastWrite = 0;
  await new Promise((resolve) => {
    const tick = (now) => {
      if (token !== clockAnimToken) return resolve();
      const raw = Math.min(1, (now - tStart) / durationMs);
      const e = easeInOutCubic(raw);
      if (now - lastWrite >= 42 || raw >= 1) {
        lastWrite = now;
        const h = (((start + delta * e) % 24) + 24) % 24;
        atHour(Math.min(23.95, h));
      }
      if (raw < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
  return token === clockAnimToken;
}

const clock = (value) => edit("Clock", "MikClock", value).catch(report);

const stepAt = (i) => data.service.steps[i];
/** When a step's part of the day ends: as the next one's begins, the first of all coming a day on. */
const hourAfter = (i) => stepAt(i + 1)?.hour ?? stepAt(0).hour + 24;

/** "2:30 pm" for 14.5: the hours of an even day, with the sun up from six to six. */
function clockTime(hours) {
  const minutes = Math.round(hours * 60) % 1440;
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** Goes to an hour of the day: the sun, and what people were doing then. */
function atHour(hours) {
  const h = hours < stepAt(0).hour ? hours + 24 : hours;
  const i = data.service.steps.findLastIndex((s, k) => s.hour <= h && hourAfter(k) > h);
  const { t0, t1, hour } = stepAt(i);
  hush();
  showHour(hours);
  return clock({ seek: Math.min(t1 - 0.01, t0 + 0.01 + ((t1 - t0) * (h - hour)) / (hourAfter(i) - hour)) }).then(() => i !== state.step && showStep(i));
}

/** The sounds that go on for hours (a fire, the birds) are started and stopped here: the game's
 *  scripts cannot reach what plays them. */
function tuneLoops() {
  const hour = Number(ui.hour.value);
  for (const loop of data.service.loops) {
    const on = !state.muted && hour >= loop.hours[0] && hour < loop.hours[1];
    if (on !== loop.on) edit(loop.entity, "AudioSource", { playing: (loop.on = on) }).catch(report);
  }
}

function showHour(hours) {
  ui.hour.value = String(hours);
  tuneLoops();
  const formatted = clockTime(hours);
  ui.hour.setAttribute("aria-valuetext", (ui.time.textContent = formatted));
  if (ui.clockPill) {
    const icon = hours >= 6 && hours < 18.25 ? "☀" : "☾";
    ui.clockPill.textContent = `${icon} ${formatted}`;
  }
}

function jumpTo(index) {
  hush();
  const n = data.service.steps.length;
  const i = ((index % n) + n) % n;
  return clock({ seek: stepAt(i).t0 + 0.01 }).then(() => showStep(i));
}

function setPlaying(playing) {
  if (!playing) hush();
  state.playing = playing;
  ui.play.textContent = playing ? "❚❚" : "▶";
  ui.play.setAttribute("aria-label", playing ? "Pause the service" : "Play the service");
  return clock({ playing });
}

function setRate(rate) {
  state.rate = rate;
  ui.rate.value = String(rate);
  return clock({ rate });
}

/** Cuts off what is still ringing (a blast, a verse of the song): the engine has no call for it,
 *  so the mix it plays into is replaced. What never stops starts again on the next frame. */
function hush() {
  const sound = window.amorisPlayer.sound;
  if (!sound?.ctx) return;
  sound.out.disconnect();
  sound.out = sound.ctx.createDynamicsCompressor();
  sound.out.connect(sound.ctx.destination);
  for (const voice of sound.sources.values()) voice.node?.stop();
  sound.sources.clear();
  sound.queue.length = 0;
}

function setMuted(muted) {
  if (muted) hush();
  state.muted = muted;
  ui.mute.textContent = muted ? "Sound off" : "Sound on";
  ui.mute.setAttribute("aria-pressed", String(!muted));
  tuneLoops();
  return clock({ muted });
}

/** Following takes the visitor to where each step happens; moving off on their own ends it, as
 *  does choosing a place or a way of moving. */
function setFollow(follow) {
  if (follow === state.follow) return Promise.resolve();
  state.follow = follow;
  ui.follow.setAttribute("aria-pressed", String(follow));
  if (follow) state.walked = state.mode;
  const mode = follow ? "fly" : state.walked;
  setMode(mode);
  // Forgetting the step makes the game say it again, with where to look from.
  return Promise.all([edit("Control", "MikControl", { mode }), clock(follow ? { follow, step: -1 } : { follow })]).catch(report);
}

// The camera eases to a step's viewpoint; turn it the same way as it goes.
let turning = 0;
let view = null;
function turnToStep() {
  cancelAnimationFrame(turning);
  if (!view || !state.follow) return;
  const [from, at] = [view.from, view.at];
  const k = scale();
  const d = [(at[0] - from[0]) * k, (at[1] - from[1]) * k - EYE_M, (at[2] - from[2]) * k];
  const yaw = Math.atan2(-d[0], -d[2]);
  const pitch = Math.atan2(d[1], Math.hypot(d[0], d[2]));
  const end = performance.now() + 2600;
  const tick = () => {
    const look = window.amorisPlayer.look;
    if (!state.follow || !look) return;
    const away = ((((yaw - look[0] + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    face(look[0] + away * 0.09, look[1] + (pitch - look[1]) * 0.09);
    if (performance.now() < end) turning = requestAnimationFrame(tick);
    else face(yaw, pitch);
  };
  tick();
}

function showStep(index) {
  const step = stepAt(index);
  if (!step) return;
  state.step = index;
  ui.stepSelect.value = String(index);
  ui.stepName.replaceChildren(el("strong", {}, step.name.en), " · ", el("span", { lang: "he", class: "he" }, step.name.he));
  ui.stepText.textContent = step.narration;
  ui.stepWhy.replaceChildren(el("summary", {}, "Sources and open points"), step.note ? el("p", {}, step.note) : null, ...sourceList(step.sources));
}

function servicePanel() {
  const steps = data.service.steps;
  const button = (label, name, onclick) => el("button", { onclick, "aria-label": name, title: name }, label);
  ui.play = button("❚❚", "Pause the service", () => setPlaying(!state.playing));
  ui.stepSelect = el("select", { "aria-label": "Step of the service", onchange: (ev) => jumpTo(+ev.target.value) },
    ...steps.map((s, i) => el("option", { value: String(i) }, `${clockTime(s.hour)} · ${s.name.en}`)));
  ui.rate = el("select", { "aria-label": "Speed", onchange: (ev) => setRate(+ev.target.value) },
    ...[1, 2, 4, 10].map((r) => el("option", { value: String(r) }, `${r}×`)));
  ui.follow = el("button", { "aria-pressed": "false", onclick: () => setFollow(!state.follow), title: "Move the camera to where each step happens" }, "Follow");
  ui.mute = el("button", { "aria-pressed": "true", onclick: () => setMuted(!state.muted), title: "Sound starts once you click the view" }, "Sound on");
  ui.stepName = el("div", { class: "name" });
  ui.stepText = el("p", {});
  ui.stepWhy = el("details", {});
  const more = el("div", { class: "text" }, ui.stepName, ui.stepText, ui.stepWhy);
  const fold = button("▾", "Show or hide the description", () => {
    more.hidden = !more.hidden;
    fold.textContent = more.hidden ? "▴" : "▾";
  });
  return el("section", { id: "mik-service", class: "card", "aria-label": data.service.name.en },
    el("div", { class: "row" }, button("◀◀", "Previous step", () => jumpTo(state.step - 1)), ui.play, button("▶▶", "Next step", () => jumpTo(state.step + 1)), ui.stepSelect, ui.rate, ui.follow, ui.mute, fold),
    more);
}

const unitName = {
  amah: ["amah", "amot"],
  amah5: ["amah of 5 tefachim", "amot of 5 tefachim"],
  tefach: ["tefach", "tefachim"],
  etzba: ["etzba", "etzbaot"],
};

function quantity(p) {
  if (p.name === "side" && p.unit === "count") return p.value > 0 ? "north of the axis" : "south of the axis";
  if (p.unit === "count") return String(p.value);
  const meters = (p.base / 4) * (tefachCm() / 100);
  const value = +p.value.toFixed(3);
  return `${value} ${unitName[p.unit][value === 1 ? 0 : 1]} · ${meters.toFixed(2)} m`;
}

function sourceList(sources) {
  return sources.map((s) =>
    el("div", {},
      s.url ? el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer" }, s.ref) : el("span", {}, s.ref),
      s.quote ? el("blockquote", { class: /[\u0590-\u05ff]/.test(s.quote) ? "he" : "", lang: /[\u0590-\u05ff]/.test(s.quote) ? "he" : "en" }, s.quote) : null,
      s.note ? el("div", {}, s.note) : null));
}

function panel(id) {
  const element = data.elements[id];
  const box = ui.panel;
  state.open = element ? id : "";
  box.hidden = !element;
  document.getElementById("mik")?.classList.toggle("panel-open", !!element);
  if (!element) return;
  hands.help(false);
  const params = element.variants[element.by[state.layout]];
  const disputed = data.disputes.filter((d) => d.profiles.length > 1);
  // replaceChildren writes a null out as the word "null", so the parts left out are dropped first
  box.replaceChildren(...[
    el("button", { id: "mik-close", onclick: () => panel(""), "aria-label": "Close" }, "×"),
    el("h2", {}, element.name.en),
    el("div", { class: "he", lang: "he" }, element.name.he),
    el("p", {}, element.summary.en),
    element.summary.he ? el("p", { class: "he", lang: "he" }, element.summary.he) : null,
    element.significance ? el("p", {}, element.significance) : null,
    el("div", { class: element.review === "reviewed" ? "tag" : "tag warn" }, `Review: ${element.review}`),
    el("h3", {}, "Measurements as drawn"),
    el("table", {},
      ...params.map((p) =>
        el("tr", {},
          el("td", {}, p.name.replace(/[._-]/g, " ")),
          el("td", {},
            el("div", {}, quantity(p)),
            el("span", { class: ["extrapolation", "inference", "unknown"].includes(p.evidence) ? "tag warn" : "tag" }, EVIDENCE[p.evidence] ?? p.evidence),
            p.setBy ? el("span", { class: "tag" }, ` set by the chosen reading`) : null,
            p.note || p.sources.length
              ? el("details", {}, el("summary", {}, "Why"), p.note ? el("p", {}, p.note) : null, ...sourceList(p.sources))
              : null)))),
    el("h3", {}, "Open questions"),
    ...disputed.map((d) =>
      el("details", {},
        el("summary", {}, d.question.en),
        ...d.profiles.map((profile) =>
          el("div", {}, el("strong", {}, `${profile.holder}: `), profile.description, ...sourceList(profile.sources))))),
  ].filter(Boolean));
}

function search(text) {
  const q = text.trim().toLowerCase();
  const hits = q ? Object.entries(data.elements).filter(([id, e]) => [id, e.name.en, e.name.he, e.summary.en].some((s) => s.toLowerCase().includes(q))) : [];
  ui.results.hidden = !hits.length;
  ui.results.replaceChildren(...hits.slice(0, 12).map(([id, e]) => el("button", { onclick: () => { panel(id); ui.results.hidden = true; ui.closePops?.(); } }, `${e.name.en} · ${e.name.he}`)));
}

function setMode(mode) {
  state.mode = mode;
  for (const b of ui.modes.children) b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
  if (ui.modePill) ui.modePill.textContent = `${mode[0].toUpperCase()}${mode.slice(1)} ▾`;
}

function chooseMode(mode) {
  state.lifted = false;
  state.walked = mode;
  if (ui.modePop) ui.modePop.open = false;
  if (state.follow) return setFollow(false);
  setMode(mode);
  return edit("Control", "MikControl", { mode }).catch(report);
}

function build() {
  const interpretations = data.disputes.filter((d) => d.kind === "interpretation");
  const measurement = data.disputes.find((d) => d.kind === "measurement");
  const chosen = { ...data.layouts[0].profiles };
  const choose = (d) =>
    el("label", {}, d.question.en,
      el("select", {
        "data-dispute": d.id,
        onchange: (ev) => {
          chosen[d.id] = ev.target.value;
          state.layout = Math.max(0, data.layouts.findIndex((l) => Object.entries(chosen).every(([k, v]) => l.profiles[k] === v)));
          apply().then(() => state.open && panel(state.open));
        },
      }, ...d.profiles.map((p) => el("option", { value: p.id, selected: p.id === chosen[d.id] }, p.name.en))));

  ui = {};
  ui.modes = el("div", { id: "mik-modes" },
    ...["walk", "fly", "orbit"].map((mode) =>
      el("button", { "data-mode": mode, "aria-pressed": String(mode === "walk"), onclick: () => chooseMode(mode) }, mode)));
  ui.modePill = el("summary", { title: "Movement mode (F to cycle)" }, "Walk ▾");
  ui.modePop = el("details", { id: "mik-mode-pop", class: "pop" }, ui.modePill, el("div", { class: "card pop-body" }, ui.modes));

  const amah = el("label", {}, "Length of an amah",
    el("select", {
      "data-dispute": measurement.id,
      onchange: (ev) => { state.measurement = ev.target.value; apply().then(() => state.open && panel(state.open)); },
    }, ...data.measurements.map((m) => el("option", { value: m.id, selected: m.id === state.measurement }, `${m.name.en} (${(m.tefachCm * 6).toFixed(1)} cm)`))));

  const places = el("select", { id: "mik-places", "aria-label": "Go to place", title: "Jump to a place", onchange: (ev) => { const p = data.places.find((x) => x.id === ev.target.value); if (p) goTo(p); ev.target.value = ""; } },
    el("option", { value: "" }, "Go to…"),
    ...data.places.map((p) => el("option", { value: p.id }, `${p.name.en} · ${p.name.he}`)));

  const ui_hour_oninput = (ev) => { clockAnimToken += 1; atHour(+ev.target.value); };
  ui.hour = el("input", { type: "range", min: 0, max: 23.95, step: 0.05, value: "9", "aria-label": "Time of day", oninput: ui_hour_oninput });
  ui.time = el("output", {});
  ui.clockPill = el("summary", { title: "Time of day (even day, sun 6am–6pm)" }, "☀ 9:00 am");
  const quickTimes = el("div", { class: "quick-times" },
    ...[
      ["Dawn", 6],
      ["Morning", 9],
      ["Dusk", 17.5],
      ["Night", 21],
    ].map(([label, h]) => el("button", { onclick: () => { clockAnimToken += 1; animateHourTo(h, { durationMs: 1100 }); } }, label)));
  const clockPop = el("details", { id: "mik-clock-pop", class: "pop" },
    ui.clockPill,
    el("div", { class: "card pop-body clock-pop" },
      el("label", { title: "Move it to see what was done at that hour." },
        el("span", { class: "row" }, "Time of day", ui.time), ui.hour),
      quickTimes));

  ui.results = el("div", { id: "mik-results", hidden: true });
  ui.searchInput = el("input", { type: "search", placeholder: "Search altar, מזבח…", oninput: (ev) => search(ev.target.value) });
  const findPop = el("details", { id: "mik-find-pop", class: "pop", ontoggle: (ev) => { if (ev.target.open) setTimeout(() => ui.searchInput.focus(), 20); } },
    el("summary", { title: "Search elements", "aria-label": "Search" }, "🔍"),
    el("div", { class: "card pop-body find-pop" }, ui.searchInput, ui.results));

  const readingsPop = el("details", { id: "mik-readings", class: "pop" },
    el("summary", { title: "Compare rabbinic opinions & amah length" }, "Shittot"),
    el("div", { class: "card pop-body readings-pop" }, ...interpretations.map(choose), amah));

  ui.tourSlot = el("span", { id: "mik-tour-slot" });
  const toggleClean = () => {
    const clean = document.body.classList.toggle("clean-view");
    ui.cleanBtn.setAttribute("aria-pressed", String(clean));
  };
  ui.cleanBtn = el("button", { id: "mik-clean-btn", "aria-pressed": "false", title: "Hide UI for clean 3D view (H)", "aria-label": "Toggle clean view", onclick: toggleClean }, "👁");
  ui.unhideBtn = el("button", { id: "mik-unhide", class: "card", title: "Show UI controls (H)", onclick: toggleClean }, "Show UI (H)");

  ui.serviceCard = servicePanel();
  ui.dock = el("div", { id: "mik-dock" }, ui.serviceCard);
  ui.panel = el("aside", { id: "mik-panel", class: "card", hidden: true, "aria-live": "polite" });

  // Only keep one top-bar popover open at a time, and close on outside click
  const pops = [clockPop, findPop, readingsPop, ui.modePop];
  for (const p of pops) {
    p.addEventListener("toggle", () => {
      if (p.open) for (const other of pops) if (other !== p) other.open = false;
    });
  }
  ui.closePops = () => { for (const p of pops) p.open = false; };
  document.addEventListener("mousedown", (ev) => {
    if (!(ev.target instanceof Element) || !ev.target.closest("#mik-bar details.pop")) ui.closePops();
  });

  document.body.append(
    el("div", { id: "mik" },
      el("div", { id: "mik-bar", class: "card" },
        places, clockPop, ui.tourSlot,
        el("span", { class: "bar-sep" }),
        findPop, readingsPop, ui.modePop,
        el("button", { id: "mik-keys", onclick: () => { ui.closePops(); hands.help(); }, title: "Controls & About", "aria-label": "Controls" }, "?"),
        ui.cleanBtn),
      ui.unhideBtn, ui.dock, ui.panel));
}

// Event payloads arrive as the engine's tagged values: {Object: [[key, value]]}, {String: s}, ...
function plain(value) {
  if (value === null || typeof value !== "object") return value;
  const [[tag, inner]] = Object.entries(value);
  if (tag === "Object") return Object.fromEntries(inner.map(([key, v]) => [key, plain(v)]));
  return tag === "Array" ? inner.map(plain) : inner;
}

function onEvents(records) {
  for (const { event } of records) {
    const { kind } = event;
    const body = plain(event.data) ?? {};
    if (kind === "mik.focus") {
      state.focus = body.element || "";
      const element = data.elements[state.focus];
      hands.name(element ? `${element.name.en} · ${element.name.he}` : "");
    } else if (kind === "mik.inspect") {
      panel(body.element ?? "");
    } else if (kind === "mik.mode") {
      // the mode button: it ends a guided view in the way it chose
      if (state.follow) chooseMode(body.mode);
      else setMode(body.mode);
    } else if (kind === "mik.unfollow") setFollow(false);
    else if (kind === "mik.hour") {
      if (!ui.hour.matches(":active")) showHour(body.hour);
    }
    else if (kind === "mik.step") {
      view = { from: body.from, at: body.at };
      showStep(body.index);
      if (state.follow) turnToStep();
    }
  }
}

// Without a graphics adapter nothing can be drawn. The player's own report of that is hidden again
// by its game's next status, so say it here, with what to do, and build no controls.
const NO_ADAPTER = "This browser could not start 3D graphics (WebGPU), so the Temple cannot be drawn. " +
  "In Chrome or Edge, turn on “Use graphics acceleration when available” under Settings → System, " +
  "restart the browser and open the link again. If it is already on, update the browser or try another " +
  "computer. The page chrome://gpu shows what is blocked.";

async function main() {
  if (navigator.gpu && !(await navigator.gpu.requestAdapter().catch(() => null))) {
    document.querySelector("#veil .card").append(el("p", { id: "mik-nogpu" }, NO_ADAPTER));
    return;
  }
  while (!window.amorisPlayer?.amoris) await new Promise((r) => setTimeout(r, 50));
  amoris = window.amorisPlayer.amoris;
  data = await (await fetch(new URL("education.json", PACKAGE))).json();
  state.measurement = data.measurements.find((m) => m.default).id;
  build();
  let welcomeBackdrop = null;
  const dismissWelcome = () => {
    try { localStorage.setItem("mik-welcomed", "1"); } catch {}
    if (welcomeBackdrop) welcomeBackdrop.hidden = true;
  };
  const showWelcome = () => {
    if (welcomeBackdrop) welcomeBackdrop.hidden = false;
  };
  hands = controls({
    player: window.amorisPlayer,
    edit,
    el,
    root: document.getElementById("mik"),
    closePanel: () => { panel(""); ui.closePops?.(); dismissWelcome(); },
    onShowWelcome: showWelcome,
    onToggleClean: () => ui.cleanBtn.click(),
  });
  showStep(data.service.start);
  amoris.onEvents(onEvents);
  const period = await periodControls({ el, data, amoris, edit, face, state, scale, bar: document.getElementById("mik-bar") });
  await period.arrive({
    setMeasurement: (id) => {
      state.measurement = id;
      const unit = data.disputes.find((d) => d.kind === "measurement").id;
      const select = document.querySelector(`#mik select[data-dispute="${unit}"]`);
      if (select) select.value = id;
      return apply();
    },
    setMode: chooseMode,
    open: panel,
  });
  // Smoother edges and contact shading, where the engine offers them.
  const raw = window.amorisPlayer.viewport?.raw;
  raw?.set_antialiasing?.("msaa+taa");
  raw?.set_gtao?.("on");
  // The automated checks drive the page through this.
  let tourPlayer = null;

  async function setCamera({ x, y, z, yaw, pitch = 0, mode }) {
    if (state.follow) await setFollow(false);
    if (mode && mode !== state.mode) await chooseMode(mode);
    await Promise.all([
      edit("Player", "Walker", { vertical_mps: 0 }),
      edit("Player", "Transform", { position: [x, y, z] }),
    ]);
    if (typeof yaw === "number") face(yaw, pitch);
    return { ok: true, position: [x, y, z] };
  }

  async function lookAt({ element, yaw, pitch = 0 }) {
    if (typeof yaw === "number") {
      face(yaw, pitch);
      return { ok: true, yaw, pitch };
    }
    if (!element) return { ok: false, error: "specify element or yaw" };
    const [{ components: playerC }, found] = await Promise.all([
      amoris.command("world.get", { entity: "Player" }),
      amoris.command("world.query", { with: ["MikPart"], limit: 1200 }),
    ]);
    const rows = found.entities ?? found ?? [];
    const pts = [];
    for (const row of rows) {
      const name = row.name ?? row.id;
      const comps = (await amoris.command("world.get", { entity: name })).components;
      if (comps?.MikPart?.element === element && comps?.Transform?.position && comps.Transform.position[1] > -100) {
        pts.push(comps.Transform.position);
      }
    }
    if (!pts.length) return { ok: false, error: `element "${element}" is not currently placed in this view` };
    const avg = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length);
    const p = playerC.Transform.position;
    const dx = avg[0] - p[0];
    const dy = avg[1] - p[1];
    const dz = avg[2] - p[2];
    const targetYaw = Math.atan2(-dx, -dz);
    const targetPitch = Math.atan2(dy, Math.hypot(dx, dz));
    const look = window.amorisPlayer.look ?? [targetYaw, targetPitch];
    const steps = 14;
    const away = ((((targetYaw - look[0] + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      face(look[0] + away * t, look[1] + (targetPitch - look[1]) * t);
      await new Promise((r) => setTimeout(r, 24));
    }
    return { ok: true, element, target: avg.map((v) => +v.toFixed(2)), yaw: +targetYaw.toFixed(3), pitch: +targetPitch.toFixed(3) };
  }

  async function setVariant(dispute, profile) {
    const sel = document.querySelector(`#mik select[data-dispute="${dispute}"]`);
    if (!sel) throw new Error(`Unknown dispute "${dispute}" in period "${data.period.id}"`);
    if (![...sel.options].some((o) => o.value === profile)) {
      throw new Error(`Unknown profile "${profile}" for dispute "${dispute}"`);
    }
    sel.value = profile;
    sel.dispatchEvent(new Event("change"));
    await new Promise((r) => setTimeout(r, 120));
    return { ok: true, dispute, profile, layout: state.layout };
  }

  async function setTime({ hour, step, play, rate, animate = false, durationMs = 1700 }) {
    if (animate && typeof hour === "number" && Number.isFinite(hour)) {
      const finished = await animateHourTo(hour, { durationMs });
      if (!finished) return { ok: true, interrupted: true };
    }
    if (typeof step === "string" && step) {
      const idx = data.service.steps.findIndex((s) => s.id === step);
      if (idx < 0) throw new Error(`Unknown service step "${step}" in period "${data.period.id}"`);
      await jumpTo(idx);
    }
    if (typeof hour === "number" && Number.isFinite(hour)) {
      await atHour(Math.max(0, Math.min(23.95, hour)));
    }
    if (typeof rate === "number" && [1, 2, 4, 10].includes(rate)) await setRate(rate);
    if (typeof play === "boolean") await setPlaying(play);
    return { ok: true, hour: Number(ui.hour.value), clock: clockTime(Number(ui.hour.value)), step: stepAt(state.step)?.id, playing: state.playing };
  }

  async function getContext({ includeScreenshot = false } = {}) {
    const { components: playerC } = await amoris.command("world.get", { entity: "Player" });
    const pos = playerC.Transform.position;
    const look = window.amorisPlayer.look ?? [0, 0];
    const k = scale();
    const hour = Number(ui.hour.value);
    const curStep = stepAt(state.step);
    const measurementDispute = data.disputes.find((d) => d.kind === "measurement");
    const variants = { ...data.layouts[state.layout].profiles };
    if (measurementDispute) variants[measurementDispute.id] = state.measurement;

    const nearby = data.places
      .map((pl) => {
        const pt = pl.p[state.layout];
        const dx = pt[0] * k - pos[0];
        const dz = pt[2] * k - pos[2];
        const dist = Math.hypot(dx, dz);
        const angleTo = Math.atan2(-dx, -dz);
        let rel = angleTo - look[0];
        rel = ((((rel + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
        return { id: pl.id, name: pl.name.en, kind: "place", distance_m: +dist.toFixed(1), bearing_deg: Math.round((rel * 180) / Math.PI) };
      })
      .sort((a, b) => a.distance_m - b.distance_m)
      .slice(0, 8);

    let screenshotDataUrl;
    if (includeScreenshot) {
      try {
        const src = document.querySelector("#view");
        if (src && src.width > 0 && src.height > 0) {
          await new Promise((r) => requestAnimationFrame(r));
          const maxW = 960;
          const ratio = Math.min(1, maxW / src.width);
          const off = document.createElement("canvas");
          off.width = Math.round(src.width * ratio);
          off.height = Math.round(src.height * ratio);
          off.getContext("2d").drawImage(src, 0, 0, off.width, off.height);
          screenshotDataUrl = off.toDataURL("image/jpeg", 0.78);
        }
      } catch {
        // ignore if WebGPU surface is non-readable
      }
    }

    const focusedEl = state.focus ? data.elements[state.focus] : null;
    const openEl = state.open ? data.elements[state.open] : null;
    return {
      world: { id: data.period.id, name: data.period.name.en, note: data.period.note },
      camera: { position: pos.map((v) => +v.toFixed(2)), yaw: +look[0].toFixed(3), pitch: +look[1].toFixed(3), mode: state.mode },
      focus: focusedEl ? { id: state.focus, name: focusedEl.name.en, summary: focusedEl.summary.en } : null,
      openPanel: openEl ? { id: state.open, name: openEl.name.en } : null,
      time: {
        hour: +hour.toFixed(2),
        clock: clockTime(hour),
        playing: state.playing,
        rate: state.rate,
        follow: state.follow,
        muted: state.muted,
        stepId: curStep?.id,
        stepName: curStep?.name.en,
        stepNarration: curStep?.narration,
      },
      variants,
      nearby,
      tour: tourPlayer ? tourPlayer.getState() : { active: false },
      ...(screenshotDataUrl ? { screenshotDataUrl } : {}),
    };
  }

  // Let the visitor take camera control effortlessly at any instant
  const viewCanvas = document.getElementById("view");
  if (viewCanvas) {
    viewCanvas.addEventListener("mousedown", () => cancelCameraMotion(true), true);
    viewCanvas.addEventListener("wheel", () => cancelCameraMotion(true), { capture: true, passive: true });
    viewCanvas.addEventListener("touchstart", () => cancelCameraMotion(true), { capture: true, passive: true });
  }
  addEventListener("keydown", (e) => {
    if (e.target instanceof Element && e.target.closest("input, select, textarea")) return;
    if (/^(Key[WASDQEC]|Arrow|Space)$/.test(e.code)) cancelCameraMotion(true);
  }, true);

  const sceneAdapter = {
    getWorldInfo: () => ({ id: data.period.id, name: data.period.name.en }),
    getContext,
    goTo: async ({ id, smooth = true, durationMs }) => {
      const p = data.places.find((x) => x.id === id);
      if (!p) throw new Error(`Unknown place "${id}" in period "${data.period.id}"`);
      if (smooth) return glideTo(p, { durationMs });
      await goTo(p);
      return { ok: true, place: p.id, name: p.name.en };
    },
    panTo: async ({ id, durationMs = 2600 }) => {
      const p = data.places.find((x) => x.id === id);
      if (!p) throw new Error(`Unknown place "${id}" in period "${data.period.id}"`);
      return glideTo(p, { durationMs });
    },
    drift: (params) => startDrift(params),
    cancelCamera: () => cancelCameraMotion(false),
    onTakeControl: (fn) => { takeControlListeners.push(fn); },
    lookAt,
    setCamera,
    setTime,
    setPlayback: async ({ playing, rate, follow, muted }) => {
      if (typeof rate === "number" && [1, 2, 4, 10].includes(rate)) await setRate(rate);
      if (typeof follow === "boolean") await setFollow(follow);
      if (typeof muted === "boolean") await setMuted(muted);
      if (typeof playing === "boolean") await setPlaying(playing);
      return { ok: true, playing: state.playing, rate: state.rate, follow: state.follow, muted: state.muted };
    },
    setVariant: ({ key, value }) => setVariant(key, value),
    setWorld: async ({ id }) => {
      await period.leave(id);
      return { ok: true, loading: id };
    },
    setMode: async ({ mode }) => {
      await chooseMode(mode);
      return { ok: true, mode: state.mode };
    },
    openPanel: ({ id }) => {
      panel(id || "");
      return { ok: true, open: state.open };
    },
    setDucking: (ducked) => {
      for (const loop of data.service.loops) {
        if (loop.on) edit(loop.entity, "AudioSource", { volume: (loop.baseVolume ?? (loop.baseVolume = 0.6)) * (ducked ? 0.35 : 1) }).catch(() => {});
      }
    },
    tourControl: (params) => tourPlayer?.control(params),
  };

  const mcpBadge = el("span", { id: "mik-mcp", hidden: true, title: "Connected to local MCP server bridge" }, "MCP");
  document.getElementById("mik-bar").append(mcpBadge);
  attachTourBridge(sceneAdapter, {
    onStatus: ({ connected }) => { mcpBadge.hidden = !connected; },
  }).catch(() => {});

  tourPlayer = await createTourPlayer({
    scriptUrl: new URL("./tour/tour-script.md", location.href),
    audioManifestUrl: new URL("./tour/audio/tour-audio.json", location.href),
    liveTtsUrl: "/tour/tts",
    adapter: sceneAdapter,
    tracks: TOUR_TRACKS,
    root: ui.dock,
    buttonHost: ui.tourSlot,
    uiOptions: {
      idPrefix: "mik",
      voiceLabel: "Drama 3",
      liveVoiceLabel: "Drama 3 (oMLX)",
      onOpenChange: (isOpen) => {
        ui.serviceCard.hidden = isOpen;
      },
      getStopBadge: (stop) => (stop.chapterId.includes("chapter-5") ? "Weekday scene · festival narration" : ""),
      getCompareTarget: (worldId) =>
        worldId === "second-temple-early"
          ? { worldId: "first-temple", label: "Compare: Solomon" }
          : worldId === "second-temple-herodian"
            ? { worldId: "second-temple-early", label: "Compare: Pre-Herod" }
            : null,
    },
  }).catch(() => null);

  // Welcome note from Yehuda on first landing (skipped under headless automation, always re-openable via ?)
  welcomeBackdrop = el(
    "div",
    {
      id: "mik-welcome",
      hidden: true,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "mik-welcome-title",
      onclick: (ev) => { if (ev.target === welcomeBackdrop) dismissWelcome(); },
    },
    el(
      "div",
      { class: "card welcome-card" },
      el("button", { class: "welcome-close", "aria-label": "Close welcome note", onclick: dismissWelcome }, "×"),
      el("h2", { id: "mik-welcome-title" }, "Beit HaMikdash"),
      el("p", {}, "Hi everyone,"),
      el("p", {}, "I've long wanted to experience the historical Beit HaMikdash: the Temple that the Jewish people built by God's direction in the Torah, on the Temple Mount."),
      el(
        "blockquote",
        { class: "welcome-verse" },
        el("div", { class: "he", lang: "he" }, "וְעָשׂוּ לִי מִקְדָּשׁ וְשָׁכַנְתִּי בְּתוֹכָם"),
        el("div", { class: "verse-en" }, "“And let them make Me a sanctuary, that I may dwell among them.” — Exodus 25:8"),
      ),
      el("p", {}, "Our people have long prayed to rebuild it, and I hope that we soon once again experience God dwelling among us and merit to rebuild our Temple."),
      el("p", {}, "The future Beit HaMikdash will be open to all nations, and I pray we will soon be able to come together to worship the Holy One, Blessed be He."),
      el("p", {}, "In the meantime, I hope you enjoy this virtual experience of what things might have looked like, and of the prophecies of what they will look like in the future."),
      el("p", { class: "welcome-sign" }, "All the best,", el("br"), el("strong", {}, "Yehuda Cohen")),
      el(
        "div",
        { class: "welcome-actions" },
        tourPlayer
          ? el("button", {
              class: "welcome-primary",
              onclick: () => {
                dismissWelcome();
                tourPlayer.control({ trackId: "highlights", stopId: "1.1", play: true });
              },
            }, "▶ Start 10-Min Guided Tour")
          : null,
        el("button", { class: "welcome-secondary", onclick: dismissWelcome }, "Explore on my own"),
      ),
      el("p", { class: "welcome-foot" }, "Independent reconstruction — measurements and depictions have not yet been reviewed by a halachic authority."),
    ),
  );
  document.getElementById("mik").append(welcomeBackdrop);
  const alreadyWelcomed = (() => { try { return !!localStorage.getItem("mik-welcomed"); } catch { return true; } })();
  if (!alreadyWelcomed && !navigator.webdriver && !sessionStorage.getItem("tour3d-resume")) {
    welcomeBackdrop.hidden = false;
  }

  window.mikdash = {
    state, data, panel, leave: period.leave, goTo: (id) => goTo(data.places.find((p) => p.id === id)), face, atHour,
    jumpTo, setPlaying, setRate, setFollow, setMuted, lookAt, setCamera, getContext, showWelcome,
    select: (dispute, profile) => {
      const select = document.querySelector(`#mik select[data-dispute="${dispute}"]`);
      select.value = profile;
      select.dispatchEvent(new Event("change"));
    },
    mode: (mode) => ui.modes.querySelector(`[data-mode="${mode}"]`).click(),
    tour: () => tourPlayer,
  };
}

main().catch(report);
