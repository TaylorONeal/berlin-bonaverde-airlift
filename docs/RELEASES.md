# Release record

One row per build that reached a store console: version, build number, source commit, date and state. Add the row when you upload, with the commit you built from. If a fact isn't known, write "unknown" rather than guess.

Build numbers and states below were read in App Store Connect and Play Console on Dec 24, 2026. Dates are the consoles' own, in US Central time.

## iPhone (App Store)

Nothing is live yet.

| Version (build) | Uploaded | Source commit | State |
| --- | --- | --- | --- |
| 1.0.2 (4) | Dec 24, 2026 | `76a22a4` | In TestFlight, not submitted. The TestFlight build expires about Mar 24, 2027. |
| 1.0.2 (3) | Nov 27, 2026 | Unknown | Expired. Lacks both App Review fixes. |
| 1.0.1 (2) | Nov 19, 2026 | Unknown | Rejected Dec 4, 2026 |
| 1.0.0 (1) | Nov 2026 | Unknown | Never released |

## Android (Google Play)

| Version (code) | Uploaded | Source commit | State |
| --- | --- | --- | --- |
| 1.0.2 (6) | Nov 28, 2026 | Unknown | Live |
| 1.0.1 (5) | Nov 19, 2026 | Unknown | Not in use |
| 1.0.0 (4) | Nov 18, 2026 | Unknown | Internal testing |
| 1.0.0 (3) | Nov 17, 2026 | Unknown | Not in use |
| 1.0.0 (2) | Nov 17, 2026 | Unknown | Not in use |

## Next numbers

`codemagic.yaml` sets the build number itself: one more than the highest in TestFlight or on Play. Only the version (`version` in `app/app.json` and `app/package.json`) is set by hand.

App Review history and the open steps are kept privately by the maintainer.
