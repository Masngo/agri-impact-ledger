"""Prepare Zimbabwe provincial maize data (HarvestStat Africa) and score simple baselines."""
import argparse, hashlib, json
from pathlib import Path
import pandas as pd

p = argparse.ArgumentParser()
p.add_argument("csv")
p.add_argument("--outdir", default="services/ndvi/datasets/harveststat")
args = p.parse_args()

df = pd.read_csv(args.csv, low_memory=False)
# "All (PS)" only: sector rows would double count. 1994 is dropped because its
# "All" total is smaller than the communal sector alone.
z = df[(df.country == "Zimbabwe") & (df["product"] == "Maize")
       & (df.crop_production_system == "All (PS)") & (df.harvest_year >= 2001)]
z = z[["admin_1", "harvest_year", "area", "production", "yield"]].sort_values(["admin_1", "harvest_year"])
assert len(z) and not z.duplicated(["admin_1", "harvest_year"]).any()
z["kg_ha"] = z["yield"] * 1000

test_years = sorted(y for y in z.harvest_year.unique() if y >= 2015)
rows = []
for year in test_years:  # only earlier years are used for each prediction
    past = z[z.harvest_year < year]
    mean = past.groupby("admin_1")["kg_ha"].mean()
    last = past.groupby("admin_1")["kg_ha"].last()
    for r in z[z.harvest_year == year].itertuples():
        rows.append((r.kg_ha, mean[r.admin_1], last[r.admin_1]))
res = pd.DataFrame(rows, columns=["actual", "province_mean", "last_year"])

def score(col):
    e = res[col] - res.actual
    return {"rmse_kg_ha": round(float((e ** 2).mean() ** 0.5), 1), "mae_kg_ha": round(float(e.abs().mean()), 1)}

metrics = {
    "source": "HarvestStat Africa",
    "source_sha256": hashlib.sha256(Path(args.csv).read_bytes()).hexdigest(),
    "level": "province", "rows": len(z),
    "years": [int(z.harvest_year.min()), int(z.harvest_year.max())],
    "test_years": [int(test_years[0]), int(test_years[-1])], "test_rows": len(res),
    "baselines": {c: score(c) for c in ["province_mean", "last_year"]},
}
out = Path(args.outdir); out.mkdir(parents=True, exist_ok=True)
z.to_csv(out / "zw_maize_province.csv", index=False)
(out / "baseline_metrics.json").write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")
print(json.dumps(metrics, indent=2))
