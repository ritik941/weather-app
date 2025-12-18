console.log("✅ weather.js loaded");

async function searchCity() {
  const city = document.getElementById("city-input").value.trim();
  if (!city) {
    alert("Please enter a city name!");
    return;
  }

  try {
    const response = await fetch("/get_weather", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city })
    });

    const data = await response.json();
    console.log("🌍 Weather response:", data);

    if (!response.ok) {
      alert(data.error || "City not found!");
      return;
    }

    // 🌍 Rotate + Zoom on city, then show weather
    rotateAndZoomToCity(data.lat, data.lon, () => {
      showWeatherInfo(data);
    });
  } catch (err) {
    console.error("❌ Error fetching weather:", err);
    alert("Something went wrong. Please try again.");
  }
}

// Show weather info
function showWeatherInfo(data) {
  const box = document.getElementById("weather-info");
  box.classList.remove("hidden");

  box.innerHTML = `
    <h2>${data.city}</h2>
    <p>🌡️ Temp: ${data.temp} °C</p>
    <p>💧 Humidity: ${data.humidity}%</p>
    <p>☁️ ${data.description}</p>
  `;

  gsap.fromTo(
    box,
    { opacity: 0, scale: 0.8 },
    { opacity: 1, scale: 1, duration: 1, ease: "power2.out" }
  );
}
