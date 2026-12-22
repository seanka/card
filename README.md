# NFC business card

The page that opens when someone taps my NFC card: **https://seanka.github.io/card/**

Tap the orange card on the page to save my contact. Below it are four ways to reach me and a link to my portfolio. It's plain HTML and CSS, hosted free on GitHub Pages. A script fills in the details before I publish, so phones only load finished files.

The rest of this file is my notes for editing, publishing and testing the card.

## Edit my details

| To change | Edit |
|---|---|
| Full name, order of the rows, WhatsApp greeting, preview text, portfolio link, site address | `card.config.mjs` |
| Layout and colors | `index.html` |
| Photo | The two files under [Change the photo](#change-the-photo) |

My job title, city and contact links are kept outside this repository. The script adds them.

After a change, run this with Node 22 or newer, then commit and push:

```bash
node tools/build.mjs
```

It needs a private `.env` file that isn't in this repository, so it won't run from a fresh copy.

The script rewrites only the parts of `index.html` and `404.html` between `card:` comments, plus the contact file (`sean-kristian-anderson.vcf`) and `img/qr.svg`. If anything goes wrong, it stops and changes nothing.

### Change the photo

Replace these two files, keeping the names and sizes, then run the script again so the saved contact gets the new photo too:

- `img/photo.jpg`: 256 x 256, face and shoulders
- `img/og.jpg`: 1200 x 630, shown when the link is shared in a chat

## See it on your computer

This works from a fresh copy, with nothing to install except Python 3:

```bash
python3 -m http.server 4180
```

Open http://localhost:4180.

## Deploy

Push to `main`. GitHub Pages publishes it, and changes can take about 10 minutes to appear.

This is set in Settings > Pages > Deploy from a branch > `main`, `/ (root)`. The repository has to be public on GitHub's free plan.

`siteUrl` in `card.config.mjs` has to match the address exactly, because the QR code and link previews use it.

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
