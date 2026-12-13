import { useId, useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  AGENT_MATERIALS, AGENT_TARGET_LABELS, AGENT_TARGETS, DEFAULT_AGENT_CONFIG, buildAgentPrompt,
  type AgentInstall, type AgentMaterial, type AgentPalette, type AgentProject, type AgentPromptConfig, type AgentTarget,
} from "../agent-prompt";
import { useMaterial } from "./palette";
import { palettes } from "./PaletteButton";
import { Link } from "./router";
import { CodeBlock } from "./CodeBlock";

const MATERIAL_LABELS: Record<AgentMaterial, string> = { plastic: "Plastic", glass: "Liquid Glass", paper: "Paper" };
const INSTALL_LABELS: Record<AgentInstall, string> = { auto: "Let the agent pick", npm: "npm package", shadcn: "shadcn registry", css: "CSS only" };
const isMaterial = (v: string): v is AgentMaterial => (AGENT_MATERIALS as readonly string[]).includes(v);

/**
 * The landing page's "Install it in one prompt": six options, the prompt for them live, one Copy button.
 * The text comes from buildAgentPrompt (src/docs/agent-prompt.ts), the same template the READMEs, llms.txt and the MCP
 * data are generated from. The material starts as the page's own (?material= or the Materials section) until a pick here.
 */
export function AgentPromptConfigurator({ className }: { className?: string }) {
  const id = useId();
  const pageMaterial = useMaterial();
  const [picked, setPicked] = useState<Partial<AgentPromptConfig>>({});
  const config: AgentPromptConfig = {
    ...DEFAULT_AGENT_CONFIG,
    material: isMaterial(pageMaterial) ? pageMaterial : DEFAULT_AGENT_CONFIG.material,
    ...picked,
  };
  const set = <K extends keyof AgentPromptConfig>(key: K) => (value: AgentPromptConfig[K]) => setPicked((p) => ({ ...p, [key]: value }));
  const paletteLabel = config.palette === "auto" ? "Auto (light and dark)" : palettes.find(([key]) => key === config.palette)?.[1].label;
  const prompt = buildAgentPrompt(config);
  const summary = `${AGENT_TARGET_LABELS[config.target]}, ${MATERIAL_LABELS[config.material]}, palette ${config.palette}, ${config.project} project, install ${INSTALL_LABELS[config.install]}, sound ${config.sound}`;

  return (
    <section className={className ? `doc-agent home-agent ${className}` : "doc-agent home-agent"} aria-labelledby={`${id}-title`}>
      <h3 className="doc-agent__title" id={`${id}-title`}>Copy prompt for your AI agent</h3>
      <div className="home-agent__grid">
        <div className="home-agent__field">
          <Label htmlFor={`${id}-target`}>Target</Label>
          <Select value={config.target} onValueChange={(v) => set("target")(v as AgentTarget)}>
            <SelectTrigger id={`${id}-target`}><SelectValue>{AGENT_TARGET_LABELS[config.target]}</SelectValue></SelectTrigger>
            <SelectContent>{AGENT_TARGETS.map((t) => <SelectItem key={t} value={t}>{AGENT_TARGET_LABELS[t]}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="home-agent__field">
          <Label id={`${id}-material`}>Material</Label>
          <ToggleGroup type="single" value={config.material} onValueChange={(v) => v && set("material")(v as AgentMaterial)} aria-labelledby={`${id}-material`} className="home-agent__toggle">
            {AGENT_MATERIALS.map((m) => <ToggleGroupItem key={m} value={m}>{MATERIAL_LABELS[m]}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
        <div className="home-agent__field">
          <Label htmlFor={`${id}-palette`}>Palette</Label>
          <Select value={config.palette} onValueChange={(v) => set("palette")(v as AgentPalette)}>
            <SelectTrigger id={`${id}-palette`}><SelectValue>{paletteLabel}</SelectValue></SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Auto (light and dark)</SelectItem>
              {palettes.map(([key, p]) => <SelectItem key={key} value={key}>{p.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="home-agent__field">
          <Label id={`${id}-project`}>Project</Label>
          <ToggleGroup type="single" value={config.project} onValueChange={(v) => v && set("project")(v as AgentProject)} aria-labelledby={`${id}-project`} className="home-agent__toggle">
            <ToggleGroupItem value="new">New</ToggleGroupItem>
            <ToggleGroupItem value="existing">Existing</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className="home-agent__field">
          <Label htmlFor={`${id}-install`}>Install method</Label>
          <Select value={config.install} onValueChange={(v) => set("install")(v as AgentInstall)}>
            <SelectTrigger id={`${id}-install`}><SelectValue>{INSTALL_LABELS[config.install]}</SelectValue></SelectTrigger>
            <SelectContent>{(Object.keys(INSTALL_LABELS) as AgentInstall[]).map((k) => <SelectItem key={k} value={k}>{INSTALL_LABELS[k]}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="home-agent__field home-agent__field--switch">
          <Switch id={`${id}-sound`} checked={config.sound === "on"} onCheckedChange={(on) => set("sound")(on ? "on" : "off")} />
          <Label htmlFor={`${id}-sound`}>Sound</Label>
        </div>
      </div>
      <CodeBlock code={prompt} title="Install Cozy UI (prompt)" copyLabel="Copy prompt" prose maxHeight={260} />
      <p className="cz-sr-only" role="status">Prompt updated: {summary}</p>
      <p className="home-agent__links">
        <Link to="/docs/mcp">Connect MCP</Link>
        <span aria-hidden="true"> · </span>
        <Link to="/docs/installation">Manual installation</Link>
      </p>
    </section>
  );
}
