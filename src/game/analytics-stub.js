// Local-only stats stub. Replaces upstream PostHog US analytics so the TapTap H5 build
// makes zero overseas network requests and remains fully privacy-compliant.
((game) => {
  'use strict';
  const noop = () => {};
  game.stats = {
    available: false,
    get allowed() { return false; },
    get remember() { return false; },
    setAllowed: noop,
    setRemember: noop,
    start: noop,
    progress: noop,
    pause: noop,
    resume: noop,
    hidden: noop,
    pagehide: noop,
    retire: noop,
    event: noop
  };
})(WG);
