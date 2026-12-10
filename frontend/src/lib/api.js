// Same-origin by default: dev requests go through the Vite /api proxy,
// so cookies never cross origins. Set VITE_API_URL only for builds that
// are served from a different origin than the API.
const API_BASE = import.meta.env.VITE_API_URL || "";

let isRefreshing = false;
let refreshPromise = null;

let _onSessionExpired = null;

/**
 * Called when a refresh fails: the session is over, AuthContext logs out.
 * @param {(() => void)|null} handler
 */
export function setSessionExpiredHandler(handler) {
  _onSessionExpired = handler;
}

// A stuck server must not leave a screen waiting forever.
const TIMEOUT_MS = 30 * 1000;
// A preview or a run reports its progress on a ticket, and can take minutes on a long history.
const LONG_TIMEOUT_MS = 10 * 60 * 1000;

export async function request(path, { timeoutMs = TIMEOUT_MS, ...options } = {}) {
  const url = `${API_BASE}${path}`;
  const deadline = AbortSignal.timeout(timeoutMs);
  let res;
  try {
    res = await fetch(url, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      ...options,
      signal: options.signal ? AbortSignal.any([options.signal, deadline]) : deadline,
    });
  } catch (err) {
    if (err?.name === "TimeoutError") throw new Error("ListFM is taking too long to answer. Try again in a moment.");
    // fetch rejects with a TypeError when the network or the server is down, whatever the browser's wording.
    if (err instanceof TypeError) throw new Error("Can't reach ListFM right now. Check your connection, then try again.");
    throw err;
  }
  if (res.status === 401 && path !== "/api/auth/refresh" && !options._retried) {
    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        credentials: "include",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }).finally(() => { isRefreshing = false; });
    }
    try {
      const refreshRes = await refreshPromise;
      if (refreshRes.ok) {
        return request(path, { ...options, timeoutMs, _retried: true });
      }
      _onSessionExpired?.();
    } catch {
      // Refresh failed (network error, etc.) — fall through to original 401
    }
  }
  if (!res.ok) {
    const body = await res.text();
    let message = body;
    try {
      const parsed = JSON.parse(body);
      if (parsed && typeof parsed === "object") {
        message = parsed.detail ?? parsed.error ?? body;
        // A validation error details each field in a list.
        if (Array.isArray(message)) message = message.map((e) => String(e.msg ?? e).replace(/^Value error, /, "")).join(" ");
      }
    } catch {
      // body is not JSON — fall back to raw text
    }
    throw new Error(`API ${res.status}: ${message}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

/** What a public Last.fm profile shows. Needs no account, and spends the budget of everyone's syncs: the server limits it. */
export function getListenerGlimpse(username) {
  return request("/api/public/listener", { method: "POST", body: JSON.stringify({ username }) });
}

/** A server's message as a person should read it: without the status it was thrown with. */
export const readableError = (err) => err.message.replace(/^API \d+: /, "");

/** Leaves for Last.fm's consent page. It comes back to /auth/lastfm. */
export async function connectLastfm() {
  const { url } = await request("/api/auth/lastfm/authorize");
  window.location.assign(url);
}

export async function startScrobbleSync() {
  return request("/api/scrobbles/sync", { method: "POST" });
}

export async function getScrobbleSync() {
  return request("/api/scrobbles/sync");
}

/** The newcomer's guide finished or skipped: it never starts by itself again, on any device. */
export async function setGuideDone(done) {
  return request("/api/auth/me/guide", { method: "PUT", body: JSON.stringify({ done }) });
}

/** The latest release whose What's new notes were read, kept on the account so they glow on no other device. */
export async function setWhatsNewSeen(version) {
  return request("/api/auth/me/whats-new", { method: "PUT", body: JSON.stringify({ version }) });
}

export async function getListeningTotals() {
  return request("/api/scrobbles/totals");
}

export async function getListeningStory() {
  return request("/api/scrobbles/story");
}

export async function previewAutomation(automation, progressToken, automationId) {
  return request("/api/automations/preview", {
    method: "POST",
    timeoutMs: LONG_TIMEOUT_MS,
    body: JSON.stringify({
      automation,
      ...(progressToken && { progress_token: progressToken }),
      // A saved automation: the preview skips the tracks of its last playlists.
      ...(automationId && { automation_id: automationId }),
    }),
  });
}

export async function getKnownTags() {
  return request("/api/tags");
}

export async function getAutomations() {
  return request("/api/automations");
}

export async function getAutomation(id) {
  return request(`/api/automations/${id}`);
}

export async function createAutomation(automation) {
  return request("/api/automations", {
    method: "POST",
    body: JSON.stringify(automation),
  });
}

export async function updateAutomation(id, automation) {
  return request(`/api/automations/${id}`, {
    method: "PATCH",
    body: JSON.stringify(automation),
  });
}

export async function deleteAutomation(id) {
  return request(`/api/automations/${id}`, {
    method: "DELETE",
  });
}

export async function getAutomationHistory(id) {
  return request(`/api/automations/${id}/history`);
}

/** With asOf (a past moment from getPastPeriods), the run makes the period the schedule had closed then. */
export async function runAutomationNow(id, progressToken, asOf) {
  return request(`/api/automations/${id}/run`, {
    method: "POST",
    timeoutMs: LONG_TIMEOUT_MS,
    body: JSON.stringify({ progress_token: progressToken, ...(asOf && { as_of: asOf }) }),
  });
}

/** The periods the account's schedules closed and no playlist covers yet, each with the as_of that makes it. */
export async function getPastPeriods() {
  return request("/api/automations/past-periods");
}

export async function retryRun(id, historyId, progressToken) {
  return request(`/api/automations/${id}/history/${historyId}/retry`, {
    method: "POST",
    timeoutMs: LONG_TIMEOUT_MS,
    body: JSON.stringify({ progress_token: progressToken }),
  });
}

export async function getLatestRuns() {
  return request("/api/automations/latest-runs");
}

export async function getGeneratedPlaylistTracks(playlistId) {
  return request(`/api/generated-playlists/${playlistId}/tracks`);
}

export async function deleteGeneratedPlaylist(id) {
  return request(`/api/generated-playlists/${id}`, { method: "DELETE" });
}

export async function getGeneratedPlaylists() {
  return request("/api/generated-playlists");
}

let progressTokenCounter = 0;

export function newProgressToken() {
  if (typeof crypto !== "undefined") {
    if (typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    if (typeof crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
    }
  }
  // Last resort without WebCrypto (practically unreachable in supported
  // browsers): unique per session via a counter, good enough for a
  // short-lived progress ticket behind auth. No Math.random: it is not
  // a safe random source (flags security scanners).
  progressTokenCounter += 1;
  return `preview-${Date.now().toString(36)}-${progressTokenCounter}`;
}

export async function getPreviewProgress(token) {
  return request(`/api/automations/preview-progress/${token}`);
}

export async function cancelPreview(token) {
  return request(`/api/automations/preview-progress/${token}`, {
    method: "DELETE",
  });
}

export async function getRunProgress(id, token) {
  const query = token ? `?token=${encodeURIComponent(token)}` : "";
  return request(`/api/automations/${id}/run-progress${query}`);
}

const TERMINAL_STAGES = new Set(["done", "error", "cancelled"]);

export async function pollProgress(
  getSnapshot,
  {
    intervalMs = 2000,
    timeoutMs = 10 * 60 * 1000,
    notFoundGraceMs = 15000,
    onUpdate,
    shouldStop,
  } = {}
) {
  const started = Date.now();
  let snapshot = { stage: "queued", done: 0, total: 0 };
  for (;;) {
    if (shouldStop && shouldStop()) return snapshot;
    try {
      snapshot = await getSnapshot();
    } catch (err) {
      // The ticket may not exist yet: the poll often fires before the POST
      // created it server-side. Treat 404 as "queued" for a grace period.
      const notFound = err instanceof Error && /API 404/.test(err.message);
      if (notFound && Date.now() - started < notFoundGraceMs) {
        snapshot = { stage: "queued", done: 0, total: 0 };
        if (onUpdate) onUpdate(snapshot);
        await new Promise((resolve) => setTimeout(resolve, intervalMs));
        continue;
      }
      throw err;
    }
    if (onUpdate) onUpdate(snapshot);
    if (TERMINAL_STAGES.has(snapshot.stage)) return snapshot;
    if (Date.now() - started > timeoutMs) {
      const err = new Error(
        "Still running after 10 minutes. It continues in the background — check the run history."
      );
      err.code = "PROGRESS_TIMEOUT";
      throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}


