"use strict";

const Store = (() => {
  const PREFIX = "meridian.v1.";
  const memory = Object.create(null);
  const ls = globalThis.localStorage || {
    getItem(k) { return Object.prototype.hasOwnProperty.call(memory, k) ? memory[k] : null; },
    setItem(k, v) { memory[k] = String(v); },
    removeItem(k) { delete memory[k]; }
  };

  function key(name) { return PREFIX + name; }

  function read(name, fallback) {
    try {
      const raw = ls.getItem(key(name));
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function write(name, value) {
    ls.setItem(key(name), JSON.stringify(value));
    return value;
  }

  function update(name, fallback, mutator) {
    const current = read(name, fallback);
    const next = mutator(structuredClone(current));
    write(name, next);
    return next;
  }

  function remove(name) { ls.removeItem(key(name)); }

  function exportAll() {
    const out = {};
    for (let i = 0; i < ls.length; i += 1) {
      const k = ls.key(i);
      if (k && k.startsWith(PREFIX)) out[k.slice(PREFIX.length)] = JSON.parse(ls.getItem(k));
    }
    return out;
  }

  return { read, write, update, remove, exportAll, prefix: PREFIX };
})();
