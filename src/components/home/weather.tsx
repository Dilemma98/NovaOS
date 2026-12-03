
import { useCallback, useEffect, useState } from "react";
import { App } from "@capacitor/app";
import WidgetDragHandle from "./widgetDragHandle";
import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  MapPin,
} from "lucide-react";
import { Geolocation } from "@capacitor/geolocation";
import "./weather.css";

type WeatherData = {
  temperature: number;
  weatherCode: number;
  apparentTemperature: number;
  maxTemperature: number;
  minTemperature: number;
};

type LocationData = {
  latitude: number;
  longitude: number;
};

type WeatherResponse = {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
  };
  daily: {
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
};

type GeocodingResponse = {
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
  };
};

function Weather() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [locationName, setLocationName] = useState("Lokalt väder");
  const [error, setError] = useState<string | null>(null);

  const getWeather = useCallback(async () => {
    try {
      setError(null);

      let permission = await Geolocation.checkPermissions();

      if (
        permission.location !== "granted" &&
        permission.coarseLocation !== "granted"
      ) {
        permission = await Geolocation.requestPermissions();
      }

      if (
        permission.location !== "granted" &&
        permission.coarseLocation !== "granted"
      ) {
        throw new Error("Platsåtkomst nekad");
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 600000,
      });

      const { latitude, longitude } = position.coords;

      const location: LocationData = {
        latitude,
        longitude,
      };

      // Fetch weather data
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,apparent_temperature,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`,
      );

      if (!weatherResponse.ok) {
        throw new Error("Could not fetch weather data");
      }

      const data: WeatherResponse = await weatherResponse.json();

      setWeather({
        temperature: data.current.temperature_2m,
        apparentTemperature: data.current.apparent_temperature,
        weatherCode: data.current.weather_code,
        maxTemperature: data.daily.temperature_2m_max[0],
        minTemperature: data.daily.temperature_2m_min[0],
      });

      // Fetch location name separately
      try {
        const locationResponse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${location.latitude}&lon=${location.longitude}&zoom=10&addressdetails=1`,
        );

        if (locationResponse.ok) {
          const locationData: GeocodingResponse = await locationResponse.json();

          const address = locationData.address;

          const place =
            address?.city ||
            address?.town ||
            address?.village ||
            address?.municipality?.replace(" kommun", "") ||
            address?.county;

          if (place) {
            setLocationName(place);
          }
        }
      } catch (locationError) {
        console.warn("Could not fetch location name:", locationError);
      }
    } catch (error) {
      console.error("Weather error:", error);

      setError(
        error instanceof Error ? error.message : "Kunde inte hämta vädret",
      );
    }
  }, []);

  useEffect(() => {
    void getWeather();

    // Refresh weather every 15 minutes
    const interval = window.setInterval(
      () => {
        void getWeather();
      },
      15 * 60 * 1000,
    );

    // Refresh when NovaOS returns to foreground
    const appListener = App.addListener("appStateChange", (state) => {
      if (state.isActive) {
        void getWeather();
      }
    });

    return () => {
      window.clearInterval(interval);
      void appListener.then((listener) => listener.remove());
    };
  }, [getWeather]);

  const getWeatherInfo = (code: number) => {
    if (code === 0) return { icon: Sun, description: "Klart" };
    if (code <= 2) return { icon: CloudSun, description: "Växlande molnighet" };
    if (code === 3) return { icon: Cloud, description: "Mulet" };
    if (code <= 48) return { icon: CloudFog, description: "Dimma" };
    if (code <= 55) return { icon: CloudDrizzle, description: "Duggregn" };
    if (code <= 65) return { icon: CloudRain, description: "Regn" };
    if (code <= 77) return { icon: CloudSnow, description: "Snö" };
    if (code <= 82) return { icon: CloudRain, description: "Regnskurar" };
    if (code <= 86) return { icon: CloudSnow, description: "Snöbyar" };
    if (code >= 95) return { icon: CloudLightning, description: "Åska" };

    return { icon: Cloud, description: "Okänt väder" };
  };

  if (error && !weather) {
    return <p className="weather-error">{error}</p>;
  }

  if (!weather) {
    return <p className="weather-loading">Hämtar väder...</p>;
  }

  const weatherInfo = getWeatherInfo(weather.weatherCode);
  const WeatherIcon = weatherInfo.icon;

  return (
    <section className="weather">
      <WidgetDragHandle />
      <div className="weather-heading">
        <div className="weather-location">
          <MapPin size={15} />
          <span>{locationName}</span>
        </div>

        <span className="weather-live">LIVE</span>
      </div>

      <div className="weather-main">
        <div className="weather-icon">
          <WeatherIcon size={64} strokeWidth={1.4} />
        </div>

        <div className="weather-temperature">
          <h2>{Math.round(weather.temperature)}°</h2>
          <p>{weatherInfo.description}</p>
        </div>
      </div>

      <div className="weather-divider" />

      <div className="weather-details">
        <div>
          <span>Känns som </span>
          <strong>{Math.round(weather.apparentTemperature)}°</strong>
        </div>

        <div>
          <span>Högst </span>
          <strong>{Math.round(weather.maxTemperature)}°</strong>
        </div>

        <div>
          <span>Lägst </span>
          <strong>{Math.round(weather.minTemperature)}°</strong>
        </div>
      </div>
    </section>
  );
}

export default Weather;
