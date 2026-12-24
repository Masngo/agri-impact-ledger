"""Build shields.io endpoint JSON for Maize ZW metrics."""
import argparse, json
from pathlib import Path

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--metrics", default="services/ndvi/eval/metrics.json")
    p.add_argument("--out", default="docs/metrics-badge.json")
    args = p.parse_args()

    data = json.loads(Path(args.metrics).read_text(encoding="utf-8"))
    rmse = data.get("spatial_cv", {}).get("lgb_rmse_kg_ha")
    mode = data.get("dataset_mode", "synthetic_fallback")
    msg = f"{rmse:.0f} kg/ha ({mode})" if isinstance(rmse, (int, float)) else "pending"
    color = "1565c0" if rmse is not None else "9e9e9e"

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({
        "schemaVersion": 1,
        "label": "Maize ZW RMSE",
        "message": msg,
        "color": color,
    }, indent=2) + "\n", encoding="utf-8")
    print(f"[ok] Wrote {out}")

if __name__ == "__main__":
    main()
