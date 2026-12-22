# Wiki CLI

Search Wikipedia and read summaries directly in your terminal!

![Screen capture animation](./wiki-cli.gif)

## Usage

```
# The first step is obvious...
npm i -g wiki-cli

# Then, just call `wiki` alone to enter the interactive mode...
wiki

# You can read the not so helpful help page with option `-h` or `--help`...
wiki -h
```

## Screen readers and agents

This branch is a proof of concept for [OSC 508](https://osc508.github.io). `wiki` describes itself to terminals that support it: the search field, the results, the summary and what can be done with them. This gives assistive technology such as screen readers access to a semantic tree representation of the UI instead of a grid of characters. In other terminals nothing changes.

It needs the `osc508` branch of the Ink fork in `../ink-osc508` and the OSC 508 [TypeScript library](https://github.com/osc508/typescript) in `../typescript`, both built:

```
npm install --ignore-scripts
npm run build
./bin/wiki
```

## Why

I love CLI, and Ink is awesome! Also, who doesn't want to read Wikipedia in the terminal? ;)

This was also a more advanced version of the demo app that I used for my talks on building CLIs. Here are the videos: [lightning talk at React Day Berlin](https://www.youtube.com/watch?v=TWYYB-4zeR0) and [meetup talk at TypeScript Berlin](https://www.youtube.com/watch?v=lZly1SPIhfY).

## License

GPL-3.0
