(() => {
  const descriptor = Object.getOwnPropertyDescriptor(Navigator.prototype, "hardwareConcurrency");
  if (!descriptor?.get || !descriptor.configurable) {
    console.error("Hardware concurrency protection could not be installed.");
    return;
  }

  Object.defineProperty(Navigator.prototype, "hardwareConcurrency", {
    ...descriptor,
    get() {
      descriptor.get.call(this);
      return 8;
    }
  });
})();
