import React, { useContext } from "react";
import { Box, Text, useInput, useIsScreenReaderEnabled } from "ink";
import { observer } from "mobx-react-lite";
import open from "open";

import { StoreContext } from "../../../store.js";
import { useTreeLabel } from "../../../useTreeLabel.js";

export const Details = observer(() => {
  const store = useContext(StoreContext);
  const treeLabel = useTreeLabel();
  const isScreenReaderEnabled = useIsScreenReaderEnabled();
  useInput((input, key) => {
    if (!key) return;

    if (key.return) {
      open(store.selectedURL);
    } else if (key.escape) {
      store.toggleDetails();
    }

    if (input === "q") {
      store.toggleDetails();
    }
  });

  return (
    <Box flexDirection="column" marginY={1}>
      <Box borderStyle="double" alignSelf="flex-start" aria-role="heading" aria-level={1}>
        <Text bold>{store.article.title}</Text>
      </Box>
      <Box
        marginTop={1}
        aria-role="document"
        aria-label={treeLabel(store.article.title)}
        aria-valuetext={store.article.summary}
        aria-live="polite"
        accessibilityFocused
        accessibilityActions={{ dismiss: store.toggleDetails }}
      >
        {/* The value has the whole text, also when it's too long for the screen. Ink's own screen
            reader mode prints this instead. */}
        <Box aria-hidden={!isScreenReaderEnabled}>
          <Text>{store.article.summary}</Text>
        </Box>
      </Box>
    </Box>
  );
});
