import { useCallback, useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { setWhatsNewSeen } from "@/lib/api";
import { useGuide } from "@/lib/guide";
import notes from "@/lib/whats-new.json";

// The notes of the release to come: release-please writes its version in when it cuts it.
const NEXT = "0.0.0-next";
const RELEASES = "https://github.com/Doggo785/ListFM/releases";
const VERSION = import.meta.env.APP_VERSION;
const RELEASED = notes.releases.filter((entry) => entry.version !== NEXT);

/** a is a later release than b (x.y.z). */
const newer = (a, b) => a.localeCompare(b, undefined, { numeric: true }) > 0;

/**
 * The version beside the logo: it glows while an update's notes are unread, and opens them all, newest first.
 * Notes flagged `announce` open by themselves once, never during the newcomer's guide.
 */
export default function WhatsNew() {
  const { user, refreshUser } = useAuth();
  const g = useGuide();
  const [open, setOpen] = useState(false);
  const [announced, setAnnounced] = useState(false);
  // A newcomer has nothing to catch up on: finishing the guide marks the running version read.
  const unread = user?.guide_done_at
    ? RELEASED.filter((entry) => !user.whats_new_seen || newer(entry.version, user.whats_new_seen))
    : [];

  if (!announced && !g.on && unread.some((entry) => entry.announce)) {
    setAnnounced(true);
    setOpen(true);
  }

  const markRead = useCallback(() => {
    setWhatsNewSeen(RELEASED[0].version).then(refreshUser).catch(() => {}); // Unsaved, it glows again next visit.
  }, [refreshUser]);

  useEffect(() => {
    if (announced) markRead();
  }, [announced, markRead]);

  const show = () => {
    setOpen(true);
    if (unread.length) markRead();
  };

  return (
    <>
      <button
        type="button"
        className="top-nav__version"
        data-unread={unread.length > 0 || undefined}
        aria-label={`v${VERSION}: what's new${unread.length ? ", unread" : ""}`}
        onClick={show}
      >
        v{VERSION}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="What's new"
        description="What changed in ListFM, newest first."
        body={(
          <div className="whats-new">
            {RELEASED.map((entry) => (
              <section key={entry.version}>
                <h3 className="whats-new__version">v{entry.version}</h3>
                <ul className="whats-new__items">
                  {entry.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>
            ))}
          </div>
        )}
      >
        <a href={RELEASES} target="_blank" rel="noopener noreferrer" className="whats-new__github" aria-label="Every release on GitHub (opens in a new tab)">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
            <path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656" />
          </svg>
        </a>
        <Button size="sm" onClick={() => setOpen(false)}>Close</Button>
      </Modal>
    </>
  );
}
