import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { QUEST_STEPS } from "../data/howto";
import { useProgress } from "../progress";

/** The getting-started quest as a checklist: the steps are ticked by the visitor and saved on this device. */
export function QuestChecklist({ children }: { children?: (stepId: string) => React.ReactNode }) {
  const p = useProgress();
  const done = QUEST_STEPS.filter((s) => p.state.steps.includes(s.id)).length;
  return (
    <div className="pl-quest">
      <Progress value={done} max={QUEST_STEPS.length} tone="success" size="sm" aria-label={`Quest steps done: ${done} of ${QUEST_STEPS.length}`} />
      <ol className="pl-quest__list">
        {QUEST_STEPS.map((s, i) => {
          const checked = p.state.steps.includes(s.id);
          return (
            <li key={s.id} id={`step-${s.id}`}><Card className="pl-quest__step" data-done={checked || undefined}>
              <div className="pl-quest__head">
                <Checkbox id={`quest-${s.id}`} checked={checked} onCheckedChange={() => p.step(s.id)} />
                <label htmlFor={`quest-${s.id}`} className="pl-quest__label"><span className="pl-quest__num" aria-hidden>{i + 1}</span> {s.title}</label>
              </div>
              {children?.(s.id)}
            </Card></li>
          );
        })}
      </ol>
    </div>
  );
}
