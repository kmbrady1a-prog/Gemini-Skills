# Deep Research (`/deep-research`)

An Antigravity plugin for **multi-agent deep research**. It acts as a lead researcher that decomposes complex topics into non-overlapping tracks, spawns parallel subagents to gather and verify primary-source evidence, resolves gaps, and synthesizes a grounded report with inline citations.

## Upstream Attribution

- **Source**: [`google-gemini/demolab/skills/deep-research`](https://github.com/google-gemini/demolab/tree/main/skills/deep-research)
- **Author**: Google Gemini
- **License**: Apache-2.0
- **Version**: `1.0.0`

## Usage

Invoke `/deep-research` on broad surveys, multi-angle investigations, or exhaustive comparisons (or pick one of the starter prompts):

1. *Run a deep multi-angle comparison of modern vector databases*
2. *Survey current best practices and benchmarks for local LLM inference*
3. *Investigate the architecture, tradeoffs, and ecosystem of a complex technical topic*

## Repository Structure

```text
deep-research/
├── plugin.json                                     # Antigravity plugin manifest
├── README.md                                       # Plugin overview & upstream attribution
├── assets/logo.svg                                 # Plugin icon
└── skills/
    └── deep-research/
        └── SKILL.md                                # Verbatim upstream skill instructions
```
