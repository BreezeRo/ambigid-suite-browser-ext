import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../src/font-protection.js", import.meta.url), "utf8");

function createPage() {
  const context = vm.createContext({ console });
  vm.runInContext(`
    function canvasClass() {
      return class Context {
        constructor() { this.current = "10px sans-serif"; }
        get font() {
          if (!(this instanceof Context)) throw new TypeError("Illegal invocation");
          return this.current;
        }
        set font(value) {
          if (!(this instanceof Context)) throw new TypeError("Illegal invocation");
          if (typeof value === "symbol") throw new TypeError("Invalid font");
          if (/^[\\w\\s.]+px\\s+.+$/.test(String(value))) this.current = String(value);
        }
        measureText(text) { return this.font + ":" + text; }
        fillText(text) { return this.font + ":" + text; }
        strokeText(text) { return this.font + ":" + text; }
      };
    }
    class Style {
      constructor() { this.value = ""; this.priority = ""; }
      getPropertyValue(name) {
        if (!(this instanceof Style)) throw new TypeError("Illegal invocation");
        return name === "font-family" || name === "font" ? this.value : "";
      }
      getPropertyPriority(name) {
        if (!(this instanceof Style)) throw new TypeError("Illegal invocation");
        return name === "font-family" ? this.priority : "";
      }
      setProperty(name, value, priority = "") {
        if (!(this instanceof Style)) throw new TypeError("Illegal invocation");
        if (arguments.length < 2) throw new TypeError("Missing argument");
        if (priority && priority !== "important") return;
        if (name === "font-family" || name === "font") {
          if (value === "invalid!") return;
          this.value = String(value);
          this.priority = priority;
        }
      }
    }
    globalThis.CanvasRenderingContext2D = canvasClass();
    globalThis.OffscreenCanvasRenderingContext2D = canvasClass();
    globalThis.CSSStyleDeclaration = Style;
  `, context);
  vm.runInContext(source, context);
  return context;
}

test("canvas text uses Arial while preserving font size and native validation", () => {
  const context = createPage();
  assert.equal(vm.runInContext(`
    [CanvasRenderingContext2D, OffscreenCanvasRenderingContext2D].every((Type) => {
      const ctx = new Type();
      const initial = ctx.font;
      ctx.font = "invalid";
      if (ctx.font !== initial) return false;
      if (ctx.measureText("test") !== "10px Arial, sans-serif:test") return false;
      ctx.font = "bold 16px serif";
      const first = ctx.measureText("test");
      ctx.font = "bold 16px monospace";
      let invalidReceiver = false;
      try { Type.prototype.measureText.call({}, "test"); } catch (error) { invalidReceiver = error instanceof TypeError; }
      return first === ctx.measureText("test")
        && ctx.fillText("test") === "bold 16px Arial, sans-serif:test"
        && ctx.strokeText("test") === "bold 16px Arial, sans-serif:test"
        && invalidReceiver;
    })
  `, context), true);
});

test("font style assignments are normalized without changing unrelated or invalid setters", () => {
  const context = createPage();
  assert.equal(vm.runInContext(`(() => {
    const style = new CSSStyleDeclaration();
    style.fontFamily = "Times New Roman";
    if (style.fontFamily !== "Arial, sans-serif") return false;
    style.setProperty("font-family", "Courier New", "important");
    if (style.fontFamily !== "Arial, sans-serif" || style.getPropertyPriority("font-family") !== "important") return false;
    style.setProperty("font-family", "invalid!", "bad-priority");
    if (style.fontFamily !== "Arial, sans-serif" || style.getPropertyPriority("font-family") !== "important") return false;
    style.fontFamily = "";
    if (style.fontFamily !== "") return false;
    style.setProperty("font", "serif");
    return style.fontFamily === "Arial, sans-serif";
  })()`, context), true);
});

test("font protection tolerates missing browser font APIs", () => {
  assert.doesNotThrow(() => vm.runInContext(source, vm.createContext({ console })));
});
