# LogTriage

Turn thousands of log lines into a few dozen patterns, then compare them with an ordinary log to see what is new. Runs in the browser: logs are never uploaded.

![A sample log with two patterns that the ordinary log never printed](docs/demo.png)

## What it does

- Groups lines that the same statement printed, whatever their numbers, names and addresses
- Puts patterns the ordinary log never had first, then those that became at least twice as frequent
- Shows when each pattern occurred, an original line with its stack trace, and the most frequent values in each gap
- Reads most log formats without setup, from a file, a drop or pasted text, and exports CSV

## Results

Grouping accuracy on [Loghub](https://github.com/logpai/loghub): 2,000 lines from each of 16 real systems, with patterns labelled by people. A line counts only if its whole group matches theirs exactly.

| | LogTriage | Drain3, default settings | Drain, tuned for each system |
| --- | ---: | ---: | ---: |
| **Ten systems not used during development** | **79.7%** | 72.2% | 86.4% |
| Six systems used during development | 94.5% | 74.8% | 86.9% |

- **With one setting for everything, it does better than Drain3.** Drain with settings chosen for each system is clearly better on unseen systems.
- The gap between 94.5% and 79.7% shows how much the rules fit the systems I looked at.
- It fails on Proxifier (1%), where people split lines by details that it treats as values. Windows and Thunderbird are below 70%.
- The unseen systems were scored twice. The first score was 76.5%. I then added a rule for patterns that differ only by a name, tuned on the six development systems, and scored again.
- It reads about 200,000 lines a second.

[Full table](reports/benchmark.md). The Drain column is [published by the logparser project](https://github.com/logpai/logparser/tree/main/logparser/Drain#benchmark). I ran Drain3 myself with `bench/score_drain3.py`.

## How it works

```mermaid
flowchart LR
    A[Two logs] --> B[Messages: time and level set aside, stack traces attached]
    B --> C[Values masked: numbers, addresses, paths, IDs]
    C --> D[Patterns: similar messages of equal length]
    D --> E[Join patterns that differ only in a run of values]
    E --> F[Compare shares: new, more, usual, missing]
```

- **The grouping follows the Drain algorithm.** I added rules that join patterns and a token cutter that keeps `uid=` apart from its value.
- **Both logs are grouped together**, so "new" means that no line of the ordinary log has that pattern.
- **"Far more often" needs two things:** at least twice the usual share, and a log-likelihood ratio above 10.8, about a 1 in 1,000 chance.

## Limits

- A new pattern is not always a problem, and a problem does not always print a new pattern.
- The sample logs are made up. How often the comparison finds real faults has not been measured.
- Files above 60 MB are refused.

## Run it

Needs Node 22:

```bash
npm install
npm run dev
```

Checks: `npm test`, `npm run bench` (downloads Loghub), and `npm run build && npm run e2e`.

The site is static. To publish it on GitHub Pages, open Settings > Pages and set Source to GitHub Actions.

## The earlier version

[`python/`](python) holds the first experiment with text classifiers on a few handwritten log lines.
