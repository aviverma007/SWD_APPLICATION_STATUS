/* =========================================================================
   SWD APPLICATION STATUS — single source of truth
   Edit this file to update the portal. Nothing else needs to change.

   status : "live" | "uat" | "dev" | "hold"
   url    : full link to open the app ("" = link not shared yet)
   ping   : true  -> page checks if the server answers (live dot)
   points : 2–3 short status points
   ========================================================================= */
window.SWD_LAST_UPDATED = "08 Dec 2026";

window.SWD_APPS = [
  {
    name: "Smart Leasing",
    category: "Finance",
    icon: "🏢",
    url: "http://192.168.66.28:96",
    status: "live",
    ping: true,
    points: [
      "Live on LAN (port 96)",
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
    url: "",
    status: "live",
    ping: false,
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
    url: "http://192.168.66.28:92",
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
  },
  {
    name: "APIs",
    category: "SAP · SFDC · VendorGlobe · Helpdesk",
    icon: "🔌",
    url: "",
    status: "live",
    ping: false,
    points: [
      "All integration endpoints in one list",
      "Pending = link not shared yet"
    ],
    /* All API links we use: group | label | url ("" = pending) */
    apis: [
      { group: "QMS PR Sync (.34)", label: "Service home",            url: "http://192.168.66.34:5002" },

      { group: "VendorGlobe API (.28)", label: "Health check",        url: "http://192.168.66.28:5002/health" },
      { group: "VendorGlobe API (.28)", label: "PR report page",      url: "http://192.168.66.28:5002/" },
      { group: "VendorGlobe API (.28)", label: "NFA TAT page",        url: "http://192.168.66.28:5002/nfatat" },
      { group: "VendorGlobe API (.28)", label: "NFA returned page",   url: "http://192.168.66.28:5002/nfatat/returned" },
      { group: "VendorGlobe API (.28)", label: "PR data – from DB",   url: "http://192.168.66.28:5002/db/pr" },
      { group: "VendorGlobe API (.28)", label: "NFA TAT – from DB",   url: "http://192.168.66.28:5002/db/nfatat" },
      { group: "VendorGlobe API (.28)", label: "PR data – SAP feed",  url: "http://192.168.66.28:5002/api/data" },
      { group: "VendorGlobe API (.28)", label: "NFA TAT – SAP feed",  url: "http://192.168.66.28:5002/nfatat/data" },
      { group: "VendorGlobe API (.28)", label: "PR → PO data",        url: "http://192.168.66.28:5002/pr2po/data" },
      { group: "VendorGlobe API (.28)", label: "PR → PO health",      url: "http://192.168.66.28:5002/pr2po/health" },
      { group: "VendorGlobe API (.28)", label: "Open PRs",            url: "http://192.168.66.28:5002/pr2po/openpr" },
      { group: "VendorGlobe API (.28)", label: "SAP PR → PO (live)",  url: "http://192.168.66.28:5002/sappr2po" },
      { group: "VendorGlobe API (.28)", label: "Collections data",    url: "http://192.168.66.28:5002/collections/data" },
      { group: "VendorGlobe API (.28)", label: "Collections health",  url: "http://192.168.66.28:5002/collections/health" },

      { group: "SAP feeds in SQL (VendorGlobe .28)", label: "PDRN rows",          url: "http://192.168.66.28:5002/pdrn/rows" },
      { group: "SAP feeds in SQL (VendorGlobe .28)", label: "Inventory rows",     url: "http://192.168.66.28:5002/invr/rows" },
      { group: "SAP feeds in SQL (VendorGlobe .28)", label: "Receipts rows",      url: "http://192.168.66.28:5002/zrec/rows" },
      { group: "SAP feeds in SQL (VendorGlobe .28)", label: "Cost – non-project", url: "http://192.168.66.28:5002/zalr_np/rows" },
      { group: "SAP feeds in SQL (VendorGlobe .28)", label: "Cost – project",     url: "http://192.168.66.28:5002/zalr_pj/rows" },
      { group: "SAP feeds in SQL (VendorGlobe .28)", label: "DAPP rows",          url: "http://192.168.66.28:5002/zdapp/rows" },

      { group: "VendorGlobe (vendor)", label: "SAP PR Report",        url: "https://smartworlddevelopersonline.com/SapPrReport.php" },
      { group: "VendorGlobe (vendor)", label: "SAP PR NFA TAT Report", url: "https://smartworlddevelopersonline.com/SapPrNFATatReport.php" },

      { group: "SAP OData (PS4)", label: "Purchase dashboard service", url: "https://192.168.26.31:20400/sap/opu/odata/sap/ZMM_PURCHASE_DASHBOARD_SRV/" },
      { group: "SAP OData (PS4)", label: "Service metadata",          url: "https://192.168.26.31:20400/sap/opu/odata/sap/ZMM_PURCHASE_DASHBOARD_SRV/$metadata" },
      { group: "SAP OData (PS4)", label: "PO data (PO_DATASet)",      url: "https://192.168.26.31:20400/sap/opu/odata/sap/ZMM_PURCHASE_DASHBOARD_SRV/PO_DATASet?$format=json" },
      { group: "SAP OData (PS4)", label: "PR data (PR_DATASet)",      url: "https://192.168.26.31:20400/sap/opu/odata/sap/ZMM_PURCHASE_DASHBOARD_SRV/PR_DATASet?$format=json" },

      { group: "SAP live services (PS4)", label: "PR to PO (zpr2po)",          url: "https://192.168.26.31:20400/sap/zpr2po" },
      { group: "SAP live services (PS4)", label: "PDRN (zpdrn)",               url: "https://192.168.26.31:20400/sap/zpdrn" },
      { group: "SAP live services (PS4)", label: "Inventory (zinvr)",          url: "https://192.168.26.31:20400/sap/zinvr" },
      { group: "SAP live services (PS4)", label: "Receipts / collections (zrec)", url: "https://192.168.26.31:20400/sap/zrec" },
      { group: "SAP live services (PS4)", label: "Budget & cost (zalr)",       url: "https://192.168.26.31:20400/sap/zalr" },
      { group: "SAP live services (PS4)", label: "Demand / DAPP (zdapp)",      url: "https://192.168.26.31:20400/sap/zdapp" },

      { group: "Salesforce (SFDC)", label: "Bookings report",         url: "https://smartworld.my.salesforce.com/lightning/r/Report/00OJ3000000vGGHMA2/view" },
      { group: "Salesforce (SFDC)", label: "Case delta API",          url: "" },

      { group: "ServiceDesk Plus", label: "IT helpdesk portal",       url: "https://sdpondemand.manageengine.com/app/itdesk/" },
      { group: "ServiceDesk Plus", label: "Requests API (v3)",        url: "https://sdpondemand.manageengine.com/app/itdesk/api/v3/requests" }
    ]

  }
];
