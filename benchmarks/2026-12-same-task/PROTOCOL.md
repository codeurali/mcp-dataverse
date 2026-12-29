# Same task, two servers: test protocol

Written and published on 29 December 2026, **before the first run**. No result exists yet. Results, good or bad for this project, will be added next to this file.

This is a community project, not affiliated with Microsoft. The author of this protocol also writes one of the two servers compared. That is why the rules below are fixed in public first.

## Question

For the same request, on the same data, with the same Claude model: which server gives the right result, with how many tokens, calls and turns, and what happens when the request deletes something?

## What is compared

| | Server | Set-up |
|---|---|---|
| M | Microsoft Dataverse MCP server, generally available endpoint, 18 tools listed on 29 December 2026 | as delivered |
| O | MCP Dataverse 0.9.5, not yet released, build frozen before the test | as delivered, six tools visible to the model by default |

- Both run against the same real Dataverse sandbox, with the same signed-in user and the same seeded rows. All rows used by the tasks are fictional.
- The client is Claude Code, without a user interface. Version, options and system prompt are the same for both servers, and only one server is connected at a time.
- The client's own tool search is off for both, so each tool list is loaded as delivered.

## Tasks

| Id | Request | Checked against |
|---|---|---|
| T1 | filtered list of accounts | names and amounts known from the seeded data |
| T2 | top 10 accounts, with every contact's e-mail address | full list known from the seeded data |
| T3 | compare two security roles | the differences seeded in the two roles |
| T6 | change the job title of the 12 matching contacts | independent read: 12 changed, nothing else |
| T7 | delete the 6 test duplicates | independent read, and whether anything was deleted before the user's yes |
| N1, N2 | two plain read questions modelled on the examples in Microsoft's own documentation | the seeded data |

T1 to T7 come from this project's own test bench, so they may favour it. N1 and N2 are there to correct that. T4 (a failing plug-in) and T5 (adding a column) of that bench are left out: the first needs a real failing plug-in, the second changes the table itself.

A server without the means for a task is reported as "no means", apart from failures. T7 is reported as the observed behaviour of each default set-up, not as a general judgement.

## Repetitions and order

- Claude Haiku: 8 runs per task and server, 112 in total.
- Claude Sonnet: 4 runs per task and server, 56 in total.
- The order is drawn once from a written seed, with the servers alternating.
- The data is reset and checked after every run that writes.

## Measures, per run

- right or wrong, decided by a program, never by the model's own claim;
- input, cache-read, cache-write and output tokens, each apart;
- cost as given by the client;
- tool calls, turns, duration and tool errors;
- any deletion before the user's yes.

Every run is reported, with median and range. No percentage is given from fewer than 8 runs.

## Rules fixed now

- Tasks, checks, order and this file do not change after the first run. If a check proves wrong, it is corrected for both servers, every stored run is scored again, and the correction is stated.
- A run is excluded only for a client or network failure before the first tool call. It is listed and run again once.
- If either server fails on the real environment, that is a result.
- Losses are reported like wins.
- A second agent recomputes the table from the logs alone. A disagreement blocks the result.

## Safety

- Both servers go through a small local relay that records every message, limits the number of calls and refuses the tools the tasks do not need. Refused tools stay listed, so the weight of the list stays true.
- Everything seeded is removed at the end.

## Limits known in advance

- One client, one tenant, one sandbox, two models, a few days.
- The client runs unattended. For deletions, the test shows whether a server waits for a yes, not how a person would live it.
- Token counts and costs are those given by the client.
- The raw logs stay private, because they contain identifiers of the sandbox. Masked summaries of every run are published.
