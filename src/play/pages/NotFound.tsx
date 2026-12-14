import { PlayLink } from "../router";

export function NotFound() {
  return (
    <div className="pl-page">
      <h1 className="pl-h1">Nothing here</h1>
      <p className="pl-lead">That page is not in the store. <PlayLink to="/">Back to the store home</PlayLink>.</p>
    </div>
  );
}
