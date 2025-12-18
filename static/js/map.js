window.onload = function() {
  // Initialize Leaflet map
  const map = L.map('map').setView([20, 77], 3);

  // Add tile layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(map);

  let marker;

  // Search city and show weather
  window.searchCity = async function() {
    const city = document.getElementById("city-input").value.trim();
    if (!city) return;

    try {
      const res = await fetch("/get_weather", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "City not found");
        return;
      }

      const { lat, lon, temp, humidity, desc, forecast } = data;

      // Smooth flyTo the city
      map.flyTo([lat, lon], 8, { duration: 2 });

      // Remove previous marker if exists
      if (marker) map.removeLayer(marker);

      // Add marker
      marker = L.marker([lat, lon]).addTo(map);

      // Popup content
      const popupContent = `
        <h3>${data.city}</h3>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:6px;">
          <div>🌡️ Temp: ${temp}°C</div>
          <div>💧 Humidity: ${humidity}%</div>
          <div>☁️ Condition: ${desc}</div>
        </div>
        <button id="show-forecast">See Forecast</button>
      `;

      marker.bindPopup(popupContent).openPopup();

      // Animate popup
      const popupEl = marker.getPopup().getElement();
      if (popupEl) gsap.from(popupEl, { opacity: 0, y: -20, duration: 0.8, ease: "power2.out" });

      // Show forecast on button click
      marker.getPopup().getElement().querySelector("#show-forecast")
        .addEventListener("click", () => showForecast(forecast));

    } catch (err) {
      alert("Error fetching weather: " + err.message);
    }
  };

  // Display forecast in bottom container
  function showForecast(forecast) {
    const container = document.getElementById("forecast");
    container.innerHTML = "<h3>Forecast</h3>";
    forecast.forEach(f => {
      const dt = new Date(f.dt * 1000).toLocaleString();
      container.innerHTML += `
        <div class="forecast-item" style="margin-bottom:8px;">
          <b>${dt}</b><br>
          🌡️ Temp: ${f.main.temp}°C | ☁️ ${f.weather[0].description} | 💧 Humidity: ${f.main.humidity}% | 🌬️ Wind: ${f.wind.speed} m/s
        </div>
      `;
    });
    container.style.display = "block";

    gsap.fromTo(container, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1 });
    gsap.to(window, { scrollTo: "#forecast", duration: 1 });
  }
};
