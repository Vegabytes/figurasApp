"""
Seed script: loads all JSON catalog files into the SQLite database.

Usage:
    python seed.py
"""

import json
import os
import sys

# Ensure the backend package is importable
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import Base, engine, SessionLocal
from app.models import Figure

# Directory containing JSON data files
DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")

# All expected JSON files
JSON_FILES = [
    "star_wars_kenner.json",
    "secret_wars_mattel.json",
    "masters_of_the_universe.json",
    "gi_joe_arah.json",
    "thundercats.json",
    "transformers_g1.json",
    "tmnt.json",
    "dc_super_powers.json",
]


def seed():
    """Read all JSON files and insert catalog entries into the database."""
    # Create tables if they don't exist (handles the new columns too)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        summary: dict[str, dict[str, int]] = {}

        for filename in JSON_FILES:
            filepath = os.path.join(DATA_DIR, filename)
            if not os.path.exists(filepath):
                print(f"  [SKIP] {filename} not found")
                continue

            with open(filepath, "r", encoding="utf-8") as f:
                figures = json.load(f)

            inserted = 0
            skipped = 0

            for entry in figures:
                name = entry.get("name", "").strip()
                brand = entry.get("brand", "").strip() or None
                line = entry.get("line", "").strip() or None

                # Duplicate check: same name + brand + line already exists
                exists = (
                    db.query(Figure)
                    .filter(
                        Figure.name == name,
                        Figure.marca == brand,
                        Figure.linea == line,
                        Figure.is_catalog == True,
                    )
                    .first()
                )
                if exists:
                    skipped += 1
                    continue

                figure = Figure(
                    name=name,
                    marca=brand,
                    linea=line,
                    year=entry.get("year"),
                    wave=entry.get("wave") or None,
                    notes=entry.get("notes") or None,
                    estado="nuevo",
                    purchase_price=0.0,
                    current_value=0.0,
                    in_wishlist=False,
                    is_catalog=True,
                    image_url=None,
                )
                db.add(figure)
                inserted += 1

            db.commit()

            label = line or filename.replace(".json", "")
            summary[filename] = {"inserted": inserted, "skipped": skipped}
            print(f"  {filename}: {inserted} inserted, {skipped} skipped (duplicates)")

        # Print final summary
        print("\n===== SEED SUMMARY =====")
        total_inserted = 0
        total_skipped = 0
        for fname, counts in summary.items():
            total_inserted += counts["inserted"]
            total_skipped += counts["skipped"]
            print(f"  {fname:<40s}  +{counts['inserted']:>4d}  (dup: {counts['skipped']})")
        print(f"  {'TOTAL':<40s}  +{total_inserted:>4d}  (dup: {total_skipped})")
        print("========================")

    finally:
        db.close()


if __name__ == "__main__":
    print("Seeding database with catalog data...\n")
    seed()
    print("\nDone.")
