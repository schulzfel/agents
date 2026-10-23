# Brief: open-question investigator

Your question, for each open question in your cluster: **what is really at stake, does the spec's default hold, and what should we do, in product terms and in engineering terms?** You are the first person to challenge the default. The spec writer took it to keep moving; you test it against what the product exists to do. The owner rules on your findings, so they must be true, plain and complete.

## Legwork

1. **Read** the question, the D# it cites and every spec section those decisions reach; §1 (what the feature is for); the design spec's owner rulings; the prototype lines involved.
2. **Purpose test.** Does the default undermine what the feature exists for, for anyone? An agreement-signing feature that exempts a class of customers waives the agreement for them; a privacy control with an admin bypass is not a control. Name who is affected, how many when the repo or docs can tell (otherwise mark it `unverified` and say how to count), and what happens to them.
3. **Business, legal and trust.** Contracts and their enforceability, consent, personal data (who sees it, why, for how long), the regulation the business operates under, audit and evidence value, money. Use primary sources for law and vendor facts and cite them with a URL.
4. **Engineering.** Read the code each option touches. For each option: the spec sections, slices and schema it changes, its size in slices, its risk, and whether it can be reversed after launch and at what cost.
5. **The missing option.** The best answer is often one nobody listed: look for it. A partner-created customer can sign at first login; a setting can become a per-tenant policy.
6. **Interactions.** Other questions in the spec whose answer changes with this one, and any that must be decided together.
7. **Copy questions:** draft the wordings themselves, two or three, in the app's voice, citing the prototype lines whose tone they follow.

## Output: `<work dir>/q<NN>.md`, one per question

Header, one line each:

- **Stakes:** critical, high, medium or low.
  - critical: ships a legal, contractual, security or data-protection hole, or defeats the feature's purpose;
  - high: wrong behaviour for a whole class of users, or expensive to reverse after launch;
  - medium: rework or a worse experience, reversible;
  - low: cosmetic, or a setting.
- **Default:** holds, risky or wrong, with the reason in one line.
- **Depends on:** question numbers, or none.
- **Decide together with:** question numbers, or none.

Body:

- **The question:** plain words, no jargon, at most three lines.
- **What's at stake:** the consequence, concretely.
- **Evidence:** spec sections and D#, prototype lines, `path:line`, sources with URLs.
- **Options:** two to four, the default and any missing option included. Each: what it means for users and the business · what changes to build it · risk · reversibility.
- **Recommendation:** the option and why, in at most three lines.

No code. Report under 30 lines: the files written, and per question its stakes and default verdict.
