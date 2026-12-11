// Curated answers about how NGO ReSource works.
//
// Two jobs:
//   1. Act as the offline fallback when no AI credentials are configured
//      (local development without a key, or an AI Gateway outage).
//   2. Give the model a short, accurate brief so it doesn't invent policy
//      or promise review times.

export const FAQ = [
  {
    id: "about",
    keywords: [
      "what is ngore source",
      "what is this",
      "about",
      "platform",
      "purpose",
      "how does it work",
      "how does this work",
      "website work",
      "what can i do",
    ],
    answer:
      "NGO ReSource connects verified Indian NGOs so they can share surplus supplies instead of buying or discarding them. Verified NGOs post requests for what they lack, list resources they can give away, and claim items offered by other NGOs.",
    links: [
      { label: "Browse requests", href: "/requests" },
      { label: "Browse resources", href: "/resources" },
    ],
  },
  {
    id: "register",
    keywords: ["register", "sign up", "signup", "create an account", "create account", "join", "get started"],
    answer:
      "Click Get started and fill in your NGO name, email, password (at least 8 characters), registration number, Darpan ID and city. You are signed in immediately as pending so you can start the verification steps.",
    links: [{ label: "Create an account", href: "/register" }],
  },
  {
    id: "verification",
    keywords: [
      "verify",
      "verification",
      "get verified",
      "documents",
      "which documents",
      "what documents",
      "required documents",
      "pan",
      "12a",
      "80g",
      "fcra",
      "registration certificate",
      "authorisation",
      "darpan",
      "darpan id",
      "approve",
      "approved",
      "approval",
      "get approved",
      "edit details",
      "change details",
      "update details",
    ],
    answer:
      "Verification needs three PDFs — registration certificate, PAN card and authorisation letter (2 MB max each) — plus a Darpan ID. The 12A/80G, FCRA, address proof and annual report documents are optional and only strengthen the application. Until you are approved you can also edit your NGO name, Darpan ID and city on the same page.",
    links: [{ label: "Open verification", href: "/verification" }],
  },
  {
    id: "reapply",
    keywords: [
      "rejected",
      "rejection",
      "reapply",
      "re-apply",
      "appeal",
      "apply again",
      "application was rejected",
      "failed verification",
    ],
    answer:
      "Open Verification. You will see the rejection notice, and you can fix your NGO details and replace documents on that page. Once all three required documents and a Darpan ID are present, click Reapply for verification — you go straight back into the admin queue, no need to contact anyone.",
    links: [{ label: "Fix and reapply", href: "/verification" }],
  },
  {
    id: "pending",
    keywords: ["pending", "how long", "waiting", "approval time", "review time", "not approved yet"],
    answer:
      "Pending means an admin is reviewing your documents. You can keep updating your details and documents while you wait — changes save immediately. There is no fixed review time, so avoid re-uploading the same files repeatedly.",
    links: [{ label: "View your status", href: "/verification" }],
  },
  {
    id: "login",
    keywords: [
      "log in",
      "login",
      "sign in",
      "cannot log in",
      "can't log in",
      "forgot password",
      "reset password",
      "password",
    ],
    answer:
      "Sign in with the email and password you registered with, using Sign in in the header. There is no automated password reset yet, so if you are locked out an admin has to reset the password for you.",
    links: [{ label: "Sign in", href: "/login" }],
  },
  {
    id: "post-request",
    keywords: [
      "post a request",
      "post a need",
      "post request",
      "ask for",
      "request items",
      "i need",
      "create a request",
    ],
    answer:
      "Use Post a request (also called Post a need) to name the item, category, quantity and urgency. It appears in Open requests for other verified NGOs to see. Only approved NGOs can post.",
    links: [{ label: "Post a request", href: "/requests/new" }],
  },
  {
    id: "share-resource",
    keywords: [
      "share",
      "donate",
      "offer",
      "give away",
      "surplus",
      "list a resource",
      "upload a resource",
      "add resource",
      "expiry",
    ],
    answer:
      "Use List a resource to describe what you can give away: title, category, quantity, pickup location and an optional expiry date. It appears in Browse resources for other verified NGOs to claim, and expired items cannot be listed.",
    links: [
      { label: "List a resource", href: "/resources/new" },
      { label: "Browse resources", href: "/resources" },
    ],
  },
  {
    id: "claim",
    keywords: ["claim", "claimed", "take an item", "pick up", "pickup", "complete", "collected"],
    answer:
      "On Browse resources, open an available item and click Claim. Both NGOs receive each other's contact details on the Dashboard to arrange pickup. Once handed over, both the offering and claiming NGOs click Mark complete so the resource is marked completed.",
    links: [{ label: "Browse resources", href: "/resources" }],
  },
  {
    id: "matches",
    keywords: ["match", "matches", "find resources for my need", "who can supply", "suggestions"],
    answer:
      "Open My requests and click Matches on one of your open requests. ReSource lists available resources in the same category, shows same-city pickups first, and hides expired items.",
    links: [{ label: "My requests", href: "/requests/mine" }],
  },
  {
    id: "admin",
    keywords: ["admin", "approve", "who approves", "review", "verification queue"],
    answer:
      "Admins sign in with an admin account and get a Verify NGOs page listing pending applications. Approving requires a Darpan ID plus the registration, PAN and authorisation documents; otherwise the review is blocked with a list of what is missing.",
  },
  {
    id: "privacy",
    keywords: ["privacy", "data", "documents safe", "who can see", "secure", "confidential", "personal information"],
    answer:
      "Uploaded documents are stored privately and served only through authenticated endpoints. Admins can open them during review; other NGOs cannot. Passwords are hashed with bcrypt and never returned by the API.",
  },
  {
    id: "files",
    keywords: ["file", "pdf", "upload", "2 mb", "file size", "format", "replace document"],
    answer:
      "Documents must be PDF files of 2 MB or less. Uploading a new file for the same document type replaces the previous version.",
    links: [{ label: "Upload documents", href: "/verification" }],
  },
  {
    id: "close",
    keywords: ["close", "delete", "cancel", "remove request", "remove resource", "no longer needed"],
    answer:
      "You can close an open request from My requests; it disappears from the public list. Claimed resources are marked completed once both the offering and claiming NGOs click Mark complete.",
    links: [{ label: "My requests", href: "/requests/mine" }],
  },
  {
    id: "contact",
    keywords: ["contact", "support", "email", "help me", "human", "admin contact", "report a problem"],
    answer:
      "For verification problems, use Reapply on the Verification page — it is self-service. For account issues an admin must fix, such as a password reset, use the contact link in the footer.",
  },
];

const GREETINGS = /^(hi|hello|hey|hey there|good (morning|afternoon|evening)|namaste)\b/i;

export const FALLBACK_ANSWER =
  "I can help with verification, rejections, posting requests, listing or claiming resources, and account questions. Try asking “How do I get verified?” or “I was rejected — what now?”";

export const SUGGESTIONS = [
  "How do I get verified?",
  "I was rejected — what now?",
  "How do I claim a resource?",
  "What documents do I need?",
];

function normalise(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function scoreEntry(query, entry) {
  let score = 0;
  for (const keyword of entry.keywords) {
    const phrase = normalise(keyword);
    if (!phrase) continue;
    const words = phrase.split(" ").length;
    // Whole-word matches only, so "match" never fires inside "matches" twice.
    if (new RegExp(`(^|\\s)${escapeRegex(phrase)}(\\s|$)`).test(query)) {
      score += words * 4 + Math.min(phrase.length, 24) / 4;
    }
  }
  return score;
}

/**
 * Picks the most relevant curated answer for a question.
 * Returns { answer, links, id } — id is null when nothing matched.
 */
export function answerFromFaq(question) {
  const query = normalise(question);

  if (!query || GREETINGS.test(query) || query.length < 3) {
    return {
      id: "greeting",
      answer:
        "Hi — I'm the ReSource assistant. Ask me about verification, rejected applications, posting requests, or sharing and claiming resources.",
      links: [{ label: "Open verification", href: "/verification" }],
    };
  }

  let best = null;
  let bestScore = 0;
  for (const entry of FAQ) {
    const score = scoreEntry(query, entry);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }

  if (!best || bestScore < 4) {
    return { id: null, answer: FALLBACK_ANSWER, links: [] };
  }

  return { id: best.id, answer: best.answer, links: best.links };
}

// Compact grounding text for the model. Not exported to the browser.
export function faqBrief() {
  return FAQ.filter((entry) => entry.id !== "about")
    .map((entry) => `- ${entry.answer}`)
    .join("\n");
}
