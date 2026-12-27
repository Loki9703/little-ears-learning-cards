import type { CSSProperties, ReactNode, Ref } from "react";

export const CIRCUIT_LAP_SECONDS = 4.8;

type CircuitVehicle = "car" | "bus" | "ambulance" | "policecar";
export const circuitVehicles: Partial<Record<string, CircuitVehicle>> = {
  小汽车: "car",
  公交车: "bus",
  救护车: "ambulance",
  警车: "policecar",
};

type Props = {
  vehicle: CircuitVehicle | "firetruck";
  children?: ReactNode;
  rootRef?: Ref<HTMLDivElement>;
};

export default function VehicleCircuit({ vehicle, children, rootRef }: Props) {
  const style = {
    "--lap-time": `${CIRCUIT_LAP_SECONDS}s`,
    "--vehicle-image": `url("/illustrations/${vehicle}-turntable.webp")`,
  } as CSSProperties;
  return (
    <div ref={rootRef} className="car-circuit" aria-hidden="true" style={style}>
      <svg className="circuit-road" width="100%" height="100%">
        <ellipse className="road-outer" fill="#989596" stroke="#c6b8ae" strokeWidth="3" />
        <ellipse className="road-inner" fill="#d5e3af" stroke="#ece9cf" strokeWidth="3" />
        <ellipse className="road-centerline" fill="none" stroke="#fff2bb" strokeLinecap="round" />
      </svg>
      {children ?? <svg className="circuit-park" viewBox="0 0 160 68">
        <ellipse cx="50" cy="56" rx="34" ry="5" fill="#becf99" />
        <ellipse cx="116" cy="59" rx="24" ry="3.5" fill="#becf99" />
        <path d="M36 52V31m0 8-7-6" fill="none" stroke="#90755c" strokeWidth="5" strokeLinecap="round" />
        <path d="M22 34c-9-4-7-15-1-19 0-10 11-17 20-12 10-2 18 6 17 14 6 8 0 18-8 19-10 4-20 3-28-2Z" fill="#80ae7c" />
        <path d="M62 55V37" stroke="#957b61" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="62" cy="34" rx="13" ry="15" fill="#a4c68a" />
        <path d="M98 56c-1-7 4-12 10-12 5-9 17-8 20 0 8 0 13 5 12 12-11 3-32 3-42 0Z" fill="#8db77c" />
      </svg>}
      <span className="circuit-car">
        <span className="circuit-car-shadow" />
        <span className="circuit-car-model" />
        {(vehicle === "ambulance" || vehicle === "policecar") && <span className="circuit-lightbar" />}
      </span>
    </div>
  );
}
