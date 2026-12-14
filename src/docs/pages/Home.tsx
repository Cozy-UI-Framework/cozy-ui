// The docs home: hero, materials (switched live), uses (app, game, 3D, AR/VR), Goozz Icons, install, proof, FAQ.
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TooltipProvider } from "@/components/ui/tooltip";
import { REGISTRY_NAMESPACE } from "../content";
import { AgentPromptConfigurator } from "../site/AgentPromptConfigurator";
import { BrandCta } from "../site/BrandCta";
import { CodeBlock } from "../site/CodeBlock";
import { CommunityQuest } from "../site/CommunityQuest";
import { faq } from "./home/faq";
import { Hero } from "./home/Hero";
import { IconsSection } from "./home/IconsSection";
import { MaterialsSection } from "./home/MaterialsSection";
import { UsesSection } from "./home/UseSections";

export { faq };

export function Home() {
  return (
    <TooltipProvider>
      <div className="home">
        <Hero />
        <MaterialsSection />
        <UsesSection />
        <IconsSection />

        <section className="home-install-band" id="install-with-ai" aria-labelledby="install-title">
          <h2 id="install-title" className="home-h2">Install it in one prompt.</h2>
          <p className="home-p">Paste this into Claude Code, Cursor or Copilot. Your agent picks npm, the shadcn registry or plain CSS, wires the imports and checks the build. Prefer doing it yourself? It is one command.</p>
          <AgentPromptConfigurator className="home-install" />
          <CodeBlock className="home-install" code={`npm install @goozz-ui/ui\n# or copy the source with the shadcn CLI\nnpx shadcn@latest add ${REGISTRY_NAMESPACE}/goozz-theme ${REGISTRY_NAMESPACE}/button`} />
        </section>

        <CommunityQuest />

        <section className="home-faq" aria-labelledby="faq">
          <h2 id="faq" className="home-h2">Questions</h2>
          <Accordion type="multiple" defaultValue={["q0"]}>
            {faq.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
        <BrandCta />
      </div>
    </TooltipProvider>
  );
}
