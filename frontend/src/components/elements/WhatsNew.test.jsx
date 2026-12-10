// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import WhatsNew from "./WhatsNew";

const auth = vi.hoisted(() => ({ value: null }));
const api = vi.hoisted(() => ({ setWhatsNewSeen: vi.fn() }));
const guide = vi.hoisted(() => ({ value: { on: false } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth.value }));
vi.mock("@/lib/api", () => api);
vi.mock("@/lib/guide", () => ({ useGuide: () => guide.value }));
vi.mock("@/lib/whats-new.json", () => ({
  default: {
    releases: [
      { version: "0.0.0-next", items: ["Not released yet"] },
      { version: "1.10.0", items: ["Quiet"] },
      { version: "1.9.0", announce: true, items: ["Announced"] },
    ],
  },
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const SETTLED = { id: "u1", guide_done_at: "2026-11-10T12:00:00Z", whats_new_seen: null };

describe("WhatsNew", () => {
  let host;
  let root;

  const show = async (user) => {
    auth.value = { user, refreshUser: vi.fn() };
    await act(async () => root.render(<WhatsNew />));
  };
  const version = () => host.querySelector(".top-nav__version");
  const notes = () => document.querySelector(".whats-new");

  beforeEach(() => {
    host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
    guide.value = { on: false };
    api.setWhatsNewSeen.mockReset().mockResolvedValue({});
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
  });

  it("opens an announced release by itself, once, with every released note and none to come", async () => {
    await show(SETTLED);
    expect(notes().textContent).toContain("Announced");
    expect(notes().textContent).toContain("Quiet");
    expect(notes().textContent).not.toContain("Not released yet");
    expect(api.setWhatsNewSeen).toHaveBeenCalledExactlyOnceWith("1.10.0");
  });

  it("only glows for a quiet release, and opens on a click", async () => {
    await show({ ...SETTLED, whats_new_seen: "1.9.0" });
    expect(version().dataset.unread).toBe("true");
    expect(notes()).toBeNull();
    await act(async () => version().click());
    expect(notes().textContent).toContain("Quiet");
    expect(api.setWhatsNewSeen).toHaveBeenCalledExactlyOnceWith("1.10.0");
  });

  it("stays quiet once the latest release is read", async () => {
    await show({ ...SETTLED, whats_new_seen: "1.10.0" });
    expect(version().dataset.unread).toBeUndefined();
    await act(async () => version().click());
    expect(notes()).not.toBeNull();
    expect(api.setWhatsNewSeen).not.toHaveBeenCalled();
  });

  it("waits for the guide to end, and tells a newcomer nothing", async () => {
    guide.value = { on: true };
    await show(SETTLED);
    expect(version().dataset.unread).toBe("true");
    expect(notes()).toBeNull();
    guide.value = { on: false };
    await show({ ...SETTLED, guide_done_at: null });
    expect(version().dataset.unread).toBeUndefined();
    expect(notes()).toBeNull();
  });
});
