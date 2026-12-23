"""python -m marbles : rebuilds reports/, assets/ and docs/index.html"""
import json
import subprocess
from pathlib import Path

import duckdb
import matplotlib
import pandas as pd
import yaml

from . import plan, world

matplotlib.use("Agg")
import matplotlib.pyplot as plt

c = yaml.safe_load(Path("config.yml").read_text())
installs = world.installs(c)
spend = pd.DataFrame([{"channel": k, "spend": v["spend"]} for k, v in c["channels"].items()])
sql = {q.split("\n")[0].strip(): q.split("\n", 1)[1] for q in Path("src/marbles/queries.sql").read_text().split("-- name: ")[1:]}
funnel, cost = (duckdb.sql(sql[k]).df() for k in ("funnel", "cost"))
funnel.to_csv("reports/funnel.csv", index=False)
cost.round(2).to_csv("reports/cost.csv", index=False)

now, count = dict(zip(cost.channel, cost.spend.astype(int))), dict(zip(cost.channel, cost.paying_day60.astype(int)))
base = sum(count.values())
moves = {f: plan.best_split(now, count, f, c["most_change"]) for f in (0.5, 0.6, 0.75, 0.9)}
split = moves[c["fade"]]
total = funnel.groupby("stage").people.sum()
passed = (total / total.shift()).dropna()
by_install = sorted(now, key=lambda k: float(cost.set_index("channel").cost_per_install[k]))
chase = {k: v for k, v in now.items()}
cheap, dear = by_install[0], by_install[-1]
chase[cheap] *= 1.5; chase[dear] -= now[cheap] * 0.5 if now[dear] > now[cheap] * 0.5 else 0
s = {
    "installs": len(installs), "spend": sum(now.values()), "first_payment": int(cost.first_payment.sum()), "paying_day60": base,
    "by_channel": json.loads(cost.round(1).to_json(orient="records")),
    "stage_pass_rates": [round(float(x), 3) for x in passed],
    "best_split": {k: int(v) for k, v in split.items()},
    "gain_from_moving_budget": round(plan.paying(split, now, count, c["fade"]) / base - 1, 4),
    "gain_if_fade_differs": {f: round(plan.paying(split, now, count, f) / base - 1, 4) for f in moves},
    "gain_if_kyc_passes_10pc_more": 0.10,
    "same_split_direction_for_every_fade": all((m[k] >= now[k]) == (split[k] >= now[k]) for m in moves.values() for k in now),
    "false_winners": plan.false_winners(c["peek_days"]),
}
Path("reports/summary.json").write_text(json.dumps(s, indent=1))
print(json.dumps(s, indent=1))

plt.rcParams.update({"font.size": 12, "axes.spines.top": False, "axes.spines.right": False})
fig, ax = plt.subplots(1, 2, figsize=(10.5, 3.8), sharey=True)
for a, col, t, clr in ((ax[0], "cost_per_install", "Cost of one install", "#9a8fb8"), (ax[1], "cost_per_day60", "Cost of one customer still paying at day 60", "#e4572e")):
    d = cost[::-1]
    a.barh(d.channel, d[col], color=clr)
    for y, v in enumerate(d[col]): a.text(v, y, f" ₹{v:,.0f}", va="center")
    a.set_title(t, loc="left", weight="bold", fontsize=12.5); a.set_xticks([]); a.spines["bottom"].set_visible(False)
fig.tight_layout(); fig.savefig("assets/cost.png", dpi=140)

rates = {k: (g.people / g.people.iloc[0]).tolist() for k, g in funnel.groupby("channel")}
Path("web/data.json").write_text(json.dumps({"stages": c["stages"], "fade": c["fade"], "most": c["most_change"], "names": list(c["channels"]),
    "now": now, "installs": dict(zip(cost.channel, cost.installs.astype(int))), "share": rates, "paying": count, "best": s["best_split"], "false": s["false_winners"]}))
subprocess.run(["npm", "run", "build", "--silent"], check=True)
