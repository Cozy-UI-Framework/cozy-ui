import { NPM_URL, SITE, VERSION } from "../content";
import { BrandCta } from "./BrandCta";
import { Link } from "./router";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p className="m-0">
          Built with shadcn/ui, Radix UI and Tailwind CSS. Source on <a href={SITE.repo} rel="noopener">GitHub</a>, released under the{" "}
          <a href={`${SITE.repo}/blob/main/LICENSE`} rel="noopener">MIT license</a>. Current release:{" "}
          <a href={NPM_URL} rel="noopener">v{VERSION}</a>.
        </p>
        <p className="m-0"><Link to="/docs/installation">Install</Link> · <Link to="/docs/components/button">Components</Link> · <Link to="/docs/spatial">3D / VR / AR</Link> · <Link to="/made-with-goozz">Made with Goozz</Link> · <Link to="/playground">Playground</Link> · <a href="https://github.com/goozz-ui/awesome-goozz-ui" rel="noopener">Awesome</a> · <a href={`${SITE.url}/llms.txt`}>llms.txt</a> · <BrandCta compact /></p>
      </div>
    </footer>
  );
}
