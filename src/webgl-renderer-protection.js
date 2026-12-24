(() => {
  const debugExtension = "webgl_debug_renderer_info";
  const unmaskedVendor = 0x9245;
  const unmaskedRenderer = 0x9246;

  function protect(prototype) {
    if (!prototype) {
      return;
    }

    const extensionDescriptor = Object.getOwnPropertyDescriptor(prototype, "getExtension");
    const supportedDescriptor = Object.getOwnPropertyDescriptor(prototype, "getSupportedExtensions");
    const parameterDescriptor = Object.getOwnPropertyDescriptor(prototype, "getParameter");
    if (![extensionDescriptor, supportedDescriptor, parameterDescriptor].every(
      (descriptor) => typeof descriptor?.value === "function" && descriptor.configurable
    )) {
      console.error("WebGL renderer protection could not be installed.");
      return;
    }

    const originalGetExtension = extensionDescriptor.value;
    const originalGetSupportedExtensions = supportedDescriptor.value;
    const originalGetParameter = parameterDescriptor.value;

    Object.defineProperty(prototype, "getExtension", {
      ...extensionDescriptor,
      value: function getExtension(name) {
        if (arguments.length === 0) {
          return originalGetExtension.apply(this, arguments);
        }
        if (typeof name === "string") {
          if (name.toLowerCase() === debugExtension) {
            originalGetSupportedExtensions.call(this);
            return null;
          }
          return originalGetExtension.apply(this, arguments);
        }

        originalGetSupportedExtensions.call(this);
        if (typeof name === "symbol") {
          return originalGetExtension.apply(this, arguments);
        }
        const converted = String(name);
        return converted.toLowerCase() === debugExtension
          ? null
          : originalGetExtension.call(this, converted);
      }
    });

    Object.defineProperty(prototype, "getSupportedExtensions", {
      ...supportedDescriptor,
      value: function getSupportedExtensions() {
        const supported = originalGetSupportedExtensions.apply(this, arguments);
        return supported === null
          ? null
          : supported.filter((name) => name.toLowerCase() !== debugExtension);
      }
    });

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
        return normalized === unmaskedVendor || normalized === unmaskedRenderer ? null : result;
      }
    });
  }

  protect(globalThis.WebGLRenderingContext?.prototype);
  protect(globalThis.WebGL2RenderingContext?.prototype);
})();
