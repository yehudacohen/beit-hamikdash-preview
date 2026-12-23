// The page's side of the reconstruction: what you are looking at, what the sources say about it,
// the daily service as it goes on, and the controls that change interpretation, amah length, way
// of moving, place and time of day.
// It talks to the game only through the engine's commands and events, and reads the same resolved
// parameters (game/education.json) that drew the geometry.

import { controls } from "./controls.js";
import { PACKAGE, periodControls } from "./periods.js";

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

const state = { layout: 0, measurement: null, mode: "walk", focus: "", open: "", version: 1, step: -1, playing: true, rate: 1, follow: false, muted: false, hour: -1, walked: "walk", lifted: false };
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

const clock = (value) => edit("Clock", "MikClock", value).catch(report);

/** The time of day the visitor asks for, or -1 to follow the service. */
function sun(hours) {
  state.hour = hours;
  if (ui) {
    ui.hourAuto.hidden = hours < 0;
    if (hours >= 0) ui.hour.value = String(hours);
  }
  return clock({ hour: hours, sun_hour: -1 });
}

const stepAt = (i) => data.service.steps[i];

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

/** The sounds that never stop (fire, the city) are silenced here; the service's own cues in the game. */
async function muteLoops(muted) {
  const found = await amoris.command("world.query", { with: ["AudioSource"] });
  for (const row of found.entities ?? found) await edit(row.name ?? row.id, "AudioSource", { playing: !muted });
}

function setMuted(muted) {
  if (muted) hush();
  state.muted = muted;
  ui.mute.textContent = muted ? "Sound off" : "Sound on";
  ui.mute.setAttribute("aria-pressed", String(!muted));
  return Promise.all([clock({ muted }), muteLoops(muted)]).catch(report);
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
    ...steps.map((s, i) => el("option", { value: String(i) }, `${i + 1}. ${s.name.en}`)));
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
  ui.results.replaceChildren(...hits.slice(0, 12).map(([id, e]) => el("button", { onclick: () => { panel(id); ui.results.hidden = true; } }, `${e.name.en} · ${e.name.he}`)));
}

function setMode(mode) {
  state.mode = mode;
  for (const b of ui.modes.children) b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
}

function chooseMode(mode) {
  state.lifted = false;
  state.walked = mode;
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
  const amah = el("label", {}, "Length of an amah",
    el("select", {
      "data-dispute": measurement.id,
      onchange: (ev) => { state.measurement = ev.target.value; apply().then(() => state.open && panel(state.open)); },
    }, ...data.measurements.map((m) => el("option", { value: m.id, selected: m.id === state.measurement }, `${m.name.en} (${(m.tefachCm * 6).toFixed(1)} cm)`))));
  const places = el("label", {}, "Go to",
    el("select", { onchange: (ev) => { const p = data.places.find((x) => x.id === ev.target.value); if (p) goTo(p); ev.target.value = ""; } },
      el("option", { value: "" }, "Choose a place…"),
      ...data.places.map((p) => el("option", { value: p.id }, `${p.name.en} · ${p.name.he}`))));
  ui.hour = el("input", { type: "range", min: 3.5, max: 18.5, step: 0.1, value: "9", oninput: (ev) => sun(+ev.target.value) });
  ui.hourAuto = el("button", { hidden: true, onclick: () => sun(-1), title: "Let the service set the time again" }, "↺");
  const time = el("label", { class: "optional" }, "Time of day", el("span", { class: "row" }, ui.hour, ui.hourAuto));
  const find = el("label", { class: "optional" }, "Search", el("input", { type: "search", placeholder: "altar, מזבח…", oninput: (ev) => search(ev.target.value) }));

  ui.panel = el("aside", { id: "mik-panel", class: "card", hidden: true, "aria-live": "polite" });
  ui.results = el("div", { id: "mik-results", class: "card", hidden: true });
  document.body.append(
    el("div", { id: "mik" },
      el("div", { id: "mik-bar", class: "card" }, places, time, find, ui.modes,
        el("button", { id: "mik-keys", onclick: () => hands.help(), title: "Controls", "aria-label": "Controls" }, "?"),
        el("details", { id: "mik-readings" }, el("summary", {}, "Shittot · שיטות"), el("div", {}, ...interpretations.map(choose), amah))),
      ui.results, servicePanel(), ui.panel));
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
  hands = controls({ player: window.amorisPlayer, edit, el, root: document.getElementById("mik"), closePanel: () => panel("") });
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
  window.mikdash = {
    state, data, panel, leave: period.leave, goTo: (id) => goTo(data.places.find((p) => p.id === id)), face, sun,
    jumpTo, setPlaying, setRate, setFollow, setMuted,
    select: (dispute, profile) => {
      const select = document.querySelector(`#mik select[data-dispute="${dispute}"]`);
      select.value = profile;
      select.dispatchEvent(new Event("change"));
    },
    mode: (mode) => ui.modes.querySelector(`[data-mode="${mode}"]`).click(),
  };
}

main().catch(report);
