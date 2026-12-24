(() => {
  const storage = globalThis.browser?.storage ?? globalThis.chrome?.storage;
  if (!storage?.local?.get) {
    return;
  }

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

  storage.local.get({ forceDoNotTrackRequest: false }, (result) => {
    if (result?.forceDoNotTrackRequest !== true) {
      return;
    }

    const profile = { forceDoNotTrackRequest: true };
    const script = document.createElement("script");
    script.textContent = `(${applyDoNotTrack.toString()})(${JSON.stringify(profile)});`;
    (document.documentElement || document.head || document.body)?.appendChild(script);
    script.remove();
    globalThis.dispatchEvent(new CustomEvent("ambigid:privacy-profile", { detail: profile }));
  });
})();
