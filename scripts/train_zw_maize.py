"""Rainfall model for Zimbabwe provincial maize, compared with the province-mean baseline."""
import json, time, urllib.request
from pathlib import Path
import numpy as np
import pandas as pd

DIR = Path("services/ndvi/datasets/harveststat")
# One approximate point per province (a crude stand-in for the whole area)
POINTS = {
    "Manicaland": (-19.0, 32.4), "Mashonaland Central": (-17.0, 31.2),
    "Mashonaland East": (-18.0, 31.6), "Mashonaland West": (-17.4, 29.8),
    "Masvingo": (-20.3, 31.0), "Matabeleland North": (-18.8, 27.6),
    "Matabeleland South": (-21.0, 29.2), "Midlands": (-19.3, 29.7),
}

def rainfall(lat, lon):
    url = ("https://power.larc.nasa.gov/api/temporal/monthly/point?parameters=PRECTOTCORR"
           f"&community=AG&latitude={lat}&longitude={lon}&start=2000&end=2023&format=JSON")
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)["properties"]["parameter"]["PRECTOTCORR"]

def season_total(monthly, year):
    """October to March total in mm. NASA POWER monthly values are mm/day."""
    total = 0.0
    for y, m, days in [(year-1,10,31),(year-1,11,30),(year-1,12,31),(year,1,31),(year,2,28),(year,3,31)]:
        v = monthly[f"{y}{m:02d}"]
        assert v >= 0, f"missing rainfall for {y}-{m}"
        total += v * days
    return total

def main():
    df = pd.read_csv(DIR / "zw_maize_province.csv")
    rain = {}
    for name, (lat, lon) in POINTS.items():
        rain[name] = rainfall(lat, lon)
        time.sleep(1)
    df["rain_mm"] = [season_total(rain[r.admin_1], r.harvest_year) for r in df.itertuples()]

    errors = {"province_mean": [], "rain_model": []}
    for year in range(2015, 2024):  # train on earlier years only
        past, test = df[df.harvest_year < year], df[df.harvest_year == year]
        means = past.groupby("admin_1")[["kg_ha", "rain_mm"]].mean()
        def features(d):
            x = (d.rain_mm - d.admin_1.map(means.rain_mm)).to_numpy() / 100
            return np.column_stack([np.ones(len(x)), x, x ** 2])
        target = past.kg_ha - past.admin_1.map(means.kg_ha)
        coef = np.linalg.lstsq(features(past), target.to_numpy(), rcond=None)[0]
        base = test.admin_1.map(means.kg_ha).to_numpy()
        pred = np.clip(base + features(test) @ coef, 0, None)
        errors["province_mean"] += list(base - test.kg_ha)
        errors["rain_model"] += list(pred - test.kg_ha)

    result = {k: {"rmse_kg_ha": round(float(np.sqrt(np.mean(np.square(v)))), 1),
                  "mae_kg_ha": round(float(np.mean(np.abs(v))), 1)} for k, v in errors.items()}
    result["test_years"], result["rainfall"] = [2015, 2023], "NASA POWER, Oct-Mar, one point per province"
    df.to_csv(DIR / "zw_maize_with_rain.csv", index=False)
    (DIR / "model_metrics.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()
