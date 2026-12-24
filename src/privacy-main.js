(() => {
  function applyDoNotTrack(profile) {
    if (profile?.forceDoNotTrackRequest !== true || globalThis.__ambigidDntPatched) {
      return;
    }

    globalThis.__ambigidDntPatched = true;
    const setReadOnly = (target, key, getter) => {
      try {
        Object.defineProperty(target, key, { configurable: true, enumerable: true, get: getter });
      } catch (error) {
        console.warn(`Unable to set ${key}:`, error);
      }
    };

    const dnt = () => "1";
    const gpc = () => true;
    setReadOnly(Navigator.prototype, "doNotTrack", dnt);
    setReadOnly(window, "doNotTrack", dnt);
    setReadOnly(navigator, "doNotTrack", dnt);
    setReadOnly(Navigator.prototype, "globalPrivacyControl", gpc);
    setReadOnly(navigator, "globalPrivacyControl", gpc);
    if (typeof WorkerNavigator !== "undefined") {
      setReadOnly(WorkerNavigator.prototype, "doNotTrack", dnt);
      setReadOnly(WorkerNavigator.prototype, "globalPrivacyControl", gpc);
    }
  }

  globalThis.addEventListener("ambigid:privacy-profile", (event) => {
    applyDoNotTrack(event?.detail);
  }, { once: true, passive: true });
  applyDoNotTrack(globalThis.__AMBIGID_PRIVACY_CONFIG__);
})();
