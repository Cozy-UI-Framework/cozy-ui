/** Placeholder while a page or example chunk loads (client navigation only; prerendered pages already have the markup). */
export function StageLoading() {
  return (
    <div className="doc-stage__loading" role="status" aria-label="Loading example">
      <span className="gz-skeleton h-12 w-48" />
    </div>
  );
}
