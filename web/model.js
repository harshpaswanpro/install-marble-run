// Same sums as src/marbles/plan.py. tests/test_marbles.py compares the two.
export const paying = (spend, now, count, fade) => Object.keys(now).reduce((s, k) => s + count[k] * (spend[k] / now[k]) ** fade, 0)
export function bestSplit(now, count, fade, most, step = 10000) {
  const spend = { ...now }, gain = (k, d) => count[k] * (((spend[k] + d) / now[k]) ** fade - (spend[k] / now[k]) ** fade), top = (a, d) => a.reduce((b, k) => b === undefined || gain(k, d) > gain(b, d) ? k : b, undefined)
  for (;;) {
    const up = top(Object.keys(now).filter(k => spend[k] + step <= now[k] * (1 + most)), step), down = top(Object.keys(now).filter(k => spend[k] - step >= now[k] * (1 - most) && k !== up), -step)
    if (!up || !down || gain(up, step) + gain(down, -step) <= 1e-9) return spend
    spend[up] += step; spend[down] -= step
  }
}
