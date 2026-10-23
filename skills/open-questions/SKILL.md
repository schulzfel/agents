---
name: open-questions
description: Investigate every open question in a spec with subagents, then interview the owner one question at a time, highest stakes first, and write the rulings back into the spec.
disable-model-invocation: true
argument-hint: "[<spec.md>]"
---

# Open questions

`/open-questions → load → investigators in parallel → order by stakes → interview, one question at a time → apply → re-review → ready for /implement`

A default is a decision nobody made. A spec writer takes one to keep moving, and a list of 26 of them at the end of a long report is where a flaw hides: "customers created by a partner never sign" reads like a detail and means the contract is waived for every partner customer.

So every question gets investigated before the owner sees it, by an engineer whose job is to challenge its default against what the product exists to do. Then the owner rules on each one, alone, in order of what it costs to get wrong.

In this folder: `briefs/investigator.md`, `briefs/apply.md`. It reuses `/proto-spec`'s dispatch preamble and reviewers (`../proto-spec/`).

## Phase 0: Load

1. **Spec:** the argument, or else the newest `.artifacts/specs/*-implementation.md` with a non-empty §15. Any markdown file with a numbered open-questions section works the same way.
2. Read §1, §2 and §15 in full, and the header's design spec and prototypes. For each question, note the D# it cites and the sections those decisions reach.
3. **Work dir:** `<spec path without .md>/open-questions/`, or `.artifacts/open-questions/<YYYY-MM-DD>-<topic>/` for a document without one.
4. **Resume:** if `rulings.md` exists there, questions it already rules are done; continue with the rest.

## Phase 1: Investigate (parallel)

1. **Cluster** the questions that share a subject: the same decision, entity or flow, or an answer that changes another's. At most 4 questions per cluster.
2. **Dispatch** one investigator per cluster, all in one message, `run_in_background: true`, `subagent_type: "general-purpose"`, `model: "opus"`. Use the preamble from `../proto-spec/SKILL.md` ("Dispatching the team"), with role `investigator`, brief `<this folder>/briefs/investigator.md`, and two extra lines: the cluster's question numbers, and the work dir. Investigators may search the web for law, regulation and vendor facts, and cite them.

Done when every question has its `q<NN>.md`.

## Phase 2: Order

Read the header of every `q<NN>.md`: stakes, verdict on the default, dependencies.

- A question another depends on goes first; questions the investigators marked as one decision are asked together, as one.
- Then by stakes: critical, high, medium, low.
- Within the same stakes, defaults the investigators call wrong or risky come before defaults that hold.

Tell the user in two lines: how many questions, how many critical and high, how many defaults the investigators would overturn. Then start.

## Phase 3: Interview

One question per turn. A message, then `AskUserQuestion`:

```
### <k> of <N> · <stakes> · <short title> (spec Q<NN>)

**The question:** <plain words, no jargon, at most three lines>
**What's at stake:** <the real consequence: who is affected, how, and what it costs: contract, law, money, security, trust>
**The spec's default:** <the default> · <holds | risky | wrong>: <why, in one or two lines>

**Options**
A. <option>: for users and the business, <…> · to build, <…> · risk, <…>
B. …

**Recommendation:** <letter>, because <…>
```

In `AskUserQuestion`, each option's label is a few words and its description carries the consequence; the recommended option comes first, marked `(Recommended)`. A copy question shows the drafted wordings themselves.

After each answer:

1. Append it to `<work dir>/rulings.md`: the question number, the ruling, the owner's own words when they typed them, the date.
2. **A free-text answer** that the investigation did not cover: restate it in one line as you will record it. If it needs engineering work nobody has looked at, dispatch an investigator on it in the background and go on with the interview; show its result before Phase 4.
3. Go to the next question.

**"Accept the rest":** when the owner says so, list every remaining question in one message, one line each with its recommendation, and record the recommendations once they confirm. Critical and high questions are always asked one by one, even then.

## Phase 4: Apply

Group the rulings by the spec sections they reach. Dispatch one apply agent per group of rulings with no sections in common, with the same preamble, role `apply`, brief `<this folder>/briefs/apply.md`, and its rulings with their `q<NN>.md` paths. Run groups that share a section one after another. A ruling that needs a library goes through `../proto-spec/briefs/package-eval.md` first.

Done when every ruling is an owner decision in §2, every section it reaches says the same thing, and §15 lists each question as resolved.

## Phase 5: Re-review

Dispatch `/proto-spec`'s Buildability and Coverage reviewers (`../proto-spec/briefs/review-build.md`, `review-coverage.md`), and its Facts reviewer when a ruling changed repo facts, on the sections that changed, with the reviewer preamble from `../proto-spec/SKILL.md` Phase 6. Verify every high finding and send it to the apply agent that owns the section. Done when no high finding is open.

## Phase 6: Close

Set the spec status to `ready for /implement`. Tell the user:

- the rulings: how many, and which ones overturned the spec's default;
- what changed: decisions added or superseded, slices added, removed or resized, new packages;
- next step: `/implement <spec path>`.

## Red flags

| Thought | Reality |
|---|---|
| "The spec writer thought about it, the default is probably fine" | A default is a guess made to keep moving. The investigator's first job is to try to break it. |
| "26 questions is a lot, I'll batch them" | One at a time. A batch is how a waived contract hides between a map tile setting and a decimal count. |
| "Easy ones first to warm up" | Stakes order. The owner's attention is sharpest on the first questions. |
| "The owner will see the jargon and know" | Plain words in the question. Engineering detail goes in the option descriptions. |
| "Record the answers now, update the spec later" | Phase 4 runs before close. `/implement` reads the spec, not this conversation. |
| "Accept the rest covers the critical ones too" | Critical and high are always asked. |
