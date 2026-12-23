"""Moves the budget, and checks how often an early look at a test misleads. web/model.js repeats the budget sums."""
import numpy as np


def paying(spend, now, count, fade):
    """Day-60 customers if each channel's spend changes, with fading returns."""
    return sum(count[k] * (spend[k] / now[k]) ** fade for k in now)


def best_split(now, count, fade, most, step=10_000):
    """Move 10,000 rupees at a time from the channel that loses least to the one that gains most."""
    spend = dict(now)
    def gain(k, d):
        return count[k] * (((spend[k] + d) / now[k]) ** fade - (spend[k] / now[k]) ** fade)
    while True:
        up = max((k for k in now if spend[k] + step <= now[k] * (1 + most)), key=lambda k: gain(k, step), default=None)
        down = max((k for k in now if spend[k] - step >= now[k] * (1 - most) and k != up), key=lambda k: gain(k, -step), default=None)
        if up is None or down is None or gain(up, step) + gain(down, -step) <= 1e-9:
            return spend
        spend[up] += step
        spend[down] -= step


def false_winners(days, people=700, rate=0.4, tests=4000, seed=5):
    """Two identical versions. How often does a daily look at p < 0.05 name a winner?"""
    rng = np.random.default_rng(seed)
    a, b = (rng.binomial(people, rate, (tests, days)).cumsum(1) for _ in range(2))
    n = people * np.arange(1, days + 1)
    p = (a + b) / (2 * n)
    z = np.abs(a - b) / n / np.sqrt(2 * p * (1 - p) / n)
    return {"look_every_day": float((z > 1.96).any(1).mean()), "look_once_at_end": float((z[:, -1] > 1.96).mean())}
