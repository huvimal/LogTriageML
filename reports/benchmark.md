# Results

Grouping accuracy on [Loghub](https://github.com/logpai/loghub): 16 systems, 2,000 lines each, with templates labelled by people. A line is right only when its group holds exactly the same lines as theirs. LogTriage and Drain3 use one setting for every system. The last column is the result published by the [logparser project](https://github.com/logpai/logparser/tree/main/logparser/Drain#benchmark), where settings were chosen for each system.

## Ten systems not used during development

| System | Templates by people | Templates found | LogTriage | Drain3, defaults | Drain, tuned |
| --- | ---: | ---: | ---: | ---: | ---: |
| Apache | 6 | 6 | 100.0% | 100.0% | 100.0% |
| HDFS | 14 | 14 | 100.0% | 99.8% | 99.8% |
| HPC | 46 | 52 | 88.8% | 74.1% | 88.7% |
| HealthApp | 75 | 73 | 90.3% | 57.6% | 78.0% |
| Mac | 341 | 335 | 86.2% | 71.5% | 78.7% |
| OpenSSH | 27 | 124 | 69.0% | 71.8% | 78.8% |
| Proxifier | 8 | 24 | 1.0% | 2.5% | 52.7% |
| Spark | 36 | 31 | 92.3% | 92.2% | 92.0% |
| Thunderbird | 149 | 179 | 67.5% | 95.5% | 95.5% |
| Windows | 50 | 49 | 69.5% | 57.1% | 99.7% |
| **Mean** | | | **76.5%** | **72.2%** | **86.4%** |

## Six systems used during development

| System | Templates by people | Templates found | LogTriage | Drain3, defaults | Drain, tuned |
| --- | ---: | ---: | ---: | ---: | ---: |
| Android | 166 | 163 | 93.6% | 60.5% | 91.1% |
| BGL | 120 | 119 | 96.6% | 96.9% | 96.3% |
| Hadoop | 114 | 109 | 98.5% | 95.4% | 94.8% |
| Linux | 118 | 115 | 81.3% | 68.4% | 69.0% |
| OpenStack | 43 | 42 | 97.9% | 30.9% | 73.3% |
| Zookeeper | 50 | 52 | 98.9% | 96.7% | 96.7% |
| **Mean** | | | **94.5%** | **74.8%** | **86.9%** |

Speed: about 210,000 lines a second on the machine that ran this, measured on 320,000 lines.
