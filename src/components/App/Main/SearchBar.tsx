import React, { useContext } from "react";
import { Text, Box } from "ink";
import { observer } from "mobx-react-lite";
import { StoreContext } from "../../../store.js";
import { TextInput } from "./TextInput.js";

export const SearchBar = observer(() => {
  const store = useContext(StoreContext);

  return (
    <Box marginY={1}>
      <Text bold color="blue">
        {"Keywords: "}
      </Text>
      <TextInput value={store.input} onChange={store.updateInputs} />
    </Box>
  );
});
