import { useEffect, useState } from "react";
import { animate } from "motion/react";

export default function CountUp({ to, duration = 0.9, format }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration, ease: [0.2, 0.7, 0.2, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [to, duration]);
  return <>{format ? format(v) : v}</>;
}
