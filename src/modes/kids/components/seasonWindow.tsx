import { useEffect, useState, type CSSProperties } from "react";
import { Geolocation } from "@capacitor/geolocation";
import "./seasonWindow.css";

type Weather = "clear" | "partly" | "cloudy" | "fog" | "rain" | "snow" | "thunder";
type Season = "winter" | "spring" | "summer" | "autumn";

type Props = {
  // Sätt för att testa, t.ex. <SeasonWindow weather="snow" season="winter" />
  weather?: Weather;
  season?: Season;
  night?: boolean;
};

// Open-Meteo använder WMO:s väderkoder
function toWeather(code: number): Weather {
  if (code >= 95) return "thunder";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 51) return "rain";
  if (code >= 45) return "fog";
  if (code === 3) return "cloudy";
  if (code === 2) return "partly";
  return "clear";
}

function currentSeason(): Season {
  const month = new Date().getMonth(); // 0 = januari
  if (month === 11 || month < 2) return "winter";
  if (month < 5) return "spring";
  if (month < 8) return "summer";
  return "autumn";
}

const labels: Record<Weather, string> = {
  clear: "klart",
  partly: "lite molnigt",
  cloudy: "molnigt",
  fog: "dimma",
  rain: "regn",
  snow: "snö",
  thunder: "åska",
};

export default function SeasonWindow(props: Props) {
  const [live, setLive] = useState<{ weather: Weather; night: boolean }>({
    weather: "partly",
    night: false,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const { coords } = await Geolocation.getCurrentPosition();
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=weather_code,is_day`,
        );
        if (!res.ok) throw new Error(`Väder: ${res.status}`);
        const { current } = await res.json();
        setLive({ weather: toWeather(current.weather_code), night: current.is_day === 0 });
      } catch (error) {
        console.error("Kunde inte hämta vädret:", error);
      }
    };

    void load();
    const id = window.setInterval(() => void load(), 15 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  const weather = props.weather ?? live.weather;
  const night = props.night ?? live.night;
  const season = props.season ?? currentSeason();
  const falling = weather === "snow" ? "snow" : weather === "rain" || weather === "thunder" ? "rain" : null;

  return (
    <div
      className={`window window--${season} window--${weather} ${night ? "window--night" : ""}`}
      role="img"
      aria-label={`Fönster: ${labels[weather]}`}
    >
      <div className="window__orb" />
      <div className="window__cloud window__cloud--1" />
      <div className="window__cloud window__cloud--2" />
      <div className="window__ground" />
      <div className="window__tree">
        <div className="window__crown" />
      </div>

      {falling &&
        Array.from({ length: 30 }, (_, i) => (
          <span
            key={`${falling}-${i}`}
            className={`window__${falling}`}
            style={
              {
                left: `${(i * 37) % 100}%`,
                animationDelay: `-${(i * 0.43) % 5}s`,
              } as CSSProperties
            }
          />
        ))}

      <div className="window__frame" />
    </div>
  );
}