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
    selectedIndex: -1,
    error: null,
    isDetailsOpen: false,
    isArticleLoading: false,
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
    return {
      nodes: list(root),
      focused: nodes.get(focus),
      active: nodes.get(nodes.get(focus).active),
    };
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

test("results are options, the arrow keys move the focus to one, and typing moves it back", async t => {
  const app = await start(t);
  Object.assign(store, { input: "otter", results: otters });
  await delay(100);
  assert.deepEqual(
    app.findAll("option").map(({ label, description }) => [label, description]),
    otters.map(({ title, description }) => [title, description])
  );
  assert.equal(app.find("status").value, "2 results");
  assert.equal(app.focused().label, "Keywords");
  assert.equal(app.active(), undefined);

  await app.send("\u001B[B");
  const first = app.focused().label;
  await app.send("\u001B[B");
  assert.deepEqual([first, app.focused().label], ["Otter", "Otterbein University"]);
  await app.act(app.find("option", "Otter"), "focus");
  assert.equal(store.selectedIndex, 0);
  assert.equal(app.focused().label, "Otter");

  await app.send("s");
  assert.equal(app.focused().label, "Keywords");
});

test("clicking a result opens its summary, and dismissing that goes back", async t => {
  Object.assign(store, { input: "otter", results: otters });
  const app = await start(t);
  await app.act(app.find("option", "Otterbein University"), "click");
  assert.equal(app.focused().value, "Otterbein University. About Otterbein University");

  await app.act(app.focused(), "dismiss");
  assert.equal(store.isDetailsOpen, false);
  assert.equal(app.focused().label, "Otterbein University");
});

test("the arrow keys move the focus through the summary's paragraphs", async t => {
  // More than fit on the screen, which has 30 rows.
  const text = Array.from({ length: 20 }, (_, i) => `Paragraph ${i + 1}.`).join("\n\n");
  store.updateArticle = async () => {
    store.article.title = store.selectedTitle;
    store.article.summary = text;
  };
  Object.assign(store, { input: "otter", results: otters, selectedIndex: 0 });
  const app = await start(t);
  await app.send("\r");
  // VoiceOver doesn't say what the paragraph is in, so the title comes first.
  assert.equal(app.focused().value, "Otter. Paragraph 1.");
  const [up, down, home, end] = ["A", "B", "H", "F"].map(key => `\u001B[${key}`);
  for (const [key, expected] of [
    [down, 2],
    [up, 1],
    [end, 20],
    [down, 20],
    [up, 19],
    [home, 1],
    [up, 1],
  ]) {
    await app.send(key);
    assert.equal(app.focused().value, `Paragraph ${expected}.`);
  }
});

test("a summary without a text still has the focus", async t => {
  store.updateArticle = async () => {
    store.article.title = store.selectedTitle;
    store.article.summary = "";
  };
  Object.assign(store, { input: "otter", results: otters, selectedIndex: 0 });
  const app = await start(t);
  await app.send("\r");
  assert.equal(app.focused().value, "Otter");
});

test("the focus is on the loading message until the summary is there", async t => {
  let finish;
  store.updateArticle = async () => {
    store.article.title = store.selectedTitle;
    store.isArticleLoading = true;
    await new Promise(resolve => (finish = resolve));
    store.article.summary = "About otters";
    store.isArticleLoading = false;
  };
  Object.assign(store, { input: "otter", results: otters, selectedIndex: 0 });
  const app = await start(t);
  await app.send("\r");
  assert.equal(app.focused().label, "Loading...");
  finish();
  await delay(100);
  assert.equal(app.focused().value, "Otter. About otters");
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
