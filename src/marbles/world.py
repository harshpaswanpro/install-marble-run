"""Makes one row for each simulated install."""
import numpy as np
import pandas as pd


def installs(c):
    rng, frames = np.random.default_rng(c["seed"]), []
    for name, ch in c["channels"].items():
        n = round(ch["spend"] / ch["cpi"])
        reached = np.zeros(n, int)
        alive = np.ones(n, bool)
        for step, p in enumerate(ch["pass"], 1):
            alive &= rng.random(n) < p
            reached[alive] = step
        frames.append(pd.DataFrame({"channel": name, "day": rng.integers(1, 31, n), "reached": reached,
                                    "paying_day60": alive & (rng.random(n) < ch["day60"])}))
    return pd.concat(frames, ignore_index=True)
