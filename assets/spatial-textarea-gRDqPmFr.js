var e=`// SpatialTextarea: textarea.gz-input in 3D, a SpatialField that wraps its lines and is 96px tall at the least.
import { SpatialField, type SpatialFieldProps } from "../field";

export type SpatialTextareaProps = Omit<SpatialFieldProps, "multiline" | "masked">;

/**
 * 3D textarea, a field of several lines: press in it and type, drag to select, double click for a word. The
 * text wraps inside the field, Up and Down move the caret by its lines, and a wheel scrolls it when it is full.
 */
function SpatialTextarea(props: SpatialTextareaProps) {
  return <SpatialField {...props} multiline />;
}

export { SpatialTextarea };
`;export{e as default};