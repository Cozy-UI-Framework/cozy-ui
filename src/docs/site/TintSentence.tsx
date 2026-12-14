import { Fragment } from "react";
import { TINT_DEFAULT_SENTENCE } from "@goozz-ui/icons";

/** The icon tint default, word for word (packages/goozz-ui-icons/src/roles.ts), with its `code` spans rendered. A page that describes
 *  the icons says it with this, so the sentence has one source and tests/icons-tint-default.test.mjs finds it in the Markdown twin. */
export function TintSentence() {
  return <>{TINT_DEFAULT_SENTENCE.split("`").map((part, i) => (i % 2 ? <code key={i} className="doc-inline">{part}</code> : <Fragment key={i}>{part}</Fragment>))}</>;
}
