# Migrating to 2.0.0-beta.36

EpOverlay is now EpDialog. Autofill is off by default on text inputs, and badges have a fixed height. Rename every use of EpOverlay. Check name, address, and other fields people fill from a browser or password manager, and any badge with custom padding.

This applies to both `@ericpitcock/epicenter-components-vue` and
`@ericpitcock/epicenter-components-react`. Badges also gained a `large` size, left and
right icons, and custom properties for letter spacing and text transform. Those are
opt-in.

## 1. EpOverlay is now EpDialog

The component is a modal dialog, and its classes were already `.ep-dialog`. Props, slots,
events, and classes are the same. There is no alias for the old names.

| Before | Now |
|---|---|
| `EpOverlay`, `<ep-overlay>` | `EpDialog`, `<ep-dialog>` |
| `EpOverlayProps` (React) | `EpDialogProps` |
| `--ep-overlay-*` | `--ep-dialog-*` |

An old `--ep-overlay-*` property is ignored without an error, so search for those too:

```bash
grep -rnE "EpOverlay|ep-overlay" src/
```

`--overlay-color` and `--interface-overlay` are different tokens and haven't changed.

## 2. Text inputs no longer autofill unless you set autocomplete

`EpInput` and `EpTextarea` now block browser autofill, 1Password, LastPass, Bitwarden,
and Dashlane. So do the search fields, command palettes, table search, and date picker.

Any field that should autofill needs an `autocomplete` value:

```diff
-<ep-input v-model="name" label="Name" />
+<ep-input v-model="name" label="Name" autocomplete="name" />
```

In React the prop is `autoComplete`.

- Inputs with `type="email"`, `type="password"`, or `type="tel"` still autofill. Set
  `autocomplete="off"` to block those too.
- An input that already sets `autocomplete` to anything but `off` works as before.
- An input that already sets `autocomplete="off"` now blocks password managers as well.
- `data-1p-ignore` and `data-lpignore` can go from plain text inputs. They are set for you.
- `EpSignIn` used to hide its fields from 1Password. They can now be filled.

To find the inputs to check:

```bash
grep -rnEi "<ep-?(input|textarea)" src/
```

## 3. Badges have a fixed height

A badge is 22px tall, the same as a small button. An unstyled badge looks the same as
before. Top and bottom padding no longer makes one taller, so set the height instead:

```diff
 .my-badge {
-  --ep-badge-padding: 0.4rem 1rem;
+  --ep-badge-height: 2.6rem;
+  --ep-badge-padding: 0 1rem;
 }
```

- The default `--ep-badge-padding` is `0 var(--space--2)`, down from
  `var(--space--1) var(--space--2)`. Anything that reads it for its own padding loses the
  top and bottom.
- A larger `--ep-badge-font-size` no longer makes the badge taller.
- A badge whose text wraps needs `--ep-badge-height: auto`.
- The badge is `inline-flex`, not `inline-block`. This also affects other elements that
  borrow the `ep-badge` class.

## 4. Badge text is wrapped in a label element

The text now sits in `.ep-badge__label` rather than directly in `.ep-badge`. Update any
CSS or test that relies on the badge's direct children. If you put an icon in the default
slot, move it to the `icon-left` or `icon-right` slot in Vue, or to `iconLeft` or
`iconRight` in React, to get the right spacing.

## 5. The text--uppercase class no longer works on badges

The badge now sets its own letter spacing and text transform, which win over the class.
Use the new properties:

```css
.my-badge {
  --ep-badge-letter-spacing: 0.1rem;
  --ep-badge-text-transform: uppercase;
}
```

Setting `letter-spacing` and `text-transform` on the badge in your own CSS still works, as
long as that CSS isn't in a cascade layer.

## 6. Dialogs have more padding and a smaller heading

This affects `EpDialog` when it uses the header or footer slot. To keep the old look:

```css
.ep-dialog {
  --ep-dialog-padding: var(--space--6);
  --ep-dialog-header-font-size: var(--font-size--large);
}
```
