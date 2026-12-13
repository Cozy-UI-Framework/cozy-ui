var e=`import * as React from "react";
import { SpatialOrderBoard } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Coin, Grain, Sprout } from "@/docs/art";
import { BuffaloFace, CatFace, Gem, Hoe, RabbitFace } from "@/docs/art/game";

/** The board's size in design px, and the camera that frames it as the rule frames a board. */
const BOARD = { width: 600, height: 400 };
const STAGE = fitStage(BOARD.width, BOARD.height);

/** The items, with the 2D order board's art (\`@/docs/art\`). */
const RICE = { id: "rice", name: "Rice seeds", icon: <Grain /> };
const CORN = { id: "corn", name: "Corn", icon: <Sprout /> };
const HOE = { id: "hoe", name: "Iron hoe", icon: <Hoe /> };

type DemoOrder = {
  id: string;
  customer: { name: string; portrait?: unknown };
  items: { id: string; name: string; icon: React.ReactNode; qty: number }[];
  reward: { currencies?: Record<string, number>; items?: { id: string; name: string; icon: React.ReactNode; qty: number }[] };
  endsAt?: number;
  status?: "open" | "delivered" | "expired";
};

/** A batch of orders due in \`minutes\` from now: the first two need what the stock has, the third needs more than it has. */
function batch(minutes: number): DemoOrder[] {
  const ends = Date.now() + minutes * 60_000;
  return [
    { id: "ada", customer: { name: "Ada", portrait: <CatFace /> }, items: [{ ...RICE, qty: 4 }], reward: { currencies: { coin: 120 } }, endsAt: ends + 90_000 },
    { id: "bo", customer: { name: "Bo", portrait: <BuffaloFace /> }, items: [{ ...CORN, qty: 1 }, { ...RICE, qty: 2 }], reward: { currencies: { coin: 60, gem: 1 }, items: [{ ...HOE, qty: 1 }] }, endsAt: ends + 600_000 },
    { id: "cy", customer: { name: "Cy", portrait: <RabbitFace /> }, items: [{ ...HOE, qty: 3 }], reward: { currencies: { gem: 3 } }, endsAt: ends + 1_800_000 },
  ];
}

const START_HAVE: Record<string, number> = { rice: 12, corn: 1, hoe: 0 };

export default function SpatialOrderBoardDemo() {
  const [orders, setOrders] = React.useState<DemoOrder[]>(() => batch(4));
  const [have, setHave] = React.useState<Record<string, number>>(START_HAVE);
  const [refreshAt, setRefreshAt] = React.useState(() => Date.now() + 40_000);
  const [status, setStatus] = React.useState("Deliver an order the stock covers, discard one, or wait for the next batch.");

  const deliver = (order: Pick<DemoOrder, "id" | "customer"> & { items: { id: string; qty: number }[] }) => {
    setHave((stock) => Object.fromEntries(Object.entries(stock).map(([item, n]) => [item, Math.max(0, n - (order.items.find((it) => it.id === item)?.qty ?? 0))])));
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status: "delivered" as const } : o)));
    setStatus(\`Delivered \${order.customer.name}'s order.\`);
  };
  const discard = (order: Pick<DemoOrder, "id" | "customer">) => {
    setOrders((list) => list.filter((o) => o.id !== order.id));
    setStatus(\`Discarded \${order.customer.name}'s order.\`);
  };
  const refresh = () => {
    setOrders(batch(4));
    setRefreshAt(Date.now() + 40_000);
    setStatus("A new batch of orders arrived.");
  };

  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={STAGE.orbit}>
      <GoozzConsole />
      {/* The board on the console's wall, framed by fitStage as a board is: it fills the stage, its notes at the size the row allows. */}
      <SpatialOrderBoard
        id="demo-orders"
        orders={orders}
        have={have}
        currencies={{ coin: { label: "Coins", icon: <Coin /> }, gem: { label: "Gems", icon: <Gem /> } }}
        title="Orders"
        cardSize={180}
        refreshAt={refreshAt}
        onRefresh={refresh}
        onDeliver={deliver}
        onDiscard={discard}
        box={{ x: 0, y: 0, width: BOARD.width, height: BOARD.height }}
        position={STAGE.position}
        scale={STAGE.scale}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};