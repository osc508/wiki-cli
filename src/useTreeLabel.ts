import { useIsScreenReaderEnabled } from "ink";

/**
 * Labels for the tree that terminals get. With INK_SCREEN_READER=true, Ink prints an element's label
 * instead of what's in it, so there are none then.
 */
export const useTreeLabel = () => {
  const isScreenReaderEnabled = useIsScreenReaderEnabled();
  return (label: string) => (isScreenReaderEnabled ? undefined : label);
};
