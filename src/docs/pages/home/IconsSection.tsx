// The home's Goozz Icons block: what the icon set is, in real counts from its data, and a live strip of icons whose
// tint can be switched off or coloured, as the props do it.
import { useState } from "react";
import * as Icons from "@goozz-ui/icons";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CodeBlock } from "../../site/CodeBlock";
import { Link } from "../../site/router";
import { ICON_COUNT } from "./icon-count";

/** The strip on the home: a few icons of each group, with the Goozz extras for games. */
const STRIP = [
  Icons.House, Icons.Heart, Icons.Mail, Icons.Bell, Icons.Search, Icons.Settings, Icons.Calendar, Icons.ShoppingBasket,
  Icons.Sun, Icons.CloudRain, Icons.Sprout, Icons.Teacup, Icons.Coin, Icons.Gem, Icons.Chest, Icons.Trophy,
  Icons.MapPin, Icons.Flag, Icons.RewardStar, Icons.Gamepad2, Icons.Mushroom, Icons.QuestScroll, Icons.SkillNode, Icons.Sparkles,
];

type Look = "palette" | "one" | "line";
/** One colour for every role: the palette's info colour, as `colors` takes it. */
const ONE = { primary: "var(--gz-info)", secondary: "var(--gz-info)", accent: "var(--gz-info)", soft: "var(--gz-info)" };

export function IconsSection() {
  const [look, setLook] = useState<Look>("palette");
  return (
    <section id="icons" className="home-section" aria-labelledby="icons-title">
      <div className="home-use">
        <div className="home-use__copy">
          <p className="home-kit__eyebrow">Goozz Icons</p>
          <h2 id="icons-title" className="home-use__title">{ICON_COUNT} cozy line icons, tinted in your palette.</h2>
          <p className="home-p">
            Original icons drawn on Lucide's grid with lucide-react names and props, so moving over is one import line. A soft tint sits
            under the line by default, in four colour roles that follow your palette or take your own colours. Small details drop out
            below 20 px, and Goozz Spatial paints the same paths in 3D.
          </p>
          <ul className="home-icons__facts">
            <li>Lucide-compatible names and props</li>
            <li>Tint on by default, or <code className="doc-inline">tint={"{false}"}</code></li>
            <li>4 roles: <code className="doc-inline">--gz-icon-primary</code>, secondary, accent, soft</li>
            <li>Details from 20 px (<code className="doc-inline">minSize</code>)</li>
            <li>3D-ready in Goozz Spatial</li>
          </ul>
          <div className="home-cta">
            <Button asChild><Link to="/docs/icons">Browse the icons</Link></Button>
          </div>
        </div>
        <div className="home-use__demo home-icons__demo">
          <div className="doc-stage home-use__stage home-icons__stage">
            <ToggleGroup type="single" value={look} onValueChange={(v) => v && setLook(v as Look)} aria-label="Icon tint">
              <ToggleGroupItem value="palette">Palette</ToggleGroupItem>
              <ToggleGroupItem value="one">One colour</ToggleGroupItem>
              <ToggleGroupItem value="line">Line only</ToggleGroupItem>
            </ToggleGroup>
            <div className="home-icons__grid" role="img" aria-label={`${STRIP.length} Goozz Icons: ${STRIP.map((Icon) => Icon.displayName?.replace(/([a-z])([A-Z0-9])/g, "$1 $2").toLowerCase()).join(", ")}`}>
              {STRIP.map((Icon) => (
                <span key={Icon.displayName}>
                  <Icon size={32} tint={look !== "line"} colors={look === "one" ? ONE : undefined} />
                </span>
              ))}
            </div>
          </div>
          <CodeBlock code={`npm install @goozz-ui/icons\n\n- import { House, Heart } from "lucide-react";\n+ import { House, Heart } from "@goozz-ui/icons";`} />
        </div>
      </div>
    </section>
  );
}
