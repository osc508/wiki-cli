import React, { useContext } from "react";
import { Text, Box } from "ink";
import { observer } from "mobx-react-lite";

import { Page } from "../../../api.js";
import { StoreContext } from "../../../store.js";
import { useTreeLabel } from "../../../useTreeLabel.js";

export const ResultsList = observer(() => {
  const store = useContext(StoreContext);
  const treeLabel = useTreeLabel();

  if (!store.hasList) return null;

  return (
    <Box flexDirection={"column"} aria-role="listbox" aria-label={treeLabel("Results")}>
      {store.results.map((result, i) => {
        return (
          <ResultCard
            result={result}
            i={i}
            key={result.pageid}
            isSelected={store.selectedIndex === i}
            onFocus={() => store.select(i)}
            onClick={() => {
              store.select(i);
              store.toggleDetails();
            }}
          />
        );
      })}
    </Box>
  );
});

const ResultCard = (props: {
  result: Page;
  i: number;
  isSelected: boolean;
  onFocus: () => void;
  onClick: () => void;
}) => {
  const treeLabel = useTreeLabel();
  return (
    <Box
      height={3}
      aria-role="option"
      aria-label={treeLabel(props.result.title)}
      aria-description={props.result.description}
      aria-state={{ selected: props.isSelected }}
      // The arrow keys bring the user here, and any other key takes them back to the search field.
      accessibilityFocused={props.isSelected}
      accessibilityActions={{ click: props.onClick, focus: props.onFocus }}
    >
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
