# Handoff: Berlin Airlift store launch

Written Nov 12, 2026 and updated Dec 25, 2026, so a fresh session can pick this up from this file alone.
Private details (account names, ids, console pages) are in private notes kept outside the repo. Ask the maintainer for them before any store or CI step.

## What this is

Berlin Airlift is a free, open-source app (Apache 2.0) for owners of the Bonaverde Berlin coffee machine. It writes and reads the NFC coffee cards the machine uses, so owners can keep brewing after the company closed. Expo / React Native for iOS and Android, package and bundle id `com.berlinairlift.app`. The app collects nothing and makes no network calls in store builds.

## Done

- App: Home, Write a card, What's on this card?, Help (names the card to buy: MIFARE Ultralight EV1), About, demo mode for dev and web only. Protocol in `app/src/protocol/`, checked against 66 known cards. `tsc` clean, jest passing.
- Docs: README for owners, STORY, FAQ, CARDS (buying guide), NFC-PROTOCOL, DESIGN-SYSTEM, UX-SPEC, PRIVACY ("collects nothing").
- Icon: coffee bean on a green parachute, dark glow. Source in `tools/app-icon/make_icons.py`.
- Store kit in `store/`: listing text for both stores, privacy answers, review notes, 8 screenshot frames per store plus a Play feature graphic (`tools/store-screenshots`). ASO notes in `docs/gtm/aso-2026-11-12.md`.
- CI: `codemagic.yaml` has `ios-release` (TestFlight) and `android-release` (Play internal track, draft). Both run on `v*` tags or a manual start, and neither submits for review.
- Apple: bundle id registered with NFC Tag Reading. App Store Connect record "Berlin Airlift for Bonaverde". Its id is set in `codemagic.yaml`.
- Google Play: app created. Store listing (text, icon, feature graphic, 8 screenshots) saved. App content all done: privacy policy, no ads, no sign-in, 18+, Data safety (no data), content rating (rated 3+), Advertising ID No, Government No, Financial and Health No, trader status set. Category Food & Drink. The dashboard setup checklist is complete.

## Status on Dec 25, 2026

- Google Play: 1.0.2 (version code 6, the two-step card picker) is live in production since Nov 28. Managed publishing is off, so an approved update goes live by itself. The full description with the two-step picker and Start later is live (checked Dec 25).
- App Store: nothing is live yet. 1.0.1 (build 2) was rejected on Dec 4 (below). 1.0.2 (build 4, from main `76a22a4`, with both App Review fixes) is uploaded and processed in TestFlight. It is not attached to a version or submitted.
- TestFlight has no internal tester group yet. Whoever films the review video needs one with their Apple ID in it.
- Paste-ready App Review notes and the reply to Apple are in `store/apple/review/`. Their demo video parts are placeholders until a real video exists.
- The maintainer will film the video in March 2027. Build 4 expires in TestFlight about Mar 23, 2027, so film and resubmit by about Mar 16. A later video needs a new build first, and from April 2027 new uploads need the iOS 27 SDK. A Berlin owner filming from an external TestFlight build stays the fallback.
- How to film it: [store/apple/review/video-shot-list.md](../store/apple/review/video-shot-list.md).

## App Review, December 2026

Apple rejected iOS 1.0.1 (build 2) on Dec 4, 2026, for three reasons:

1. **2.1(a), bug.** "Write a card" showed an error on an iPad. iPads have no NFC, and an iPhone-only app still installs on them. Fixed in 1.0.2: the app now requires NFC to install on iOS, and a device without it gets a plain explanation.
2. **2.1, information needed.** Apple wants a video, filmed on a real iPhone, of the app writing and reading a card and the machine taking it. Still to record. Link it in App Review Information, then reply to Apple's message.
3. **2.3.10, metadata.** The description named another platform. The App Store description now says "An iPhone with NFC" and nothing else. That text is saved in App Store Connect (checked Dec 24). The in-app Help also named the other platform on iPhone; it now names only iPhones there.

Build 1.0.2 (3) has neither code fix and has expired in TestFlight. Build 1.0.2 (4) has both. Install build 4 from TestFlight, film the video with it, link the video in App Review Information, attach build 4 to version 1.0.2, paste `store/apple/review/notes.txt`, then reply to Apple with `store/apple/review/reply-1.0.2.txt` and resubmit. Replying and submitting are the maintainer's clicks.

## Open

1. **Real device card test.** Write and read a blank MIFARE Ultralight EV1 card on a real phone with a store build, and brew with it. This has not been done yet. The app can't yet tell a blank NTAG from a blank EV1, so a chip check via GET_VERSION waits until the bytes are confirmed on a device.
2. **Real screenshots and review video.** The store frames still come from the web preview. Replace them with real device captures (the write, done and read frames need a real card), and record an App Review video of a card write.
3. **iOS resubmission.** See App Review above. Before submitting, paste the current `store/apple/en-US/description.txt` into the version: its "how it works" lines now describe the two-step picker and Start later instead of the old Overnight drink.
4. **Portrait feature flag.** Play warns that the app requires `android.hardware.screen.portrait`. `app/plugins/withOptionalPortrait.js` marks it optional; it ships with the next Android build.
5. **First-user friction hunt.** Not run yet for this app.
6. **Move the iOS build to Xcode 27 before April 2027.** App Store Connect accepted build 1 with warning ITMS-90725: it was built with the iOS 26.5 SDK, and from April 2027 uploads must use the iOS 27 SDK (Xcode 27 or later). The pin is `environment.xcode` in `codemagic.yaml`. Do this after 1.0 is through App Review, and check first that the Expo version builds on Xcode 27.

## Lessons

- An `android-release` upload through the Play API also sends any changes waiting in Publishing overview for review. Check that nothing is pending there before starting a build, or expect them to be submitted.
- A blank release-notes placeholder is fine for internal testing, but production needs real notes per language.
- App Review guideline 2.3.10 covers text inside the app too, not only the listing. Search the app source for other platform names before an iOS submission.
- A store listing text change needs no new build. Android behaviour changes (like the portrait flag) do.

## Decisions made

- Free forever, public, open source, Apache 2.0. No landing page for now.
- Expo / React Native, not separate Kotlin and Swift apps.
- No analytics SDK. Store-native stats only, because the app promises no tracking.
- Store copy is positive and owner-focused ("For Bonaverde Berlin owners", community-made). The crowdfunding cautionary tale and the thanks to coffee growers live in README and STORY, not in store copy.
- iOS name "Berlin Airlift for Bonaverde", subtitle "Coffee Card Writer & Reader". The brand stays out of the subtitle and keyword field. Bonaverde and Berlin trademarks belong to their owners, and both listings say so.
- Look: green kept from the original machine, curved woodgrain style of the original wood design, cargo plane and parachute airdrop.
- No "free" and no AI claims in store images. Listing assets are not labelled as AI-made.
- Android release reuses the publisher's existing upload key (`android_signing` in `codemagic.yaml`).
- Agent instructions in this repo stay agent-neutral. No private info in the repo.

## Next 3 steps

1. By about Mar 16, 2027, with build 1.0.2 (4) from TestFlight, a blank MIFARE Ultralight EV1 card and the machine, write a card, read it back and brew with it. If that works, film Apple's demo video (iPhone, card and machine in frame) and capture real store screens in the same session.
2. Resubmit iOS 1.0.2 with the video link, the review notes and the reply in `store/apple/review/`.
3. Rebuild the store frames from real captures (`tools/store-screenshots`).
