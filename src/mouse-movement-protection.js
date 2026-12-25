(() => {
  const blockMovement = (event) => {
    if (event.isTrusted && (event.type === "mousemove" || event.pointerType === "mouse")) {
      event.stopImmediatePropagation();
    }
  };

  for (const type of ["mousemove", "pointermove", "pointerrawupdate"]) {
    window.addEventListener(type, blockMovement, true);
  }
})();
