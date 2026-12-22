import React, { useContext } from "react";
import { Text, Box, useIsScreenReaderEnabled } from "ink";
import { observer } from "mobx-react-lite";
import { StoreContext } from "../../../store.js";
import { TextInput } from "./TextInput.js";

export const SearchBar = observer(() => {
  const store = useContext(StoreContext);
  const isScreenReaderEnabled = useIsScreenReaderEnabled();

  return (
    <Box marginY={1}>
      {/* The field has the same name. */}
      <Text bold color="blue" aria-hidden={!isScreenReaderEnabled}>
        {"Keywords: "}
      </Text>
      <TextInput
        label="Keywords"
        // The arrow keys move through the results, so the user's attention is there once there are any.
        isFocused={store.results.length === 0}
        value={store.input}
        onChange={store.updateInputs}
      />
      {/* Takes no space, and is only there for screen readers and agents. */}
      <Box aria-role="status" aria-valuetext={store.status}>
        {isScreenReaderEnabled && <Text>{store.status}</Text>}
      </Box>
    </Box>
  );
});
