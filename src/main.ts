import { findPlace, getForecast, type Forecast, type Place, type Unit } from "./api";
import "./style.css";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

let unit: Unit = load("unit") === "fahrenheit" ? "fahrenheit" : "celsius";
let place: Place | null = null;
let request = new AbortController();

function load(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
}

/** Maps WMO weather codes to a label, icon and background theme. */
function describe(code: number, isDay = true) {
  const [label, icon, sky] =
    code === 0 ? ["Clear", isDay ? "☀️" : "🌙", "clear"] :
    code <= 2 ? ["Partly cloudy", isDay ? "⛅" : "☁️", "clear"] :
    code === 3 ? ["Overcast", "☁️", "cloud"] :
    code <= 48 ? ["Fog", "🌫️", "cloud"] :
    code <= 67 ? ["Rain", "🌧️", "rain"] :
    code <= 77 ? ["Snow", "🌨️", "cloud"] :
    code <= 82 ? ["Rain showers", "🌦️", "rain"] :
    code <= 86 ? ["Snow showers", "🌨️", "cloud"] :
    ["Thunderstorm", "⛈️", "rain"];
  return { label, icon, sky: isDay ? sky : "night" };
}

const deg = (n: number) => `${Math.round(n)}°`;

function render(p: Place, { current: c, daily: d }: Forecast): void {
  const now = describe(c.weather_code, c.is_day === 1);
  document.body.dataset.sky = now.sky;
  $("place").textContent = [p.name, p.country].filter(Boolean).join(", ");
  $("temp").textContent = deg(c.temperature_2m);
  $("icon").textContent = now.icon;
  $("summary").textContent = now.label;
  $("feels").textContent = deg(c.apparent_temperature);
  $("humidity").textContent = `${c.relative_humidity_2m}%`;
  $("wind").textContent = `${Math.round(c.wind_speed_10m)} ${unit === "celsius" ? "km/h" : "mph"}`;

  // Shared scale so each day's bar is comparable.
  const lows = d.temperature_2m_min.slice(1);
  const highs = d.temperature_2m_max.slice(1);
  const min = Math.min(...lows);
  const span = Math.max(...highs) - min || 1;

  $("days").replaceChildren(...d.time.slice(1).map((date, i) => {
    const day = describe(d.weather_code[i + 1]);
    const rain = d.precipitation_probability_max[i + 1];
    const li = document.createElement("li");
    const cell = (text: string, className = "") => {
      const el = document.createElement("span");
      el.textContent = text;
      el.className = className;
      li.append(el);
      return el;
    };
    const name = cell(new Date(`${date}T12:00`).toLocaleDateString("en", { weekday: "short" }), "name");
    if (rain != null) {
      const small = document.createElement("small");
      small.textContent = `${rain}% rain`;
      name.append(small);
    }
    const icon = cell(day.icon);
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", day.label);
    cell(deg(lows[i]));
    const bar = cell("", "bar");
    bar.style.setProperty("--from", `${((lows[i] - min) / span) * 100}%`);
    bar.style.setProperty("--to", `${100 - ((highs[i] - min) / span) * 100}%`);
    cell(deg(highs[i]));
    return li;
  }));
}

function setStatus(message: string, loading = false): void {
  const el = $("status");
  el.textContent = message;
  el.hidden = !message;
  el.classList.toggle("loading", loading);
}

async function show(getPlace: (signal: AbortSignal) => Promise<Place> | Place): Promise<void> {
  request.abort(); // cancel any older request
  request = new AbortController();
  const { signal } = request;
  setStatus("");
  $("home").hidden = true;
  $("result").hidden = true;
  $("skeleton").hidden = false;
  try {
    const next = await getPlace(signal);
    const forecast = await getForecast(next, unit, signal);
    if (signal.aborted) return;
    place = next;
    render(next, forecast);
    save("place", JSON.stringify(next));
    $("skeleton").hidden = true;
    $("result").hidden = false;
  } catch (err) {
    if (signal.aborted) return;
    $("skeleton").hidden = true;
    $("result").hidden = true;
    $("home").hidden = false;
    setStatus(
      err instanceof TypeError ? "Couldn’t connect. Check your internet and try again." : (err as Error).message,
    );
  }
}

function labelUnit(): void {
  const btn = $("unit");
  btn.textContent = unit === "celsius" ? "°C" : "°F";
  btn.title = unit === "celsius" ? "Switch to °F" : "Switch to °C";
  btn.setAttribute("aria-label", btn.title);
}

$("search").addEventListener("submit", (e) => {
  e.preventDefault();
  const query = $<HTMLInputElement>("city").value.trim();
  if (query) void show((signal) => findPlace(query, signal));
});

$("locate").addEventListener("click", () => {
  if (!navigator.geolocation) {
    setStatus("This browser can’t share location. Search for a city instead.");
    return;
  }
  setStatus("Finding your location…", true);
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => void show(() => ({
      name: "Your location", latitude: coords.latitude, longitude: coords.longitude,
    })),
    () => setStatus("Couldn’t get your location. Search for a city instead."),
    { timeout: 10000 },
  );
});

$("unit").addEventListener("click", () => {
  unit = unit === "celsius" ? "fahrenheit" : "celsius";
  save("unit", unit);
  labelUnit();
  const current = place;
  if (current) void show(() => current);
});

document.querySelectorAll<HTMLButtonElement>(".quick-cities button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const city = btn.dataset.city;
    if (!city) return;
    $<HTMLInputElement>("city").value = city;
    void show((signal) => findPlace(city, signal));
  });
});

labelUnit();
try {
  const saved = load("place");
  if (saved) {
    const last = JSON.parse(saved) as Place;
    $("home").hidden = true;
    void show(() => last);
  }
} catch { /* ignore a corrupted saved city */ }
