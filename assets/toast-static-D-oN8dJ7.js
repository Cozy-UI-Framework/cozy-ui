var e=`import { CloudRain, Info, Rice } from "@goozz-ui/icons";

// The same gz-toast skin, rendered in place (handy for screenshots and empty states).
export default function ToastStatic() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="gz-toast gz-toast--success w-full">
        <span className="gz-toast__icon"><Rice color="var(--gz-success)" /></span>
        <div className="grid"><span className="gz-toast__title">Rice harvested</span><span className="gz-toast__description">+120 coins, +8 XP</span></div>
      </div>
      <div className="gz-toast gz-toast--warning w-full">
        <span className="gz-toast__icon"><CloudRain color="var(--gz-info)" /></span>
        <div className="grid"><span className="gz-toast__title">Rain is coming</span><span className="gz-toast__description">Bring the drying rice in.</span></div>
      </div>
      <div className="gz-toast w-full">
        <span className="gz-toast__icon"><Info color="var(--gz-outline)" /></span>
        <div className="grid"><span className="gz-toast__title">A neighbour dropped by</span><span className="gz-toast__description">They left a basket of sweet potatoes.</span></div>
      </div>
    </div>
  );
}
`;export{e as default};