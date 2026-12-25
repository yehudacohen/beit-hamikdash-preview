// Changing period. Each period is its own package (?package=...), so the page loads again; where
// the visitor stood is kept as a place relative to the altar, which every period has.

const EYE_M = 1.6;
const KEY = "mik-arrive";
/** How much of a person has to be clear of anything solid, above their feet. */
const BODY = { from: 0.4, to: 1.75, half: 0.3 };

export const PACKAGE = new URL(new URLSearchParams(location.search).get("package") || "game/package.json", location.href);
if (PACKAGE.origin !== location.origin) throw new Error("a package is only loaded from this site");

/** The highest thing to stand on at (x, z) no higher than `top`, or null. */
const floorAt = (solids, x, z, top) =>
  solids.reduce((best, s) => (x > s[0] && x < s[1] && z > s[4] && z < s[5] && s[3] <= top && (best === null || s[3] > best) ? s[3] : best), null);
const blocked = (solids, x, feet, z) =>
  solids.some((s) => x + BODY.half > s[0] && x - BODY.half < s[1] && z + BODY.half > s[4] && z - BODY.half < s[5] && feet + BODY.to > s[2] && feet + BODY.from < s[3]);

/** The nearest spot to (x, z) a person can stand on, searching outwards; feet near `feet`. */
export function standable(solids, x, feet, z) {
  for (let r = 0; r <= 40; r += 0.5) {
    const turns = r === 0 ? 1 : Math.ceil((2 * Math.PI * r) / 0.75);
    for (let i = 0; i < turns; i++) {
      const a = (i / turns) * 2 * Math.PI;
      const [px, pz] = [x + r * Math.cos(a), z + r * Math.sin(a)];
      const floor = floorAt(solids, px, pz, feet + 1.5) ?? floorAt(solids, px, pz, feet + 12);
      if (floor !== null && !blocked(solids, px, floor, pz)) return [px, floor, pz];
    }
  }
  return null;
}

export async function periodControls({ el, data, amoris, edit, face, state, scale, bar }) {
  const listed = await fetch(new URL("./periods.json", location.href))
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []);
  const note = el("p", { id: "mik-note", class: "card", hidden: true },
    el("strong", {}, data.period.name.en), " · ", data.period.note, " ",
    el("button", { onclick: () => (note.hidden = true), "aria-label": "Close" }, "×"));
  document.getElementById("mik").append(note);
  let noteTimer = 0;
  const flashNote = () => {
    clearTimeout(noteTimer);
    note.hidden = false;
    noteTimer = setTimeout(() => { note.hidden = true; }, 5500);
  };

  const leave = async (id) => {
    const to = listed.find((p) => p.id === id);
    if (!to) return;
    const { components } = await amoris.command("world.get", { entity: "Player" });
    const k = scale();
    const [x, y, z] = components.Transform.position;
    const [ax, az] = data.anchor[state.layout];
    const look = window.amorisPlayer.look ?? [0, 0];
    sessionStorage.setItem(KEY, JSON.stringify({
      dx: x / k - ax, y: y / k, dz: z / k - az, yaw: look[0], pitch: look[1],
      mode: state.mode, measurement: state.measurement, open: state.open,
    }));
    const url = new URL(location.href);
    url.searchParams.set("package", to.package);
    location.assign(url);
  };

  if (listed.length > 1) {
    bar.prepend(el("select", { id: "mik-period", "aria-label": "Temple period", title: "Choose Temple period", onchange: (ev) => leave(ev.target.value) },
      ...listed.map((p) => el("option", { value: p.id, selected: p.id === data.period.id }, p.name.en))));
  }

  return {
    leave,
    /** Where the visitor stood in the period they came from, if they came from one. */
    async arrive({ setMeasurement, setMode, open }) {
      const saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (!saved || !data.anchor) return;
      sessionStorage.removeItem(KEY);
      flashNote();
      if (data.measurements.some((m) => m.id === saved.measurement)) await setMeasurement(saved.measurement);
      const k = scale();
      const [ax, az] = data.anchor[state.layout];
      let [x, y, z] = [ax + saved.dx, saved.y, az + saved.dz];
      if (saved.mode === "walk") {
        const spot = standable(data.solids, x, y - EYE_M, z);
        // nothing to stand on anywhere near: stay where the period begins
        if (!spot) return;
        [x, y, z] = [spot[0], spot[1] + EYE_M + 0.05, spot[2]];
      } else {
        await setMode(saved.mode);
      }
      await edit("Player", "Walker", { vertical_mps: 0 });
      await edit("Player", "Transform", { position: [x * k, y * k, z * k] });
      face(saved.yaw, saved.pitch);
      // What they were reading about, if this period has its counterpart.
      const bare = (id) => id.replace(/^(first|early|ezek)\./, "");
      const same = saved.open && Object.keys(data.elements).find((id) => bare(id) === bare(saved.open));
      if (same) open(same);
    },
  };
}
