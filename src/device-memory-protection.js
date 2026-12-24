(() => {
  const descriptor = Object.getOwnPropertyDescriptor(Navigator.prototype, "deviceMemory");
  if (!descriptor) {
    return;
  }
  if (!descriptor.get || !descriptor.configurable) {
    console.error("Device memory protection could not be installed.");
    return;
  }

  Object.defineProperty(Navigator.prototype, "deviceMemory", {
    ...descriptor,
    get() {
      descriptor.get.call(this);
      return 8;
    }
  });
})();
