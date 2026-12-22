import React, { useContext, useEffect } from "react";
import { Box, Text, useApp } from "ink";
import { observer } from "mobx-react-lite";

import { StoreContext } from "../../store.js";
import { Footer } from "./Footer.js";
import { Main } from "./Main/index.js";
import { Details } from "./Details/index.js";

export const App = observer((props: { keywords: string; hl: string }) => {
  const store = useContext(StoreContext);
  useEffect(() => {
    store.lang = props.hl;
  }, []);
  // Leaves once the goodbye is on screen.
  const { exit } = useApp();
  useEffect(() => {
    if (store.isCleanUpTime) exit();
  }, [store.isCleanUpTime]);

  if (store.isCleanUpTime) {
    return (
      <Box marginY={1}>
        <Text>Have a nice day! :D</Text>
      </Box>
    );
  } else {
    return (
      <Box flexDirection={"column"}>
        {!store.isDetailsOpen ? <Main /> : <Details />}
        <Footer />
      </Box>
    );
  }
});
