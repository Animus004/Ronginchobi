const words = {
  heritage: ['Our heritage', 'আমাদের ঐতিহ্য'],
  heritageTitle: ['Before the', 'শুভদৃষ্টির'], heritageAccent: ['shubho drishti.', 'আগে।'],
  heritageCopy: ['Someone draws an alpona at the door. In the courtyard, marigolds are strung for gaye holud. When we plan a wedding, we begin with the rituals your family wants to carry forward.', 'দরজার সামনে কেউ আলপনা আঁকছেন। উঠোনে গাঁদার মালা গাঁথা হচ্ছে গায়ে হলুদের জন্য। বিয়ের পরিকল্পনা শুরু করি আপনাদের বাড়ির সেই আচারগুলো দিয়েই, যেগুলো আপনারা ধরে রাখতে চান।'],
  heritageAlt: ['Marigold garlands, banana leaves and brass vessels around a gaye holud seat.', 'গাঁদার মালা, কলাপাতা আর পিতলের পাত্রে সাজানো গায়ে হলুদের আসন।'],
  services: ['Services', 'পরিষেবা'], gallery: ['Gallery', 'গ্যালারি'], quote: ['Build a Quote', 'আনুমানিক বাজেট'], contact: ['Contact', 'যোগাযোগ'],
  brand: ['Ronginchobi', 'রঙিনছবি'], credit: ['BY PRABIN', 'প্রবীণের হাতে'], cinemaBrand: ['Past Memories by Prabin', 'পাস্ট মেমোরিজ বাই প্রবীণ'],
  language: ['Choose language', 'ভাষা বেছে নিন'], menu: ['Open menu', 'মেনু খুলুন'], close: ['Close', 'বন্ধ করুন'], skip: ['Skip to content', 'মূল অংশে যান'],
  heroKicker: ['BENGALI WEDDINGS & CELEBRATIONS', 'বাঙালি বিয়ে ও উৎসব'],
  heroFirst: ['Rooted in', 'ঐতিহ্যের শিকড়,'], heroAccent: ['tradition.', 'নিজস্ব রঙ।'],
  heroLast: ['Made for you.', 'শুধু আপনাদের জন্য।'],
  heroCopy: ['From the first alpona to the last dance, we plan celebrations that feel like you. Photography and films by Past Memories by Prabin.', 'প্রথম আলপনা থেকে শেষ নাচ পর্যন্ত, আপনাদের মনের মতো করে সাজাই উৎসব। ছবি ও চলচ্চিত্রে পাস্ট মেমোরিজ বাই প্রবীণ।'],
  heroPrimary: ['Plan Your Celebration', 'পরিকল্পনা শুরু করুন'], heroSecondary: ['Explore Our Work', 'আমাদের কাজ দেখুন'],
  heroAlt: ['A Bengali couple in red Banarasi and ivory silk at a marigold-draped wedding', 'গাঁদা ফুলে সাজানো বিয়ের আসরে লাল বেনারসি ও সাদা রেশমে নবদম্পতি'],
  kolkata: ['Kolkata', 'কলকাতা'], bengal: ['West Bengal', 'পশ্চিমবঙ্গ'], odisha: ['Odisha', 'ওড়িশা'], destinations: ['Destination Weddings', 'ডেস্টিনেশন ওয়েডিং'],
  serviceKicker: ['WHAT WE DO', 'আমাদের পরিষেবা'], serviceTitle: ['Every detail,', 'প্রতিটি খুঁটিনাটি,'], serviceAccent: ['taken care of.', 'সযত্নে সাজানো।'],
  serviceIntro: ['Choose the pieces you need, from a single film to the full wedding weekend.', 'একটি চলচ্চিত্র থেকে পুরো বিয়ের আয়োজন, বেছে নিন আপনার প্রয়োজনমতো।'],
  seeOptions: ['See services', 'পরিষেবাগুলি দেখুন'], addToQuote: ['Choose for your quote', 'বাজেটে যোগ করুন'], noServices: ['Services will appear here once they’re published.', 'প্রকাশিত পরিষেবাগুলি এখানে দেখা যাবে।'],
  galleryKicker: ['THE RONGINCHOBI GALLERY', 'রঙিনছবির গ্যালারি'], galleryTitle: ['The moments', 'যে মুহূর্তগুলি'], galleryAccent: ['we keep.', 'মনে থেকে যায়।'],
  galleryIntro: ['Wedding inspiration through the lens of Past Memories by Prabin.', 'পাস্ট মেমোরিজ বাই প্রবীণের চোখে বিয়ের অনুপ্রেরণা।'],
  sampleGallery: ['Sample wedding concepts', 'বিয়ের আয়োজনের নমুনা'], all: ['All', 'সব'], wedding: ['Wedding', 'বিয়ে'], decor: ['Décor', 'সাজসজ্জা'], destination: ['Destination', 'ডেস্টিনেশন'], film: ['Films', 'চলচ্চিত্র'],
  openStory: ['View story', 'গল্পটি দেখুন'], playFilm: ['Load video', 'ভিডিও চালু করুন'], openVideo: ['Open on video platform', 'ভিডিও প্ল্যাটফর্মে খুলুন'], emptyGallery: ['No stories in this category yet.', 'এই বিভাগে এখনও কোনও গল্প নেই।'],
  quoteKicker: ['PLAN YOUR CELEBRATION', 'আপনার অনুষ্ঠানের পরিকল্পনা'], quoteTitle: ['Make it', 'উৎসব হোক'], quoteAccent: ['yours.', 'আপনার মতো।'],
  quoteIntro: ['Choose your event details and services for a live estimate, or tell us what you have in mind.', 'অনুষ্ঠানের তথ্য ও পরিষেবা বেছে নিয়ে সঙ্গে সঙ্গে আনুমানিক বাজেট দেখুন, অথবা আপনার ভাবনা আমাদের জানান।'],
  eventDetails: ['Event details', 'অনুষ্ঠানের বিবরণ'], eventType: ['Event type', 'অনুষ্ঠানের ধরন'], eventDays: ['Event days', 'অনুষ্ঠানের দিনসংখ্যা'], guests: ['Guest count', 'অতিথির সংখ্যা'],
  bengaliWedding: ['Bengali wedding', 'বাঙালি বিয়ে'], destinationWedding: ['Destination wedding', 'ডেস্টিনেশন ওয়েডিং'], reception: ['Reception', 'বউভাত বা রিসেপশন'], holud: ['Gaye holud', 'গায়ে হলুদ'], other: ['Other celebration', 'অন্য উৎসব'],
  chooseServices: ['Choose your services', 'পরিষেবা বেছে নিন'], selected: ['selected', 'বেছে নেওয়া হয়েছে'], estimate: ['Estimated range', 'আনুমানিক খরচ'],
  pickService: ['Select at least one service for an estimate.', 'খরচ জানতে অন্তত একটি পরিষেবা বেছে নিন।'], included: ['Selected services', 'নির্বাচিত পরিষেবা'],
  quantityInvalid: ['Enter 1–14 event days and 1–5,000 guests.', 'অনুষ্ঠানের দিন ১–১৪ এবং অতিথির সংখ্যা ১–৫,০০০ লিখুন।'],
  estimateNote: ['Planning estimate in INR. The range uses the quantities shown and excludes taxes, travel and third-party venue or accommodation charges unless agreed.', 'ভারতীয় টাকায় আনুমানিক খরচ। দেখানো পরিমাণ অনুযায়ী হিসাব করা হয়েছে। আলাদা করে সম্মত না হলে কর, যাতায়াত, ভেন্যু ও থাকার খরচ এর বাইরে।'],
  samplePrices: ['Sample prices. Live rates will appear once connected.', 'এগুলি নমুনা দাম। সংযোগ তৈরি হলে বর্তমান দাম দেখা যাবে।'],
  flat: ['per event', 'প্রতি অনুষ্ঠান'], day: ['per day', 'প্রতিদিন'], guest_day: ['per guest, per day', 'প্রতি অতিথি, প্রতিদিন'],
  requestQuote: ['Request This Quote', 'এই বাজেটের জন্য অনুরোধ করুন'], custom: ['Request Custom Call / Bespoke Idea', 'কথা বলার অনুরোধ / বিশেষ ভাবনা'],
  yourDetails: ['Your contact details', 'আপনার যোগাযোগের তথ্য'], name: ['Name', 'নাম'], email: ['Email', 'ইমেল'], phone: ['Phone', 'ফোন'], notes: ['Anything we should know?', 'আর কিছু জানাতে চান?'],
  idea: ['Tell us about your idea', 'আপনার ভাবনা জানান'], optional: ['optional', 'ঐচ্ছিক'], contactRequired: ['Enter an email address or a phone number.', 'ইমেল ঠিকানা অথবা ফোন নম্বর লিখুন।'], phoneInvalid: ['Enter a phone number with 7 to 15 digits.', '৭ থেকে ১৫ অঙ্কের ফোন নম্বর লিখুন।'],
  contactNotice: ['We’ll use these details to reply to your enquiry.', 'আপনার অনুরোধের উত্তর দিতে এই যোগাযোগের তথ্য ব্যবহার করব।'],
  submit: ['Send Request', 'অনুরোধ পাঠান'], sending: ['Sending…', 'পাঠানো হচ্ছে…'], back: ['Back to estimate', 'বাজেটে ফিরে যান'],
  sent: ['Your request is saved.', 'আপনার অনুরোধ জমা হয়েছে।'], sentCopy: ['Keep your reference handy if you message us.', 'আমাদের বার্তা পাঠালে রেফারেন্স নম্বরটি কাছে রাখুন।'],
  reference: ['Reference', 'রেফারেন্স'], whatsapp: ['WhatsApp', 'হোয়াটসঅ্যাপ'], instagram: ['Instagram DM', 'ইনস্টাগ্রাম ডিএম'], copy: ['Copy enquiry', 'অনুরোধ কপি করুন'], copied: ['Copied', 'কপি হয়েছে'], copyError: ['Copy the text from the message field.', 'বার্তার ঘর থেকে লেখাটি কপি করুন।'], message: ['Enquiry message', 'অনুরোধের বার্তা'], newRequest: ['Start another request', 'আরও একটি অনুরোধ করুন'],
  offline: ['Online enquiries are temporarily unavailable.', 'অনলাইনে অনুরোধ পাঠানো সাময়িকভাবে বন্ধ।'], saveError: ['Your request could not be saved. Please try again.', 'অনুরোধ জমা হয়নি। আবার চেষ্টা করুন।'],
  quoteChanged: ['Some services or prices have changed. Refresh the page for the latest estimate.', 'কয়েকটি পরিষেবা বা দাম বদলেছে। নতুন বাজেট দেখতে পেজটি রিফ্রেশ করুন।'],
  contactTitle: ['Tell us what you’re', 'আপনি কী ভাবছেন,'], contactAccent: ['dreaming of.', 'আমাদের বলুন।'], contactCopy: ['Planning Bengali weddings and celebrations in Kolkata, across West Bengal and Odisha, and at destination venues.', 'কলকাতা, পশ্চিমবঙ্গ, ওড়িশা এবং পছন্দের ডেস্টিনেশন ভেন্যুতে বাঙালি বিয়ে ও উৎসবের আয়োজন করি।'],
  admin: ['Studio Admin', 'স্টুডিও অ্যাডমিন'], home: ['Main site', 'মূল সাইট'], adminLogin: ['Sign in to the studio', 'স্টুডিওতে প্রবেশ করুন'], password: ['Password', 'পাসওয়ার্ড'], login: ['Sign in', 'প্রবেশ করুন'], logout: ['Sign out', 'বেরিয়ে যান'], loginError: ['Sign-in failed. Check your credentials and try again.', 'প্রবেশ করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।'],
  denied: ['This account does not have studio admin access.', 'এই অ্যাকাউন্টে স্টুডিও অ্যাডমিনের অনুমতি নেই।'], configure: ['Set up the Supabase connection to use the studio dashboard.', 'স্টুডিও ড্যাশবোর্ড চালাতে Supabase সংযোগ সেট করুন।'],
  settings: ['Contact settings', 'যোগাযোগের সেটিংস'], leads: ['Enquiries', 'অনুরোধসমূহ'], new: ['Add new', 'নতুন যোগ করুন'], edit: ['Edit', 'সম্পাদনা'], delete: ['Delete', 'মুছুন'], save: ['Save changes', 'পরিবর্তন সংরক্ষণ'], cancel: ['Cancel', 'বাতিল'], saved: ['Changes saved.', 'পরিবর্তন সংরক্ষিত হয়েছে।'], loading: ['Loading…', 'লোড হচ্ছে…'], loadError: ['Could not load data. Try refreshing.', 'তথ্য দেখা যাচ্ছে না। আবার রিফ্রেশ করুন।'],
  deleteConfirm: ['Delete this item?', 'এই আইটেমটি মুছে ফেলবেন?'], deleteError: ['Could not delete this item.', 'আইটেমটি মোছা যায়নি।'], adminSaveError: ['Could not save changes. Check the values and try again.', 'সংরক্ষণ করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।'],
  titleEn: ['Title (English)', 'শিরোনাম (ইংরেজি)'], titleBn: ['Title (Bengali)', 'শিরোনাম (বাংলা)'], descriptionEn: ['Description (English)', 'বিবরণ (ইংরেজি)'], descriptionBn: ['Description (Bengali)', 'বিবরণ (বাংলা)'],
  pillar: ['Service pillar', 'পরিষেবার বিভাগ'], minPrice: ['Minimum price (₹)', 'সর্বনিম্ন দাম (₹)'], maxPrice: ['Maximum price (₹)', 'সর্বোচ্চ দাম (₹)'], unit: ['Pricing unit', 'দামের একক'], sort: ['Display order', 'প্রদর্শনের ক্রম'], active: ['Active', 'সক্রিয়'], published: ['Published', 'প্রকাশিত'], draft: ['Hidden', 'লুকানো'],
  category: ['Category', 'বিভাগ'], image: ['Cover image URL', 'প্রচ্ছদের ছবির URL'], embed: ['YouTube or Instagram video URL', 'ইউটিউব বা ইনস্টাগ্রাম ভিডিও URL'],
  locationEn: ['Location (English)', 'স্থান (ইংরেজি)'], locationBn: ['Location (Bengali)', 'স্থান (বাংলা)'], waNumber: ['WhatsApp number with country code', 'দেশের কোডসহ হোয়াটসঅ্যাপ নম্বর'], igHandle: ['Instagram handle', 'ইনস্টাগ্রাম হ্যান্ডল'],
  empty: ['No entries yet.', 'এখনও কোনও তথ্য নেই।'], live: ['Live updates', 'লাইভ আপডেট'], reconnecting: ['Reconnecting…', 'পুনরায় সংযোগ হচ্ছে…'], refresh: ['Refresh', 'রিফ্রেশ'], older: ['Older enquiries', 'পুরনো অনুরোধ'], leadQuote: ['Quote enquiry', 'বাজেটের অনুরোধ'], leadCall: ['Custom call', 'বিশেষ পরিকল্পনার জন্য ফোন'], status: ['Status', 'অবস্থা'],
  lead_new: ['New', 'নতুন'], lead_contacted: ['Contacted', 'যোগাযোগ হয়েছে'], lead_closed: ['Closed', 'সম্পন্ন'], needsTitle: ['Enter a title in at least one language.', 'অন্তত একটি ভাষায় শিরোনাম লিখুন।'], invalidMedia: ['Use an HTTPS image URL or a path beginning /media/. For video, use a YouTube or Instagram post URL.', 'ছবির জন্য HTTPS URL অথবা /media/ দিয়ে শুরু করা পথ দিন। ভিডিওর জন্য ইউটিউব বা ইনস্টাগ্রাম পোস্টের URL দিন।'],
  badRange: ['Maximum price must be at least the minimum.', 'সর্বোচ্চ দাম সর্বনিম্ন দামের চেয়ে কম হতে পারে না।'],
}

export const translations = Object.fromEntries(['en', 'bn'].map((language, index) =>
  [language, Object.fromEntries(Object.entries(words).map(([key, values]) => [key, values[index]]))],
))

export function localize(row, field, lang) {
  const preferred = row?.[`${field}_${lang}`]
  const fallback = row?.[`${field}_${lang === 'en' ? 'bn' : 'en'}`]
  return (typeof preferred === 'string' && preferred.trim()) || (typeof fallback === 'string' && fallback.trim()) || ''
}

export const eventTypes = ['bengaliWedding', 'destinationWedding', 'reception', 'holud', 'other']
export const galleryCategories = ['wedding', 'decor', 'destination', 'film']
export const pricingUnits = ['flat', 'day', 'guest_day']
