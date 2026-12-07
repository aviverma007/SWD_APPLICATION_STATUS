/* =========================================================================
   SWD APPLICATION STATUS — single source of truth
   Edit this file to update the portal. Nothing else needs to change.

   status : "live" | "uat" | "dev" | "hold"
   url    : full link to open the app ("" = link not shared yet)
   ping   : true  -> page checks if the server answers (live dot)
   points : 2–3 short status points
   ========================================================================= */
window.SWD_LAST_UPDATED = "07 Dec 2026";

window.SWD_APPS = [
  {
    name: "Smart Leasing",
    category: "Finance",
    icon: "🏢",
    url: "http://smartleasing.com:96",
    status: "live",
    ping: true,
    points: [
      "Live on LAN (.28, port 96)",
      "SSL cert requested – HTTPS pending",
      "Dunning + revenue tiers in build"
    ]
  },
  {
    name: "Cheque Register",
    category: "Finance",
    icon: "🧾",
    url: "",
    status: "live",
    ping: false,
    points: [
      "Live since 27 Oct 2026",
      "User walkthrough done"
    ]
  },
  {
    name: "MC Review (NFA Portal)",
    category: "Procurement",
    icon: "✅",
    url: "http://2023-DT1:5094",
    status: "live",
    ping: true,
    points: [
      "Live – 4-page NFA workflow",
      "QMS sync + PDF export working"
    ]
  },
  {
    name: "VendorGlobe API",
    category: "Integration",
    icon: "🔗",
    url: "http://192.168.66.28:5002/health",
    status: "live",
    ping: true,
    points: [
      "Live service on .28 (port 5002)",
      "SAP OData PR/PO sync running",
      "SM59 cutover from .34 pending"
    ]
  },
  {
    name: "Sales & Leasing Dashboard",
    category: "Analytics",
    icon: "📊",
    url: "http://192.168.66.28:3000",
    status: "uat",
    ping: true,
    points: [
      "Build complete",
      "Go-live awaiting Amit Sharma sign-off",
      "Live SAP feeds after Basis TR move"
    ]
  },
  {
    name: "SmartDesk",
    category: "Employee",
    icon: "🧑‍💼",
    url: "http://www.smartdesk.com:92",
    status: "uat",
    ping: true,
    points: [
      "App working on .28",
      "Launch waiting on HR go-ahead",
      "Final team walkthrough pending"
    ]
  },
  {
    name: "HR Pre-Onboarding",
    category: "HR",
    icon: "🎯",
    url: "http://192.168.66.28:3100",
    status: "uat",
    ping: true,
    points: [
      "Moved to .28 server",
      "2nd HR UAT pending",
      "User Management module added"
    ]
  },
  {
    name: "Document Flow",
    category: "SAP",
    icon: "📑",
    url: "",
    status: "uat",
    ping: false,
    points: [
      "Development complete",
      "Go-live approval pending"
    ]
  },
  {
    name: "IT Manager",
    category: "IT",
    icon: "🗂️",
    url: "http://192.168.66.28:4000",
    status: "dev",
    ping: true,
    points: [
      "Running on .28 (port 4000)",
      "Helpdesk ticket feed in progress"
    ]
  },
  {
    name: "IT Scorecard",
    category: "IT",
    icon: "📈",
    url: "http://192.168.66.28:4100",
    status: "dev",
    ping: true,
    points: [
      "10-tab IT KPI app in build",
      "SLA tab on ServiceDesk API",
      "Compliance data awaited"
    ]
  },
  {
    name: "Network Monitoring (CNMS)",
    category: "Infra",
    icon: "🛰️",
    url: "http://192.168.66.28:4200",
    status: "dev",
    ping: true,
    points: [
      "Test run on .28",
      "Adding all devices (CCTV, PCs)"
    ]
  },
  {
    name: "SWD Quality (Novade)",
    category: "Projects",
    icon: "🏗️",
    url: "http://192.168.66.28:5055",
    status: "dev",
    ping: true,
    points: [
      "Rebuilding Novade in-house",
      "Multi-account data clone next",
      "Archived photos later"
    ]
  },
  {
    name: "M3M 1.O",
    category: "Projects",
    icon: "🏙️",
    url: "http://192.168.66.28:5000",
    status: "dev",
    ping: true,
    points: [
      "Replacing vendor BCG-M3M app",
      "DPR data migration ongoing",
      "Owner demo pending"
    ]
  },
  {
    name: "MIS Company (CRM)",
    category: "CRM",
    icon: "📋",
    url: "",
    status: "dev",
    ping: false,
    points: [
      "v4 Python gateway ready",
      "M3M & Smartworld data pending",
      "Server hosting pending"
    ]
  },
  {
    name: "QMS SAP PR Sync",
    category: "Integration",
    icon: "🔄",
    url: "http://192.168.66.34:5002",
    status: "hold",
    ping: true,
    points: [
      "Superseded by VendorGlobe API",
      "SAP network error unresolved"
    ]
  }
];
