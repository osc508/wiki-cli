import React, { useContext } from "react";
import { Box, useInput } from "ink";
import { StoreContext } from "../../../store.js";
import { ResultsList } from "../Main/ResultsList.js";
import { SearchBar } from "../Main/SearchBar.js";

export const Main = () => {
  const store = useContext(StoreContext);
  useInput((_, key) => {
    if (!key) return;

    if (key.upArrow) {
      store.selectPrev();
    } else if (key.downArrow) {
      store.selectNext();
    } else if (key.return) {
      store.toggleDetails();
    } else if (key.escape) {
      store.escape();
    }
  });

  return (
    <Box flexDirection={"column"}>
      <SearchBar />
      <ResultsList />
    </Box>
  );
};
