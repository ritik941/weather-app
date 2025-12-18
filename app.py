from flask import Flask, render_template, request, jsonify
import requests
app = Flask(__name__)

API_KEY = "a41086e2d2641be4ca3a55359d5012a3"

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/get_weather", methods=["POST"])
def get_weather():
    data = request.get_json()
    city = data.get("city", "").strip()
    if not city:
        return jsonify({"error": "City is empty"}), 400

    url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}&units=metric"
    r = requests.get(url)
    if r.status_code != 200:
        return jsonify({"error": "City not found"}), 404

    weather = r.json()
    lat = weather["coord"]["lat"]
    lon = weather["coord"]["lon"]

    # 15-day forecast (OneCall 3.0 API)
    forecast_url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={API_KEY}&units=metric"
    forecast_resp = requests.get(forecast_url).json()

    return jsonify({
        "city": weather["name"],
        "lat": lat,
        "lon": lon,
        "temp": weather["main"]["temp"],
        "humidity": weather["main"]["humidity"],
        "desc": weather["weather"][0]["description"],
        "forecast": forecast_resp.get("list", [])[:15]  # next 15 entries (~15 x 3-hour)
    })

if __name__ == "__main__":
    app.run(debug=True)
