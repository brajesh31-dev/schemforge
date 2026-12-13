# Decisions

One page per decision that shapes the project: a choice between options someone could reasonably reopen (a format, a boundary, a dependency, a workflow). A record or step that depends on it links the page; the [architecture review](../agents/architecture-review.md) reads these pages before it proposes a change. Owner questions waiting for an answer are 🤔 in a record's Decisions cell; once answered, a decision that outlives the record gets a page here.

## Shape

Write a page with `npm run new -- decision …`: it names the file after the subject, not a number, writes its sections and lists it in the index below. Context names the record or step that raised the choice; Decision says what, by whom (the owner, or the agent within its rules) and when; Rejected options give each alternative and why it lost, so a later review does not reopen it without new facts; Supersedes names the page it replaces (`--supersedes`), or nothing. A superseded page keeps its text and gains a dated line pointing to its successor; it is never rewritten as if it had always said the new thing. Each later amendment adds its date.

A choice still open is not a page yet: its options are open entries of a ` ```proposals ` block in the record or step that raised it ([records](../backlog/records.md), "Proposals"); the page is written once the owner picks one, and the others become its rejected options.

## Index

| Decision | Date | Status |
| --- | --- | --- |

List every page here: its link, its date, and Current, Amended or Superseded by a link.
