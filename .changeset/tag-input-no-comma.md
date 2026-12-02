---
'@vex/ui': minor
---

`VxTagInput`: `comma-splits` (default on) turns off splitting at commas, so only Enter adds a value, a comma can be part of it (a regular expression like `/a{3,}/`), and pasted lines add one value each. New `problems` prop (value → reason) marks a chip already in the list as a problem: red, with the reason on hover and for screen readers.
