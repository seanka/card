# Design: Sean's NFC card site

**Status:** "The card is the button" is built. Sean chose it on 2026-12-22, as option A of a second round of three wireframes, because the first version (Option D) looked too plain. The page opens on an orange card in a real card's proportions that saves the contact when tapped anywhere. Four contact rows and the portfolio link follow. See [Built layout](#built-layout-the-card-is-the-button) and [Decisions](#decisions).

Everything reuses the portfolio's DESIGN.md: tokens, system fonts, the weight-900 name, the orange accent, 16/12/10px radii, no shadows, MOTION 1.

Phone behaviour marked "high" below was checked against primary sources or tested in the iOS Simulator (iOS 17, 26.5 and 27). Android was checked from Chromium and AOSP source only, not on a device.

## The moment we design for

- **Who and where:** someone Sean just met, standing in front of him, phone in one hand, possibly still talking. Indoors or in bright sunlight, often on mobile data.
- **How long:** a few seconds. The jobs, in order: save Sean as a contact, open one channel (LinkedIn, WhatsApp, email, Instagram), maybe look at the portfolio later.
- **How the page arrives:** iPhone XS and newer show a banner when the card is held near the top edge; a tap opens Safari (whether another default browser is used instead is unverified), and a locked phone asks to unlock first. Android with NFC on and the screen unlocked opens the browser directly; Android 17 shows an "open link" notification first. NFC does not fire while the camera is open, so those visitors use the printed QR.
- **Phone states:** a cold load every time (GitHub's 10-minute cache never helps a first tap), dark mode at night, enlarged system text. First screen after browser chrome: small Android Chrome about 360x560, iPhone SE Safari 375x548, iPhone 15/16 Safari 390x660 to 750, desktop 1280x800.
- **Secondary context:** the same URL shared in WhatsApp, iMessage, Slack or a LinkedIn DM. The preview comes only from static tags, because these bots do not run JavaScript. Opened later, the page may sit in an in-app browser that does not hand off to apps or save a .vcf, so the handles must be readable as text. On a laptop, saving a contact is awkward, so desktop shows a QR that moves the visitor to their phone.

## Critique of the card-look idea

**What is good about it**
- A business card is a bounded object, the one kind of thing DESIGN.md section 3 allows to be a card. The visitor taps a card and sees the same card, and since an NFC card usually stays in Sean's hand, the screen is the card they keep.
- On desktop, a landscape card gives 1280px of width a purpose instead of one lonely column.

**Where it fails**
- **360px width:** the phone is already the card. A card inside it costs a 16px margin plus 24px padding on each side, which leaves about 280px of 360 for content. The 40px name and the contact rows get cramped.
- **Landscape proportions:** an ID-1 card is 85.6 x 54 mm (1.586:1). At 360px it is 328 x 207px, 37% of a 560px first screen, to show four facts. Six actions at 48px need about 300px, more than the whole card. You either break the ratio (then it is a tall rounded panel, a generic link-in-bio page) or shrink targets below 44px.
- **Buttons inside a card:** a stack of equal buttons is the Linktree template. "Save my contact" becomes one of six when it is the one action that matters in person. A card-shaped object with no links inside invites a tap that does nothing.
- **Skeuomorphism versus the brand:** a chip graphic, contactless symbol, gloss, tilt or flip needs shadows, gradients or motion that DESIGN.md rules out. Without a shadow, white #FFFFFF on #F4F3EF is 1.11:1, so on a phone in sunlight the card reads as a slightly whiter band.
- **Large text:** a fixed ratio fights enlarged text. The card must grow (and stop looking like a card) or clip.
- **Desktop:** here the idea works. A 720px card at the real ratio, with the buttons on it, fits a 1280x800 window.

**What to keep**
- On phones: the card's front composition (name top left, photo top right, role and city below) without the frame.
- On desktop: the literal card at 1.586:1 with the actions on it, which is Sean's original picture.
- The QR as the "back of the card" on desktop, so a laptop visitor can move to their phone. And one filled action instead of several equal buttons.

## Layout options

Legend for all skeletons: `===` is the accent fill, `[in] [wa] [@] [ig]` and `(o)` are 24px monochrome brand marks, `~~~` is the fold of the first screen. Mobile skeletons are 360px wide; desktop is 1280x800.

### Option A: Literal card, actions below
The page opens on a landscape card at the exact ID-1 ratio showing only what a printed card shows: name, photo, role at company, city. Nothing in it is tappable. All actions sit directly under it as one list, with "Save my contact" first and filled.

```
 +--------------------------------+
 | Sean Kristian         +------+ |
 | Anderson              |      | |
 |                       | photo| |
 |                       | 72px | |
 |                       +------+ |
 |                                |
 | iOS Engineer at Fore Coffee    |
 | Jakarta, Indonesia             |
 +---- card 328x207, no links ----+

 +================================+
 | [+]  Save my contact  (accent) |
 +================================+
  [in]  Connect on LinkedIn     ->
        ------------------------
  [wa]  Chat on WhatsApp        ->
        ------------------------
  [@]   Email me                ->
        ------------------------
  [<>]  See my portfolio        ->
        ------------------------
  [ig]  Follow on Instagram     ->
~~~~ fold (360x560) ~~~~
 +--------------------------------+
 |  [^]  Share this card          |
 +--------------------------------+
```
```
+--------------------------------------------------------------------+
|        content 848px wide, centered, ~216px empty each side        |
|    +----------------------------+   +--------------------------+   |
|    | Sean Kristian     +------+ |   | [+]  Save my contact     |   |
|    | Anderson          |      | |   +--------------------------+   |
|    |                   |photo | |    [in] Connect on LinkedIn  ->  |
|    |                   | 96px | |         -------------------      |
|    |                   +------+ |    [wa] Chat on WhatsApp     ->  |
|    |                            |         -------------------      |
|    |                            |    [@]  Email me             ->  |
|    | iOS Engineer at Fore Coffee|         -------------------      |
|    | Jakarta, Indonesia         |    [<>] See my portfolio     ->  |
|    +------ card 440x277 --------+         -------------------      |
|                                      [ig] Follow on Instagram  ->  |
|    +-------+                        +--------------------------+   |
|    |QR code|  Scan to open this     | [^]  Share this card     |   |
|    |144px  |  card on your phone.   +--------------------------+   |
|    +-------+                                                       |
+--------------------------------------------------------------------+
```

- **Above the fold at 360x560:** the 328x207 card, Save (y 239 to 291), and five 48px rows; Share starts at y 567. 17px to spare.
- **Pros:** instant recognition of the object just tapped; six targets visible without shrinking any; identity in the hard-to-reach top, actions in the thumb zone; the card doubles as the chat preview image; verb labels ("Chat on WhatsApp", "Email me") are the clearest of the three.
- **Cons:** 37% of the first screen for four facts, about 60px of it empty; the name drops to about 25px; the card edge is faint in light mode; side-by-side name and photo sized in container units with no stacking rule break at 320px or 200% zoom; Share, a user-agent status line and a check icon add JS and claim a success the page cannot see.

### Option B: Thumb tray
The screen splits into a read zone (who Sean is) and a thumb zone in the lower third: a 2x2 grid of channel tiles and one filled "Save my contact" button, the lowest and largest target. On desktop the page becomes a landscape card with handles printed on it, Save turns into an outline button for mouse users, and a QR hands the visitor over to their phone.

```
+----------------------------------+
|        (flexible space)          |
| +-------+  Sean Kristian         |
| |       |  Anderson              |
| | photo |                        |
| | 80px  |  iOS Engineer          |
| +-------+  Fore Coffee           |
|            Jakarta, Indonesia    |
|            See my portfolio ->   |
|        (flexible space)          |
| +-------------+  +-------------+ |
| |(o) LinkedIn |  |(o) WhatsApp | |
| +-------------+  +-------------+ |
| +-------------+  +-------------+ |
| |(o) Instagram|  |(o) Email    | |
| +-------------+  +-------------+ |
| +==============================+ |
| |     (+) Save my contact      | |
| +==============================+ |
|      (status slot, empty)        |
~~~~ fold (360x560) ~~~~~~~~~~~~~~~~
| About me: the one-line pitch     |
| Phone        +62 821-1732-0004   |
| Email     and.seanka@gmail.com   |
+----------------------------------+
```
```
+--------------------------------------------------------------------+
| 1280x800, --bg. Card 720px wide, centered, 280px of --bg each side |
|   +------------------------------------------------------------+   |
|   |  +--------+               (o) LinkedIn       seankristian  |   |
|   |  |        |               -------------------------------  |   |
|   |  | photo  |               (o) WhatsApp  +62 821-1732-0004  |   |
|   |  |  96px  |               -------------------------------  |   |
|   |  +--------+               (o) Instagram          @_seanka  |   |
|   |                           -------------------------------  |   |
|   |  Sean Kristian            (o) Email  and.seanka@gmail.com  |   |
|   |  Anderson                 -------------------------------  |   |
|   |  iOS Engineer  (accent)                                    |   |
|   |  Fore Coffee                                               |   |
|   |  Jakarta, Indonesia                                        |   |
|   |  Engineered iOS apps                                       |   |
|   |  for 4+ years. Open to    +-----------------------------+  |   |
|   |  iOS roles, here or       | (v) Save my contact         |  |   |
|   |  abroad.                  +-----------------------------+  |   |
|   |  See my portfolio ->      .vcf for Contacts or Outlook     |   |
|   +------------------------------------------------------------+   |
|     card: 720 x 454 min (1.586:1, same shape as the NFC card)      |
|               +--------+                                           |
|               |   QR   |  On your phone? Scan to open              |
|               |  96px  |  this card and save my contact.           |
|               +--------+                                           |
+--------------------------------------------------------------------+
```

- **Above the fold at 360x560:** photo, name (30px), role, company, city, "See my portfolio" text link, four 160x56 tiles, Save at y 430 to 486. About 95px to spare.
- **Pros:** Save is the only filled shape and sits where a thumb lands; the most headroom for font scaling; the strongest desktop (real handles in each row plus the QR handoff); the WhatsApp link is pre-filled with "Hi Sean, this is ", which gets Sean the visitor's number.
- **Cons:** "WhatsApp" and "Instagram" cannot wrap, so the fixed 2x2 grid overflows at about 115% text on a 320px phone and 150% on 360px; 100svh tray, sticky Save, two unrelated layouts and a pointer-based Save restyle make it the hardest to test; adding or removing a channel leaves an orphan tile; tall iPhones show 100px gaps above and below the name.

### Option C: Portfolio sibling, calm list
A small sibling of the portfolio: the same tokens, the 40px weight-900 name, the accent "Now" line and the Contact section's rows (brand mark, channel, what it is for). One filled "Save my contact", four quiet rows, one outlined "See my portfolio". From 640px the column sits in a white 480px card.

```
+----------------------------------+
| +------+                         |
| |photo |                         |
| +------+                         |
| Sean Kristian                    |
| Anderson                         |
| Now: iOS Engineer at Fore Coffee |
| Based in Jakarta, Indonesia      |
| +==============================+ |
| |       Save my contact        | |
| +==============================+ |
| Phone, email and work details    |
| -------------------------------- |
| [in] LinkedIn       Work history |
| -------------------------------- |
| [wa] WhatsApp    Quick questions |
| -------------------------------- |
| [@]  Email       Longer messages |
| -------------------------------- |
| [ig] Instagram      Outside work |
~~~~ fold (360x560) ~~~~~~~~~~~~~~~~
| -------------------------------- |
| +------------------------------+ |
| |       See my portfolio       | |
| +------------------------------+ |
| Shipped apps and work history    |
+----------------------------------+
```
```
+--------------------------------------------------------------------+
|             +----------------------------------------+             |
|             |  [photo, 80px]                         |             |
|             |  Sean Kristian                         |             |
|             |  Anderson                              |             |
|             |  Now: iOS Engineer at Fore Coffee      |             |
|             |  Based in Jakarta, Indonesia           |             |
|             |  +==================================+  |             |
|             |  |         Save my contact          |  |             |
|             |  +==================================+  |             |
|             |  Phone, email and work details         |             |
|             |  ------------------------------------  |             |
|             |  [in] LinkedIn           Work history  |             |
|             |  ...  the same four rows and the       |             |
|             |  outlined See my portfolio button      |             |
|             |  as on the phone (card ~750px tall)    |             |
|             +----------------------------------------+             |
| card 480px wide, --surface, radius 16, no shadow, name 48px.       |
+--------------------------------------------------------------------+
```

- **Above the fold at 360x560:** photo, name, Now line, city, Save (y 260 to 308), its helper line, LinkedIn, WhatsApp and Email rows in full; Instagram is cut at the fold; the portfolio button needs a scroll.
- **Pros:** clearly the same person and site as the portfolio; three levels of emphasis instead of equal pills; purpose notes tell a stranger which channel to use; the simplest to build and test; honest state after the tap.
- **Cons:** no spare room at 360x560, so any font scaling pushes channels off screen; the 40px name overflows at 200% zoom on 360px; desktop is the phone column in a faint white box with no QR and no visible number or email; calm to the point of plain.

## How they score

Two judges scored each option from 1 to 5: one on phone use (first six rows), one on brand and upkeep (last six).

| Criterion | A Literal card | B Thumb tray | C Portfolio sibling |
|---|---|---|---|
| Time to contact saved | 3* | 5 | 4 |
| First screen at 360x560 | 4 | 5 | 3 |
| Thumb reach and tap targets | 4 | 5 | 4 |
| Clarity for a new contact | 4 | 4 | 5 |
| Accessibility | 3 | 3 | 4 |
| Holds up on small phones and slow 4G | 3 | 3 | 4 |
| Brand fit, still its own thing | 3 | 3 | 4 |
| Avoids the generic Linktree look | 3 | 3 | 4 |
| Desktop and shared-link experience | 4 | 5 | 3 |
| Page weight and build simplicity | 3 | 2 | 5 |
| Ease of editing details | 3 | 2 | 4 |
| Ages well, no fragile tricks | 3* | 3 | 5 |
| **Phone-use judge** | 21 | 25 | 24 |
| **Brand-and-upkeep judge** | 19 | 18 | 25 |
| **Total (of 60)** | **40** | **43** | **49** |

\* Both judges docked A partly for the `download` attribute on the vCard link. The iOS simulator tests later showed it makes no difference (the contact sheet opens either way), so these two scores understate A slightly. A still comes last.

- **A's biggest flaw:** a non-interactive card takes 37% of the first screen and leaves 17px spare, and its side-by-side name and photo break at 320px or 200% zoom.
- **B's biggest flaw:** the most fragile and hardest to maintain; the fixed 2x2 grid overflows with large text and breaks into an orphan tile the first time a channel changes.
- **C's biggest flaw:** no fold margin on a 360x560 screen, and a plain desktop with no QR handoff or visible contact details.

## Built layout: The card is the button

This replaces Option D below and isn't the first round's Option A, whose card did nothing when tapped. Where the sections under Option D disagree with this one, this one is right.

```
+==================================+
| Sean Kristian           +------+ |
| Anderson                | photo| |
|                         +------+ |
| iOS Engineer at Fore Coffee      |
| Jakarta, Indonesia               |
| +------------------------------+ |
| |     (+) Save my contact      | |
| +------------------------------+ |
+======== orange, 1.586:1 =========+
 ----------------------------------
 [in] seankristian         LinkedIn
 ----------------------------------
 [wa] +62 821-1732-0004    WhatsApp
 ----------------------------------
 [@]  and.seanka@gmail.com    Email
 ----------------------------------
 [ig] @_seanka            Instagram
 ----------------------------------
 See my portfolio
~~~~ fold (360x560) ~~~~~~~~~~~~~~~~
```

- **One target:** the Save link stretches over the whole card with `::after`, so a tap on the name or photo saves too. The `h1` stays outside the link, so its accessible name is just "Save my contact". Hover and press turn the whole card `--accent-pressed`, and the focus ring goes around the card in `--text`, because an accent ring would vanish against the fill.
- **Card size:** the column's width at 1.586:1 (328x207 at 360px, 358x226 at 390px). The ratio is a minimum, so large text makes the card taller and the photo wraps under the name. Nothing is clipped.
- **Rows:** the handle is the main text and the app name sits on the right. "See my portfolio" is the last row, as an underlined link.
- **No hint line:** "Next, scroll down to Create New Contact." went because it wasn't clear what it meant. The versions for other phones went with it, so the page has no script.
- **First screen at 360x560:** the last link ends at y 503.
- **640 to 1023px:** the same column, 480px wide, centered.
- **1024px and up:** a 1064px container with the card at 520x328. With a mouse or trackpad, the back of the card (caption and a 168px QR) sits beside it, and the contacts go below in four columns. Touch screens get no QR, so the rows fill the space beside the card.
- **Dials:** ENERGY 2, RHYTHM 2, MOTION 1. The orange card is the one focal point.

## First version: Option D, card front and calm list

C is the base (highest total, best brand fit, simplest build). Grafts: from A, the card-front composition (name left, photo right) on phones and the QR as the card's back on desktop; from B, the landscape ID-1 card with handles on desktop, the WhatsApp prefill and real fold headroom; from research, an iPhone hint under Save and a static .vcf. Cut: the card on phones, Share, the check-icon success state, container-unit sizing, the 100svh tray, the sticky Save, the pointer-based Save restyle, the About section and the purpose notes (replaced by real handles, which also work when an app or the .vcf fails).

```
+----------------------------------+
|                         +------+ |
| Sean Kristian           | photo| |
| Anderson                | 64px | |
|                         +------+ |
| Now: iOS Engineer at Fore Coffee |
| Based in Jakarta, Indonesia      |
|                                  |
| +==============================+ |
| |     (+) Save my contact      | |
| +==============================+ |
| (one-line hint for this phone)   |
| -------------------------------- |
| [in] LinkedIn       seankristian |
| -------------------------------- |
| [wa] WhatsApp  +62 821-1732-0004 |
| -------------------------------- |
| [@]  Email  and.seanka@gmail.com |
| -------------------------------- |
| [ig] Instagram          @_seanka |
| -------------------------------- |
| +------------------------------+ |
| |       See my portfolio       | |
| +------------------------------+ |
~~~~ fold (360x560) ~~~~~~~~~~~~~~~~
```
```
+--------------------------------------------------------------------+
| +--------+                        +==============================+ |
| |        |                        |     (+) Save my contact      | |
| | photo  |                        +==============================+ |
| |  96px  |                        (one-line hint for this device)  |
| +--------+                        -------------------------------- |
|                                   [in] LinkedIn       seankristian |
| Sean Kristian                     -------------------------------- |
| Anderson                          [wa] WhatsApp  +62 821-1732-0004 |
| Now: iOS Engineer at Fore Coffee  -------------------------------- |
| Based in Jakarta, Indonesia       [@]  Email  and.seanka@gmail.com |
|                                   -------------------------------- |
|                                   [ig] Instagram          @_seanka |
|                                   -------------------------------- |
|                                   +------------------------------+ |
|                                   |       See my portfolio       | |
|                                   +------------------------------+ |
+---- card 720 wide, 454 min tall (1.586:1, the NFC card shape) -----+

  +--------+
  | QR     |  Scan to open this card on your phone.
  | 120px  |  (mouse and trackpad screens only)
  +--------+
```

**Above the fold.** At 360x560 (24px top padding): name and photo y 24 to 100, Now line 108 to 132, city 136 to 156, Save 180 to 232, hint 240 to 260, four rows 276 to 473, "See my portfolio" 497 to 545. Every target is on the first screen, and the channels have about 87px to spare (about 72px on a 375x548 iPhone SE, where the portfolio button sits right at the fold). By our estimate all four channels still fit at 130% system text. On 390x660 and taller everything fits with 100px or more to spare; the page stays top-aligned and the rest is empty `--bg`.

### Content order and exact labels
1. `h1` "Sean Kristian Anderson", with the photo to its right: `img` alt "Portrait photo of Sean Kristian Anderson", 64px square, radius 12.
2. Now line: "Now: iOS Engineer at Fore Coffee" (accent).
3. "Based in Jakarta, Indonesia" (muted).
4. "Save my contact": an `a` to `sean-kristian-anderson.vcf` with `download`, a 20px person-plus glyph (`aria-hidden`). Visual order equals DOM order, so a screen reader reaches it right after the identity.
5. Hint line, one line, picked by platform: iPhone and iPad "Next, scroll down to Create New Contact." (in the simulator the button was below the fold even on a Pro Max); Android "Then open the downloaded file to add me."; anything else and no-JS "Adds my number and email to your contacts."
6. Visually hidden `h2` "Other ways to reach me", then a `ul` of four row links, label and handle: LinkedIn / seankristian, WhatsApp / +62 821-1732-0004, Email / and.seanka@gmail.com, Instagram / @_seanka. No GitHub row.
7. "See my portfolio" (outlined).
8. Desktop only, not a link: the QR with "Scan to open this card on your phone."

### Sizes, spacing and type
- **Column:** one column, left-aligned, 16px side padding, max width 480px, centered above 512px. Top padding 24px narrow, 48px from 640px. Bottom padding 32px plus `env(safe-area-inset-bottom)`, with `viewport-fit=cover`. No `100vh` anywhere.
- **Identity row:** flex, `flex-wrap: wrap`, gap 16px, items centered. Name block `flex: 1 1 10em`; photo `flex: 0 0 64px`. When the column gets narrow (200% zoom, very large text) the photo wraps below the name instead of squeezing it.
- **Type (system stack, weights 400/500/700/900 only, nothing under 14px):** name `clamp(2rem, 10vw, 2.5rem)` (32px at 320, 36px at 360, 40px from 400), weight 900, line-height 1.05, letter-spacing -0.02em, `text-wrap: balance`, so it breaks as "Sean Kristian / Anderson" beside the photo. Now line 1rem/1.5, 500, `--accent`. City 0.875rem/1.4, 500, `--text-muted`. Save label 1.0625rem, 500. Hint 0.875rem/1.4, 500, `--text-muted`. Row label 1rem, 500, `--text`; handle 0.875rem, 500, `--text-muted`. QR caption 1rem, 400, `--text-body`.
- **Gaps:** name row to Now 8px, Now to city 4px, city to Save 24px, Save to hint 8px, hint to list 16px, list to portfolio 24px.
- **Targets:** Save 328 x 52px, radius 10. Rows at least 48px tall, padding 12px 8px with -8px side margins, so the press fill and focus ring clear the text; mark 24px, 12px gap, label, handle pushed right with `margin-left: auto`. If a row runs out of width (320px or large text), the handle wraps under the label and never truncates. 1px `--divider` hairlines above, between and below the rows. Portfolio button 328 x 48px, radius 10.
- **Photo:** one 256x256 JPEG (13 KB), a head-and-shoulders crop of the studio portrait `IMG_9216.jpg` in Firebase Storage. `width`/`height` set, `fetchpriority="high"`, never lazy. JPEG rather than WebP because the vCard needs a JPEG, so one file serves both.

### Tokens
All from the portfolio's tokens.css, applied with `@media (prefers-color-scheme: dark)` on `:root` instead of `data-theme`. One derived value is new: `--accent-pressed`, the accent mixed 15% toward `--text`, written as a plain hex.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--bg` | #F4F3EF | #1E1E1E | Page, `theme-color` |
| `--surface` | #FFFFFF | #2A2A2A | Desktop card |
| `--surface-raised` | #EBE9E3 | #363636 | Hover and pressed rows, photo placeholder |
| `--text` | #1A1A1A | #FFFFFF | Name, row labels, portfolio label |
| `--text-body` | #4A4945 | #C0C0C0 | QR caption, 404 body |
| `--text-muted` | #5C5A55 | #A6A6A6 | City, hint, handles |
| `--accent` | #B93A1A | #F47C5C | Now line, Save fill, focus ring |
| `--accent-pressed` | #A1351A | #F69074 | Save hover and pressed (new) |
| `--on-accent` | #FFFFFF | #1E1E1E | Save label and glyph |
| `--control-border` | #85837D | #7A7A7A | Portfolio button outline |
| `--divider` | #E2E0D9 | #3A3A3A | Row hairlines, desktop card edge |

Checked: Save label 5.70:1 light and 6.26:1 dark, pressed 6.91:1 and 7.27:1; accent text on `--bg` 5.14:1 and 6.26:1; muted on `--bg` 6.20:1 and 6.85:1, on `--surface-raised` 5.67:1 and 4.96:1; outline 3.41:1 and 3.88:1 on `--bg`. On the desktop card: accent 5.70:1 and 5.39:1, muted 6.89:1 and 5.90:1, outline 3.79:1 and 3.34:1. The accent appears in three places only: the Now line, the Save fill and the focus ring.

### Components and states
- **Save my contact:** default accent fill. Hover (inside `@media (hover: hover)` only) and `:active`: `--accent-pressed`. Nothing scales or moves.
- **Rows and "See my portfolio":** default transparent. Hover and `:active`: `--surface-raised` fill, radius 10, label underline 1px to 2px. Row labels carry a 1px underline at a 4px offset so they read as links.
- **Focus-visible, every link:** 2px solid `--accent` outline, 2px offset, following the radius, instant.
- **Tap feedback:** `-webkit-tap-highlight-color: transparent`, so the gray flash does not fight the pressed fill. `cursor: pointer` on every link.
- **Brand marks:** inline SVG, `currentColor`, `aria-hidden="true"`, real LinkedIn, WhatsApp and Instagram marks and an envelope for email. No brand colors.
- **After the vCard tap:** the button never changes: same label, fill and position, so a retry is the same tap. No check icon, no "Saved", no toast, because the page cannot know whether the contact was saved. iPhone Safari opens the contact sheet over the page (Chrome on iPhone shows the same sheet, per its source; medium); the hint was visible before the tap, which matters because the sheet covers the page and "Done" closes it without saving. On Android and everything else, one click listener changes the hint to "Nothing opened? Check your downloads." The hint keeps its height from first paint and the post-tap text is never longer, so nothing shifts. The script sets the platform text first and only then adds `role="status"`, so the load is silent and only the post-tap change is announced. The platform check is a one-line user-agent test (iPadOS counts when it reports a Mac with touch points); if it guesses wrong, the neutral line shows, which is still true.
- **Dark mode:** follows `prefers-color-scheme`, no toggle: the phone setting is the right signal, and a toggle would cost a 44px control on a 560px screen. `color-scheme: light dark`, plus two `theme-color` metas (#F4F3EF and #1E1E1E) so the browser bar blends in. The photo and the white QR tile stay the same in both themes.
- **Reduced motion:** the only motion is a 120ms background change on hover and press, written inside `@media (prefers-reduced-motion: no-preference)`. Under `reduce` it is instant. Nothing animates on load.

### Desktop, 404, favicon and preview image
- **Medium (640 to 1023px):** the same single 480px column, centered, 48px top padding. No card, no QR.
- **Wide (1024px and up):** the same DOM becomes one landscape card with one media query and a two-column grid (identity left, actions right). Card 720px wide, `aspect-ratio: 1.586 / 1` as a minimum (454px), never `overflow: hidden`, so large text makes it taller instead of clipping. `--surface` fill, 1px `--divider` edge, radius 16, padding 32, column gap 48, no shadow. In the left column the photo grows to 96px and moves above the name (`order: -1`; it is not focusable, so focus order is unchanged). The card sits 64px from the top, centered.
- **QR handoff:** under the card, only with `(hover: hover) and (pointer: fine)`: `img/qr.svg` at 120px on a white tile with its 4-module quiet zone in both themes, lazy-loaded, alt "QR code for this page", with the caption beside it. The page is about 700px tall, so it fits a 1280x800 viewport; on a shorter laptop only the QR drops below the fold.
- **404.html:** fully self-contained (inline CSS with the same tokens and dark mode, no images), because GitHub serves it at any depth and relative paths break there. `h1` "This page doesn't exist" (1.5rem, 700), one line in `--text-body` "The link may be mistyped or out of date.", and one accent button "Go to Sean's card" linking to the path in `siteUrl`. Title "Page not found", `<meta name="robots" content="noindex">`. Under 3 KB.
- **Favicon:** `img/favicon.svg`, a 32-unit rounded square in #B93A1A with a white "S" drawn as a path (no font dependency), plus `img/apple-touch-icon.png` at 180x180 (full-bleed square; iOS rounds it). The same orange mark works on light and dark tabs.
- **Preview image:** `img/og.jpg`, 1200x630, under 300 KB: the square portrait centered on a #F4F3EF field, no text. Apple advises against text in preview images, and with no role baked in a job change never needs a new image; the title and description carry the words.

## Technical plan

### Files
```
index.html  404.html          the page; "card:" regions are generated
card.config.mjs               settings Firestore doesn't hold
sean-kristian-anderson.vcf    contact card, CRLF (generated)
img/  photo.jpg og.jpg favicon.svg apple-touch-icon.png qr.svg
tools/build.mjs               reads Firestore, writes the above
tools/vendor/qrcode.mjs       qrcode-generator 2.0.4, MIT
.env                          the portfolio's Firebase values, ignored by Git
```

A phone downloads 14 KB of HTML (under 6 KB compressed), the 13 KB photo and the small icons. The QR loads only on desktop. Asset paths are relative, so the page works at any address.

### Where the data lives
Firestore, the same database as the portfolio, holds the facts both sites share. `card.config.mjs` holds what only the card needs.

| Fact | Source |
|---|---|
| Job title, company | `jobs`: the role with no `end`, the same rule as the portfolio |
| City | `profile/main`, `location` |
| Email, LinkedIn, Instagram, WhatsApp number | `profile/main`, `links` (only published ones) |
| Full name, row order, WhatsApp greeting, preview text, portfolio link, site address | `card.config.mjs` |

**Read at build time, not on the phone.** `node tools/build.mjs` fetches Firestore and writes plain files, which are committed. Fetching on the phone would mean a wait on every first tap, a blank card when the database is slow, no link previews (chat apps don't run JavaScript) and no static vCard. The cost is one step: a Firestore edit shows on the card only after the script runs and the result is pushed.

The security rules already allow public reads of these records, so the script needs only the project ID. It never writes to Firestore, and if a fetch fails it leaves every file as it was.

### vCard
- **Approach:** a static file and a plain link. In the iOS simulator (iOS 27.0, 26.5, 17.0) a real tap on a link to a static .vcf opened the contact sheet with or without `download`; `data:` URLs did nothing on iOS 27, and JS navigation triggered an extra "trying to download a contact card" prompt (high, simulator only). We keep `download` as a hint to desktop browsers to save the file; it changed nothing on iPhone.
- **MIME type:** GitHub Pages sends `.vcf` as `text/x-vcard`, with no charset and no Content-Disposition, and none of it can be configured (high, checked on 8 live Pages sites). Safari, Chrome on iOS and Android's contacts importer all accept it.
- **Android:** Chrome always downloads the file; the visitor opens it from the download message and the contacts app imports it, possibly after asking which account (medium; from Chromium and AOSP source, not tested on a device; Samsung Internet low).
- **Contents:** keep it lean so iPhone's "Create New Contact" stays near the top of the sheet: no NOTE, at most three URLs. Labeled URLs (`itemN.X-ABLabel`) work on iPhone and land as websites on Android. The photo is the page's own 13 KB JPEG, base64 and folded at 75 characters. It showed on the saved contact in iOS 27 (medium); never use `PHOTO;VALUE=URL`, which Android ignores.

```
BEGIN:VCARD
VERSION:3.0
N:Anderson;Sean Kristian;;;
FN:Sean Kristian Anderson
ORG:Fore Coffee
TITLE:iOS Engineer
TEL;TYPE=CELL,VOICE,PREF:+6282117320004
EMAIL;TYPE=INTERNET,PREF:and.seanka@gmail.com
item1.URL:https://seanka.github.io/React-Portfolio-Web/
item1.X-ABLabel:Portfolio
item2.URL:https://www.linkedin.com/in/seankristian/
item2.X-ABLabel:LinkedIn
item3.URL:https://www.instagram.com/_seanka/
item3.X-ABLabel:Instagram
PHOTO;ENCODING=b;TYPE=JPEG:<base64, folded at 75>
END:VCARD
```

The city was dropped after testing: with it, "Create New Contact" sat even further below the fold.

### Links and meta tags
**Links:** all same tab (no `target="_blank"`), final URLs only (no shorteners or redirects), so iOS universal links and Android app links fire on the tap and Back returns to the card.
- LinkedIn: `https://www.linkedin.com/in/seankristian/`. Keep `www`: the bare domain does not serve Apple's app-link file, and a redirect stops the app opening (high).
- Instagram: `https://www.instagram.com/_seanka/` (high on iOS, medium on Android; not tested with the apps installed).
- WhatsApp: `https://wa.me/6282117320004?text=Hi%20Sean%2C%20this%20is%20`. Digits only: country code 62, no plus, no leading 0, no dashes (high).
- Email: `mailto:and.seanka@gmail.com`. Phone, if ever shown: `tel:+6282117320004`; iPhone asks before dialing (high).
- Portfolio: `https://seanka.github.io/React-Portfolio-Web/`.
- In-app browsers (Instagram's especially) may not open apps or save the .vcf. That only affects links shared in chats; the visible handles cover it.

**Meta and preview tags,** hard-coded early in `<head>` and never injected by script, because preview bots do not run JavaScript (high for iMessage, medium for the rest):
- `charset utf-8`; `viewport` "width=device-width, initial-scale=1, viewport-fit=cover".
- Generated between the `card:head` comments: `title` "Sean Kristian Anderson"; `description` and `og:description` "iOS Engineer at Fore Coffee in Jakarta. Save my contact or message me."; `canonical` and `og:url` `https://seanka.github.io/card/`; `og:type` website; `og:site_name` and `og:title` "Sean Kristian Anderson"; `og:image` `https://seanka.github.io/card/img/og.jpg` (absolute) with `og:image:width` 1200, `og:image:height` 630 and `og:image:alt` "Portrait photo of Sean Kristian Anderson"; `twitter:card` summary_large_image.
- Outside it: `color-scheme` "light dark", two `theme-color` metas with `media`, `icon` (SVG) and `apple-touch-icon`.
- One 1200x630 JPEG under 300 KB at an absolute https URL meets WhatsApp, iMessage, LinkedIn and X (medium; Telegram publishes no rules). Refresh LinkedIn's cache with Post Inspector after a change.

### QR code
- **Generator:** part of `tools/build.mjs`. Zero dependencies, runs with the Node already on the Mac. It loads the vendored `qrcode-generator` 2.0.4 (MIT, license header kept) and writes `img/qr.svg`. The phone page never loads it, so it adds no page weight (high).
- **URL:** one variable, `siteUrl` in `card.config.mjs`. It must match the chip exactly.
- **Encoding:** start at error correction M and boost to the highest level that keeps the same version; `https://seanka.github.io/card/` gives version 3 (29x29) at M, 15% recovery. At 26 mm wide with the border, each square is about 0.7 mm.
- **SVG:** one path, white background, 4-module quiet zone, `viewBox` in module units, `shape-rendering="crispEdges"`, so print shows no hairline seams.
- **Print:** send the SVG, black on white, matte. No logo, no inverted colors, no gradient. At least 20 mm wide plus the quiet zone, about 26 mm in total; 15 mm is the absolute floor (medium). Test from 20 to 30 cm in low light. Printed hint wording, per Apple: "Hold your phone near this card", not "Tap NFC".

### Hosting and address
GitHub Pages, deployed from the `main` branch of `seanka/card`. The address is **`https://seanka.github.io/card/`**.

There's no custom domain yet, so the repository name is part of the address on the chip. GitHub doesn't redirect the old address after a rename, so the repository and the GitHub username have to keep their names once cards are out. Sean chose `card` on 2026-12-22, before anything was published.

**Adding a domain later is safe.** GitHub redirects the `card` address to it, so cards already handed out keep working, and the portfolio isn't affected. The steps are in the README. Ideas (availability not checked): `seanka.dev`, `seanka.me`, `seanka.id`, or `hi.seanka.dev` to keep the bare domain for the portfolio.

### The URL on the chip and the NFC test
**The URL:** one NDEF URI record and nothing else: `https://seanka.github.io/card/`, exactly `siteUrl`, all lowercase with the trailing slash, no query or fragment. Never `http://` (custom domains get no HSTS, so every tap would pay a redirect). A github.io address is fine as long as the GitHub username and repository name never change. The writing app shortens `https://` to one byte by itself. Any NTAG fits it; an NTAG213 holds about 136 characters. The same string goes in the QR, `og:url` and `canonical` (high). If the chip is already locked to another URL, the site has to live at that URL. Do not lock until the checklist passes; a write password (PROT=0, AUTH0=04h) keeps it readable by every phone and still changeable. Store the password safely (high; password-removal problems reported, medium).

- **Before writing:** the site is live, `curl -sI https://seanka.github.io/card/` shows 200 directly. Write with NXP TagWriter or NFC Tools, then read it back.
- **iPhone (XS or newer):** screen on, camera and Wallet closed, Airplane mode off. Hold the card to the top back edge for 1 to 2 seconds, tap the banner. Test unlocked and from the lock screen. Check the host in Safari, the contact sheet and "Create New Contact", LinkedIn and Instagram opening their apps, then repeat in Chrome for iPhone. iPhone 7, 8 and X need the NFC reader in Control Center.
- **Android (a Pixel on 16 or 17 and a Samsung if possible):** NFC on, screen unlocked. Move the card around the middle of the back; the browser opens (Android 17: tap the "open link" notification). Test Chrome and Samsung Internet, and that the downloaded .vcf adds the contact. This flow was not tested on a device here.
- **Both:** through a phone case; with the camera open (NFC should not fire, the QR should work); the QR from 20 to 30 cm in low light; the link preview in WhatsApp and iMessage. Lock the chip only after both platforms pass.

## Decisions

Answered by Sean on 2026-12-22.

| Topic | Decision |
|---|---|
| Chip | Rewritable, not locked. Use a write password rather than a permanent lock. |
| Layout | "The card is the button", option A of the second round. Replaces Option D. |
| Data | The portfolio's Firestore database, through `.env` |
| GitHub account and repo | `seanka`, `card`. The local folder has the same name. |
| Text | "iOS Engineer at Fore Coffee" and "Jakarta, Indonesia". No "open to iOS roles" line. |
| Hint under Save | Removed on every device, because the iPhone wording wasn't clear |
| Photo | `IMG_9216.jpg` from Firebase Storage, also in the vCard |
| Channels | LinkedIn, WhatsApp, Email, Instagram, then "See my portfolio". No GitHub row. |
| Phone number | Shown on the page and saved in the vCard |
| Email | Personal only |
| WhatsApp greeting | "Hi Sean, this is ", editable in `card.config.mjs` |
| Printed QR | About 26 mm square including the border, black on white, matte |

**Still open:** whether to buy a domain.
