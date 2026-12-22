import React, { useContext } from "react";
import { Text, Box } from "ink";
import { observer } from "mobx-react-lite";

import { Page } from "../../../api.js";
import { StoreContext } from "../../../store.js";

export const ResultsList = observer(() => {
  const store = useContext(StoreContext);

  return (
    <Box flexDirection={"column"}>
      {store.results.map((result, i) => {
        return <ResultCard result={result} i={i} key={i} isSelected={store.selectedIndex === i} />;
      })}
    </Box>
  );
});

const ResultCard = (props: { result: Page; i: number; isSelected: boolean }) => {
  return (
    <Box height={3}>
      <Box width={4} flexShrink={0}>
        {props.isSelected ? (
          <Text bold color="green">
            {">> "}
          </Text>
        ) : (
          <Text bold color="green">
            {props.i + 1}.{" "}
          </Text>
        )}
      </Box>
      <Box flexDirection="column">
        {props.isSelected ? (
          <Text bold color="white" backgroundColor="green">
            {props.result.title}{" "}
          </Text>
        ) : (
          <Text bold color="green">
            {props.result.title}{" "}
          </Text>
        )}
        <Text>{props.result.description} </Text>
      </Box>
    </Box>
  );
};
