---
type: graph
title: Graph overview
---

# Graph overview

The most-connected relationships (top 40). Full list in [[edges]]. In Obsidian, open `overview.canvas` for a draggable version.

```mermaid
graph LR
  write_marketing_post["Write a marketing post, email or ad"] -->|reads| sixteen_habits["The 16 Habits — canonical list"]
  build_a_slide_deck["Build a slide deck (PPTX)"] -->|reads| sixteen_habits["The 16 Habits — canonical list"]
  habit_01_hansei["Habit 1: Hansei — Self-Reflection"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  sixteen_habits["The 16 Habits — canonical list"] -->|contains| habit_01_hansei["Habit 1: Hansei — Self-Reflection"]
  hard_rules_checklist["Hard rules checklist (run before deliv"] -->|governs| write_marketing_post["Write a marketing post, email or ad"]
  genba_ikigai_foundations_course["Genba Ikigai Foundations (the course)"] -->|is_delivered_on| companion_app["Genba Ikigai Companion app"]
  companion_app["Genba Ikigai Companion app"] -->|is_accompanied_by| genba_ikigai_foundations_course["Genba Ikigai Foundations (the course)"]
  build_a_module["Build a module (Modules 1-4)"] -->|reads| sixteen_habits["The 16 Habits — canonical list"]
  pillar_1_leading_self["Pillar 1: Leading Self (Habits 1-4, Mo"] -->|is_part_of| sixteen_habits["The 16 Habits — canonical list"]
  pillar_2_leading_the_tribe["Pillar 2: Leading the Tribe (Habits 5-"] -->|is_part_of| sixteen_habits["The 16 Habits — canonical list"]
  pillar_3_leading_through_problem_solving["Pillar 3: Leading Through Problem-Solv"] -->|is_part_of| sixteen_habits["The 16 Habits — canonical list"]
  pillar_4_leading_organisational_culture_change["Pillar 4: Leading Organisational Cultu"] -->|is_part_of| sixteen_habits["The 16 Habits — canonical list"]
  sixteen_habits["The 16 Habits — canonical list"] -->|groups| pillar_1_leading_self["Pillar 1: Leading Self (Habits 1-4, Mo"]
  sixteen_habits["The 16 Habits — canonical list"] -->|groups| pillar_2_leading_the_tribe["Pillar 2: Leading the Tribe (Habits 5-"]
  sixteen_habits["The 16 Habits — canonical list"] -->|groups| pillar_3_leading_through_problem_solving["Pillar 3: Leading Through Problem-Solv"]
  sixteen_habits["The 16 Habits — canonical list"] -->|groups| pillar_4_leading_organisational_culture_change["Pillar 4: Leading Organisational Cultu"]
  habit_02_humility["Habit 2: Humility — Inverted Pyramid"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  habit_04_respect["Habit 4: Respect — Mutual Trust"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  habit_10_problem_solving_coach["Habit 10: Being a Problem-Solving Coac"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  sixteen_habits["The 16 Habits — canonical list"] -->|contains| habit_02_humility["Habit 2: Humility — Inverted Pyramid"]
  sixteen_habits["The 16 Habits — canonical list"] -->|contains| habit_04_respect["Habit 4: Respect — Mutual Trust"]
  sixteen_habits["The 16 Habits — canonical list"] -->|contains| habit_10_problem_solving_coach["Habit 10: Being a Problem-Solving Coac"]
  genba_ikigai_book["Genba Ikigai — Leading to Serve, 2nd E"] -->|is_source_for| sixteen_habits["The 16 Habits — canonical list"]
  hard_rules_checklist["Hard rules checklist (run before deliv"] -->|governs| build_a_slide_deck["Build a slide deck (PPTX)"]
  genba_ikigai_framework["Genba Ikigai — Leading to Serve (the f"] -->|is_expressed_through| sixteen_habits["The 16 Habits — canonical list"]
  hard_rules_checklist["Hard rules checklist (run before deliv"] -->|governs| build_a_teachable_embed["Build a Teachable HTML embed"]
  hard_rules_checklist["Hard rules checklist (run before deliv"] -->|is_checked_against| rule_color_system["Genba Ikigai colour system (tokens.jso"]
  rule_color_system["Genba Ikigai colour system (tokens.jso"] -->|is_checked_by| hard_rules_checklist["Hard rules checklist (run before deliv"]
  habit_06_building_the_tribe["Habit 6: Building and Leading the Trib"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  habit_07_mendoumi["Habit 7: Mendoumi — Caring for Others"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  habit_14_engaging_others["Habit 14: Engaging Others"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  sixteen_habits["The 16 Habits — canonical list"] -->|contains| habit_06_building_the_tribe["Habit 6: Building and Leading the Trib"]
  sixteen_habits["The 16 Habits — canonical list"] -->|contains| habit_07_mendoumi["Habit 7: Mendoumi — Caring for Others"]
  sixteen_habits["The 16 Habits — canonical list"] -->|contains| habit_14_engaging_others["Habit 14: Engaging Others"]
  sixteen_habits["The 16 Habits — canonical list"] -->|is_expressed_through| genba_ikigai_house["The Genba Ikigai house diagram"]
  habit_03_integrity["Habit 3: Integrity — Building Your Wor"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  habit_05_visual_management["Habit 5: Visual Management"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  habit_13_climbing_the_mountain["Habit 13: Climbing the Mountain — PDCA"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  habit_15_andon["Habit 15: Andon — Supporting Others"] -->|is_listed_in| sixteen_habits["The 16 Habits — canonical list"]
  sixteen_habits["The 16 Habits — canonical list"] -->|contains| habit_03_integrity["Habit 3: Integrity — Building Your Wor"]
```
