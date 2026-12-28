// ============================================================
//  EDIT THIS FILE TO UPDATE YOUR PERSONAL INFO
// ============================================================

export const profile = {
  // --- Basic Info ---
  name: "Nishant Nayar",
  title: "Data Science · Program Delivery · Finance",
  tagline: "Turning complex data into decisions that matter.",

  // --- Bio (shown on the About page) ---
  // Use \n\n to create paragraph breaks
  bio: `Nishant works at the intersection of data, technology, and business — a place where most professionals pick one lane. He didn't.

Over the past decade, he's built his career across the financial services industry — investment banking, commercial banking, and asset management — translating complex data problems into decisions that actually get made. As a Lead Solutions Analyst and Technical Program Manager, his job is to bridge the gap between what the data says and what the business needs to hear.

That career has taken him across four continents — from Bangalore and Tokyo to London, New York, Boston, and now Chicago — working across the global footprint of financial services institutions.

He holds a Master's in Analytics from the University of Chicago and an MBA in Finance from Punjabi University. The combination isn't accidental — it reflects how he thinks: rigorously on the data side, clearly on the business side.

He's particularly drawn to Explainable AI and Generative AI — not as buzzwords, but as tools that, used well, make data science something organizations can actually trust and act on.

Outside of work, he mentors early-career professionals navigating the same crossroads he once stood at: enough technical depth to be credible, enough business sense to be useful.`,

  // --- Stats (3–4 highlights shown below the hero) ---
  // Edit values and labels freely; set to [] to hide the strip
  stats: [
    { value: "10+", label: "Years in finance" },
    { value: "6", label: "Cities" },
    { value: "MS", label: "Analytics · UChicago" },
    { value: "VP", label: "JPMorgan Chase" },
  ],

  // --- Currently (shown in sidebar — what you're focused on right now) ---
  // Set to null to hide
  currently: "Published Titanic XAI — stress-testing counterfactual explanation methods against GDPR, CFPB, and EU AI Act · Writing on LinkedIn about the gap between data and decisions" as string | null,

  // --- Profile photo ---
  // Place your photo in /public/images/ and update the path below.
  // Example: "/images/photo.jpg"
  // To use no photo, set to null.
  avatarUrl: "/images/photo.jpg",

  // --- Location ---
  location: "Chicago, IL",

  // --- Education ---
  // logoUrl: place a square logo image in /public/images/ and set the path (e.g. "/images/uchicago.png")
  // color: used as the badge background when no logo is provided
  education: [
    {
      degree: "Master of Science in Analytics",
      institution: "University of Chicago",
      location: "Chicago, IL",
      logoUrl: "/images/uchicago.png",
      color: "#800000",          // UChicago Maroon
      abbreviation: "UChicago",
    },
    {
      degree: "MBA — Finance",
      institution: "Punjabi University",
      location: "Patiala, India",
      logoUrl: "/images/PU.jpg",
      color: "#1e3a8a",
      abbreviation: "PU",
    },
  ],

  // --- Certifications ---
  // url: the public verification page for the credential (Credly: https://www.credly.com/badges/<badge-id>)
  // imageUrl: a square badge image; for Credly, right-click the badge on its page > "Copy image address".
  //           Local images go in /public/images/ (e.g. "/images/cornell-seal.png")
  // expired: set to true to show an "Expired" label on the card
  certifications: [
    {
      name: "Agentic AI Architecture",
      issuer: "Cornell University (eCornell)",
      url: "https://mycredentials.ecornell.cornell.edu/credential/uYujugMGYp",
      imageUrl: "/images/cornell-seal.png",
      expired: false,
    },
    {
      name: "AWS Certified AI Practitioner",
      issuer: "Amazon Web Services",
      url: "https://www.credly.com/badges/203b14c5-4f7c-4e52-90ac-64c48d82e320",
      imageUrl: "https://images.credly.com/images/4d4693bb-530e-4bca-9327-de07f3aa2348/image.png",
      expired: false,
    },
    {
      name: "Semantic Search with LLMs",
      issuer: "O'Reilly Media",
      url: "https://www.credly.com/badges/c1f0d430-e3bb-4cb9-8237-81e8b9122b8a",
      imageUrl: "https://images.credly.com/images/c79e5b46-712e-4d99-b1b0-4e696750ae93/1204d13e-5982-4255-bc3b-243dd636c3d6.png",
      expired: false,
    },
    {
      name: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services",
      url: "https://www.credly.com/badges/2785b882-3340-4f5d-9914-193dcc9351c2",
      imageUrl: "https://images.credly.com/images/00634f82-b07f-4bbd-a6bb-53de397fc3a6/image.png",
      expired: true,
    },
  ],

  // --- Skills (shown as tags on About page) ---
  skills: [
    "Python",
    "SQL",
    "PostgreSQL",
    "Data Governance",
    "Data Science",
    "Machine Learning",
    "Explainable AI",
    "Generative AI",
    "Program Management",
    "Business Intelligence",
    "Financial Services",
    "Data Analytics",
  ],

  // --- Social / Contact Links ---
  // Set a link to null to hide it.
  social: {
    email: "nishant.nayar@hotmail.com",
    github: "https://github.com/nishantnayar",
    linkedin: "https://www.linkedin.com/in/nishantnayar/",
    medium: "https://medium.com/@nishant-nayar",
    strava: "https://www.strava.com/athletes/58928703",
    twitter: null,
    // Add more as needed: dribbble, youtube, etc.
  },

  // --- Featured LinkedIn posts (Writing section on the homepage) ---
  // Order here is the order shown on the page. Set to [] to hide the cards.
  //   label - small uppercase line above the headline (e.g. "Latest · August 2026")
  //   title - the post's hook, shown in serif
  //   blurb - one or two sentences of supporting context
  //   url   - permalink to the post on LinkedIn
  linkedInPosts: [
    {
      label: "Latest · August 2026",
      title: "Your SHAP plot is correct and unreadable.",
      blurb:
        "The chart was right. Someone in the room still asked whether blue was good or bad, and nothing in the plot answered it. So I built the package that does.",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7492919549005307905/",
    },
    {
      label: "Most read · March 2026",
      title: "Most people in data science came from computer science. I came from finance.",
      blurb:
        "That difference changed everything about how I approach a problem — and why I ended up doing work most data scientists never touch.",
      url: "https://www.linkedin.com/posts/activity-7442903183473065985-561u",
    },
    {
      label: "April 2026",
      title: "What is the actual question you are trying to answer?",
      blurb:
        "Most data projects fail before the first line of code. Not because of the model. Because nobody stopped to agree on the question.",
      url: "https://www.linkedin.com/posts/activity-7444715132573880321-Up-M",
    },
  ],

  // --- Work Experience (for future Experience section) ---
  experience: [
    {
      title: "Lead Solutions Analyst / Lead Technical Program Manager",
      company: "JPMorgan Chase",
      period: "2022 – Present",
      location: "Chicago, IL",
    },
    {
      title: "Senior Data Analyst",
      company: "Northern Trust",
      period: "2020 – 2022",
      location: "Chicago, IL",
    },
    {
      title: "Data Analyst",
      company: "Mizuho Financial Group",
      period: "2018 – 2020",
      location: "New York, NY",
    },
    {
      title: "Investment Banking Analyst",
      company: "Standard Chartered Bank",
      period: "2015 – 2018",
      location: "London / Tokyo / Bangalore",
    },
  ],

  // --- Resume / CV ---
  // Place your resume PDF in /public/ and update the path, or set to null to hide.
  resumeUrl: null as string | null,

  // --- SEO ---
  // Your live site URL — update this once you have your Vercel or custom domain.
  // This is required for Open Graph links to work correctly on LinkedIn / Twitter.
  siteUrl: "https://nishantnayar.dev",

  // Open Graph / social share image.
  // Place a 1200×630px image at /public/og-image.png and set the path below.
  // If null, social shares will show a text-only card.
  ogImage: null as string | null,
};
