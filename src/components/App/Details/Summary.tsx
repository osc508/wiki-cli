import React, { useState } from "react";
import { Box, Text, useInput, useIsScreenReaderEnabled } from "ink";

/** Splits a text into its paragraphs, with the number of empty lines above each. */
const split = (text: string) => {
  const paragraphs: Array<{ text: string; gap: number }> = [];
  let gap = 0;
  for (const line of text.split("\n")) {
    if (line.trim()) {
      paragraphs.push({ text: line, gap });
      gap = 0;
    } else {
      gap++;
    }
  }
  // An article without a text still needs something to focus.
  return paragraphs.length > 0 ? paragraphs : [{ text: "", gap: 0 }];
};

/** The text of an article. The arrow keys move the focus from one paragraph to the next, for screen readers. */
export const Summary = (props: { title: string; text: string; onDismiss: () => void }) => {
  const { title, text, onDismiss } = props;
  const isScreenReaderEnabled = useIsScreenReaderEnabled();
  const paragraphs = split(text);
  const [current, setCurrent] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);
  const select = (index: number) => {
    if (index === current || index < 0 || index >= paragraphs.length) return;
    setCurrent(index);
    setHasMoved(true);
  };

  useInput((_, key) => {
    if (key.upArrow) select(current - 1);
    else if (key.downArrow) select(current + 1);
    else if (key.home) select(0);
    else if (key.end) select(paragraphs.length - 1);
  });

  // With INK_SCREEN_READER=true, Ink prints the text itself, and there's no tree.
  if (isScreenReaderEnabled) return <Text>{text}</Text>;

  return (
    // VoiceOver wouldn't say the document's label, so the first paragraph starts with the title instead.
    <Box aria-role="document" flexDirection="column">
      {paragraphs.map((paragraph, index) => (
        <Box
          key={index}
          marginTop={paragraph.gap}
          aria-role="text"
          aria-valuetext={
            index === 0 && !hasMoved
              ? [title, paragraph.text].filter(Boolean).join(". ")
              : paragraph.text
          }
          accessibilityFocused={index === current}
          accessibilityActions={{ focus: () => select(index), dismiss: onDismiss }}
        >
          <Box aria-hidden>
            <Text>{paragraph.text}</Text>
          </Box>
        </Box>
      ))}
    </Box>
  );
};
