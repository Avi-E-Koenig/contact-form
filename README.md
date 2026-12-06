# Frontend Mentor - Contact form solution

This is a solution to the [Contact form challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/contact-form--G-hYlqKJj). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [Running it locally](#running-it-locally)
  - [Decisions the design left open](#decisions-the-design-left-open)
  - [Accessibility trade-offs](#accessibility-trade-offs)
  - [What I learned](#what-i-learned)
  - [What tripped me up](#what-tripped-me-up)
  - [Accessibility checks](#accessibility-checks)
  - [Continued development](#continued-development)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

A contact form that checks every field on submit, ties each error to its field for screen readers, and announces a success toast once everything is valid. It asks for names, email, a query type, a message and consent. Built as part of Frontend Mentor's Introduction to web accessibility path and reviewed against WCAG 2.2 AA, with one known exception: the design's default field borders (see [Accessibility trade-offs](#accessibility-trade-offs)).

### The challenge

Users should be able to:

- Complete the form and see a success toast message upon successful submission
- Receive form validation messages if:
  - A required field has been missed
  - The email address is not formatted correctly
- Complete the form only using their keyboard
- Have inputs, error messages, and the success message announced on their screen reader
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page

### Screenshot

![The form at desktop width after an empty submit with a malformed email: every field shows its error in red](./screenshots/desktop-error-state.jpg)

<img src="./screenshots/mobile-success-toast.jpg" alt="The form on a 375px phone with the 'Message Sent!' toast at the top" width="375">

### Links

- Solution URL: [Contact form on Frontend Mentor](https://www.frontendmentor.io/solutions/accessible-contact-form-with-tied-errors-and-a-status-toast-sass-ts-oCLt9FzYrK)
- Repository URL: [github.com/Avi-E-Koenig/contact-form](https://github.com/Avi-E-Koenig/contact-form)
- Live Site URL: [avi-e-koenig.github.io/contact-form](https://avi-e-koenig.github.io/contact-form/)

## My process

Colours, type, spacing and every state come from the Figma file: default, hover, focus and active, error, and success. Element positions were compared with the Figma frames at 375px, 768px and 1440px, including the error state and the toast, and match exactly.

### Built with

- Semantic HTML5: a `<label for>` on every field, the query type radios in a `<fieldset>` with a `<legend>`, the right input `type` and `autocomplete` values, and `required`
- Sass (modules and tokens)
- TypeScript in strict mode, compiled to ES modules, with no framework and no validation library
- `node:test` for the validation rules, run in CI before every deploy
- The self-hosted Karla variable font from the starter files
- GitHub Actions to build, test and deploy to GitHub Pages

### Running it locally

The compiled CSS and JS go to `build/`. Browsers block ES modules on `file://`, so it needs a local server:

```bash
npm ci
npm run build
npm run serve
npm test
```

### Decisions the design left open

- **After a valid submit the form clears**, so it is ready for another message, and the toast hides after 5 seconds. The Figma success frame keeps the values behind the toast.
- **Errors appear on submit, and clear as soon as the field is fixed.** A new error never appears while you type: an email half-typed is not "invalid" yet.
- **The email has two messages:** "This field is required" when it is empty, and "Please enter a valid email address" when it is malformed.
- **Added: a green focus ring** (5.06:1 on white) on every control. The design only turns a focused field's border green, which is easy to miss, and shows no focus style for the radios, the checkbox or the button. On the radios the ring goes round the whole card, because the radio inside is only 20px.
- **The toast slides in** only when `prefers-reduced-motion` allows it.
- **Text fields show a text cursor**, not the hand from the Figma hover frame, so they read as places to type. The hand stays on the radio cards, the checkbox and the button.

### Accessibility trade-offs

- **The `*` has no legend.** WAI's forms tutorial suggests explaining the asterisk once at the top of the form, but the design has no such line. Every field here is required, so the `*` never separates required from optional. Screen readers hear "required" from the `required` attribute, and the `*` is hidden from them with `aria-hidden`. An early submit shows "This field is required" next to each field. With visible labels and those messages, this meets WCAG 3.3.2 Labels or Instructions without adding a line the design doesn't have.
- **Field and radio borders are 2.72:1**, under the 3:1 that WCAG 1.4.11 Non-text Contrast asks for UI boundaries. They are the design's grey-500 (#86A2A5); every label sits outside its field, and hover, focus, error and the selected radio all move to colours that pass (green 5.06:1, red 4.56:1).
- **Errors are not `aria-live`.** On a failed submit, focus moves to the first field to fix, and the screen reader reads its label, "invalid" and its message together. The rest are read as you reach each field. Six live regions firing at once would talk over that.

### What I learned

**Tie the error to the field only while it shows.** Each invalid control gets `aria-invalid` and an `aria-describedby` link to its message. Both come off once it's fixed, so a valid field isn't described by an empty element:

```ts
function showError(field: Field, message: string): void {
  field.error.textContent = message;
  field.error.hidden = false;
  for (const control of field.controls) {
    control.setAttribute("aria-invalid", "true");
    control.setAttribute("aria-describedby", field.error.id);
  }
}
```

The query type has two controls, so both radios carry the error.

**A lookup object of pure rules.** Each field maps to a rule that returns its message, or `""` when valid. An unchecked radio group or checkbox is missing from `FormData`, so a missing value is checked as `""`. With no DOM involved, `node:test` runs the rules directly:

```ts
export const validations: Record<FieldName, Rule> = {
  firstName: required,
  lastName: required,
  email: (value) =>
    required(value) ||
    (EMAIL_PATTERN.test(value.trim())
      ? ""
      : "Please enter a valid email address"),
  queryType: (value) => (value ? "" : "Please select a query type"),
  message: required,
  consent: (value) =>
    value ? "" : "To submit this form, please consent to being contacted",
};
```

**The live region has to exist before it speaks.** The toast sits inside a `role="status"` element that is in the HTML from the start. Showing the toast inside it gets announced; adding a new live region at that moment often isn't.

### What tripped me up

- **Fieldsets and flex `gap`.** A `<legend>` doesn't take part in its fieldset's flex layout, so the query type group spaces its legend and error with margins instead.
- **Figma's borders are inside the box.** The fields are 51px tall including a 1px border, so the padding is `calc(0.75rem - 1px)` to give that pixel back.
- **200% text on a 320px phone.** The card insets, field padding and the radio size were in rem, so they doubled with the text and pushed the radio cards 62px off the screen. They are now px, like icons, which leaves the room to the text.

### Accessibility checks

- Every text colour in the design passes WCAG AA; the lowest is the red error text at 4.56:1. The one failing pair is the default border (see the trade-offs).
- Keyboard only, in Chromium, Firefox and WebKit: six Tab stops in order (the radio group is one), arrow keys and Space pick a query type, Space ticks the consent box. An empty submit focuses the first field and shows all six errors. Fixing a field clears its error, and a valid submit shows the toast and clears the form.
- axe-core (WCAG 2.2 A/AA and best practices) on the empty form, the error state at 375, 768 and 1440px, and the success toast: no violations.
- A sweep from 320px to 1920px, landscape phones, 200% and 400% zoom, and 200% text, with the errors showing: no overflow.

### Continued development

- Test with a real screen reader (NVDA and VoiceOver), not only in scripted checks.
- Let the toast stay while it has keyboard focus or the pointer over it, for people who need longer to read it.

### AI Collaboration

I used [Claude Code](https://claude.com/claude-code) as a pair programmer:

- I chose the stack, keeping the design's border colour, clearing the form after success, the focus ring and leaving the `*` without a legend. Claude imported the Figma file, read the values from it, and drafted the markup, Sass, TypeScript, tests and this README.
- Scripted checks compared the build with the Figma frames, ran the keyboard flow in three browser engines, ran axe-core on every state, and swept screen sizes, zoom and text size.

## Author

- Frontend Mentor - [@Avi-E-Koenig](https://www.frontendmentor.io/profile/Avi-E-Koenig)
- GitHub - [@Avi-E-Koenig](https://github.com/Avi-E-Koenig)
