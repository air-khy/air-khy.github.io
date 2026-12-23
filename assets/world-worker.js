// 3D를 페이지와 따로 돌리는 일꾼(Web Worker).
// 3D 코드(world.js)는 화면 요소를 직접 만질 수 없어서, 여기서 만든 대리 요소에 쓰면
// 바뀐 내용만 모아 페이지로 보내고(페이지가 반영), 클릭·크기 변화는 페이지가 알려 줌.
let post = (m, t) => self.postMessage(m, t);
const ops = [];
let flushing = false;
const flush = () => { flushing = false; if (ops.length) post({ t: "ops", ops: ops.splice(0) }); };
const op = (...a) => { ops.push(a); if (!flushing) { flushing = true; queueMicrotask(flush); } };

const nodes = new Map();          // id → 대리 요소
let nextId = 1000;
const sizes = new Map();          // id → [left, top, width, height, offsetW, offsetH, clientW, clientH, clientLeft, clientTop]
const wanted = new Set();
let hidden = false;

class RNode {
  constructor(id, tag, pre) {
    this._id = id; this.tagName = tag; this.children = []; this.parentNode = null;
    this._text = ""; this._value = ""; this._on = {};
    this._cls = new Set(pre && pre.cls ? pre.cls : []);
    nodes.set(id, this);
    const self_ = this;
    this.style = new Proxy({}, {
      get(t, k) { if (k === "setProperty") return (a, b) => op("sp", self_._id, a, b); return t[k] ?? ""; },
      set(t, k, v) { if (t[k] === v) return true; t[k] = v; op("st", self_._id, k, v); return true; }
    });
    const ds = Object.assign({}, pre && pre.ds);
    this.dataset = new Proxy(ds, { set(t, k, v) { t[k] = v; op("a", self_._id, "data-" + k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()), v); return true; } });
    this.classList = {
      add: (...n) => { n.forEach((c) => this._cls.add(c)); op("cl", this._id, "add", n); },
      remove: (...n) => { n.forEach((c) => this._cls.delete(c)); op("cl", this._id, "remove", n); },
      toggle: (c, f) => { const on = f === undefined ? !this._cls.has(c) : !!f; on ? this._cls.add(c) : this._cls.delete(c); op("cl", this._id, "toggle", [c, on]); return on; },
      contains: (c) => this._cls.has(c)
    };
  }
  _m(i) { if (!wanted.has(this._id)) { wanted.add(this._id); op("want", this._id); } const s = sizes.get(this._id); return s ? s[i] : 0; }
  getBoundingClientRect() { const l = this._m(0), t = this._m(1), w = this._m(2), h = this._m(3); return { left: l, top: t, width: w, height: h, x: l, y: t, right: l + w, bottom: t + h }; }
  get offsetWidth() { return this._m(4); } get offsetHeight() { return this._m(5); }
  get clientWidth() { return this._m(6); } get clientHeight() { return this._m(7); }
  get clientLeft() { return this._m(8); } get clientTop() { return this._m(9); }
  get textContent() { return this._text; }
  set textContent(v) { v = String(v); if (v === this._text && !this.children.length) return; this._text = v; this._drop(); op("p", this._id, "textContent", v); }
  set innerHTML(v) { this._text = null; this._drop(); op("p", this._id, "innerHTML", v); }
  get value() { return this._value; }
  set value(v) { this._value = v; op("p", this._id, "value", v); }
  get className() { return [...this._cls].join(" "); }
  set className(v) { this._cls = new Set(String(v).split(/\s+/).filter(Boolean)); op("p", this._id, "className", v); }
  set hidden(v) { this._hidden = !!v; op("p", this._id, "hidden", !!v); } get hidden() { return !!this._hidden; }
  set disabled(v) { this._disabled = !!v; op("p", this._id, "disabled", !!v); } get disabled() { return !!this._disabled; }
  set title(v) { op("p", this._id, "title", v); }
  set type(v) { op("p", this._id, "type", v); }
  setAttribute(k, v) { v = String(v); const A = this._attrs ||= {}; if (A[k] === v) return; A[k] = v; op("a", this._id, k, v); }   // 같은 값이면 안 보냄
  removeAttribute(k) { op("ra", this._id, k); }
  _drop() { for (const c of this.children) c.parentNode = null; this.children = []; }
  _detach(c) { if (c.parentNode) { const a = c.parentNode.children, i = a.indexOf(c); if (i >= 0) a.splice(i, 1); } }
  appendChild(c) { this._detach(c); c.parentNode = this; this.children.push(c); op("ap", this._id, c._id); return c; }
  append(...cs) { cs.forEach((c) => this.appendChild(c)); }
  prepend(c) { this._detach(c); c.parentNode = this; this.children.unshift(c); op("pre", this._id, c._id); }
  before(c) { op("bef", this._id, c._id); if (this.parentNode) { this._detach(c); const a = this.parentNode.children; a.splice(a.indexOf(this), 0, c); c.parentNode = this.parentNode; } }
  remove() { this._detach(this); this.parentNode = null; op("rm", this._id); }
  get firstChild() { return this.children[0] || null; }
  get lastChild() { return this.children[this.children.length - 1] || null; }
  querySelector(sel) { const n = new RNode(nextId++, "?"); op("q", n._id, this._id, sel); return n; }
  addEventListener(type, fn) { (this._on[type] ||= []).push(fn); if (this._on[type].length === 1) op("on", this._id, type); }
}

function makeHost(init) {
  const pre = {};
  for (const p of init.pre) {
    const n = new RNode(p.id, p.tag, p); sizes.set(p.id, p.m); if (p.v != null) n._value = p.v;
    (pre[p.sel] ||= []).push(n);
  }
  const one = (sel) => (pre[sel] || [])[0] || null;
  const doc = one("html");
  const win = new RNode("w", "window");
  const document = {
    documentElement: doc, body: one("body"), head: one("head"),
    get hidden() { return hidden; },
    getElementById: (id) => one("#" + id),
    querySelector: (sel) => one(sel),
    querySelectorAll: (sel) => pre[sel] || [],
    createElement: (tag) => tag === "canvas" ? new OffscreenCanvas(300, 150) : (() => { const n = new RNode(nextId++, tag); op("c", n._id, tag); return n; })(),
    createElementNS: (ns, tag) => { const n = new RNode(nextId++, tag); op("c", n._id, tag, ns); return n; },
    createTextNode: (t) => { const n = new RNode(nextId++, "#text"); n._text = t; op("tx", n._id, t); return n; },
    addEventListener: (type, fn) => { const d = nodes.get("d") || new RNode("d", "document"); d.addEventListener(type, fn); }
  };
  const store = Object.assign({}, init.ls);
  const roCb = new Map(), ioCb = new Map();
  const raf = self.requestAnimationFrame ? self.requestAnimationFrame.bind(self) : (cb) => setTimeout(() => cb(performance.now()), 16);
  const host = {
    worker: true, canvas: init.canvas, base: init.base, pageOrigin: init.pageOrigin, dpr: init.dpr, raf,
    document, window: {},
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); op("ls", "setItem", k, String(v)); },
      removeItem: (k) => { delete store[k]; op("ls", "removeItem", k); }
    },
    location: Object.assign({}, init.loc, { replace: (u) => op("nav", u) }),
    history: { replaceState: (a, b, u) => { if (u && u[0] === "#") host.location.hash = u; op("hist", u); } },
    matchMedia: (q) => ({ matches: !!init.mm[q] }),
    getComputedStyle: () => ({ getPropertyValue: (k) => init.css[k] || "" }),
    ResizeObserver: class { constructor(cb) { this.cb = cb; } observe(n) { roCb.set(n._id, this.cb); op("ro", n._id); } },
    IntersectionObserver: class { constructor(cb) { this.cb = cb; } observe(n) { ioCb.set(n._id, this.cb); op("io", n._id); } },
    addEventListener: (type, fn) => win.addEventListener(type, fn),
    bitmapCanvas(parent) {               // 카드 그림처럼 따로 그리는 화면: 그린 뒤 그림(ImageBitmap)만 페이지로 넘김
      const id = nextId++, oc = new OffscreenCanvas(1, 1);
      op("bmpc", id, parent._id);
      return { canvas: oc, present() { if (!oc.width || !oc.height) return; flush(); const b = oc.transferToImageBitmap(); post({ t: "bmp", id, b }, [b]); } };
    }
  };
  host.onMsg = (m) => {
    if (m.sizes) for (const id in m.sizes) sizes.set(isNaN(id) ? id : +id, m.sizes[id]);
    if (m.vals) for (const id in m.vals) { const n = nodes.get(+id); if (n) n._value = m.vals[id]; }
    if (m.hidden != null) hidden = m.hidden;
    if (m.t === "ro") { const cb = roCb.get(m.id); if (cb) cb([]); }
    else if (m.t === "io") { const cb = ioCb.get(m.id); if (cb) cb([{ isIntersecting: m.on }]); }
    else if (m.t === "ev") {
      const n = nodes.get(m.id); if (!n) return;
      const e = m.e, closest = (sel) => (e.cl && e.cl[sel] ? { dataset: e.cl[sel] } : null);
      const tgt = nodes.get(e.tid) || {};
      tgt.closest = closest;                         // 눌린 요소(대리 요소면 같은 객체라 === 비교가 됨)
      const ev = Object.assign({}, e, { target: tgt, preventDefault() {}, stopPropagation() {} });
      for (const fn of n._on[m.type] || []) fn(ev);
    } else if (m.t === "call") {
      if (m.hash != null) host.location.hash = m.hash;
      const f = host.window[m.fn]; if (typeof f === "function") f(...(m.args || []));
    }
  };
  return host;
}

let host = null;
const early = [];
self.onmessage = async (ev) => {
  const m = ev.data;
  if (m.t !== "init") { if (host) host.onMsg(m); else early.push(m); return; }
  try {
    host = makeHost(m);
    const { start } = await import("./world.js?v=11");
    start(host);
    flush();
    post({ t: "ready" });
    early.splice(0).forEach((x) => host.onMsg(x));
  } catch (e) {
    post({ t: "fail", msg: String(e && e.message || e) });
  }
};
