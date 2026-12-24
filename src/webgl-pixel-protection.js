(() => {
  const seed = new Uint32Array(2);
  crypto.getRandomValues(seed);
  const webglCanvases = new WeakSet();

  function perturb(data, width, height, originX, originY, bufferHeight, offset = 0) {
    for (let row = 0; row < height; row++) {
      const y = bufferHeight - originY - row - 1;
      for (let column = 0; column < width; column++) {
        const index = offset + (row * width + column) * 4;
        if (data[index + 3] === 0) {
          continue;
        }
        let value = Math.imul(originX + column + seed[0], 0x9e3779b1)
          ^ Math.imul(y + seed[1], 0x85ebca6b);
        value ^= value >>> 16;
        value = Math.imul(value, 0x7feb352d);
        value ^= value >>> 15;
        data[index] ^= value & 1;
        data[index + 1] ^= (value >>> 1) & 1;
        data[index + 2] ^= (value >>> 2) & 1;
      }
    }
  }

  const canvasPrototype = globalThis.HTMLCanvasElement?.prototype;
  if (canvasPrototype) {
    const nativeGetContext = canvasPrototype.getContext;
    const nativeToDataURL = canvasPrototype.toDataURL;
    const nativeToBlob = canvasPrototype.toBlob;

    canvasPrototype.getContext = function getContext(...args) {
      const context = nativeGetContext.apply(this, args);
      if (context && (
        (globalThis.WebGLRenderingContext && context instanceof WebGLRenderingContext)
        || (globalThis.WebGL2RenderingContext && context instanceof WebGL2RenderingContext)
      )) {
        webglCanvases.add(this);
      }
      return context;
    };

    function noisyCopy(canvas) {
      const copy = document.createElement("canvas");
      copy.width = canvas.width;
      copy.height = canvas.height;
      const context = nativeGetContext.call(copy, "2d", { willReadFrequently: true });
      if (!context) {
        throw new Error("WebGL pixel protection could not create a canvas copy.");
      }
      context.drawImage(canvas, 0, 0);
      const image = context.getImageData(0, 0, copy.width, copy.height);
      for (let row = 0; row < copy.height; row++) {
        const offset = row * copy.width * 4;
        perturb(image.data, copy.width, 1, 0, copy.height - row - 1, copy.height, offset);
      }
      context.putImageData(image, 0, 0);
      return copy;
    }

    canvasPrototype.toDataURL = function toDataURL(...args) {
      if (!webglCanvases.has(this) || this.width === 0 || this.height === 0) {
        return nativeToDataURL.apply(this, args);
      }
      return nativeToDataURL.apply(noisyCopy(this), args);
    };

    canvasPrototype.toBlob = function toBlob(...args) {
      if (!webglCanvases.has(this) || this.width === 0 || this.height === 0 || typeof args[0] !== "function") {
        return nativeToBlob.apply(this, args);
      }
      return nativeToBlob.apply(noisyCopy(this), args);
    };
  }

  function protectReadPixels(prototype, isWebGL2) {
    if (!prototype) {
      return;
    }
    const nativeReadPixels = prototype.readPixels;
    const getParameter = prototype.getParameter;
    const isContextLost = prototype.isContextLost;
    if (typeof nativeReadPixels !== "function" || typeof getParameter !== "function" || typeof isContextLost !== "function") {
      console.error("WebGL pixel protection could not install readPixels protection.");
      return;
    }

    prototype.readPixels = function readPixels(...args) {
      const result = nativeReadPixels.apply(this, args);
      const [x, y, width, height, format, type, pixels, offset = 0] = args;
      if (
        args.length < 7 || args.length > (isWebGL2 ? 8 : 7)
        || ![x, y, width, height, offset].every(Number.isSafeInteger)
        || x < 0 || y < 0 || width <= 0 || height <= 0 || offset < 0
        || format !== this.RGBA || type !== this.UNSIGNED_BYTE
        || !(pixels instanceof Uint8Array)
        || x + width > this.drawingBufferWidth || y + height > this.drawingBufferHeight
        || offset + width * height * 4 > pixels.length
        || isContextLost.call(this)
        || getParameter.call(this, isWebGL2 ? this.READ_FRAMEBUFFER_BINDING : this.FRAMEBUFFER_BINDING) !== null
        || (width * 4) % getParameter.call(this, this.PACK_ALIGNMENT) !== 0
      ) {
        return result;
      }
      if (isWebGL2 && (
        getParameter.call(this, this.PIXEL_PACK_BUFFER_BINDING) !== null
        || getParameter.call(this, this.PACK_ROW_LENGTH) !== 0
        || getParameter.call(this, this.PACK_SKIP_ROWS) !== 0
        || getParameter.call(this, this.PACK_SKIP_PIXELS) !== 0
        || getParameter.call(this, this.READ_BUFFER) === this.NONE
      )) {
        return result;
      }
      perturb(pixels, width, height, x, y, this.drawingBufferHeight, offset);
      return result;
    };
  }

  protectReadPixels(globalThis.WebGLRenderingContext?.prototype, false);
  protectReadPixels(globalThis.WebGL2RenderingContext?.prototype, true);
})();
