// Festival location: Erode, Tamil Nadu
const LATITUDE = 11.341;
const LONGITUDE = 77.7172;
const FORECAST_DAYS = 16; // the API gives today and the next 15 days

const WEEKDAY_EVENTS = ["5:00 PM - Opening lamp and prayer", "6:00 PM - Folk dance", "7:30 PM - Food stalls and music"];
const WEEKEND_EVENTS = ["10:00 AM - Craft fair", "4:00 PM - Children's games", "6:00 PM - Procession", "8:00 PM - Music concert"];

const weatherBox = document.getElementById("weatherBox");
const scheduleBox = document.getElementById("scheduleBox");

const today = new Date();
today.setHours(0, 0, 0, 0);
const lastDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + FORECAST_DAYS - 1);

let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = "";

// Turn a Date into text like 2026-12-25, which is what the API needs
function toText(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

// ---------- Mini calendar ----------
function drawCalendar() {
  const year = shownMonth.getFullYear();
  const month = shownMonth.getMonth();
  const daysBox = document.getElementById("days");
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  document.getElementById("monthName").textContent =
    shownMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  document.getElementById("prev").disabled = shownMonth <= today;
  document.getElementById("next").disabled = new Date(year, month + 1, 1) > lastDay;

  daysBox.innerHTML = "";
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const button = document.createElement("button");
    button.textContent = day;
    button.setAttribute("aria-label", date.toLocaleDateString("en-IN", { dateStyle: "full" }));
    button.disabled = date < today || date > lastDay;
    if (day === 1) button.style.gridColumnStart = date.getDay() + 1; // start under the right weekday
    if (toText(date) === selectedDate) button.className = "selected";
    button.addEventListener("click", function () { selectDate(date); });
    daysBox.appendChild(button);
  }
}

function changeMonth(step) {
  shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + step, 1);
  drawCalendar();
}

function selectDate(date) {
  selectedDate = toText(date);
  drawCalendar();
  showSchedule(date);
  getWeather(selectedDate);
}

// ---------- Schedule ----------
function showSchedule(date) {
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  const events = isWeekend ? WEEKEND_EVENTS : WEEKDAY_EVENTS;
  scheduleBox.innerHTML = "<ul><li>" + events.join("</li><li>") + "</li></ul>";
}

// ---------- Weather ----------
// The API describes the weather with a number (WMO weather code)
function describe(code) {
  if (code === 0) return "Clear sky";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Cloudy";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorm";
}

function giveAdvice(code, rain, maxTemp) {
  if (code >= 95) return "Thunderstorm expected. Plan indoor events.";
  if (rain >= 50) return "Rain is likely. Bring an umbrella and keep tents ready.";
  if (maxTemp >= 35) return "It will be hot. Carry water and stay in the shade.";
  return "Good weather for the festival.";
}

async function getWeather(dateText) {
  const url = "https://api.open-meteo.com/v1/forecast?latitude=" + LATITUDE + "&longitude=" + LONGITUDE +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
    "&timezone=Asia%2FKolkata&start_date=" + dateText + "&end_date=" + dateText;

  weatherBox.textContent = "Loading...";
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    if (dateText !== selectedDate) return; // the user has already picked another date

    const code = data.daily.weather_code[0];
    const maxTemp = data.daily.temperature_2m_max[0];
    const minTemp = data.daily.temperature_2m_min[0];
    const rain = data.daily.precipitation_probability_max[0];
    if (code === null || maxTemp === null) throw new Error("No forecast for this date");

    weatherBox.innerHTML =
      "<div>" + dateText.split("-").reverse().join("-") + "</div>" +
      "<div class='temp'>" + maxTemp + "°C</div>" +
      "<div>" + describe(code) + ", lowest " + minTemp + "°C</div>" +
      "<div>Chance of rain: " + (rain === null ? "not available" : rain + "%") + "</div>" +
      "<p class='advice'>" + giveAdvice(code, rain, maxTemp) + "</p>";
  } catch (error) {
    if (dateText !== selectedDate) return;
    console.error(error);
    weatherBox.innerHTML = "<span class='error'>Could not get the weather. Check your internet and try again.</span>";
  }
}

document.getElementById("prev").addEventListener("click", function () { changeMonth(-1); });
document.getElementById("next").addEventListener("click", function () { changeMonth(1); });
drawCalendar();
