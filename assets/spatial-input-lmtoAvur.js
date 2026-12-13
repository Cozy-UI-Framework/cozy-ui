var e=`// SpatialInput: the .gz-input of the kit on one line in 3D, a SpatialField that does not wrap. Its text scrolls
// along the line to keep the caret in view, as an input does.
import { SpatialField, type SpatialFieldProps } from "../field";

export type SpatialInputProps = Omit<SpatialFieldProps, "multiline">;

/**
 * 3D input, a field of one line: press in it and type, drag to select, double click for a word. Tab reaches
 * it and a screen reader reads it as a text field. Tactile plastic or Liquid Glass.
 */
function SpatialInput(props: SpatialInputProps) {
  return <SpatialField {...props} />;
}

export { SpatialInput };
`;export{e as default};