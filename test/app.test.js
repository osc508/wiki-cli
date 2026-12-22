import assert from "node:assert/strict";
import { PassThrough } from "node:stream";
import test, { beforeEach } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { render } from "ink";
import React from "react";
import { App } from "../dist/components/App/index.js";
import { store } from "../dist/store.js";

const otters = [
  { pageid: 1, index: 1, title: "Otter", description: "Subfamily of mammals" },
  { pageid: 2, index: 2, title: "Otterbein University", description: "In Ohio" },
];
const actions = { click: 1, focus: 2, dismiss: 11 };

beforeEach(() => {
  // Nothing here goes on to Wikipedia.
  store.debouncedSearch = () => {};
  store.updateArticle = async () => {
    store.article.title = store.selectedTitle;
    store.article.summary = `About ${store.selectedTitle}`;
  };
  Object.assign(store, {
    input: "",
    results: [],
    selectedIndex: 0,
    error: null,
    isDetailsOpen: false,
  });
});

/** Run the app on a pretend terminal, which wants a tree if it `isSupported`. */
const start = async (t, { isSupported = true } = {}) => {
  let written = "";
  const stdin = Object.assign(new PassThrough(), {
    isTTY: true,
    setRawMode() {},
    ref() {},
    unref() {},
  });
  const stdout = Object.assign(new PassThrough(), { isTTY: true, columns: 80, rows: 30 });
  stdout.on("data", data => (written += data));
  const app = render(React.createElement(App, { keywords: "", hl: "en" }), {
    stdin,
    stdout,
    exitOnCtrlC: false,
    interactive: true,
    patchConsole: false,
    osc508: { name: "wiki" },
  });
  t.after(() => app.unmount());

  const send = async input => {
    stdin.write(input);
    await delay(100);
  };
  await send(isSupported ? "\u001B[?2508;2$y\u001B[?62c\u001B[?508;2y" : "\u001B[?62c");

  const tree = () => {
    const nodes = new Map();
    let root;
    let focus;
    for (const [, payload] of written.matchAll(/\]508;t=update[^;]*;([^\u001B]*)/g)) {
      const update = JSON.parse(Buffer.from(payload, "base64").toString());
      root = update.root ?? root;
      focus = update.focus ?? focus;
      for (const node of update.nodes ?? []) nodes.set(node.id, node);
    }
    const list = id => [nodes.get(id), ...(nodes.get(id).children ?? []).flatMap(list)];
    return { nodes: list(root), focused: nodes.get(focus), active: nodes.get(nodes.get(focus).active) };
  };
  const find = (role, label) =>
    tree().nodes.find(node => node.role === role && (!label || node.label === label));

  return {
    send,
    find,
    findAll: role => tree().nodes.filter(node => node.role === role),
    focused: () => tree().focused,
    active: () => tree().active,
    written: () => written,
    act: (node, action) => send(`\u001B[?508;4;0;${node.id};${actions[action]}y`),
    setValue: (node, value) => {
      const payload = Buffer.from(JSON.stringify({ value })).toString("base64");
      return send(`\u001B]508;t=action:node=${node.id}:do=set_value;${payload}\u001B\\`);
    },
  };
};

test("the search field has the focus, and takes keys and values", async t => {
  const app = await start(t);
  assert.equal(app.focused().label, "Keywords");

  await app.send("ot\u001B[Dx");
  assert.equal(store.input, "oxt");
  assert.deepEqual(app.find("combobox").sel, { anchor: 2, focus: 2 });

  await app.setValue(app.find("combobox"), "otter");
  assert.equal(store.input, "otter");
  assert.equal(app.find("combobox").value, "otter");
});

test("Backspace deletes an emoji whole", async t => {
  const app = await start(t);
  await app.send("a👍🏽");
  await app.send("\u007F");
  assert.equal(store.input, "a");
});

test("results are options, and the current one follows the arrow keys while the field keeps the focus", async t => {
  const app = await start(t);
  Object.assign(store, { input: "otter", results: otters });
  await delay(100);
  assert.deepEqual(
    app.findAll("option").map(({ label, description }) => [label, description]),
    otters.map(({ title, description }) => [title, description])
  );
  assert.equal(app.find("status").value, "2 results");
  assert.equal(app.focused().label, "Keywords");
  assert.equal(app.active().label, "Otter");

  await app.send("\u001B[B");
  assert.equal(app.focused().label, "Keywords");
  assert.equal(app.active().label, "Otterbein University");
  await app.act(app.find("option", "Otter"), "focus");
  assert.equal(store.selectedIndex, 0);
});

test("clicking a result opens its summary, and dismissing that goes back", async t => {
  Object.assign(store, { input: "otter", results: otters });
  const app = await start(t);
  await app.act(app.find("option", "Otterbein University"), "click");
  assert.equal(app.find("document").value, "About Otterbein University");
  assert.equal(app.focused().role, "document");

  await app.act(app.find("document"), "dismiss");
  assert.equal(store.isDetailsOpen, false);
  assert.equal(app.focused().label, "Keywords");
  assert.equal(app.active().label, "Otterbein University");
});

test("the status says why there are no results", async t => {
  const app = await start(t);
  Object.assign(store, {
    input: "zzz",
    error: { type: "SearchError", reason: "No search results." },
  });
  await delay(100);
  assert.equal(app.find("status").value, "No search results.");
  assert.equal(app.focused().label, "Keywords");
});

test("other terminals get the same app without a tree", async t => {
  const app = await start(t, { isSupported: false });
  await app.send("otter");
  assert.equal(store.input, "otter");
  assert.doesNotMatch(app.written(), /\]508|2508h/);
});
