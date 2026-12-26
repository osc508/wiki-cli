import React, { useRef, useState } from "react";
import { Box, Text, useInput } from "ink";
import chalk from "chalk";
import { useTreeLabel } from "../../../useTreeLabel.js";

const segmenter = new Intl.Segmenter();

/** Where the characters of `value` start, and its end, so that the caret stays out of emoji. */
const stops = (value: string) => [
  ...Array.from(segmenter.segment(value), ({ index }) => index),
  value.length,
];
const previousStop = (value: string, caret: number) =>
  stops(value).findLast(stop => stop < caret) ?? 0;
const nextStop = (value: string, caret: number) =>
  stops(value).find(stop => stop > caret) ?? value.length;

/** A one-line text field, like ink-text-input, which keeps its caret to itself. */
export const TextInput = (props: {
  /** What screen readers and agents call the field. */
  label: string;
  /** Whether there is a list to choose from below the field. */
  hasResults: boolean;
  /** False while the user is at an item of that list. Typing still goes here. */
  isFocused: boolean;
  value: string;
  onChange: (value: string) => void;
  /** Called when a key moves the caret, even at the end of the text. */
  onMove: () => void;
}) => {
  const treeLabel = useTreeLabel();
  const [lastCaret, setCaret] = useState(props.value.length);
  // The text can also be cleared from outside.
  const caret = Math.min(lastCaret, props.value.length);
  // Several keys can arrive before the next render.
  const current = useRef({ value: props.value, caret });
  current.current = { value: props.value, caret };

  const update = (value: string, caret: number) => {
    const isChanged = value !== current.current.value;
    current.current = { value, caret };
    setCaret(caret);
    if (isChanged) props.onChange(value);
  };

  useInput((input, key) => {
    const { value, caret } = current.current;
    if (key.leftArrow) {
      update(value, previousStop(value, caret));
      props.onMove();
    } else if (key.rightArrow) {
      update(value, nextStop(value, caret));
      props.onMove();
    } else if (key.home || key.end) {
      update(value, key.home ? 0 : value.length);
      props.onMove();
    } else if (key.backspace || key.delete) {
      const start = previousStop(value, caret);
      update(value.slice(0, start) + value.slice(caret), start);
    } else if (!(key.upArrow || key.downArrow || key.return || key.escape || key.tab || key.ctrl)) {
      update(value.slice(0, caret) + input + value.slice(caret), caret + input.length);
    }
  });

  const end = nextStop(props.value, caret);
  return (
    <Box
      aria-role="combobox"
      aria-label={treeLabel(props.label)}
      aria-valuetext={props.value}
      aria-state={{ expanded: props.hasResults }}
      accessibilityFocused={props.isFocused}
      accessibilitySelection={{ anchor: caret, focus: caret }}
      accessibilityActions={{
        setValue: value => update(value, value.length),
        // There's no selection here, only a caret.
        setSelection: ({ focus }) => {
          update(current.current.value, focus);
          props.onMove();
        },
      }}
    >
      <Text>
        {props.value.slice(0, caret)}
        {chalk.inverse(props.value.slice(caret, end) || " ")}
        {props.value.slice(end)}
      </Text>
    </Box>
  );
};
