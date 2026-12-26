import React, { useContext } from "react";
import { Box, Text, useInput } from "ink";
import { observer } from "mobx-react-lite";
import open from "open";

import { StoreContext } from "../../../store.js";
import { useTreeLabel } from "../../../useTreeLabel.js";
import { Summary } from "./Summary.js";

export const Details = observer(() => {
  const store = useContext(StoreContext);
  const treeLabel = useTreeLabel();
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
      <Box marginTop={1}>
        {store.isArticleLoading ? (
          // Keeps the focus until there's something to read.
          <Box
            aria-role="status"
            aria-label={treeLabel("Loading...")}
            accessibilityFocused
            accessibilityActions={{ dismiss: store.toggleDetails }}
          >
            <Text aria-hidden>Loading...</Text>
          </Box>
        ) : (
          <Summary
            title={store.article.title}
            text={store.article.summary}
            onDismiss={store.toggleDetails}
          />
        )}
      </Box>
    </Box>
  );
});
