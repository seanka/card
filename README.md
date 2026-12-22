# NFC business card

The page that opens when someone taps my NFC card. Plain HTML and CSS, hosted free on GitHub Pages.

My job, city and links come from the same Firestore database as my portfolio. A script copies them into the page, so phones load plain files and never wait for a database.

## First-time setup

1. Copy the portfolio's `.env.local` into this folder and name it `.env`. Only `VITE_FIREBASE_PROJECT_ID` is used. Git ignores this file.
2. Install Node 22 or newer. There is nothing else to install.

## Edit my details

| To change | Edit |
|---|---|
| Job title, company | Firestore, `jobs`: the role with no `end` |
| City | Firestore, `profile/main`: `location` |
| Email, LinkedIn, Instagram, WhatsApp number | Firestore, `profile/main`: `links` |
| Full name, order of the rows, WhatsApp greeting, preview text, portfolio link, site address | `card.config.mjs` |
| Layout and colors | `index.html` |

After a change in Firestore or `card.config.mjs`, run:

```bash
node tools/build.mjs
```

Then commit and push. **A Firestore edit doesn't reach the card until you do this.**

The script rewrites only the parts of `index.html` and `404.html` between `card:` comments, plus the contact file (`sean-kristian-anderson.vcf`) and `img/qr.svg`. If Firestore can't be reached, it changes nothing.

### Change the photo

Replace these two files, keeping the names and sizes, then run the script again so the saved contact gets the new photo too:

- `img/photo.jpg`: 256 x 256, face and shoulders
- `img/og.jpg`: 1200 x 630, shown when the link is shared in a chat

## See it on this Mac

```bash
python3 -m http.server 4180
```

Open http://localhost:4180.

## Deploy

1. Push to `main`.
2. On GitHub: Settings > Pages > Deploy from a branch > `main`, `/ (root)`.
3. Wait a minute or two, then open the address shown there. Later changes can take about 10 minutes to appear.

The repository has to be public on GitHub's free plan. The card's address is:

**https://seanka.github.io/React-Card/**

`siteUrl` in `card.config.mjs` has to match it exactly, capital letters included, because the QR code and link previews use it.

**Don't rename the repository or the GitHub account once cards are out.** The name is part of the address on the chip, and GitHub doesn't redirect the old one.

## Change the domain

1. Verify the domain first, so nobody else can claim it: GitHub profile Settings > Pages > Add a domain, then add the TXT record it shows. Keep that record.
2. Add DNS records at the domain provider:
   - Bare domain (`example.com`): A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
   - Subdomain (`card.example.com`): a CNAME record to `seanka.github.io`.
3. In this repository: Settings > Pages > Custom domain. GitHub adds a `CNAME` file, so pull before the next push.
4. Turn on Enforce HTTPS once it's available. It can take up to a day.
5. Set `siteUrl` in `card.config.mjs`, run `node tools/build.mjs`, commit and push.
6. Write the new address to the chip and reprint the QR. The old `github.io` address redirects to the new domain, so cards you've already handed out keep working.

The portfolio isn't affected. It keeps its own address.

## Write and test the card

**Write the chip.** In NFC Tools, write one URL record with the exact `siteUrl`, including `https://` and the last `/`. Read it back to check. Don't lock the chip. Set a password instead, so nobody else can rewrite it and you still can.

**iPhone** (XS or newer)

1. Turn the screen on. Close the camera and Wallet, because NFC doesn't work while they're open.
2. Hold the card near the top edge for a second or two, then tap the notification.
3. Tap Save my contact, scroll down, then tap Create New Contact. The check mark at the top closes the sheet without saving.
4. Tap LinkedIn and Instagram. Each should open its app.

An iPhone 7, 8 or X needs the NFC reader in Control Center.

**Android**

1. Turn NFC on in Settings and unlock the screen.
2. Hold the card against the middle of the back and move it slowly. The page opens, or a notification appears first.
3. Tap Save my contact, open the downloaded file, then confirm.
4. Tap LinkedIn and Instagram. Each should open its app.

**Both**

- Try it through a phone case.
- Scan the printed QR from 20 to 30 cm away.
- Send the link to yourself on WhatsApp and check the preview.

## Print the QR code

Use `img/qr.svg`. Print it black on white, about 26 mm wide including its white border. Don't crop the border, because scanners need it.

## Credits

The QR code is made with [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT). Brand icons are from [Simple Icons](https://simpleicons.org) (CC0).
