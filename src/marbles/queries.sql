-- name: funnel
-- How many installs from each channel reach each stage?
SELECT channel, stage, count(*) FILTER (reached >= stage) AS people
FROM installs, range(0, 6) AS s(stage)
GROUP BY ALL ORDER BY channel, stage;

-- name: cost
-- Cheap installs against cheap customers
SELECT i.channel,
       any_value(s.spend)                                        AS spend,
       count(*)                                                  AS installs,
       any_value(s.spend) / count(*)                             AS cost_per_install,
       count(*) FILTER (reached = 5)                             AS first_payment,
       any_value(s.spend) / count(*) FILTER (reached = 5)        AS cost_per_customer,
       count(*) FILTER (paying_day60)                            AS paying_day60,
       any_value(s.spend) / count(*) FILTER (paying_day60)       AS cost_per_day60
FROM installs i JOIN spend s USING (channel)
GROUP BY i.channel ORDER BY cost_per_day60;
