# Erode Festival Planner

Pick a date from a mini calendar to see the weather forecast and the festival schedule for that day.

**Live page:** https://kowsikvetrivel.github.io/ex08-festival-weather-planner/

## How it works
1. JavaScript draws the calendar. Only dates with a forecast can be picked (today and the next 15 days).
2. `fetch()` asks the weather API for the chosen date.
3. The JSON reply is read, and the temperature, condition and chance of rain are shown with a short tip.
4. A message is shown if the server or internet connection fails.

## Files
- `index.html`: page content
- `style.css`: styling
- `script.js`: calendar, schedule and weather

Weather data by [Open-Meteo](https://open-meteo.com/), which needs no API key. The festival schedule is sample data.

**Lab record:** [Ex08_Festival_Weather_Planner.pdf](Ex08_Festival_Weather_Planner.pdf)

---
25ITC11 Web Frameworks lab, Experiment 8
