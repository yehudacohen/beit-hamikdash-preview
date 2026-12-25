// Generic browser client for the tour3d MCP bridge.
// Connects quietly to /mcp-bridge/ws when served by a local bridge server; stays silent on static hosts.

const SESSION_KEY = "tour3d-mcp-session";

function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    id = "tab-" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

/**
 * Attach a live MCP browser bridge to any 3D SceneAdapter.
 *
 * Expected adapter methods:
 *   getWorldInfo() -> { id, name }
 *   getContext({ includeScreenshot? }) -> Promise<ViewContext> | ViewContext
 *   goTo({ id }) -> Promise<any>
 *   lookAt({ element?, yaw?, pitch? }) -> Promise<any>
 *   setCamera({ x, y, z, yaw?, pitch?, mode? }) -> Promise<any>
 *   setTime({ hour?, step?, play?, rate? }) -> Promise<any>
 *   setPlayback({ playing?, rate?, follow?, muted? }) -> Promise<any>
 *   setVariant({ key, value }) -> Promise<any>
 *   setWorld({ id }) -> Promise<any>
 *   setMode({ mode }) -> Promise<any>
 *   openPanel({ id }) -> Promise<any>
 *   tourControl?(params) -> Promise<any>
 */
export async function attachTourBridge(adapter, options = {}) {
  const onStatus = options.onStatus || (() => {});
  const params = new URLSearchParams(location.search);
  const explicitToken = params.get("mcp") || options.token || "";

  let token = explicitToken;
  let wsPath = "/mcp-bridge/ws";

  if (!token) {
    // Only probe on localhost; on static public hosting stay completely quiet.
    if (!["127.0.0.1", "localhost", "::1", "[::1]"].includes(location.hostname)) {
      onStatus({ available: false, connected: false });
      return { disconnect() {}, connected: () => false };
    }
    try {
      const res = await fetch("/mcp-bridge/info", { cache: "no-store" });
      if (!res.ok) {
        onStatus({ available: false, connected: false });
        return { disconnect() {}, connected: () => false };
      }
      const info = await res.json();
      if (!info?.enabled || !info.token) {
        onStatus({ available: false, connected: false });
        return { disconnect() {}, connected: false };
      }
      token = info.token;
      wsPath = info.wsPath || wsPath;
    } catch {
      onStatus({ available: false, connected: false });
      return { disconnect() {}, connected: () => false };
    }
  }

  const sessionId = getSessionId();
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${proto}//${location.host}${wsPath}?token=${encodeURIComponent(token)}&session=${encodeURIComponent(sessionId)}`;

  let ws = null;
  let closed = false;
  let retryMs = 800;

  async function dispatch(method, reqParams = {}) {
    switch (method) {
      case "ping":
        return { pong: true, sessionId, world: adapter.getWorldInfo?.() };
      case "getContext":
        return await adapter.getContext(reqParams);
      case "goTo":
        return await adapter.goTo(reqParams);
      case "panTo":
        return await (adapter.panTo ? adapter.panTo(reqParams) : adapter.goTo({ ...reqParams, smooth: true }));
      case "drift":
        return adapter.drift ? adapter.drift(reqParams) : { ok: false };
      case "lookAt":
        return await adapter.lookAt(reqParams);
      case "setCamera":
        return await adapter.setCamera(reqParams);
      case "setTime":
        return await adapter.setTime(reqParams);
      case "setPlayback":
        return await adapter.setPlayback(reqParams);
      case "setVariant":
        return await adapter.setVariant(reqParams);
      case "setWorld":
        return await adapter.setWorld(reqParams);
      case "setMode":
        return await adapter.setMode(reqParams);
      case "openPanel":
        return await adapter.openPanel(reqParams);
      case "tourControl":
        if (!adapter.tourControl) throw new Error("Tour player is not mounted.");
        return await adapter.tourControl(reqParams);
      default:
        throw new Error(`Unsupported bridge method: ${method}`);
    }
  }

  function connect() {
    if (closed) return;
    ws = new WebSocket(wsUrl);
    ws.onopen = () => {
      retryMs = 800;
      const world = adapter.getWorldInfo?.() || {};
      ws.send(JSON.stringify({ type: "hello", sessionId, worldId: world.id, worldName: world.name, url: location.href }));
      onStatus({ available: true, connected: true, sessionId });
    };
    ws.onmessage = async (ev) => {
      let req;
      try {
        req = JSON.parse(String(ev.data));
      } catch {
        return;
      }
      if (!req?.id || !req?.method) return;
      try {
        const result = await dispatch(req.method, req.params || {});
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ id: req.id, ok: true, result }));
        }
      } catch (err) {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ id: req.id, ok: false, error: err?.message || String(err) }));
        }
      }
    };
    ws.onclose = () => {
      onStatus({ available: true, connected: false, sessionId });
      if (!closed) {
        setTimeout(connect, retryMs);
        retryMs = Math.min(8000, Math.round(retryMs * 1.5));
      }
    };
    ws.onerror = () => {
      // handled cleanly by onclose retry
    };
  }

  connect();

  return {
    sessionId,
    connected: () => ws?.readyState === WebSocket.OPEN,
    disconnect() {
      closed = true;
      ws?.close();
    },
  };
}
