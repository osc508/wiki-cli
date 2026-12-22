import React, { useContext } from "react";
import { Box, Text, useInput } from "ink";
import { observer } from "mobx-react-lite";
import open from "open";

import { StoreContext } from "../../../store.js";

export const Details = observer(() => {
  const store = useContext(StoreContext);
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
      <Box borderStyle="double" alignSelf="flex-start">
        <Text bold>{store.article.title}</Text>
      </Box>
      <Box marginTop={1}>
        <Text>{store.article.summary}</Text>
      </Box>
    </Box>
  );
});
