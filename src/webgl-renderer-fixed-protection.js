(() => {
  const unmaskedVendor = 0x9245;
  const unmaskedRenderer = 0x9246;
  const fixedVendor = "Google Inc. (Intel)";
  const fixedRenderer = "ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)";

  function protect(prototype) {
    if (!prototype) {
      return;
    }

    const parameterDescriptor = Object.getOwnPropertyDescriptor(prototype, "getParameter");
    const supportedDescriptor = Object.getOwnPropertyDescriptor(prototype, "getSupportedExtensions");
    if (!parameterDescriptor?.configurable || typeof parameterDescriptor.value !== "function"
      || typeof supportedDescriptor?.value !== "function") {
      console.error("Fixed WebGL renderer protection could not be installed.");
      return;
    }

    const originalGetParameter = parameterDescriptor.value;
    const originalGetSupportedExtensions = supportedDescriptor.value;
    Object.defineProperty(prototype, "getParameter", {
      ...parameterDescriptor,
      value: function getParameter(parameter) {
        if (arguments.length === 0) {
          return originalGetParameter.apply(this, arguments);
        }
        if (typeof parameter !== "number") {
          originalGetSupportedExtensions.call(this);
        }
        const normalized = (+parameter) >>> 0;
        const result = originalGetParameter.call(this, normalized);
        if (typeof result !== "string") {
          return result;
        }
        if (normalized === unmaskedVendor) {
          return fixedVendor;
        }
        return normalized === unmaskedRenderer ? fixedRenderer : result;
      }
    });
  }

  protect(globalThis.WebGLRenderingContext?.prototype);
  protect(globalThis.WebGL2RenderingContext?.prototype);
})();
