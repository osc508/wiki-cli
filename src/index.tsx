import parseArgs from "minimist";
import React from "react";
import { render } from "ink";
import { Help } from "./components/Help.js";
import { App } from "./components/App/index.js";
import { DEFAULT_LANGUAGE } from "./consts.js";

main();

function main() {
  const argv: ParsedArgs = parseArgs(process.argv.slice(2), {
    boolean: ["help"],
    string: ["lang"],
    alias: { h: "help", l: "lang" },
  });
  const showHelp = argv.h;

  if (showHelp) {
    render(<Help />);
  } else {
    const hl = argv.lang || DEFAULT_LANGUAGE;
    const keywords = argv._.join(" ");
    const app = render(<App keywords={keywords} hl={hl} />, {
      exitOnCtrlC: false,
      osc508: { name: "wiki" },
    });
    // Don't wait for requests that are still open.
    app.waitUntilExit().then(() => process.exit(0));
  }
}

interface ParsedArgs {
  _: (string | number)[];
  help?: boolean;
  h?: boolean;
  lang?: string;
  l?: string;
}
