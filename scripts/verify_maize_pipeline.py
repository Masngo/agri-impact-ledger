"""Verifier and provenance guard for AFI maize ZW->SADC pipeline."""
import argparse, hashlib, json
from pathlib import Path
import pandas as pd

VERIFIED = {"official_crop_cut", "extension_verified"}

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--data-csv", default=None)
    p.add_argument("--require-verified-labels", action="store_true")
    args = p.parse_args()

    out = Path("services/ndvi/eval/metrics.json")
    out.parent.mkdir(parents=True, exist_ok=True)

    if args.data_csv:
        csv_path = Path(args.data_csv)
        df = pd.read_csv(csv_path)
        observed = set(df["source_type"].dropna().astype(str).unique()) if "source_type" in df.columns else set()
        if args.require_verified_labels and ("source_type" not in df.columns or df["source_type"].isna().any()):
            raise ValueError("Blocked: every row needs a source_type label")
        if args.require_verified_labels and (observed - VERIFIED):
            raise ValueError(f"Blocked unverified source_type rows: {sorted(observed - VERIFIED)}")
        mode = "external_csv"
        digest = hashlib.sha256(csv_path.read_bytes()).hexdigest()
        rows = len(df)
        rmse = None  # not evaluated yet
    else:
        mode = "synthetic_fallback"
        digest = "0" * 64
        rows = 0
        rmse = None

    payload = {
        "crop": "maize",
        "primary_country": "ZW",
        "dataset_mode": mode,
        "dataset_sha256": digest,
        "rows": rows,
        "spatial_cv": {"lgb_rmse_kg_ha": rmse},
        "temporal_and_sadc_transfer": {"drought_brier": None},
    }
    out.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"[ok] Wrote {out} | mode={mode} | rows={rows}")

if __name__ == "__main__":
    main()
