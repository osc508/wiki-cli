import React from "react";
import { Text, Box } from "ink";
import Gradient from "ink-gradient";
import BigText from "ink-big-text";

export const Help = () => {
  return (
    <Box flexDirection="column" alignItems="center" width={54}>
      <Gradient name="pastel">
        <BigText text="wiki cli" />
      </Gradient>
      <Box>
        <Text bold color="blue">
          v0.0.4
        </Text>
      </Box>
      <Box margin={1}>
        <Text bold>Just type what you wanna look up! :)</Text>
      </Box>
    </Box>
  );
};
