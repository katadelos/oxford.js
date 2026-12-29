"""Project paths for survey preparation."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAPS = ROOT / 'assets/maps'
DATA = ROOT / 'src/data'

# Regional sheets guide navigation. Only the detailed insets support footprint fitting.
OVERVIEWS = {"wide", "windrush", "vale", "berkshire", "woodstock", "kidlington",
             "wychwood", "leafield", "ramsden", "broadwell", "tadpole"}
