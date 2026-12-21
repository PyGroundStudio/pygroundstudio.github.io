# Question replacement review

Each of the 22 topics retains 25 single-operation exercises. The 3,478 standalone problems replace all former two-step drills. Together with 260 core problems and 112 additional challenges, the index has 4,400 entries. The 100 daily lessons are separate.

| Topic | Replacement IDs | Easy | Medium | Hard |
| --- | --- | ---: | ---: | ---: |
| Numbers, types & expressions | 10026–10188 | 46 | 88 | 29 |
| Conditions, loops & comprehensions | 10214–10376 | 44 | 85 | 34 |
| Strings, Unicode & regex | 10402–10562 | 34 | 93 | 34 |
| Lists, tuples, sets & dictionaries | 10588–10744 | 33 | 87 | 37 |
| Functions, scope & recursion | 10770–10931 | 27 | 83 | 52 |
| Classes, objects & data models | 10957–11109 | 31 | 90 | 32 |
| Iterators, generators & itertools | 11135–11298 | 25 | 112 | 27 |
| Files, paths & serialization | 11324–11481 | 36 | 93 | 29 |
| SQL & relational databases | 11507–11659 | 50 | 50 | 53 |
| Web, APIs & automation | 11685–11846 | 31 | 117 | 14 |
| Exceptions, testing & debugging | 11872–12034 | 22 | 118 | 23 |
| Modules, packages & command-line tools | 12060–12225 | 30 | 103 | 33 |
| Concurrency, coroutines & scheduling | 12251–12404 | 42 | 58 | 54 |
| Algorithms, graphs & dynamic programming | 12430–12587 | 45 | 60 | 53 |
| Statistics & data science | 12613–12768 | 38 | 85 | 33 |
| Machine learning | 12794–12946 | 45 | 75 | 33 |
| AI & neural networks | 12972–13125 | 39 | 69 | 46 |
| NLP & language models | 13151–13304 | 45 | 75 | 34 |
| Retrieval, RAG & LLM applications | 13330–13483 | 38 | 91 | 25 |
| AI agents & tool orchestration | 13509–13662 | 45 | 75 | 34 |
| Dates, times & calendars | 13688–13840 | 30 | 65 | 58 |
| Data visualization & chart preparation | 13866–14028 | 30 | 75 | 58 |
| **All topics** | | 806 | 1847 | 825 |

## Authoring and review

Each line of a numbered file in `tools/standalone` defines a difficulty, title, problem, input generator, explicit edge cases, reference program and separate expected-answer expression. The compiler executes these trusted repository sources. Review changes as Python code. Never load learner input as a specification.

The order in each file determines the IDs. Reordering rows would change which exercise receives an existing link. The owner confirmed there are no live learners. Existing test profiles keep their previous drafts and completions at the same IDs. Use a clean browser profile for a fresh run. No account records are deleted.

## Reproduce the checks

From the project root, use a fresh build directory containing the site files. The commands below use `_site` as that directory.

```sh
node tools/build.cjs _site
python tests/standalone.py _site/curriculum replacements.csv
python tests/mutations.py _site/curriculum grading.json
node tests/browser.cjs
```

Set `PYGROUND_ALL_REPLACEMENTS=1` to submit every replacement during the browser test. By default it samples the first and last replacement in each changed topic.

The build checks unique titles, prompts, solutions and output sequences and parses examples as Python literals. The replacement test also compares program structures after removing variable names and literal values. It reruns all 50 shipped cases and up to 50 further distinct inputs per replacement through the production comparator. Small domains can have fewer unused inputs. The full grading test also checks blank programs, sample-only answers and faulty programs.

These checks can catch mismatches and some kinds of repeated logic. They cannot prove that every exercise teaches a unique concept or that the expected answer captures every interpretation of a prompt. Use the CSV to review the wording and the examples alongside the two calculations.
