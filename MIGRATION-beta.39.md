# Migrating to 2.0.0-beta.39

Labels on `EpInput` and `EpSelect` now sit inside the field, and those fields are `xlarge`
by default. The label fills an empty field like a placeholder, then moves above the value.

This applies to both `@ericpitcock/epicenter-components-vue` and
`@ericpitcock/epicenter-components-react`. Fields without a label haven't changed.

To find the fields to check:

```bash
grep -rnEi "<ep-?(input|select)" src/
```

## 1. Labeled fields with no size are taller

| Field | Label | Size |
|---|---|---|
| Label, no `size` | inside | `xlarge` (was `default`) |
| Label, `size="xlarge"` | inside | `xlarge` |
| Label, any smaller `size` | above, as before | as set |
| No label | none | `default`, as before |

To keep a field as it was, move the label out. Its size goes back to `default` too:

```diff
-<ep-input v-model="name" label="Name" />
+<ep-input v-model="name" label="Name" label-position="outside" />
```

In React the prop is `labelPosition`.

## 2. A placeholder isn't shown while the label is inside

The label takes its place. If the placeholder says something the label doesn't, such as an
expected format, put it in the label or next to the field, or set `label-position="outside"`.

This includes the text of an empty select, such as "Select an option".

## 3. EpTextarea has a label

`label` and `labelPosition` are new and work the same way. With the label inside, the
textarea resizes vertically only, and its text size and padding match an `xlarge` input.
Without a label it hasn't changed.

If you already wrote your own `<label>` for a textarea, you can keep it.

`error`, `errorEnabled`, and `errorMessage` are new too, and work as they do on `EpInput`.

The `<textarea>` now sits in a `.ep-textarea__field` element inside `.ep-textarea`. Check any
CSS that selects it with `.ep-textarea > textarea`.

## 4. EpDatePicker

Pass `label` in `inputProps`. In React, `label`, `labelPosition`, and `size` also work as
props, and the input now has the same styling and calendar icon as in Vue. It had none before.
`error`, `errorEnabled`, and `errorMessage` work there as well. In Vue, pass them in `inputProps`.

In Vue, the input's id is now generated instead of always being `dp`, so two pickers on a
page no longer share one. Set `inputProps.inputId` if you relied on it.

The Vue calendar now opens when the input gets focus, so it works from the keyboard. The
arrow keys move between days, Enter picks one, and Escape closes it. Opening it no longer
empties the input.

In React, `enableCloseOnSelect={false}` now keeps the calendar open, and a range stays open
until both dates are picked. Before, it closed after any pick.

## 5. Accessibility

- A select keeps focus after its value changes. It used to drop it, so `blur` now fires when
  the person leaves the field, not on every change. Check any validation that runs on `blur`.
- An input, select, or textarea in its error state now has `aria-invalid`, and `aria-describedby` points
  at its error message.
- An `id` passed as a plain attribute now also connects the label.
- The fields in `EpSignIn` have labels instead of only placeholders.

## 6. `errorMessage` is enough to show an error

A field with an `errorMessage` is now in its error state and shows the message. `error` and
`errorEnabled` are optional:

- `error` is for an error with no message.
- `errorEnabled` keeps space for the message, so the form doesn't move when one appears.

This applies to `EpInput`, `EpSelect`, `EpTextarea`, `EpDatePicker`, and `EpInputStyler`. Code
that sets all three together works as before. If you always pass a message and switch `error`
on and off, the field is now always in error, so pass the message only when there is one:

```diff
-<ep-input :error="isInvalid" error-message="Enter an email" />
+<ep-input :error-message="isInvalid ? 'Enter an email' : ''" />
```

To find them:

```bash
grep -rnE "error-?[mM]essage" src/
```

## 7. Autofilled fields keep their colors

Inputs, selects, and textareas no longer take on the highlight that browsers and 1Password
add to filled fields. To show one, set `--ep-input-autofill-shadow`,
`--ep-select-autofill-shadow`, or `--ep-textarea-autofill-shadow`.
