import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../src/webgl-pixel-protection.js", import.meta.url), "utf8");

function createPage(seed) {
  const context = vm.createContext({
    console,
    crypto: { getRandomValues(values) { values.set(seed); return values; } }
  });
  vm.runInContext(`
    class Canvas {
      constructor() {
        this.width = 4;
        this.height = 3;
        this.pixels = new Uint8ClampedArray(this.width * this.height * 4);
        for (let i = 0; i < this.pixels.length; i += 4) {
          this.pixels.set([60 + i, 100, 140, 255], i);
        }
      }
      getContext(kind) {
        if (kind === "2d") return new Context2D(this);
        if (kind === "webgl") return this.gl ||= new WebGLRenderingContext(this);
        if (kind === "webgl2") return this.gl ||= new WebGL2RenderingContext(this);
        return null;
      }
      toDataURL() { return this.width && this.height ? JSON.stringify(Array.from(this.pixels)) : "data:,"; }
      toBlob(callback) {
        if (typeof callback !== "function") throw new TypeError("Invalid callback");
        callback(this.toDataURL());
      }
    }
    class Context2D {
      constructor(canvas) { this.canvas = canvas; }
      drawImage(canvas) { this.canvas.pixels = new Uint8ClampedArray(canvas.pixels); }
      getImageData() { return { data: new Uint8ClampedArray(this.canvas.pixels) }; }
      putImageData(image) { this.canvas.pixels = new Uint8ClampedArray(image.data); }
    }
    function webglClass() {
      return class {
        constructor(canvas) {
          this.canvas = canvas;
          this.drawingBufferWidth = canvas.width;
          this.drawingBufferHeight = canvas.height;
          this.RGBA = 6408; this.UNSIGNED_BYTE = 5121;
          this.FRAMEBUFFER_BINDING = 1; this.READ_FRAMEBUFFER_BINDING = 2;
          this.PIXEL_PACK_BUFFER_BINDING = 3; this.PACK_ROW_LENGTH = 4;
          this.PACK_SKIP_ROWS = 5; this.PACK_SKIP_PIXELS = 6;
          this.READ_BUFFER = 7; this.PACK_ALIGNMENT = 8; this.NONE = 0;
          this.framebuffer = null; this.packRowLength = 0; this.packAlignment = 4; this.lost = false;
        }
        isContextLost() { return this.lost; }
        getParameter(name) {
          if (name === this.FRAMEBUFFER_BINDING || name === this.READ_FRAMEBUFFER_BINDING) return this.framebuffer;
          if (name === this.PIXEL_PACK_BUFFER_BINDING) return null;
          if (name === this.PACK_ROW_LENGTH) return this.packRowLength;
          if (name === this.PACK_ALIGNMENT) return this.packAlignment;
          if (name === this.READ_BUFFER) return 1;
          return 0;
        }
        readPixels(x, y, width, height, format, type, output, offset = 0) {
          if (format !== this.RGBA || type !== this.UNSIGNED_BYTE || width < 0 || height < 0 || this.lost) return;
          if (!(output instanceof Uint8Array) || offset + width * height * 4 > output.length) return;
          if ((width * 4) % this.packAlignment !== 0) return;
          for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
              const from = ((this.canvas.height - y - row - 1) * this.canvas.width + x + col) * 4;
              output.set(this.canvas.pixels.subarray(from, from + 4), offset + (row * width + col) * 4);
            }
          }
        }
      };
    }
    globalThis.HTMLCanvasElement = Canvas;
    globalThis.WebGLRenderingContext = webglClass();
    globalThis.WebGL2RenderingContext = webglClass();
    globalThis.document = { createElement: () => new Canvas() };
  `, context);
  vm.runInContext(source, context);
  return context;
}

test("WebGL exports and supported reads use repeatable per-page noise without changing the canvas", () => {
  const page = createPage([123, 456]);
  const result = vm.runInContext(`(() => {
    const canvas = new HTMLCanvasElement();
    const gl = canvas.getContext("webgl");
    const before = Array.from(canvas.pixels);
    const first = canvas.toDataURL();
    let blob;
    canvas.toBlob((value) => { blob = value; });
    const output = new Uint8Array(4 * 3 * 4);
    gl.readPixels(0, 0, 4, 3, gl.RGBA, gl.UNSIGNED_BYTE, output);
    const rowsTopFirst = [];
    for (let row = 2; row >= 0; row--) rowsTopFirst.push(...output.subarray(row * 16, row * 16 + 16));
    const plain = new HTMLCanvasElement();
    plain.getContext("2d");
    return {
      stable: first === canvas.toDataURL() && first === blob,
      altered: first !== JSON.stringify(before),
      unchanged: JSON.stringify(before) === JSON.stringify(Array.from(canvas.pixels)),
      readsMatch: first === JSON.stringify(rowsTopFirst),
      ordinaryCanvas: plain.toDataURL() === JSON.stringify(Array.from(plain.pixels))
    };
  })()`, page);
  assert.deepEqual({ ...result }, {
    stable: true, altered: true, unchanged: true, readsMatch: true, ordinaryCanvas: true
  });
  const another = createPage([789, 1011]);
  assert.notEqual(
    vm.runInContext('new HTMLCanvasElement().getContext("webgl").canvas.toDataURL()', page),
    vm.runInContext('new HTMLCanvasElement().getContext("webgl").canvas.toDataURL()', another)
  );
});

test("WebGL2 handles offsets while leaving unsupported or failed reads unchanged", () => {
  const page = createPage([99, 123]);
  const result = vm.runInContext(`(() => {
    const canvas = new HTMLCanvasElement();
    const gl = canvas.getContext("webgl2");
    const output = new Uint8Array(4 * 3 * 4 + 8).fill(17);
    gl.readPixels(0, 0, 4, 3, gl.RGBA, gl.UNSIGNED_BYTE, output, 4);
    const offsetPreserved = output.slice(0, 4).every((n) => n === 17)
      && output.slice(-4).every((n) => n === 17);
    const raw = new Uint8Array(48);
    gl.framebuffer = {};
    gl.readPixels(0, 0, 4, 3, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    const expected = new Uint8Array(48);
    for (let row = 0; row < 3; row++) expected.set(canvas.pixels.subarray((2 - row) * 16, (3 - row) * 16), row * 16);
    const unsupportedUnchanged = raw.every((value, i) => value === expected[i]);
    const failed = new Uint8Array(48).fill(99);
    gl.framebuffer = null;
    gl.readPixels(0, 0, 4, 3, -1, gl.UNSIGNED_BYTE, failed);
    const failedUnchanged = failed.every((value) => value === 99);
    gl.packAlignment = 8;
    const padded = new Uint8Array(24).fill(99);
    gl.readPixels(0, 0, 3, 2, gl.RGBA, gl.UNSIGNED_BYTE, padded);
    const paddedUnchanged = padded.every((value) => value === 99);
    canvas.width = 0;
    return { offsetPreserved, unsupportedUnchanged, failedUnchanged, paddedUnchanged, empty: canvas.toDataURL() === "data:," };
  })()`, page);
  assert.deepEqual({ ...result }, {
    offsetPreserved: true, unsupportedUnchanged: true, failedUnchanged: true, paddedUnchanged: true, empty: true
  });
});
