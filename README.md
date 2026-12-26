# Install marble run

> **Which app installs become customers?** The cheapest installs make the dearest customers: ₹7,143 each, against ₹546 from friend invites.

**An app launches a credit product and buys installs from five channels. Which installs become customers, and where should next month's budget go?**

A wooden marble run in a 3D toy shop. Every marble is 100 installs. People who give up fall out at each gate.

**[Open the live page](https://harshpaswanpro.github.io/install-marble-run/)**

![Five wooden marble runs on a yellow wall](assets/shop.jpg)

> The launch is simulated: 100,116 made-up installs. The rates in [`config.yml`](config.yml) are guesses, not any company's numbers. The A/B test in part 4 is real.

## What it found

**1. The cheapest installs make the dearest customers.** Cashback apps bring installs at ₹22, the lowest price. But one customer still paying at day 60 costs ₹7,143 there, against ₹546 from friend invites, whose installs cost ₹110.

![Cost of an install against cost of a customer](assets/cost.png)

**2. Moving the budget adds about 18% more customers for the same ₹50 lakh.** Friend invites and search ads go up by half, creator codes rise a little, and social video and cashback apps are halved. The size of the gain depends on how fast extra spend stops working: it is 11% if returns fade quickly and 23% if slowly. The direction stays the same.

**3. Looking at a test every day names false winners.** With two identical versions, checking daily for 28 days calls a winner 27% of the time. Checking once at the end does so 5% of the time.

**4. An early number can hide a real difference.** In a real test of 90,189 phone game players, moving a waiting gate later made no clear difference to who came back on day 1 (0.6 points, p = 0.07). By day 7 the later gate was clearly worse, by 0.8 points (p = 0.002).

## What you can do on the page

- **Split ₹50 lakh between five channels**, release the marbles and see which ones reach the jars
- Press a channel name to see how many people are left after each step
- Compare your split with the best one, or fix the KYC step and compare that with moving money

![Marbles falling out at the gates](assets/rolling.jpg)
![The best split](assets/best.jpg)

## What this does not show

- Real channels do not follow one neat curve. Test any budget move in steps.
- Friend invites are limited by how many happy customers there are. A 50% rise may not be possible.
- It counts customers, not profit. A credit product must also count losses from people who do not repay.

## Run it

```bash
npm install
pip install -e ".[dev]"
python -m marbles                            # rebuilds reports/, assets/ and docs/index.html
python -m marbles.realtest cookie_cats.csv   # the real test
pytest                                       # 7 tests, including that the page matches Python
```

The SQL is in [`src/marbles/queries.sql`](src/marbles/queries.sql). The real test data is the public Cookie Cats set, shared on Kaggle and GitHub. It is not stored here because I could not confirm its licence.

The code is under the MIT License. This is a personal practice project, not connected to any lender.

**[See all my projects](https://harshpaswanpro.github.io/)** in one room.
