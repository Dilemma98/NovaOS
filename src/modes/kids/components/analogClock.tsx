import { useEffect, useState } from "react";
import "./analogClock.css";

type Props = {
  size?: number | string;
};

export default function AnalogClock({ size = 240 }: Props) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    // Kort intervall så att sekundvisaren inte hamnar efter
    const id = window.setInterval(() => setNow(new Date()), 200);
    return () => window.clearInterval(id);
  }, []);

  const s = now.getSeconds();
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;

  const hand = (name: string, angle: number, length: number) => (
    <line
      className={`clock__hand clock__hand--${name}`}
      x1="100"
      y1="112"
      x2="100"
      y2={100 - length}
      transform={`rotate(${angle} 100 100)`}
    />
  );

  return (
    <svg
      className="kidsClock"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={`Klockan är ${now.toLocaleTimeString("sv-SE", {
        hour: "2-digit",
        minute: "2-digit",
      })}`}
    >
      <circle cx="100" cy="100" r="96" className="clock__face" />

      {Array.from({ length: 60 }, (_, i) => (
        <line
          key={i}
          x1="100"
          y1="10"
          x2="100"
          y2={i % 5 === 0 ? 20 : 14}
          className={i % 5 === 0 ? "clock__tick clock__tick--hour" : "clock__tick"}
          transform={`rotate(${i * 6} 100 100)`}
        />
      ))}

      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) * Math.PI) / 6;
        return (
          <text
            key={i}
            x={100 + 66 * Math.sin(a)}
            y={100 - 66 * Math.cos(a)}
            className="clock__number"
          >
            {i + 1}
          </text>
        );
      })}

      {hand("hour", h * 30, 46)}
      {hand("minute", m * 6, 70)}
      {hand("second", s * 6, 78)}
      <circle cx="100" cy="100" r="5" className="clock__pin" />
    </svg>
  );
}