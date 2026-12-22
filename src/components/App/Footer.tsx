import React, { useContext } from "react";
import { Text, Box, useInput } from "ink";
import { observer } from "mobx-react-lite";
import { StoreContext } from "../../store.js";

export const Footer = observer(() => {
  const store = useContext(StoreContext);
  useInput((input, key) => {
    if (!key) return;

    if (key.ctrl && input === "c") {
      store.isCleanUpTime = true;
    }
  });

  let hint;
  if (store.isDetailsOpen) {
    hint = `Press ENTER to open article in browser, ESC or Q to return to search`;
  } else if (store.results.length > 0) {
    hint = `Press ENTER to read article summary`;
  } else {
    hint = ` `;
  }

  return (
    <Box marginY={1}>
      <Text bold color="gray">
        {hint}
      </Text>
    </Box>
  );
});
