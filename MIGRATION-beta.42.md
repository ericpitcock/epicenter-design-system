# Migrating to 2.0.0-beta.42

Interface colors now belong to a **level** instead of a kind of element:

| Level | Token | What is on it |
|---|---|---|
| 0 | `--interface-level-0` | The page |
| 1 | `--interface-level-1` | Anything on the page: cards, panels, menus, dialogs, toasts |
| 2 | `--interface-level-2` | A control on a surface: inputs, buttons, checkboxes, toggles |

A control is painted one level above the area it is in. The stylesheet can't see your
layout, so it assumes every area is a surface. **The main work in this migration is marking
the areas that are the page itself.** Nothing fails to build if you skip it, so check the
app visually.

This guide is written for an agent working in an app that uses the packages. Follow the
steps in order. It applies to Vue and React.

## 1. Update the packages

Move every `@ericpitcock/epicenter-*` package the app uses to `2.0.0-beta.42` together. Keep
the app's own style of version range.

If the app uses `epicenter-icons-vue` or `epicenter-icons-react`, run its icon generator
afterwards (usually `npm run postinstall`). `npm install <package>` skips it, and icon imports
then fail. Restart any dev server that was running, or it keeps serving the old styles.

## 2. Mark the page and your own surfaces

Find what paints a background:

```bash
grep -rnE "interface-(bg|surface|foreground|overlay)" src/
```

For each element that is painted, decide what it is:

| The element | Do this |
|---|---|
| Shows the page color and holds content, such as `<main>` or a page header | Add `ep-level-0` |
| Is a panel you built, such as a sidebar or a section with `--interface-surface` | Add `ep-level-1` |
| Is an `EpContainer` you gave a surface background | Add `ep-level-1` |
| Is a card, menu, dropdown, dialog, toast, tooltip, banner, notification, footer, or other panel from the package | Nothing. It is already level 1 |

```diff
-<main class="main">
+<main class="main ep-level-0">
   <ep-input />            <!-- level 1 -->
-  <section class="panel">
+  <section class="panel ep-level-1">
     <ep-input />          <!-- level 2 -->
   </section>
 </main>
```

Rules:

- Mark areas, never single controls.
- The nearest marked ancestor wins, so a surface inside a page area needs its own
  `ep-level-1`. Without it, its controls are the same color as the surface.
- Both classes paint the background, so you can delete a `background: var(--interface-bg)` or
  `background: var(--interface-surface)` they replace. Your own unlayered `background` still
  wins, so an image or gradient is safe.
- If the page color is set on `<body>` only, put `ep-level-0` on the app's root element or on
  `<body>`, then check that every surface inside is marked.
- An app that is one big surface needs no marks.

## 3. Replace the tokens whose meaning changed

`--interface-bg` and `--interface-surface` still work. They are levels 0 and 1.

`--interface-foreground` and `--interface-overlay` are now **the color of a control in the
current area**. Both are level 2 on a surface and level 1 on the page. Check every use in the
app's own CSS:

| You used it for | Use now |
|---|---|
| A control's fill | `--interface-foreground`, unchanged |
| A popover, menu, or other floating panel | `--interface-surface`, with `ep-level-1` on the element |
| A stripe, a hovered row, or a quiet block | `--interface-level--accent` |
| Something that must match what it sits on, such as a sticky header | `--interface-level` |

A hover that went from `--interface-surface` to `--interface-surface--accent` still works.

`--interface-foreground--accent` is now slightly **darker** than the area in both themes, and
`--interface-overlay--accent` is the same color as `--interface-overlay`. If a hover state
moved from `--interface-overlay` to its accent, it no longer shows. Use
`--interface-level--accent`, or change the border.

## 4. Move theme overrides to the level tokens

Find where the app sets an interface token itself:

```bash
grep -rnE "^\s*--(interface-[a-z-]+|border-color[a-z-]*|shadow--[a-z]+)\s*:" src/
```

Overriding an old name now reaches only part of the interface. Set the level instead:

| Was | Now |
|---|---|
| `--interface-bg` | `--interface-level-0` |
| `--interface-bg--accent` | `--interface-level-0--accent` |
| `--interface-surface` | `--interface-level-1` |
| `--interface-surface--accent` | `--interface-level-1--accent` |
| `--interface-foreground`, `--interface-overlay` | `--interface-level-2` |

Two old overrides may collapse into one here. Keep the control's color, not the popover's:
floating panels are level 1.

Apps that only set `--primary-color`, `--neutral-color`, and the other seeds need no change.

## 5. Remove workarounds

Delete overrides that only existed to make a control or panel stand out from its background,
such as `--ep-input-bg-color` or `--ep-table-sticky-column-bg-color` set to an interface
token. Once the areas are marked, they are correct on their own. Keep any that set a brand
color or a deliberate look, and leave it alone if you can't tell.

## 6. What looks different without any change from you

| | Before | Now |
|---|---|---|
| Page, light / dark | 0.923 / 0.259 | 0.945 / 0.259 |
| Surface, light / dark | 0.954 / 0.238 | 0.975 / 0.29 |
| Control on a surface, light / dark | 0.97 / 0.259 | 1 / 0.32 |
| `--border-color`, light / dark | 0.845 / 0.341 | 0.86 / 0.37 |

The numbers are OKLCH lightness. In dark, surfaces are now **lighter** than the page. They
used to be darker.

- Date pickers, tooltips, search results, chart tooltips, contextual lookup previews, and
  inline edit actions are the same color as any other surface.
- Banners and notifications are the color of a surface and use `--border-color`.
- Badges have a quiet fill, `--muted-fill`, that works on any level.
- Secondary buttons are filled like other controls, and no longer change fill on hover.
- Table stripes are slightly darker than the area. Hovered rows, and the current row in the
  command palette, are tinted with `--primary-color`.
- A table's header and sticky columns match the area the table is in.
- Anything that floats over the page casts a wider shadow, `--shadow--floating`. Dialogs
  keep the tighter `--shadow--modal`. `EpMenu` in a dropdown, `EpManageMenu`,
  `EpSearchTypeahead`, and the `EpInlineEdit` actions now have one too, so remove any you
  added to them.
- If you put `EpMenu` inside a dropdown panel of your own, each menu now casts a shadow inside
  that panel. Turn it off on the menus and put the shadow on the panel:

  ```css
  .my-panel { box-shadow: var(--shadow--dropdown); }
  .my-panel .ep-menu { --ep-menu-shadow: none; }
  ```

`--border-color--lighter` is darker than `--border-color` in light and lighter in dark. It used
to be the same color in light.

## 7. Other changes in this version

- `EpManageMenu`: `indicator` is now off by default. Pass it to keep the dot. The new
  `variant` prop takes `'primary'` (the default) or `'secondary'`, and the list opens with the
  selected option in view.
- `EpDialog`: a click on the dialog's own padding no longer closes it, nor does a drag that
  starts inside and ends on the backdrop.
- `EpFooter` (React): the slots are now laid out in a row, as in Vue. Their classes are
  `ep-footer__content__left`, `__center`, and `__right`, inside `ep-footer__content`. Update
  any CSS that used `ep-footer__left`, `__center`, or `__right`.

```bash
grep -rnEi "manage-?menu|ep-footer__(left|center|right)" src/
```

## 8. Check it

Run the app's build and type check. Then look at each main screen in light and dark, and
confirm that:

1. Every input and button stands out from what is behind it, in the page area, in a card, in
   a popover, and in a dialog.
2. No panel is the same color as the page.
3. A sticky table header or column matches the table's background.

To find controls that blend in, paste this in the browser console on each screen. It lists
controls with the same fill as the area behind them:

```js
[...document.querySelectorAll('.ep-input, .ep-textarea textarea, .ep-button')].filter(control => {
  const fill = getComputedStyle(control).backgroundColor
  let area = control.parentElement
  while (area && /^(rgba\(0, 0, 0, 0\)|transparent)$/.test(getComputedStyle(area).backgroundColor)) {
    area = area.parentElement
  }
  return area && fill === getComputedStyle(area).backgroundColor
})
```

An element in the list is usually inside a surface that needs `ep-level-1`. Report any screen
you couldn't check, and any color you weren't sure about, instead of guessing.
