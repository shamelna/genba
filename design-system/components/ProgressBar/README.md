# ProgressBar

Course and module progress: an 8px `border` track with an `accent` fill that turns `gold` at 100%.

- **Consumer provides:** a label, a count in words ("3 of 4 lessons"), and the percentage.
- Always print the count; colour alone never carries the state.
- Distribution charts (progress app) run low to high: `light`, `blue`, `amber`, `green`, `gold`.
