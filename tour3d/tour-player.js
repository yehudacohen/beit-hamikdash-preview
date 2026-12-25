// Generic media-player style 3D Guided Tour UI for tour3d.
// Zero domain-specific code: works for architectural walkthroughs, virtual museums, natural wonders, etc.
// Features:
// - Segmented chapter timeline scrubber + live audio seek bar & elapsed/total time
// - Smooth camera gliding, multi-viewport pan_to / drift cues, and animated time-of-day sweeps
// - Instant user camera takeover with one-click Recenter
// - Self-paced Explore mode between stops (press Next -> when ready, <- Back to revisit) + optional Auto toggle
// - Real-time pitch-preserving speed control (0.85x - 2x), Pause/Resume without restart, Replay
// - Pre-rendered audio manifest + live TTS proxy (with pre-fetch) + Web Speech / caption timer fallback

const TOUR_RESUME_KEY = "tour3d-resume";
const RATE_STORAGE_KEY = "tour3d-narration-rate";
const NARRATION_RATES = [0.85, 1, 1.15, 1.25, 1.5, 1.75, 2];
const WORDS_PER_MINUTE = 140;

function parseCueArgs(raw) {
  const out = {};
  const re = /([a-zA-Z0-9_.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(true|false)|(-?\d+(?:\.\d+)?)|([^\s,)]+))/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    const key = m[1];
    if (m[2] !== undefined) out[key] = m[2];
    else if (m[3] !== undefined) out[key] = m[3];
    else if (m[4] !== undefined) out[key] = m[4] === "true";
    else if (m[5] !== undefined) out[key] = Number(m[5]);
    else out[key] = m[6];
  }
  return out;
}

function parseCueLine(line) {
  const m = line.trim().match(/^`tool:\s*([a-zA-Z0-9_.-]+)\(([^)]*)\)`(?:\s*[—-]\s*\*?(.+?)\*?)?$/);
  if (!m) return null;
  return { tool: m[1], args: parseCueArgs(m[2] || ""), note: m[3]?.trim() };
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function formatSec(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function parseTourMarkdown(markdown, extraTracks = []) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let title = "Guided Tour";
  const chapters = [];
  const stops = [];
  const pronunciation = {};
  let chapter = null;
  let inPron = false;
  let stopHeader = null;
  let location;
  let basis = [];
  let inBasis = false;
  let segments = [];
  let pendingCues = [];
  let textLines = [];

  const flushText = () => {
    const text = textLines.map((l) => l.trim()).filter(Boolean).join(" ").trim();
    textLines = [];
    if (text) {
      segments.push({ cues: pendingCues, text });
      pendingCues = [];
    }
  };

  const flushStop = () => {
    if (!stopHeader || !chapter) return;
    flushText();
    if (pendingCues.length) {
      segments.push({ cues: pendingCues, text: "" });
      pendingCues = [];
    }
    const spokenText = segments.map((s) => s.text).filter(Boolean).join("\n\n");
    const wordCount = spokenText ? spokenText.split(/\s+/).filter(Boolean).length : 0;
    const stop = {
      id: stopHeader.id,
      title: stopHeader.title,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      isSideTrip: chapter.isSideTrip,
      location,
      basis: basis.join(" ").trim() || undefined,
      segments,
      cues: segments.flatMap((s) => s.cues),
      spokenText,
      wordCount,
      estimatedSeconds: Math.round((wordCount / WORDS_PER_MINUTE) * 60),
    };
    chapter.stops.push(stop);
    stops.push(stop);
    stopHeader = null;
    location = undefined;
    basis = [];
    inBasis = false;
    segments = [];
    pendingCues = [];
    textLines = [];
  };

  for (const line of lines) {
    if (line.startsWith("# ")) { title = line.slice(2).trim(); continue; }
    if (line.startsWith("## ")) {
      flushStop();
      const heading = line.slice(3).trim();
      if (/^saying the names/i.test(heading)) { inPron = true; chapter = null; continue; }
      inPron = false;
      chapter = { id: slugify(heading), title: heading, isSideTrip: /^side trips/i.test(heading), stops: [] };
      chapters.push(chapter);
      continue;
    }
    if (inPron) {
      const m = line.trim().match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
      if (m) {
        const term = m[1].trim();
        const said = m[2].trim();
        if (term && term.toLowerCase() !== "word" && !/^-+$/.test(term)) {
          const words = term.split(/,\s*/);
          const saids = said.split(/,\s*/);
          if (words.length === saids.length) words.forEach((w, i) => { pronunciation[w] = saids[i]; });
          else pronunciation[term] = said;
        }
      }
      continue;
    }
    if (line.startsWith("### ")) {
      flushStop();
      const rest = line.slice(4).trim();
      const m = rest.match(/^([A-Za-z0-9.]+)\s+(.+)$/);
      stopHeader = m ? { id: m[1], title: m[2].trim() } : { id: slugify(rest), title: rest };
      continue;
    }
    if (!stopHeader) continue;
    const trimmed = line.trim();
    if (trimmed.startsWith("**Basis:**")) { flushText(); inBasis = true; basis.push(trimmed.slice(10).trim()); continue; }
    if (inBasis) { if (!trimmed || trimmed === "---") inBasis = false; else basis.push(trimmed); continue; }
    const loc = trimmed.match(/^\*Where you are:\s*(.+?)\*$/i);
    if (loc) { location = loc[1].trim(); continue; }
    const cue = parseCueLine(trimmed);
    if (cue) { flushText(); pendingCues.push(cue); continue; }
    if (trimmed.startsWith(">")) {
      const content = trimmed.replace(/^>\s?/, "");
      if (content === "" && textLines.length) flushText();
      else textLines.push(content);
    }
  }
  flushStop();

  const defaults = [
    { id: "full", name: "Full Tour", description: "All main chapters.", stopIds: stops.filter((s) => !s.isSideTrip).map((s) => s.id) },
    ...(stops.some((s) => s.isSideTrip) ? [{ id: "full-with-side-trips", name: "Full + Side Trips", description: "Main chapters plus side trips.", stopIds: stops.map((s) => s.id) }] : []),
  ];
  const seen = new Set(extraTracks.map((t) => t.id));
  return { title, chapters, stops, pronunciation, tracks: [...extraTracks, ...defaults.filter((t) => !seen.has(t.id))] };
}

function applyPronunciation(text, pron) {
  let out = text;
  for (const [term, hint] of Object.entries(pron || {}).sort((a, b) => b[0].length - a[0].length)) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`\\b${escaped}\\b`, "g"), hint);
  }
  return out;
}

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

export async function createTourPlayer({ scriptUrl, audioManifestUrl, liveTtsUrl, adapter, tracks = [], root, buttonHost, uiOptions = {} }) {
  const idPrefix = uiOptions.idPrefix || "tour3d";
  const getStopBadge = uiOptions.getStopBadge || (() => "");
  const getCompareTarget = uiOptions.getCompareTarget || (() => null);
  const onOpenChange = uiOptions.onOpenChange || (() => {});
  const voiceLabel = uiOptions.voiceLabel || "Audio";
  const liveVoiceLabel = uiOptions.liveVoiceLabel || "Live Audio";

  let script = null;
  let audioManifest = null;
  let liveTtsAvailable = false;
  try {
    const res = await fetch(scriptUrl, { cache: "no-store" });
    if (!res.ok) return null;
    script = parseTourMarkdown(await res.text(), tracks);
  } catch {
    return null;
  }

  if (audioManifestUrl) {
    try {
      const res = await fetch(audioManifestUrl, { cache: "no-store" });
      if (res.ok) audioManifest = await res.json();
    } catch {
      // Optional pre-rendered audio manifest not present yet
    }
  }

  if (liveTtsUrl && ["127.0.0.1", "localhost", "::1", "[::1]"].includes(location.hostname)) {
    try {
      const res = await fetch(`${liveTtsUrl}/info`, { cache: "no-store" });
      if (res.ok) liveTtsAvailable = !!(await res.json())?.available;
    } catch {
      // ignore if live TTS proxy is absent
    }
  }

  const byId = new Map(script.stops.map((s) => [s.id, s]));
  const savedRate = Number(localStorage.getItem(RATE_STORAGE_KEY));
  const state = {
    open: false,
    collapsed: false,
    playing: false,
    paused: false,
    exploring: false,
    autoAdvance: false,
    userFreeLook: false,
    phaseLabel: "",
    trackId: script.tracks[0]?.id || "full",
    index: 0,
    segmentIndex: 0,
    progress: 0,
    elapsedSec: 0,
    durationSec: 0,
    studyMode: false,
    voiceEnabled: true,
    narrationRate: NARRATION_RATES.includes(savedRate) ? savedRate : 1,
    runId: 0,
  };

  let activeAudio = null;
  let activeTimer = null;
  let progressRaf = 0;
  let currentPlaceId = null;

  // Build chapter-specific virtual tracks so the chapter selector can jump cleanly to any chapter
  const chapterTracks = script.chapters
    .filter((c) => c.stops.length > 0)
    .map((c) => ({ id: `chapter:${c.id}`, name: c.title, description: c.title, stopIds: c.stops.map((s) => s.id) }));
  const allTracks = [...script.tracks, ...chapterTracks];

  const currentTrack = () => allTracks.find((t) => t.id === state.trackId) || script.tracks[0];
  const currentStop = () => byId.get(currentTrack().stopIds[state.index]);

  adapter.onTakeControl?.(() => {
    if (!state.open) return;
    if (!state.userFreeLook) {
      state.userFreeLook = true;
      render();
    }
  });

  function stopProgressLoop() {
    if (progressRaf) {
      cancelAnimationFrame(progressRaf);
      progressRaf = 0;
    }
  }

  function stopMedia(keepPausedAudio = false) {
    stopProgressLoop();
    if (keepPausedAudio && activeAudio) {
      activeAudio.pause();
      adapter.setDucking?.(false);
      return;
    }
    state.runId += 1;
    adapter.cancelCamera?.();
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.src = "";
      activeAudio = null;
    }
    if (activeTimer) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
    if (typeof speechSynthesis !== "undefined") {
      try { speechSynthesis.cancel(); } catch {}
    }
    adapter.setDucking?.(false);
  }

  const liveCache = new Map();
  function fetchLiveTts(text) {
    const ttsText = applyPronunciation(text, script.pronunciation);
    if (liveCache.has(ttsText)) return liveCache.get(ttsText);
    const p = fetch(liveTtsUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: ttsText, format: "mp3" }),
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => (blob ? URL.createObjectURL(blob) : null))
      .catch(() => null);
    liveCache.set(ttsText, p);
    return p;
  }

  async function runCue(cue, stop, runId) {
    if (runId !== state.runId) return false;
    const a = cue.args || {};
    switch (cue.tool) {
      case "set_period":
      case "set_world": {
        const target = String(a.period ?? a.world ?? a.id ?? "");
        const curWorld = adapter.getWorldInfo?.()?.id;
        if (target && curWorld && target !== curWorld) {
          sessionStorage.setItem(TOUR_RESUME_KEY, JSON.stringify({
            trackId: state.trackId,
            stopId: stop.id,
            playing: state.playing,
            autoAdvance: state.autoAdvance,
            studyMode: state.studyMode,
            voiceEnabled: state.voiceEnabled,
            narrationRate: state.narrationRate,
          }));
          await adapter.setWorld({ id: target });
          return false; // page is reloading
        }
        return true;
      }
      case "go_to":
      case "go_to_place": {
        const placeId = String(a.place ?? a.id ?? "");
        if (!placeId) return true;
        currentPlaceId = placeId;
        state.userFreeLook = false;
        state.phaseLabel = "Gliding to viewpoint…";
        render();
        const durationMs = typeof a.duration === "number" ? a.duration * 1000 : undefined;
        await adapter.goTo({ id: placeId, smooth: a.smooth !== false, durationMs }).catch(() => {});
        if (runId === state.runId) { state.phaseLabel = ""; render(); }
        return runId === state.runId;
      }
      case "pan_to": {
        const placeId = String(a.place ?? a.id ?? "");
        if (!placeId || state.userFreeLook) return true;
        currentPlaceId = placeId;
        state.phaseLabel = "Panning viewport…";
        render();
        const durationMs = typeof a.duration === "number" ? a.duration * 1000 : 2600;
        if (adapter.panTo) await adapter.panTo({ id: placeId, durationMs }).catch(() => {});
        else await adapter.goTo({ id: placeId, smooth: true, durationMs }).catch(() => {});
        if (runId === state.runId) { state.phaseLabel = ""; render(); }
        return runId === state.runId;
      }
      case "drift": {
        if (!state.userFreeLook && adapter.drift) {
          adapter.drift({
            yaw: typeof a.yaw === "number" ? a.yaw : 12,
            pitch: typeof a.pitch === "number" ? a.pitch : 0,
            duration: typeof a.duration === "number" ? a.duration : 18,
          });
        }
        return true;
      }
      case "look_at":
        if (!state.userFreeLook) {
          await adapter.lookAt({ element: a.element ? String(a.element) : undefined, yaw: a.yaw, pitch: a.pitch }).catch(() => {});
        }
        return runId === state.runId;
      case "set_time": {
        state.phaseLabel = "Shifting time of day…";
        render();
        await adapter.setTime({
          hour: a.hour,
          step: a.step,
          play: a.play,
          rate: a.rate,
          animate: a.animate !== false,
          durationMs: typeof a.duration === "number" ? a.duration * 1000 : 1600,
        }).catch(() => {});
        if (runId === state.runId) { state.phaseLabel = ""; render(); }
        return runId === state.runId;
      }
      case "set_dispute":
      case "set_variant":
        if ((a.dispute || a.key) && (a.profile || a.value)) {
          await adapter.setVariant({ key: String(a.dispute ?? a.key), value: String(a.profile ?? a.value) }).catch(() => {});
        }
        return runId === state.runId;
      case "set_mode":
        if (a.mode) await adapter.setMode({ mode: String(a.mode) }).catch(() => {});
        return runId === state.runId;
      case "open_panel":
        await adapter.openPanel({ id: String(a.element ?? a.id ?? "") }).catch(() => {});
        return runId === state.runId;
      case "pause": {
        adapter.setDucking?.(false);
        state.phaseLabel = "Listening…";
        render();
        const ms = Math.max(200, Math.round((Number(a.seconds ?? 2) * 1000) / state.narrationRate));
        await new Promise((resolve) => { activeTimer = setTimeout(resolve, ms); });
        if (runId === state.runId) { state.phaseLabel = ""; render(); }
        return runId === state.runId;
      }
      default:
        return true;
    }
  }

  function updateProgressUI() {
    ui.timeLabel.textContent = `${formatSec(state.elapsedSec)} / ${formatSec(state.durationSec)}`;
    ui.seek.value = String(Math.round(state.progress * 1000));
    const fill = ui.timeline.querySelector(`.tour-seg[data-idx="${state.index}"] .tour-seg-fill`);
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, state.progress * 100)).toFixed(1)}%`;
  }

  function playSegmentAudio(stopId, segIndex, totalSegments, text, runId) {
    return new Promise(async (resolve) => {
      if (runId !== state.runId || !text) return resolve(false);
      const clip = audioManifest?.clips?.[`${stopId}:${segIndex}`];
      const segBase = segIndex / Math.max(1, totalSegments);
      const segSpan = 1 / Math.max(1, totalSegments);

      const playUrl = (src) => {
        const audio = new Audio(src);
        audio.preservesPitch = true;
        audio.playbackRate = state.narrationRate;
        activeAudio = audio;
        adapter.setDucking?.(true);

        const trackProgress = () => {
          if (runId !== state.runId || activeAudio !== audio) return;
          const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (clip?.duration_s || 30);
          state.elapsedSec = audio.currentTime;
          state.durationSec = dur;
          state.progress = segBase + segSpan * Math.min(1, audio.currentTime / Math.max(0.1, dur));
          updateProgressUI();
          progressRaf = requestAnimationFrame(trackProgress);
        };
        progressRaf = requestAnimationFrame(trackProgress);

        audio.onended = () => {
          stopProgressLoop();
          adapter.setDucking?.(false);
          if (activeAudio === audio) activeAudio = null;
          state.progress = segBase + segSpan;
          updateProgressUI();
          resolve(runId === state.runId);
        };
        audio.onerror = () => {
          stopProgressLoop();
          adapter.setDucking?.(false);
          if (activeAudio === audio) activeAudio = null;
          resolve(runId === state.runId);
        };
        audio.play().catch(() => {
          stopProgressLoop();
          adapter.setDucking?.(false);
          resolve(runId === state.runId);
        });
      };

      if (clip && state.voiceEnabled) {
        return playUrl(new URL(clip.file, new URL(audioManifestUrl, location.href)));
      }
      if (liveTtsAvailable && state.voiceEnabled) {
        state.phaseLabel = "Synthesizing voice…";
        render();
        const blobUrl = await fetchLiveTts(text);
        if (runId !== state.runId) return resolve(false);
        state.phaseLabel = "";
        render();
        if (blobUrl) return playUrl(blobUrl);
      }
      if (state.voiceEnabled && typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined") {
        try {
          const u = new SpeechSynthesisUtterance(text);
          u.rate = state.narrationRate;
          adapter.setDucking?.(true);
          u.onend = () => { adapter.setDucking?.(false); state.progress = segBase + segSpan; updateProgressUI(); resolve(runId === state.runId); };
          u.onerror = () => { adapter.setDucking?.(false); resolve(runId === state.runId); };
          speechSynthesis.speak(u);
          return;
        } catch {
          // fall through to caption reading timer
        }
      }
      const words = text.split(/\s+/).filter(Boolean).length;
      const ms = Math.max(2000, Math.round(((words / WORDS_PER_MINUTE) * 60_000) / state.narrationRate));
      const t0 = performance.now();
      state.durationSec = ms / 1000;
      const tick = (now) => {
        if (runId !== state.runId) return;
        const frac = Math.min(1, (now - t0) / ms);
        state.elapsedSec = (frac * ms) / 1000;
        state.progress = segBase + segSpan * frac;
        updateProgressUI();
        if (frac < 1) progressRaf = requestAnimationFrame(tick);
      };
      progressRaf = requestAnimationFrame(tick);
      activeTimer = setTimeout(() => { stopProgressLoop(); resolve(runId === state.runId); }, ms);
    });
  }

  const ui = {};

  function buildTimeline() {
    const track = currentTrack();
    let prevChapter = null;
    ui.timeline.replaceChildren(
      ...track.stopIds.map((id, i) => {
        const s = byId.get(id);
        const gap = prevChapter !== null && prevChapter !== s.chapterId;
        prevChapter = s.chapterId;
        return el(
          "button",
          {
            class: `tour-seg${gap ? " chapter-gap" : ""}`,
            "data-idx": String(i),
            title: `${s.id} · ${s.title} (${s.chapterTitle})`,
            "aria-label": `Jump to ${s.id} ${s.title}`,
            onclick: () => enterStop(i, true),
          },
          el("span", { class: "tour-seg-fill" }),
        );
      }),
    );
  }

  function populateStops() {
    const track = currentTrack();
    ui.stopSelect.replaceChildren(
      ...track.stopIds.map((id, i) => {
        const s = byId.get(id);
        return el("option", { value: String(i), selected: i === state.index }, `${s.id} · ${s.title}`);
      }),
    );
    buildTimeline();
  }

  let lastOpenState = null;

  function render() {
    const stop = currentStop();
    const track = currentTrack();
    const isLast = state.index + 1 >= track.stopIds.length;
    ui.card.hidden = !state.open;
    if (lastOpenState !== state.open) {
      lastOpenState = state.open;
      onOpenChange(state.open);
    }
    ui.card.classList.toggle("collapsed", state.collapsed);
    ui.toggleBtn.setAttribute("aria-pressed", String(state.open));
    ui.playBtn.textContent = state.playing && !state.paused ? "❚❚" : "▶";
    ui.playBtn.setAttribute("aria-label", state.playing && !state.paused ? "Pause narration" : "Play narration");
    ui.prevBtn.disabled = state.index <= 0;
    ui.nextBtn.disabled = isLast;
    ui.nextBtn.classList.toggle("ready-next", state.exploring && !isLast);
    ui.nextBtn.textContent = isLast ? "Done" : state.exploring ? "Next →" : "→";
    ui.autoBtn.setAttribute("aria-pressed", String(state.autoAdvance));
    ui.studyBtn.setAttribute("aria-pressed", String(state.studyMode));
    ui.voiceBtn.setAttribute("aria-pressed", String(state.voiceEnabled));
    ui.voiceBtn.textContent = audioManifest ? (state.voiceEnabled ? voiceLabel : "Captions") : liveTtsAvailable ? (state.voiceEnabled ? liveVoiceLabel : "Captions") : (state.voiceEnabled ? "Voice On" : "Captions");
    ui.recenterBtn.hidden = !state.userFreeLook || !currentPlaceId;
    ui.rateSelect.value = String(state.narrationRate);
    ui.stopSelect.value = String(state.index);
    ui.foldBtn.textContent = state.collapsed ? "▴" : "▾";

    // Update segmented chapter bar
    for (const segEl of ui.timeline.children) {
      const idx = Number(segEl.dataset.idx);
      segEl.classList.toggle("done", idx < state.index);
      segEl.classList.toggle("active", idx === state.index);
      const fill = segEl.firstChild;
      if (idx < state.index) fill.style.width = "100%";
      else if (idx > state.index) fill.style.width = "0%";
      else fill.style.width = `${Math.max(0, Math.min(100, state.progress * 100)).toFixed(1)}%`;
    }

    if (!stop) return;
    ui.chapter.textContent = `${stop.chapterTitle} · ${state.index + 1}/${track.stopIds.length}`;
    ui.title.textContent = `${stop.id} ${stop.title}`;
    ui.location.textContent = stop.location || "";
    const seg = stop.segments[state.segmentIndex] || stop.segments[0];
    ui.caption.textContent = seg?.text || stop.spokenText;
    ui.basis.hidden = !state.studyMode || !stop.basis;
    ui.basis.textContent = stop.basis ? `Basis: ${stop.basis}` : "";

    // Status pill: movement / explore prompt / free-look indicator
    if (state.phaseLabel) {
      ui.status.hidden = false;
      ui.status.className = "tour-status moving";
      ui.status.textContent = state.phaseLabel;
    } else if (state.exploring) {
      ui.status.hidden = false;
      ui.status.className = "tour-status explore";
      ui.status.textContent = isLast ? "Tour complete · explore freely" : "Explore freely · press Next → when ready";
    } else if (state.userFreeLook) {
      ui.status.hidden = false;
      ui.status.className = "tour-status freelook";
      ui.status.textContent = "Free look active";
    } else {
      ui.status.hidden = true;
    }

    const curWorld = adapter.getWorldInfo?.()?.id;
    const badgeText = getStopBadge(stop, curWorld) || "";
    ui.badge.hidden = !badgeText;
    ui.badge.textContent = badgeText;
    const compare = getCompareTarget(curWorld, stop);
    ui.compareBtn.hidden = !compare;
    if (compare) ui.compareBtn.textContent = compare.label;
    updateProgressUI();
  }

  async function enterStop(index, autoPlay = true) {
    stopMedia(false);
    const track = currentTrack();
    state.index = Math.max(0, Math.min(track.stopIds.length - 1, index));
    state.segmentIndex = 0;
    state.progress = 0;
    state.elapsedSec = 0;
    state.playing = autoPlay;
    state.paused = false;
    state.exploring = false;
    state.userFreeLook = false;
    state.phaseLabel = "";
    const runId = state.runId;
    const stop = currentStop();
    state.durationSec = stop?.estimatedSeconds || 0;
    render();
    if (!stop) return;

    // Run pre-stop cues of segment 0 (period switch, smooth camera glide, animated time sweep, subtle drift)
    const first = stop.segments[0];
    if (first) {
      for (const cue of first.cues) {
        const cont = await runCue(cue, stop, runId);
        if (!cont) return;
      }
    }

    if (state.studyMode) {
      const lookCue = stop.cues.find((c) => c.tool === "look_at" && c.args.element);
      if (lookCue) await adapter.openPanel({ id: String(lookCue.args.element) }).catch(() => {});
    }

    if (!state.playing) return;

    for (let sIdx = 0; sIdx < stop.segments.length; sIdx++) {
      if (runId !== state.runId || !state.playing) return;
      state.segmentIndex = sIdx;
      const seg = stop.segments[sIdx];
      if (sIdx > 0) {
        for (const cue of seg.cues) {
          const cont = await runCue(cue, stop, runId);
          if (!cont) return;
        }
      }
      render();
      if (seg.text) {
        if (liveTtsAvailable && state.voiceEnabled) {
          const nextSeg = stop.segments[sIdx + 1]?.text || byId.get(track.stopIds[state.index + 1])?.segments[0]?.text;
          if (nextSeg) fetchLiveTts(nextSeg);
        }
        const ok = await playSegmentAudio(stop.id, sIdx, stop.segments.length, seg.text, runId);
        if (!ok || !state.playing) return;
      }
    }

    if (runId !== state.runId) return;
    if (state.autoAdvance && state.index + 1 < track.stopIds.length) {
      await enterStop(state.index + 1, true);
    } else {
      // Self-paced explore mode: hand the world to the visitor until they hit Next ->
      state.playing = false;
      state.paused = false;
      state.exploring = true;
      state.progress = 1;
      adapter.cancelCamera?.();
      render();
    }
  }

  function togglePlayPause() {
    if (state.playing && !state.paused) {
      if (activeAudio) {
        state.paused = true;
        stopMedia(true);
        render();
      } else {
        stopMedia(false);
        state.playing = false;
        render();
      }
      return;
    }
    if (state.paused && activeAudio) {
      state.paused = false;
      state.playing = true;
      adapter.setDucking?.(true);
      activeAudio.play().catch(() => {});
      const audio = activeAudio;
      const runId = state.runId;
      const stop = currentStop();
      const total = stop?.segments.length || 1;
      const segBase = state.segmentIndex / total;
      const segSpan = 1 / total;
      const trackProgress = () => {
        if (runId !== state.runId || activeAudio !== audio || state.paused) return;
        const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : Math.max(1, state.durationSec);
        state.elapsedSec = audio.currentTime;
        state.durationSec = dur;
        state.progress = segBase + segSpan * Math.min(1, audio.currentTime / dur);
        updateProgressUI();
        progressRaf = requestAnimationFrame(trackProgress);
      };
      progressRaf = requestAnimationFrame(trackProgress);
      render();
      return;
    }
    enterStop(state.index, true);
  }

  function setNarrationRate(rate) {
    const r = Number(rate);
    if (!Number.isFinite(r) || r <= 0) return;
    state.narrationRate = r;
    try { localStorage.setItem(RATE_STORAGE_KEY, String(r)); } catch {}
    if (activeAudio) {
      activeAudio.preservesPitch = true;
      activeAudio.playbackRate = r;
    }
    render();
  }

  ui.toggleBtn = el("button", {
    id: `${idPrefix}-tour-btn`,
    "aria-pressed": "false",
    title: "Open guided audio tour",
    onclick: () => {
      state.open = !state.open;
      if (!state.open) { stopMedia(false); state.playing = false; state.paused = false; state.exploring = false; }
      render();
    },
  }, "▶ Tour");

  ui.trackSelect = el(
    "select",
    {
      class: "tour-track",
      "aria-label": "Tour track or chapter",
      onchange: (ev) => {
        state.trackId = ev.target.value;
        state.index = 0;
        populateStops();
        enterStop(0, true);
      },
    },
    el("optgroup", { label: "Guided Tracks" }, ...script.tracks.map((t) => el("option", { value: t.id }, t.name))),
    el("optgroup", { label: "Jump to Chapter" }, ...chapterTracks.map((t) => el("option", { value: t.id }, t.name))),
  );

  ui.stopSelect = el("select", {
    class: "tour-stop-select",
    "aria-label": "Chapter stop",
    onchange: (ev) => enterStop(Number(ev.target.value), true),
  });

  ui.prevBtn = el("button", {
    class: "tour-nav-btn",
    "aria-label": "Previous stop (Shift+Left or [)",
    title: "Previous stop ([ or Shift+←)",
    onclick: () => enterStop(state.index - 1, true),
  }, "←");

  ui.replayBtn = el("button", {
    "aria-label": "Replay current stop",
    title: "Replay this stop from start",
    onclick: () => enterStop(state.index, true),
  }, "↺");

  ui.playBtn = el("button", {
    class: "tour-play-btn",
    "aria-label": "Play narration",
    title: "Play / Pause narration",
    onclick: togglePlayPause,
  }, "▶");

  ui.nextBtn = el("button", {
    class: "tour-nav-btn",
    "aria-label": "Next stop (Shift+Right or ])",
    title: "Next stop (] or Shift+→)",
    onclick: () => enterStop(state.index + 1, true),
  }, "→");

  ui.rateSelect = el("select", {
    class: "tour-speed",
    "aria-label": "Narration speed",
    title: "Adjust narration & tour pacing speed",
    onchange: (ev) => setNarrationRate(Number(ev.target.value)),
  }, ...NARRATION_RATES.map((r) => el("option", { value: String(r), selected: r === state.narrationRate }, `${r}×`)));

  ui.recenterBtn = el("button", {
    class: "tour-recenter",
    hidden: true,
    title: "Smoothly return camera to this stop's viewpoint (R)",
    onclick: () => {
      if (!currentPlaceId) return;
      state.userFreeLook = false;
      render();
      adapter.goTo({ id: currentPlaceId, smooth: true, durationMs: 1400 }).catch(() => {});
    },
  }, "Recenter");

  ui.autoBtn = el("button", {
    "aria-pressed": "false",
    title: "When off (default), pause after each stop so you can explore freely before pressing Next",
    onclick: () => { state.autoAdvance = !state.autoAdvance; render(); },
  }, "Auto");

  ui.studyBtn = el("button", {
    "aria-pressed": "false",
    title: "Study mode shows sources and opens element panels",
    onclick: () => { state.studyMode = !state.studyMode; render(); },
  }, "Study");

  ui.voiceBtn = el("button", {
    "aria-pressed": "true",
    title: "Toggle spoken narration vs captions only",
    onclick: () => {
      state.voiceEnabled = !state.voiceEnabled;
      if (state.playing) enterStop(state.index, true);
      else render();
    },
  }, voiceLabel);

  ui.compareBtn = el("button", {
    hidden: true,
    title: "Compare another world/era from this exact viewpoint",
    onclick: () => {
      const compare = getCompareTarget(adapter.getWorldInfo?.()?.id, currentStop());
      if (compare?.worldId) adapter.setWorld({ id: compare.worldId });
    },
  }, "Compare");

  ui.foldBtn = el("button", {
    "aria-label": "Collapse or expand captions",
    title: "Collapse captions while exploring",
    onclick: () => { state.collapsed = !state.collapsed; render(); },
  }, "▾");

  ui.timeline = el("div", { class: "tour-timeline", role: "group", "aria-label": "Tour chapters" });
  ui.seek = el("input", {
    type: "range",
    class: "tour-seek",
    min: "0",
    max: "1000",
    value: "0",
    "aria-label": "Scrub current narration",
    oninput: (ev) => {
      if (!activeAudio || !Number.isFinite(activeAudio.duration) || activeAudio.duration <= 0) return;
      const frac = Number(ev.target.value) / 1000;
      const total = currentStop()?.segments.length || 1;
      const segBase = state.segmentIndex / total;
      const segSpan = 1 / total;
      const localFrac = Math.max(0, Math.min(1, (frac - segBase) / segSpan));
      activeAudio.currentTime = localFrac * activeAudio.duration;
      state.progress = frac;
      state.elapsedSec = activeAudio.currentTime;
      updateProgressUI();
    },
  });
  ui.timeLabel = el("span", { class: "tour-time" }, "0:00 / 0:00");
  ui.status = el("div", { class: "tour-status", hidden: true });
  ui.chapter = el("div", { class: "tour-meta" });
  ui.title = el("strong", { class: "tour-title" });
  ui.location = el("div", { class: "tour-loc" });
  ui.badge = el("div", { class: "tour-badge", hidden: true });
  ui.caption = el("p", { class: "tour-caption" });
  ui.basis = el("div", { class: "tour-basis", hidden: true });

  const moreMenu = el(
    "details",
    { class: "tour-more" },
    el("summary", { title: "Tour options (Replay, Auto-advance, Study mode, Audio)" }, "⋯"),
    el("div", { class: "card tour-more-pop" }, ui.replayBtn, ui.autoBtn, ui.studyBtn, ui.voiceBtn, ui.compareBtn),
  );

  const body = el(
    "div",
    { class: "tour-body" },
    el("div", { class: "tour-head-info" }, el("span", { class: "tour-title-wrap" }, ui.title, " ", ui.chapter), ui.status),
    ui.badge,
    ui.caption,
    ui.basis,
  );

  ui.card = el(
    "section",
    { id: `${idPrefix}-tour`, class: "card", hidden: true, "aria-label": "Guided Tour" },
    el("div", { class: "row tour-top" }, ui.trackSelect, ui.stopSelect, moreMenu, ui.foldBtn, el("button", {
      "aria-label": "Close tour",
      onclick: () => { stopMedia(false); state.playing = false; state.paused = false; state.exploring = false; state.open = false; render(); },
    }, "×")),
    ui.timeline,
    el("div", { class: "row tour-transport" }, ui.prevBtn, ui.playBtn, ui.nextBtn, ui.seek, ui.timeLabel, ui.rateSelect, ui.recenterBtn),
    body,
  );

  // Non-conflicting keyboard shortcuts while the tour panel is open
  addEventListener("keydown", (e) => {
    if (!state.open) return;
    if (e.target instanceof Element && e.target.closest("input, select, textarea")) return;
    if (e.code === "BracketRight" || (e.shiftKey && e.code === "ArrowRight")) {
      e.preventDefault();
      if (state.index + 1 < currentTrack().stopIds.length) enterStop(state.index + 1, true);
    } else if (e.code === "BracketLeft" || (e.shiftKey && e.code === "ArrowLeft")) {
      e.preventDefault();
      if (state.index > 0) enterStop(state.index - 1, true);
    } else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.code === "KeyR" && currentPlaceId) {
      e.preventDefault();
      state.userFreeLook = false;
      render();
      adapter.goTo({ id: currentPlaceId, smooth: true, durationMs: 1400 }).catch(() => {});
    }
  });

  populateStops();
  buttonHost?.append(ui.toggleBtn);
  root.append(ui.card);

  // Resume seamlessly after a set_world / set_period page reload
  const savedRaw = sessionStorage.getItem(TOUR_RESUME_KEY);
  if (savedRaw) {
    sessionStorage.removeItem(TOUR_RESUME_KEY);
    try {
      const saved = JSON.parse(savedRaw);
      if (allTracks.some((t) => t.id === saved.trackId)) {
        state.trackId = saved.trackId;
        ui.trackSelect.value = state.trackId;
        populateStops();
      }
      const idx = currentTrack().stopIds.indexOf(saved.stopId);
      state.open = true;
      state.autoAdvance = !!saved.autoAdvance;
      state.studyMode = !!saved.studyMode;
      state.voiceEnabled = saved.voiceEnabled !== false;
      if (typeof saved.narrationRate === "number" && saved.narrationRate > 0) state.narrationRate = saved.narrationRate;
      if (idx >= 0) setTimeout(() => enterStop(idx, !!saved.playing), 450);
    } catch {
      // ignore malformed state
    }
  } else {
    render();
  }

  return {
    getState: () => {
      const stop = currentStop();
      return {
        active: state.open,
        trackId: state.trackId,
        stopId: stop?.id,
        stopTitle: stop?.title,
        playing: state.playing && !state.paused,
        exploring: state.exploring,
        autoAdvance: state.autoAdvance,
        userFreeLook: state.userFreeLook,
        studyMode: state.studyMode,
        narrationRate: state.narrationRate,
      };
    },
    async control({ action, trackId, stopId, play, narrationRate, autoAdvance }) {
      if (typeof narrationRate === "number" && narrationRate > 0) setNarrationRate(narrationRate);
      if (typeof autoAdvance === "boolean") { state.autoAdvance = autoAdvance; render(); }
      if (trackId && allTracks.some((t) => t.id === trackId)) {
        state.trackId = trackId;
        ui.trackSelect.value = trackId;
        populateStops();
      }
      if (action === "open") { state.open = true; render(); }
      else if (action === "close") { stopMedia(false); state.playing = false; state.open = false; render(); }
      else if (action === "pause") { if (state.playing && !state.paused) togglePlayPause(); }
      else if (action === "play") { state.open = true; togglePlayPause(); }
      else if (action === "next") { state.open = true; await enterStop(state.index + 1, play ?? true); }
      else if (action === "prev") { state.open = true; await enterStop(state.index - 1, play ?? true); }
      else if (stopId) {
        const idx = currentTrack().stopIds.indexOf(stopId);
        state.open = true;
        if (idx >= 0) await enterStop(idx, play ?? true);
      }
      return this.getState();
    },
  };
}
