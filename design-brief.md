# Design brief: mobile workout session screen

Agreed on 2026-12-23.

## Decisions

- Mobile only: web first, native iPhone and Android apps later. No watches.
- Wide screens show the phone layout centred in a narrow column.
- Main problems to solve: too much scrolling to find the current set, too many taps to log it.
- Keep the brand: warm light background, black type, orange `#ff6600`. Dark stays an option.
- Creative Platform generates flat pictures as concepts. Nothing was built into the app at that stage.
- One exercise fills the screen; swipe or open a list to move between exercises.
- One large "Set done" button; weight and reps pre-filled, with − / + beside them.
- Rest timer is a bottom panel with +15 sec and Skip; the exercise stays visible.
- Technique is a small link. Replace, superset and reorder sit in a "⋯" menu; reorder happens in the exercise list.
- Bottom navigation is hidden during a workout; leaving is an explicit exit.
- First output: three different concepts of the main screen, in Russian, light theme.
  After one is chosen: its other states (logging, resting, finished) and the dark version.

## Sample content for the pictures

- Workout: «Спина и Грудь», exercise 2 of 8.
- Exercise: «Подтягивания в гравитроне», assistance 35 kg, target 8–10 reps, 1 warm-up and 4 working sets.
- Overall progress: sets done out of 25, total workout time.

## Chosen direction (2026-12-26)
The user liked concepts H (segmented ring, exercise percent) and J (exercise and whole-workout progress). They are combined in concept K: ring for the current exercise, scale of 8 blocks for the whole workout, finish flag with sets left. Percent counts sets, warm-up included (not yet confirmed by the user).
- The user approved K. Its states (set ready, set logged with undo, rest panel, workout finished) in light and dark are in `design/` (`states.html`, add `#dark` for the dark version). Sample numbers only.
- Built into the app on 2026-12-26 (`workout.js`, `workout.css`); `Preview.html` still shows the old screen.
