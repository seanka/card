// Everything on the card that Firestore doesn't hold.
//
// From Firestore (the same database as the portfolio), so change these there:
//   job title and company   jobs/{slug}, the role with no `end`
//   city                    profile/main, location
//   email, LinkedIn, Instagram, WhatsApp number   profile/main, links
//
// After changing anything here or in Firestore, run: node tools/build.mjs

export default {
  // The exact address written on the NFC chip. Also used for the QR code and link previews.
  // Keep https://, the capital letters and the final slash.
  siteUrl: "https://seanka.github.io/React-Card/",

  // The portfolio shows "Sean Anderson"; the card and the saved contact use the full name.
  firstName: "Sean Kristian",
  lastName: "Anderson",

  // Rows on the page, top to bottom. Remove one to hide it, or add "github" once it's in Firestore.
  channels: ["linkedin", "whatsapp", "email", "instagram"],

  // Text already typed when someone opens the WhatsApp chat. Use "" for an empty chat.
  whatsappGreeting: "Hi Sean, this is ",

  portfolioUrl: "https://seanka.github.io/React-Portfolio-Web/",

  // Shown under the name when the link is shared in a chat.
  // {role}, {company} and {city} are filled in from Firestore.
  previewText: "{role} at {company} in {city}. Save my contact or message me.",

  // Puts your photo on the saved contact. Adds about 17 KB to the contact file, not to the page.
  photoInContact: true,
};
