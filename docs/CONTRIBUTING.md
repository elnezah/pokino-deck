> ⚠️ Generated in one pass without per-section verification. Treat every claim as a hypothesis until confirmed by the team.

# Contributing

## For Everyone

- Run `make check` before you submit. The baseline isn't green yet (see [TESTING.md](TESTING.md#current-baseline)), so a change must not add lint errors or failing specs.
- Small, focused changes. If a change touches `android/`, say so in the PR description and include the result of a device test.
- This is a single-maintainer project. The owner reviews every merge to `main`.

## For Humans

- **Branches**: prefix with the commit type, e.g. `feat/played-cards-counter`, `fix/settings-cancel-language`, `chore/release-1.5.1`.
- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): subject`. Use the types `feat`, `fix`, `docs`, `chore`, `refactor`, `style`, `test`, in the imperative mood. The body explains *why*; the diff shows *what*. Older history doesn't follow this. Apply it from now on.
  - `fix(settings): restore saved language when cancelling the modal`
  - `feat(deck): show remaining cards counter`
  - `chore(release): v1.5.1`
- **PRs**: what changed, why, how it was verified (make targets, device or emulator), and screenshots for UI changes.

## Quality Standards

All contributions must pass `make check` against the baseline. The constraints are in [INVARIANTS.md](../INVARIANTS.md).

## Common Tasks

| Task | Skill |
|---|---|
| Prepare an Android release | [android-release](../.agents/skills/android-release/SKILL.md) |
| Angular code and patterns | [angular-developer](../.agents/skills/angular-developer/SKILL.md) |
| Ionic + Angular patterns | [ionic-angular](../.agents/skills/ionic-angular/SKILL.md) |
| Capacitor plugins in Angular | [capacitor-angular](../.agents/skills/capacitor-angular/SKILL.md) |
| Ionic major upgrade | [ionic-app-upgrades](../.agents/skills/ionic-app-upgrades/SKILL.md) |
| Capacitor major upgrade | [capacitor-app-upgrades](../.agents/skills/capacitor-app-upgrades/SKILL.md) |
| Audit / extend this harness | [harness-inspect](../.agents/skills/harness-inspect/SKILL.md), [harness-setup](../.agents/skills/harness-setup/SKILL.md) |

## Escalation Checklist

Any of these needs owner review before merge:

- [ ] The change would violate a constraint in [INVARIANTS.md](../INVARIANTS.md)
- [ ] Persisted storage keys or formats change
- [ ] Dependency, Gradle or SDK version changes
- [ ] `applicationId`, `versionCode`, signing or keystore changes
- [ ] Large refactor across pages and modules (e.g. the moves to standalone or signals in the upgrade plan)
