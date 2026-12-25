import React, { useContext } from "react";
import { Text, Box, useInput, useIsScreenReaderEnabled } from "ink";
import { observer } from "mobx-react-lite";
import open from "open";
import { StoreContext } from "../../store.js";
import { useTreeLabel } from "../../useTreeLabel.js";

const style = { bold: true, color: "gray" };

export const Footer = observer(() => {
  const store = useContext(StoreContext);
  const treeLabel = useTreeLabel();
  const isScreenReaderEnabled = useIsScreenReaderEnabled();
  useInput((input, key) => {
    if (!key) return;

    if (key.ctrl && input === "c") {
      store.isCleanUpTime = true;
    }
  });

  if (store.isDetailsOpen) {
    return (
      <Box marginY={1} flexWrap="wrap">
        {/* The buttons say what they do. */}
        <Text {...style} aria-hidden={!isScreenReaderEnabled}>
          {"Press "}
        </Text>
        <Box
          aria-role="button"
          aria-label={treeLabel("Open article in browser")}
          accessibilityActions={{ click: () => void open(store.selectedURL) }}
        >
          <Text {...style}>ENTER to open article in browser</Text>
        </Box>
        <Text {...style} aria-hidden={!isScreenReaderEnabled}>
          {", "}
        </Text>
        <Box
          aria-role="button"
          aria-label={treeLabel("Return to search")}
          accessibilityActions={{ click: store.toggleDetails }}
        >
          <Text {...style}>ESC or Q to return to search</Text>
        </Box>
      </Box>
    );
  }

  let hint;
  if (store.hasList) {
    hint =
      store.selectedIndex >= 0
        ? `Press ENTER to read article summary`
        : `Press UP or DOWN to choose an article`;
  } else {
    hint = ` `;
  }

  return (
    <Box marginY={1}>
      <Text {...style}>{hint}</Text>
    </Box>
  );
});
