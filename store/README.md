# Store listing kit

Everything the App Store and Google Play ask for, in one place, ready to paste. The listing text lives in `apple/en-US/` and `google/en-US/`, one field per file (the layout fastlane uses).

## The app

| | App Store | Google Play |
|---|---|---|
| Name | Berlin Airlift for Bonaverde | Berlin Airlift: Coffee Cards |
| Bundle id / package | com.berlinairlift.app | com.berlinairlift.app |
| Price | Free, no in-app purchases | Free, no in-app purchases, no ads |
| Category | Food & Drink (secondary: Utilities) | Food & Drink |
| Devices | iPhones with NFC (`UIRequiredDeviceCapabilities` keeps it off iPads) | Phones with NFC |
| Copyright | 2026 Berlin Airlift contributors | |
| Support URL | GitHub issues for this repo | same |
| Privacy URL | PRIVACY.md in this repo | same |

## Privacy answers

**App Store, App Privacy:** Data Not Collected. No tracking. The app has no account, no analytics SDK, no ads and makes no network requests.

**Google Play, Data safety:**
- Does your app collect or share any of the required user data types? **No.**
- Is all user data encrypted in transit? Not applicable (no data leaves the phone).
- Account deletion: not applicable (no accounts).
- Store builds have no INTERNET permission (`STORE_BUILD=1` in `codemagic.yaml`, see `app/app.config.js`). Check the built manifest before answering.

## Ratings and declarations

**App Store age rating:** answer None or No to every question. Result: 4+.

**Google Play content rating (IARC):** category Utility, Productivity, Communication or Other. No violence, sexual content, language, controlled substances, gambling, user interaction, sharing of location or personal info, or digital purchases. Expected: Everyone / PEGI 3.

**Google Play target audience:** 18 and over. Not designed for children.

**Google Play ads:** No ads.

**Export compliance (Apple):** uses no non-exempt encryption (`ITSAppUsesNonExemptEncryption` is false in app.json).

**Government, news, financial, health, VPN declarations:** none apply.

## Screenshots

Drafts, rendered from the app's web preview: `store/screenshots/apple/` (1320 x 2868, iPhone 6.9 inch) and `store/screenshots/google/` (1080 x 1920), plus `store/screenshots/google/feature-graphic-1024x500.png` (1024 x 500). App Store frames must hold iPhone captures.

Each frame sells one job an owner has, with its own layout:

| # | Headline | The job | Layout |
|---|---|---|---|
| 1 | Own a Berlin coffee machine? Keep it brewing. ("For Bonaverde Berlin owners" under it) | Will this keep my machine going? | Airdrop onto the machine, home screen |
| 2 | Out of cards? Brewing again. | My cards ran out and the company is gone | Before and after split |
| 3 | Your usual pot. One tap. | Make my pot without thinking | Straight phone, giant button with tap rings |
| 4 | Buy a card online. Program it. Brew. | Where do I get cards now? | Box of blank cards, one card tapped on the phone, Ready to use |
| 5 | Roast tonight. Wake up to coffee. | Coffee ready when I wake up | Night into sunrise |
| 6 | Down to your last card? Copy it. | Save my last original card | One card in, copies out |
| 7 | Roasted fresh. Grown with care. | Love for the coffee and its growers | Woodgrain, type first |
| 8 | No account. No ads. No tracking. Just coffee. | Is there a catch? | Stacked manifesto, phone peeking in |

The brand is named once, under the frame 1 headline, never in a headline. The exact card to buy (with what not to buy) lives in the app's Help, not in the store images.
