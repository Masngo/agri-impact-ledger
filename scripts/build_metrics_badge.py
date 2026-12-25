"""Build shields.io endpoint JSON from the Zimbabwe maize model results."""
import json
from pathlib import Path

m = json.loads(Path("services/ndvi/datasets/harveststat/model_metrics.json").read_text(encoding="utf-8"))
msg = f"{m['rain_model']['rmse_kg_ha']:.0f} kg/ha (baseline {m['province_mean']['rmse_kg_ha']:.0f})"
Path("docs/metrics-badge.json").write_text(json.dumps(
    {"schemaVersion": 1, "label": "Maize ZW RMSE", "message": msg, "color": "1565c0"}, indent=2) + "\n", encoding="utf-8")
print(msg)
