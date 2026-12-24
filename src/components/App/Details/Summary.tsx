import React, { useState } from "react";
import { Box, Text, useInput, useIsScreenReaderEnabled } from "ink";

/** The text of an article. The arrow keys move the focus from one paragraph to the next, for screen readers. */
export const Summary = (props: { title: string; text: string; onDismiss: () => void }) => {
  const { title, text, onDismiss } = props;
  const isScreenReaderEnabled = useIsScreenReaderEnabled();
  const paragraphs = text.split("\n").filter(line => line.trim());
  // An article without a text still needs something to focus.
  if (paragraphs.length === 0) paragraphs.push("");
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

  return (
    // VoiceOver wouldn't say the document's label, so the first paragraph starts with the title instead.
    <Box aria-role="document">
      {/* Ink leaves out what's off the screen, but not what takes no space, so all of the paragraphs
          are there when the text is too long. The focused one covers the text, to show where it is. */}
      {paragraphs.map((paragraph, index) => {
        const size = index === current ? "100%" : 0;
        return (
          <Box
            key={index}
            position="absolute"
            width={size}
            height={size}
            aria-role="text"
            aria-valuetext={
              index === 0 && !hasMoved ? [title, paragraph].filter(Boolean).join(". ") : paragraph
            }
            accessibilityFocused={index === current}
            accessibilityActions={{ focus: () => select(index), dismiss: onDismiss }}
          />
        );
      })}
      <Box aria-hidden={!isScreenReaderEnabled}>
        <Text>{text}</Text>
      </Box>
    </Box>
  );
};
