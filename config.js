/* MOBC App settings.
   The office does NOT edit this file week to week — weekly changes go in the App Control Sheet.
   The tech ministry edits this file only when church details change. */
window.MOBC = {
  name: "Mount Olive Baptist Church",
  shortName: "Mount Olive",
  tagline: "A Place Where Love Abides and Faith Grows",
  since: "Established July 2, 1889",
  pastor: "Rev. Dr. John O. Page, Senior Pastor",
  firstLady: "First Lady Celia Page",
  address: "260 Central Avenue, Hackensack, NJ 07601",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=260+Central+Avenue+Hackensack+NJ+07601",
  phone: "(201) 489-6888",
  phoneHref: "tel:+12014896888",
  email: "mobc@mountolivebaptist.org",

  /* App Control Sheet: paste the Google Sheet ID here once the sheet is shared "Anyone with the link can view". */
  sheetId: "1l9jtilp4XLbVPBmAjJWneMQP6L8cf_9uXx2xu7oSh5M",
  refreshSeconds: 60,

  /* YouTube. Ask Javaz for the Channel ID (YouTube Studio > Settings > Channel > Advanced). */
  youtubeHandle: "@MountOliveBaptistChurch",
  youtubeChannelId: "",

  /* Push alerts (OneSignal free plan). Leave blank until the account is set up. */
  oneSignalAppId: "",

  /* Member features (sign-in, check-ins, pathway, financial summary). Paste the church's Firebase web settings here.
     Until these are filled in, the Me screen offers a preview with sample data. */
  firebase: { apiKey: "AIzaSyDtFc5V2c855Sz-QOOOzb9nRWrMUEi30-Q", authDomain: "mobc-app.firebaseapp.com", projectId: "mobc-app", storageBucket: "mobc-app.firebasestorage.app", messagingSenderId: "831270947500", appId: "1:831270947500:web:3144bb67b5471f755ead09" },

  /* Photos, loaded from the church website. Swap any address to change a photo. */
  images: {
    hero: "https://mountolivebaptist.org/wp-content/uploads/revslider/video-media/MOBC-Drone-View-10062016_98.jpeg",
    pastor: "https://mountolivebaptist.org/wp-content/uploads/2026/10/pastor-john-o-page-2026.jpg"
  },

  /* Discipleship pathway (draft for Pastor Page to edit). Each step's key must stay the same once members start using it. */
  pathway: [
    { key: "connect", title: "Connect", text: "Let us know you're here. Create your profile so a member of our care team can welcome you by name.",
      actions: [["Complete my profile", "#me"], ["I'm new: let's connect", "connect"]] },
    { key: "worship", title: "Worship", text: "Worship with us every Lord's Day, in the sanctuary or online. Online? Check in each week.",
      actions: [["Watch live", "#watch"], ["Check in online", "#disciples"]] },
    { key: "grow", title: "Grow", text: "Study the Word with others: Wednesday Bible Study, Senior Bible Study or Coffee & Conversations.",
      actions: [["Daily devotional", "#devotional"], ["Join a class", "#online"]] },
    { key: "serve", title: "Serve", text: "Discover your spiritual gifts and use them in a ministry, in person or remotely.",
      actions: [["Find my spiritual gifts", "#gifts"], ["Serving and membership", "serve"]] },
    { key: "give", title: "Give", text: "Practice faithful, cheerful giving that supports the mission of Mount Olive.",
      actions: [["Give online", "#give"]] },
    { key: "go", title: "Go", text: "Invite someone to worship and share what God is doing in your life.",
      actions: [["Share the app", "share"]] }
  ],

  schedule: [
    { day: "Sunday", time: "8:30 AM", name: "Sunday School" },
    { day: "Sunday", time: "9:30 AM", name: "Morning Worship", live: true },
    { day: "Wednesday", time: "11:00 AM", name: "Senior Bible Study" },
    { day: "Wednesday", time: "7:00 PM", name: "Prayer Meeting" },
    { day: "Wednesday", time: "8:00 PM", name: "Bible Study" },
    { day: "Thursday", time: "12:00 PM", name: "Coffee & Conversations with Pastor Page" }
  ],

  /* Join Online cards. Add a zoom link when the church decides to publish it; until then members call the office. */
  online: [
    { name: "Prayer Meeting & Bible Study", when: "Wednesdays, 7:00 PM and 8:00 PM", zoom: "" },
    { name: "Senior Bible Study", when: "Wednesdays, 11:00 AM", zoom: "" },
    { name: "Coffee & Conversations with Pastor Page", when: "Thursdays, 12:00 PM", zoom: "" },
    { name: "Bereavement Support Group", when: "2nd Thursday 6:30 PM, 4th Thursday 7:00 PM", zoom: "", phone: "(201) 646-0808", phoneHref: "tel:+12016460808" }
  ],

  links: {
    website: "https://mountolivebaptist.org/",
    about: "https://mountolivebaptist.org/about-us",
    serve: "https://mountolivebaptist.org/ministers",
    giveOnline: "https://www.eservicepayments.com/cgi-bin/Vanco_ver3.vps?appver3=Fi1giPL8kwX_Oe1AO50jRonHRBoUgODFUTda3H02ynehjXsUKRLlmI4vCU4-rZZZ2EvVVAEjqawDomKT1pboufGVPlaY2_GkSi-M1xB_YHQ=&ver=3",
    givingPage: "https://mountolivebaptist.org/giving-online",
    textToGive: "(833) 657-0045",
    textToGiveHref: "sms:+18336570045",
    /* Digital Disciples weekly check-in form. Until it exists, the button opens the connect form. */
    onlineCheckin: "",
    connectForm:"https://docs.google.com/forms/d/e/1FAIpQLScl2bJwnOIzUMKmPBB7m9rV4EDfuGPcxNq0kDrLekBlsiWhVA/viewform",
    prayerForm: "https://docs.google.com/forms/d/e/1FAIpQLSfQcvdlLkE66ck-DW0FxVG9ftvEUdlOLon5NTBPPn83N-Vqsg/viewform",
    youtube: "https://www.youtube.com/@MountOliveBaptistChurch",
    youtubeLive: "https://www.youtube.com/@MountOliveBaptistChurch/live",
    youtubeStreams: "https://www.youtube.com/@MountOliveBaptistChurch/streams",
    facebook: "https://www.facebook.com/mtolivehackensack",
    instagram: "",
    radio: "https://www.wmocradio.net/",
    welcome: "https://sites.google.com/view/mountolivebaptistchurchwelcome/home",
    textTerms: "https://sites.google.com/view/mountolivebaptistchurchwelcome/text-messaging-terms-privacy",
    bible: "https://www.bible.com/"
  },

  /* Shown only when the App Control Sheet is not connected (preview / offline). Marked as sample in the app. */
  sample: {
    alerts: [
      { show: "TRUE", message: "Sample alert: Sunday worship moves to 11:00 AM due to snow.", details: "Join us online if roads are unsafe. Sunday School is canceled.", ends: "" }
    ],
    announcements: [
      { date: "Dec 6", title: "Second Sunday of Advent", body: "Worship at 9:30 AM in the sanctuary and online." },
      { date: "Dec 9", title: "Tech ministry interest meeting", body: "Help build and support the MOBC App. Meet after worship." },
      { date: "Dec 13", title: "Christmas fellowship sign-ups", body: "Sign up at the welcome table or call the office." }
    ],
    events: [
      { date: "2026-12-06", time: "9:30 AM", title: "Morning Worship", place: "Sanctuary and online" },
      { date: "2026-12-09", time: "7:00 PM", title: "Prayer Meeting & Bible Study", place: "Zoom" },
      { date: "2026-12-10", time: "12:00 PM", title: "Coffee & Conversations", place: "Zoom" },
      { date: "2026-12-24", time: "7:00 PM", title: "Christmas Eve service", place: "Sanctuary and online" }
    ],
    devotional: [
      { date: "2026-12-07", sermon: "Sample sermon", title: "Sample: Arise and shine", read: "Isaiah 60:1-3", devotion: "This is where Monday's devotional appears.\nThe Sermon Kit fills in five days, Monday to Friday, on the Devotional tab of the App Control Sheet.", reflect: "Where is God calling you to rise this week?", pray: "Lord, let your light shine through me today. Amen.", image: "" }
    ],
    pastor: [
      { date: "2026-12-04", title: "Sample: A word for the week", message: "Church, this is where a message from the Pastor appears. Add a row to the Pastor tab of the App Control Sheet and it shows here within a minute.", scripture: "Isaiah 60:1", image: "" }
    ],
    guide: [
      { part: "Call to Worship", detail: "" },
      { part: "Hymn of Praise", detail: "" },
      { part: "Scripture", detail: "" },
      { part: "Sermon", detail: "Rev. Dr. John O. Page" },
      { part: "Invitation to Discipleship", detail: "" },
      { part: "Benediction", detail: "" }
    ]
  }
};
