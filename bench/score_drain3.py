"""Score Drain3, the maintained version of Drain, with its default settings on the same lines. Needs: pip install drain3==0.9.11"""
import csv
import sys
from collections import Counter, defaultdict
from pathlib import Path

from drain3 import TemplateMiner
from drain3.template_miner_config import TemplateMinerConfig

root = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parent / "cache" / "loghub")
for path in sorted(root.glob("*/*_2k.log_structured.csv")):
    rows = list(csv.DictReader(path.open(encoding="utf-8")))
    miner, groups = TemplateMiner(config=TemplateMinerConfig()), defaultdict(list)
    for row in rows:
        groups[miner.add_log_message(row["Content"])["cluster_id"]].append(row["EventId"])
    size = Counter(row["EventId"] for row in rows)
    right = sum(len(g) for g in groups.values() if len(set(g)) == 1 and len(g) == size[g[0]])
    print(f"  {path.parent.name}: {right / len(rows):.3f},")
