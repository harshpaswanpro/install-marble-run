import json
import subprocess
from pathlib import Path

import pytest
import yaml

from marbles import plan, world

C = yaml.safe_load(Path("config.yml").read_text())
S = json.loads(Path("reports/summary.json").read_text())
NOW = {r["channel"]: int(r["spend"]) for r in S["by_channel"]}
COUNT = {r["channel"]: r["paying_day60"] for r in S["by_channel"]}


def test_same_seed_same_people():
    assert world.installs(C).equals(world.installs(C))


def test_sql_recovers_the_planted_rates():
    d = world.installs(C)
    for name, ch in C["channels"].items():
        g = d[d.channel == name]
        assert (g.reached >= 1).mean() == pytest.approx(ch["pass"][0], abs=0.02)


def test_nobody_pays_at_day_60_without_a_first_payment():
    d = world.installs(C)
    assert (d[d.paying_day60].reached == 5).all()


def test_budget_total_and_limits_hold():
    b = plan.best_split(NOW, COUNT, 0.75, 0.5)
    assert sum(b.values()) == sum(NOW.values())
    assert all(NOW[k] * 0.5 <= b[k] <= NOW[k] * 1.5 for k in NOW)


def test_best_split_beats_every_single_move():
    b = plan.best_split(NOW, COUNT, 0.75, 0.5)
    top = plan.paying(b, NOW, COUNT, 0.75)
    for up in NOW:
        for down in NOW:
            t = {**b}
            t[up] += 10_000
            t[down] -= 10_000
            if up != down and t[up] <= NOW[up] * 1.5 and t[down] >= NOW[down] * 0.5:
                assert plan.paying(t, NOW, COUNT, 0.75) <= top + 1e-9


def test_looking_once_is_wrong_about_one_time_in_twenty():
    f = plan.false_winners(28)
    assert f["look_once_at_end"] == pytest.approx(0.05, abs=0.015)
    assert f["look_every_day"] > 4 * f["look_once_at_end"]


def test_page_and_python_agree():
    js = f"import {{bestSplit,paying}} from './web/model.js';const n={json.dumps(NOW)},c={json.dumps(COUNT)};console.log(JSON.stringify([.5,.75,.9].map(f=>{{const b=bestSplit(n,c,f,.5);return [b,paying(b,n,c,f)]}})))"
    out = json.loads(subprocess.run(["node", "--input-type=module", "-e", js], capture_output=True, text=True, check=True).stdout)
    for f, (b, p) in zip((0.5, 0.75, 0.9), out):
        mine = plan.best_split(NOW, COUNT, f, 0.5)
        assert b == mine and p == pytest.approx(plan.paying(mine, NOW, COUNT, f))
