(() => {
  const family = "Arial, sans-serif";

  function protectCanvas(prototype) {
    if (!prototype) {
      return;
    }

    const descriptor = Object.getOwnPropertyDescriptor(prototype, "font");
    if (!descriptor?.configurable || !descriptor.get || !descriptor.set) {
      console.error("Canvas font protection could not be installed.");
      return;
    }

    function normalize(context) {
      const current = descriptor.get.call(context);
      const match = /^(.*?\b(?:\d+(?:\.\d+)?|\.\d+)px)\s+.+$/i.exec(current);
      if (!match) {
        console.error("Canvas font protection could not normalize a font.");
        return;
      }
      const normalized = `${match[1]} ${family}`;
      if (current !== normalized) {
        descriptor.set.call(context, normalized);
      }
    }

    Object.defineProperty(prototype, "font", {
      ...descriptor,
      set(value) {
        const previous = descriptor.get.call(this);
        descriptor.set.call(this, value);
        if (descriptor.get.call(this) !== previous) {
          normalize(this);
        }
      }
    });

    for (const name of ["measureText", "fillText", "strokeText"]) {
      const method = Object.getOwnPropertyDescriptor(prototype, name);
      if (!method?.configurable || typeof method.value !== "function") {
        console.error(`Canvas font protection could not install ${name}.`);
        continue;
      }
      Object.defineProperty(prototype, name, {
        ...method,
        value: function (...args) {
          normalize(this);
          return method.value.apply(this, args);
        }
      });
    }
  }

  function protectStyles(prototype) {
    if (!prototype) {
      return;
    }

    const setDescriptor = Object.getOwnPropertyDescriptor(prototype, "setProperty");
    const getValue = prototype.getPropertyValue;
    const getPriority = prototype.getPropertyPriority;
    if (!setDescriptor?.configurable || typeof setDescriptor.value !== "function"
      || typeof getValue !== "function" || typeof getPriority !== "function") {
      console.error("Style font protection could not be installed.");
      return;
    }
    const nativeSetProperty = setDescriptor.value;

    function state(style) {
      return {
        value: getValue.call(style, "font-family"),
        priority: getPriority.call(style, "font-family")
      };
    }

    function normalizeChanged(style, previous) {
      const current = state(style);
      if (current.value && (current.value !== previous.value || current.priority !== previous.priority)) {
        nativeSetProperty.call(style, "font-family", family, current.priority);
      }
    }

    Object.defineProperty(prototype, "setProperty", {
      ...setDescriptor,
      value: function setProperty(name, value, priority) {
        const relevant = arguments.length >= 2 && typeof name === "string"
          && ["font", "font-family"].includes(name.toLowerCase());
        const previous = relevant ? state(this) : null;
        const result = nativeSetProperty.apply(this, arguments);
        if (relevant) {
          normalizeChanged(this, previous);
        }
        return result;
      }
    });

    for (const [name, property] of [["fontFamily", "font-family"], ["font", "font"]]) {
      const descriptor = Object.getOwnPropertyDescriptor(prototype, name);
      if ((descriptor && !descriptor.configurable) || (!descriptor && !Object.isExtensible(prototype))) {
        console.error(`Style font protection could not install ${name}.`);
        continue;
      }
      Object.defineProperty(prototype, name, {
        configurable: true,
        enumerable: true,
        get() {
          return getValue.call(this, property);
        },
        set(value) {
          const previous = state(this);
          nativeSetProperty.call(this, property, value);
          normalizeChanged(this, previous);
        }
      });
    }
  }

  protectCanvas(globalThis.CanvasRenderingContext2D?.prototype);
  protectCanvas(globalThis.OffscreenCanvasRenderingContext2D?.prototype);
  protectStyles(globalThis.CSSStyleDeclaration?.prototype);
})();
