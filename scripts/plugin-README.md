# Specstride

Specstride carries a Spec Kit feature to done, phase by phase. Each phase is implemented, verified by the
project's test suite through the Specstride engine, and checked by an independent critic against the phase
tasks. Only an approved phase is ticked and committed; a rejected phase goes back with the critic's reasons.

## Skills

- `specstride-run`: derive, judge, promote, validate, render, launch, and supervise a Specstride run for
  finished Spec Kit features in the current repository.
- `specstride-doctor`: run a read-only environment check through the Specstride CLI and report each finding
  with its status code.

## Prerequisites

- A repository with Spec Kit feature task lists under `specs/`
- The `specstride` CLI available on the machine (Node 22 or later)
