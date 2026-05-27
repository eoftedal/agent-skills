# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

This repository contains Claude Code skill plugins — reusable agent skills that can be loaded into Claude Code sessions. Skills are organized into named plugins.

## Repository Structure

This repo is a Claude Code plugin marketplace. Each top-level directory is a plugin.

```
<plugin-name>/
  .claude-plugin/
    plugin.json           # Plugin metadata (name, description, author)
  skills/
    <skill-name>/
      SKILL.md            # Skill definition (name, description, trigger conditions, instructions)
      scripts/            # Supporting scripts used by the skill (JS, Python, etc.)
```

To add a new plugin, create a new top-level directory following the same layout.

## Skills

- **vector-graphics / looping-diagram** — Generates SVG circular loop diagrams. The core logic is in `vector-graphics/skills/looping-diagram/scripts/loop-diagram.js`, which exports `generateLoopDiagram({labels, centerText, ...})` returning an SVG string. Points are distributed evenly around the ring; even slots are label centers, odd slots are arrowheads.

## Developing Skills

Use the `/skill-creator` skill to create new skills, edit existing ones, run evals, or benchmark skill performance. It handles SKILL.md authoring and skill optimization.

When writing scripts that support a skill, test them standalone (e.g. `node scripts/loop-diagram.js`) by uncommenting the demo block at the bottom of the file before committing.
