---
'@vex/ui': minor
---

`VxTagInput`: `comma-splits` (default on) turns off splitting at commas, so only Enter adds a value and a comma can be part of it (a regular expression like `/a{3,}/`). New `problems` prop (value → reason) marks a chip already in the list as a problem: red, with the reason on hover and for screen readers.

Behaviour change for existing inputs with `allow-new`: pasting several lines now adds one value per line (each line also cut at commas, as before), where a single-line input used to join the lines into one value.
