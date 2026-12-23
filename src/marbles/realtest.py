"""A real A/B test: 90,189 players of a phone game, half of whom met a waiting gate later. python -m marbles.realtest FILE"""
import json
import math
import sys
from pathlib import Path

import duckdb


def compare(path):
    out = {}
    for day in (1, 7):
        rows = dict((v, (n, k)) for v, n, k in duckdb.sql(
            f"SELECT version, count(*), count(*) FILTER (retention_{day}) FROM '{path}' GROUP BY 1").fetchall())
        (na, ka), (nb, kb) = rows["gate_30"], rows["gate_40"]
        p, gap = (ka + kb) / (na + nb), ka / na - kb / nb
        se = math.sqrt(p * (1 - p) * (1 / na + 1 / nb))
        out[f"day_{day}"] = {"early_gate": round(ka / na, 4), "late_gate": round(kb / nb, 4), "gap_points": round(100 * gap, 2),
                             "range_points": [round(100 * (gap - 1.96 * se), 2), round(100 * (gap + 1.96 * se), 2)],
                             "p_value": round(math.erfc(abs(gap / se) / math.sqrt(2)), 4)}
    return out


if __name__ == "__main__":
    r = compare(sys.argv[1])
    Path("reports/real_test.json").write_text(json.dumps(r, indent=1))
    print(json.dumps(r, indent=1))
