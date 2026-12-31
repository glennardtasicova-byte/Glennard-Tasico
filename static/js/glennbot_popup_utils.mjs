export function getGlennBotBaseUrl() {
  if (
    typeof window !== "undefined" &&
    window.__GLENNBOT_ENV__ &&
    window.__GLENNBOT_ENV__.GLENNBOT_BASE_URL
  ) {
    return String(window.__GLENNBOT_ENV__.GLENNBOT_BASE_URL).replace(/\/+$/, "");
  }
  if (
    typeof process !== "undefined" &&
    process.env &&
    process.env.GLENNBOT_BASE_URL
  ) {
    return String(process.env.GLENNBOT_BASE_URL).replace(/\/+$/, "");
  }
  return "";
}

export function getGlennBotApiBaseUrl() {
  if (
    typeof window !== "undefined" &&
    window.__GLENNBOT_ENV__ &&
    window.__GLENNBOT_ENV__.GLENNBOT_API_BASE_URL
  ) {
    return String(window.__GLENNBOT_ENV__.GLENNBOT_API_BASE_URL).replace(/\/+$/, "");
  }
  if (
    typeof process !== "undefined" &&
    process.env &&
    process.env.GLENNBOT_API_BASE_URL
  ) {
    return String(process.env.GLENNBOT_API_BASE_URL).replace(/\/+$/, "");
  }
  const base = getGlennBotBaseUrl();
  return base ? `${base}/api/v1` : "";
}

export const GLENNBOT_LIVE_ORIGIN = getGlennBotBaseUrl();
export const GLENNBOT_POPOUT_PROXY_PATH = "/glennbot-popout";

export const SYS01_EXPANDED_VIEWS = {
  scheduler: {
    tab: "scheduler",
    label: "📝 Create Post",
    title: "Create & Schedule Post — Expanded View",
    subtitle: "Multi-Platform Publisher, Media Studio & AI Caption Workspace",
    icon: "fas fa-paper-plane",
    width: 1240,
    height: 860,
    baseUrl: "/glennbot-popout?popout_mode=workspace_view&tab=scheduler",
    get upstreamUrl() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=workspace_view&tab=scheduler`;
    },
  },
  queue: {
    tab: "queue",
    label: "⏳ Queue",
    title: "Publishing Queue & History — Expanded View",
    subtitle: "Live Scheduled, Published & Draft Social Posts Monitor",
    icon: "fas fa-stream",
    width: 1220,
    height: 840,
    baseUrl: "/glennbot-popout?popout_mode=workspace_view&tab=queue",
    get upstreamUrl() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=workspace_view&tab=queue`;
    },
  },
  calendar: {
    tab: "calendar",
    label: "📅 Calendar",
    title: "Social Media Content Calendar — Expanded View",
    subtitle: "Visual Monthly Schedule of Queued & Published Omnichannel Social Posts",
    icon: "fas fa-calendar-alt",
    width: 1260,
    height: 860,
    baseUrl: "/glennbot-popout?popout_mode=workspace_view&tab=calendar",
    get upstreamUrl() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=workspace_view&tab=calendar`;
    },
  },
};

export function buildGlennBotExpandedUrl(tabName = "scheduler", mode = "workspace_view", timestamp = null) {
  if (typeof tabName === "string" && /^(\/|https?:\/\/)/i.test(tabName.trim())) {
    return tabName.trim();
  }
  const cleanTab = String(tabName || "scheduler").trim();
  const cleanMode = String(mode || "workspace_view").trim();
  const base = `${GLENNBOT_POPOUT_PROXY_PATH}?popout_mode=${encodeURIComponent(cleanMode)}&tab=${encodeURIComponent(cleanTab)}`;
  if (timestamp !== null && timestamp !== undefined) {
    return `${base}&_ts=${encodeURIComponent(String(timestamp))}`;
  }
  return base;
}

export function computeCenteredPopupFeatures(width = 1240, height = 860, screenAvailW = 1440, screenAvailH = 900) {
  const availW = Number(screenAvailW) > 0 ? Number(screenAvailW) : 1440;
  const availH = Number(screenAvailH) > 0 ? Number(screenAvailH) : 900;
  const w = Math.min(Number(width) || 1240, availW - 40);
  const h = Math.min(Number(height) || 860, availH - 80);
  const left = Math.max(0, Math.round((availW - w) / 2));
  const top = Math.max(0, Math.round((availH - h) / 2));
  const features = `width=${w},height=${h},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes`;
  return { w, h, left, top, features };
}

export function buildInstantPopoutStyleTag(targetTab = "scheduler", popoutMode = "workspace_view") {
  const cleanTab = String(targetTab || "scheduler").trim().toLowerCase() || "scheduler";
  const cleanMode = String(popoutMode || "workspace_view").trim().toLowerCase() || "workspace_view";
  const nonSchedulerBlock =
    cleanTab !== "scheduler"
      ? `  /* If target tab is NOT scheduler, hide #view-scheduler immediately until JS switchTab runs */\n  #view-scheduler:not(.gb-tab-ready) {\n    display: none !important;\n  }\n`
      : "";
  const commentThreadBlock =
    cleanMode === "comment_thread"
      ? [
          `  /* Immediately focus on the right-hand comment thread panel in comment_thread mode and hide redundant buttons */`,
          `  #comments-top-filter-bar,`,
          `  #comments-left-column,`,
          `  #gb-popout-window-bar button,`,
          `  #gb-popout-window-bar a,`,
          `  #gb-btn-open-actual-fb-post,`,
          `  #gb-btn-manual-sync-now {`,
          `    display: none !important;`,
          `  }`,
        ].join("\n") + "\n"
      : cleanMode === "message_thread"
      ? [
          `  /* Immediately focus on the right-hand message thread panel in message_thread mode and hide destructive controls */`,
          `  #messages-top-filter-bar,`,
          `  #messages-left-column,`,
          `  #gb-popout-window-bar button,`,
          `  #gb-popout-window-bar a,`,
          `  button[onclick*="promptDeleteConversation("],`,
          `  button[onclick*="promptDeleteSingleChatMessage("] {`,
          `    display: none !important;`,
          `  }`,
          `  #message-detail-panel {`,
          `    width: 100% !important;`,
          `    flex: 1 1 0% !important;`,
          `  }`,
        ].join("\n") + "\n"
      : "";
  const composerHideCss = [
    `  /* Completely prevent any split-second flash of the bottom comment reply composer in comment_thread popup */`,
    `  #comment-detail-panel > div > div.bg-slate-900\\/90.rounded-xl.p-3,`,
    `  #reply-target-label,`,
    `  #comment-reply-input,`,
    `  #btn-send-reply,`,
    `  #btn-send-dm-from-composer,`,
    `  button[onclick*="insertQuickReply("],`,
    `  button[onclick*="deletePostNotificationCard("],`,
    `  button[onclick*="deleteSingleCommentNotification("],`,
    `  button[onclick*="deleteSingleCommentReply("],`,
    `  button[onclick*="toggleHideComment("] {`,
    `    display: none !important;`,
    `    visibility: hidden !important;`,
    `    opacity: 0 !important;`,
    `    height: 0 !important;`,
    `    max-height: 0 !important;`,
    `    overflow: hidden !important;`,
    `    padding: 0 !important;`,
    `    margin: 0 !important;`,
    `    border: 0 !important;`,
    `    pointer-events: none !important;`,
    `  }`,
  ].join("\n");
  const emailDemoLockCss = [
    `  /* Portfolio Demo Mode: Lock Email Hub to glennard.tasico.va@gmail.com (Gmail), Sent folder only, and hide Connect/Disconnect/Compose/Sync/Reply controls */`,
    `  #email-plat-card-microsoft,`,
    `  #email-plat-card-imap,`,
    `  #btn-show-all-email-platforms,`,
    `  #email-top-platform-filter option:not([value="gmail"]),`,
    `  #email-folder-btn-inbox,`,
    `  #email-folder-btn-drafts,`,
    `  #email-folder-btn-spam,`,
    `  #email-folder-btn-trash,`,
    `  #btn-connect-email-top,`,
    `  #btn-connect-gmail-card,`,
    `  #btn-connect-microsoft-card,`,
    `  #btn-connect-imap-card,`,
    `  #btn-email-compose-top,`,
    `  button[onclick*="openComposeEmailModal"],`,
    `  #compose-email-modal,`,
    `  #btn-email-sync,`,
    `  #btn-sync-email-sent,`,
    `  #email-reader-pane > div:has(#email-quick-reply-input),`,
    `  #email-reader-pane > div:has(#norm-mode-btn-reply),`,
    `  #expanded-email-modal-content > div:has(#expanded-email-reply-input),`,
    `  #expanded-email-modal-content > div:has(#exp-mode-btn-reply),`,
    `  #norm-mode-btn-reply,`,
    `  #norm-mode-btn-reply_all,`,
    `  #norm-mode-btn-forward,`,
    `  #exp-mode-btn-reply,`,
    `  #exp-mode-btn-reply_all,`,
    `  #exp-mode-btn-forward,`,
    `  button[onclick*="setEmailReplyActionMode("],`,
    `  button[onclick*="toggleEmailReplyCcRow("],`,
    `  button[onclick*="reply-email-file-input"],`,
    `  button[onclick*="expanded-reply-email-file-input"],`,
    `  #email-quick-reply-mode-label,`,
    `  #expanded-email-reply-mode-label,`,
    `  #email-quick-reply-to,`,
    `  #email-quick-reply-cc-row,`,
    `  #email-quick-reply-cc,`,
    `  #expanded-email-reply-to,`,
    `  #expanded-email-reply-cc-row,`,
    `  #expanded-email-reply-cc,`,
    `  #reply-email-attachments-list,`,
    `  #expanded-reply-email-attachments-list,`,
    `  #email-quick-reply-input,`,
    `  #expanded-email-reply-input,`,
    `  #btn-send-email-reply,`,
    `  #btn-send-expanded-email-reply,`,
    `  button[onclick*="sendReplyToSelectedEmail("],`,
    `  button[onclick*="sendReplyFromExpandedModal("],`,
    `  button[onclick*="openConnectAccountsModal('gmail')"],`,
    `  button[onclick*="openConnectAccountsModal(\\"gmail\\")"],`,
    `  button[onclick*="startEmailOAuthPopup("],`,
    `  button[onclick*="disconnectEmailAccount("],`,
    `  button[onclick*="openImapConnectModal("] {`,
    `    display: none !important;`,
    `    visibility: hidden !important;`,
    `    opacity: 0 !important;`,
    `    height: 0 !important;`,
    `    max-height: 0 !important;`,
    `    padding: 0 !important;`,
    `    margin: 0 !important;`,
    `    border: 0 !important;`,
    `    overflow: hidden !important;`,
    `    pointer-events: none !important;`,
    `  }`,
  ].join("\n");
  const contactsDemoLockCss = [
    `  /* Portfolio Demo Mode: Hide Link WA/TG, Import Contacts, Export CSV, and + Create Contact inside CRM Contacts Database (#view-contacts) */`,
    `  #view-contacts button[onclick*="openConnectAccountsModal('whatsapp')"],`,
    `  #view-contacts button[title="Connect WhatsApp or Telegram"],`,
    `  #crm-import-contacts-dropdown-wrap,`,
    `  #btn-import-contacts-menu,`,
    `  #crm-import-contacts-submenu,`,
    `  #view-contacts button[onclick*="exportCrmContactsToCsv"],`,
    `  #view-contacts button[title="Export CRM Contacts to Excel CSV"],`,
    `  #view-contacts button[onclick*="openCrmContactModal"] {`,
    `    display: none !important;`,
    `    visibility: hidden !important;`,
    `    opacity: 0 !important;`,
    `    pointer-events: none !important;`,
    `  }`,
  ].join("\n");
  return [
    `<style id="gb-portfolio-cal-lock">`,
    `  #cal-subtab-composio,`,
    `  #calendar-composio-toolbar,`,
    `  #schedule-meeting-modal {`,
    `    display: none !important;`,
    `  }`,
    composerHideCss,
    emailDemoLockCss,
    contactsDemoLockCss,
    `</style>`,
    `<style id="gb-instant-popout-css">`,
    `  /* Immediately hide login gate and full dashboard homepage chrome */`,
    `  #glennbot-login-gate-overlay,`,
    `  #main-dashboard-header,`,
    `  #left-nav-sidebar {`,
    `    display: none !important;`,
    `  }`,
    `  /* Immediately hide Calendars & Meetings (Composio) sub-tab, toolbar, and modal */`,
    `  #cal-subtab-composio,`,
    `  #calendar-composio-toolbar,`,
    `  #schedule-meeting-modal {`,
    `    display: none !important;`,
    `  }`,
    `  /* Hide the Connect Accounts box inside Create Post (#view-scheduler) and the Connect Accounts modal */`,
    `  #view-scheduler > div:first-child > div:nth-child(2),`,
    `  #view-scheduler > div:first-child > div:has(> div > button[onclick*="openConnectAccountsModal"]),`,
    `  #view-scheduler > div:first-child > div:has(#sidebar-connected-count),`,
    `  #connect-accounts-modal {`,
    `    display: none !important;`,
    `  }`,
    composerHideCss,
    emailDemoLockCss,
    contactsDemoLockCss,
    `  /* Immediately show the Expanded Focus Window top bar */`,
    `  #gb-popout-window-bar {`,
    `    display: flex !important;`,
    `  }`,
    nonSchedulerBlock + commentThreadBlock + `  #view-${cleanTab} {\n    display: flex !important;\n  }`,
    `</style>`,
  ].join("\n");
}

export function resolveCalendarProxyIntercept(method = "GET", rawPath = "") {
  const cleanPath = String(rawPath || "").replace(/^\/+|\/+$/g, "").toLowerCase();
  const methodUpper = String(method || "GET").toUpperCase();
  const isCalendarPath =
    cleanPath.startsWith("calendar/") ||
    cleanPath === "calendar" ||
    cleanPath.startsWith("v1/calendar/") ||
    cleanPath === "v1/calendar" ||
    cleanPath.startsWith("oauth/calendar/") ||
    cleanPath === "oauth/calendar";

  if (!isCalendarPath) return null;

  if (["POST", "PUT", "DELETE", "PATCH"].includes(methodUpper)) {
    return {
      statusCode: 403,
      body: {
        status: "error",
        message: "Calendars & Meetings are restricted in Portfolio Demo Mode.",
      },
    };
  }
  if (cleanPath === "calendar/accounts" || cleanPath === "v1/calendar/accounts") {
    return {
      statusCode: 200,
      body: { status: "success", accounts: [] },
    };
  }
  return {
    statusCode: 200,
    body: { status: "success", events: [], accounts: [] },
  };
}

export const PORTFOLIO_WHITELISTED_ACCOUNTS = {
  facebook: {
    matchToken: "glennbot automations",
    defaultId: "6af0b109818eb5c88d1e87a6",
    name: "GlennBot Automations",
    username: "GlennBot Automations",
  },
  youtube: {
    matchToken: "glennardtasico",
    defaultId: "6af17412c05e9c3bed5f068f",
    name: "glennardtasico",
    username: "glennardtasico",
  },
  tiktok: {
    matchToken: "glennbot.automation",
    defaultId: "6ad9e897085e3e64e595fe65",
    name: "@glennbot.automation",
    username: "glennbot.automation",
  },
  instagram: {
    matchToken: "glennard.tasico.va",
    defaultId: "6ad9e9b2e5d470e468e58d87",
    name: "@glennard.tasico.va",
    username: "glennard.tasico.va",
  },
};

export function filterPortfolioSocialAccounts(rawPayload = {}) {
  const src = rawPayload && typeof rawPayload === "object" ? rawPayload : {};
  const result = {
    facebook: [],
    instagram: [],
    tiktok: [],
    youtube: [],
    whatsapp: [],
    telegram: [],
    total_connected: 0,
  };

  for (const plat of ["facebook", "instagram", "tiktok", "youtube"]) {
    const spec = PORTFOLIO_WHITELISTED_ACCOUNTS[plat];
    const list = Array.isArray(src[plat]) ? src[plat] : [];
    const matched = list.find((item) => {
      if (!item || typeof item !== "object") return false;
      const candidates = [item.name, item.account_name, item.username]
        .map((v) => String(v || "").trim().replace(/^@+/, "").toLowerCase())
        .filter(Boolean);
      return candidates.includes(spec.matchToken);
    });

    const id = String(matched?.id || spec.defaultId);
    const avatar = String(matched?.avatar || "");
    const db_id = String(matched?.db_id || `${plat}_${id}`);
    const entry =
      plat === "facebook"
        ? { id, name: spec.name, avatar, connected_by: "External API", db_id }
        : { id, name: spec.name, username: spec.username, avatar, connected_by: "External API", db_id };
    result[plat] = [entry];
  }

  result.total_connected =
    result.facebook.length + result.instagram.length + result.tiktok.length + result.youtube.length;
  return result;
}

export const SYS01_PROJECT_SPEC = {
  endpoint: "POST /api/ai/ask • POST /api/schedule • GET /api/scheduled",
  tagline: "Context-Aware Gemini 3.5 Flash Caption Engine + Zero-RAM Zernio Media Cloud & APScheduler Queue",
  stackPills: [
    "FastAPI",
    "Gemini 3.5 Flash",
    "Zernio API",
    "PostgreSQL + pgvector",
    "GDrive Vault & Zernio Media",
    "APScheduler",
  ],
  sourceFile: "routers/ai_routes.py • routers/scheduler_routes.py (GlennBot Automations)",
  pipelineNodes: [
    {
      label: "STEP 01 • 📝 CREATE POST",
      title: "Gemini 3.5 Flash Viral Title, Caption & Hashtag Generator (/api/ai/ask)",
      accent: false,
    },
    {
      label: "STEP 02 • ⏳ QUEUE",
      title: "Zero-RAM Stream to Zernio Media Cloud + APScheduler & PostgreSQL Queue (/api/schedule)",
      accent: true,
    },
    {
      label: "STEP 03 • 📅 CALENDAR",
      title: "Visual Omnichannel Schedule Across FB, IG, TikTok & YouTube (/api/scheduled)",
      accent: false,
    },
  ],
  workflowOptions: [
    "📝 Create Post — AI Caption + Multi-Platform Schedule (FB, IG, TikTok, YouTube)",
    "⏳ Queue — Inspect APScheduler & Zernio Presigned Media Pipeline",
    "📅 Calendar — Sync Published & Queued Posts Across 4 Connected Accounts",
  ],
  footerButtons: ["📝 Create Post", "⏳ Queue", "📅 Calendar"],
};

export function formatInlineMarkdown(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

export const SHARED_SHOWCASE_CAPTION =
  "Hello future clients! Feel free to leave a comment on this sample post, and this AI-powered chatbot (powered by Gemini) will instantly answer any questions you have about my background, skills, and services. Everything you need to know about me is already loaded into its knowledge base. Go ahead and test it out—drop a comment below!";

export const SYS02_SHOWCASE_POSTS = {
  post_ext_dc6a96869a: {
    record_id: "post_ext_dc6a96869a",
    platform: "facebook",
    platform_label: "Facebook",
    badge_label: "GlennBot Automations — Facebook Page",
    account_name: "GlennBot Automations",
    post_type: "text",
    external_post_id: "61595021080265_122118104811500702",
    short_post_id: "122118104811500702",
    comment_id: "122118104811500702_1150007564513023",
    permalink_url: "https://www.facebook.com/61595021080265/posts/122118104811500702/",
    cta_label: "Comment on Actual Facebook Post ↗",
    primary_btn_label: "Open / Focus Actual Facebook Post Window",
    popup_url:
      "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_dc6a96869a&comment_id=122118104811500702_1150007564513023",
    get upstream_url() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=comment_thread&record_id=post_ext_dc6a96869a&comment_id=122118104811500702_1150007564513023`;
    },
    popup_window_name: "GlennBotCommentThread_FB",
    docked_window_name: "GlennBotDockedSocialPost_facebook",
    caption: SHARED_SHOWCASE_CAPTION,
  },
  post_ext_b10078462e: {
    record_id: "post_ext_b10078462e",
    platform: "instagram",
    platform_label: "Instagram",
    badge_label: "GlennBot Automations — Instagram",
    account_name: "GlennBot Automations",
    post_type: "image",
    external_post_id: "17956773894039696",
    short_post_id: "17956773894039696",
    comment_id: "18198560143393683",
    permalink_url: "https://www.instagram.com/p/DfkfvyEvx3b/",
    cta_label: "Comment on Actual Instagram Post ↗",
    primary_btn_label: "Open / Focus Actual Instagram Post Window",
    popup_url:
      "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_b10078462e&comment_id=18198560143393683",
    get upstream_url() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=comment_thread&record_id=post_ext_b10078462e&comment_id=18198560143393683`;
    },
    popup_window_name: "GlennBotCommentThread_IG",
    docked_window_name: "GlennBotDockedSocialPost_instagram",
    caption: SHARED_SHOWCASE_CAPTION,
  },
  post_ext_19fdfb7f26: {
    record_id: "post_ext_19fdfb7f26",
    platform: "tiktok",
    platform_label: "TikTok",
    badge_label: "GlennBot Automations — TikTok (@glennbot.automation)",
    account_name: "@glennbot.automation",
    post_type: "image",
    external_post_id: "7706791793546906901",
    short_post_id: "7706791793546906901",
    comment_id: "7706797468532458260",
    permalink_url: "https://www.tiktok.com/@glennbot.automation/photo/7706791793546906901",
    cta_label: "Comment on Actual TikTok Post ↗",
    primary_btn_label: "Open / Focus Actual TikTok Post Window",
    popup_url:
      "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_19fdfb7f26&comment_id=7706797468532458260",
    get upstream_url() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=comment_thread&record_id=post_ext_19fdfb7f26&comment_id=7706797468532458260`;
    },
    popup_window_name: "GlennBotCommentThread_TT",
    docked_window_name: "GlennBotDockedSocialPost_tiktok",
    caption: SHARED_SHOWCASE_CAPTION,
  },
};

export function computeRightDockedPopupFeatures(
  availW = 1440,
  availH = 900,
  screenLeft = 0,
  screenTop = 0,
  platform = "facebook"
) {
  const safeAvailW = Number(availW) > 0 ? Number(availW) : 1440;
  const safeAvailH = Number(availH) > 0 ? Number(availH) : 900;
  const safeScreenLeft = Number.isFinite(Number(screenLeft)) ? Number(screenLeft) : 0;
  const safeScreenTop = Number.isFinite(Number(screenTop)) ? Number(screenTop) : 0;
  const isInstagram = String(platform || "").trim().toLowerCase() === "instagram";

  // Instagram Web switches to its compact 2-column side-by-side desktop layout at >= 736px width.
  // Capping Instagram's popup to 760px-820px (~43% of a 1920px screen) keeps the comment box visible
  // on the right while preserving the full 57%-58% left side (~1,090px) for the Live GlennBot Dashboard.
  const minW = isInstagram ? (safeAvailW < 1400 ? 760 : 780) : 500;
  const maxW = isInstagram
    ? Math.min(safeAvailW - 24, safeAvailW < 1600 ? 800 : 820)
    : safeAvailW - 24;
  const widthRatio = isInstagram ? 0.43 : 0.42;
  const heightRatio = isInstagram ? 0.92 : 0.86;
  const rightMargin = isInstagram ? 8 : 20;

  const popupWidth = Math.min(maxW, Math.max(minW, Math.round(safeAvailW * widthRatio)));
  const popupHeight = Math.min(safeAvailH - 16, Math.max(680, Math.round(safeAvailH * heightRatio)));
  const popupLeft = Math.max(safeScreenLeft, Math.round(safeScreenLeft + safeAvailW - popupWidth - rightMargin));
  const popupTop = Math.max(safeScreenTop, Math.round(safeScreenTop + (safeAvailH - popupHeight) / 2));
  const features = `width=${popupWidth},height=${popupHeight},left=${popupLeft},top=${popupTop},menubar=no,toolbar=no,location=yes,status=no,resizable=yes,scrollbars=yes`;
  return {
    popupWidth,
    popupHeight,
    popupLeft,
    popupTop,
    features,
  };
}

export function buildCommentSplitWorkspaceConfig(platform = "facebook", timestamp = Date.now()) {
  const cleanPlat = String(platform || "facebook").trim().toLowerCase();
  const cfg =
    cleanPlat === "instagram"
      ? SYS02_SHOWCASE_POSTS.post_ext_b10078462e
      : cleanPlat === "tiktok"
      ? SYS02_SHOWCASE_POSTS.post_ext_19fdfb7f26
      : SYS02_SHOWCASE_POSTS.post_ext_dc6a96869a;
  const ts = Math.trunc(Number(timestamp) || Date.now());
  return {
    ...cfg,
    iframeUrl: `${cfg.popup_url}&_ts=${ts}`,
    upstreamIframeUrl: `${cfg.upstream_url}&_ts=${ts}`,
    actualPostUrl: cfg.permalink_url,
    secondary_btn_label: "Open Left Dashboard in Separate Window",
  };
}

export function buildShowcaseCommentLoadingCardHtml(platformOrRecordId = "facebook") {
  const key = String(platformOrRecordId || "facebook").trim().toLowerCase();
  const cfg =
    SYS02_SHOWCASE_POSTS[platformOrRecordId] ||
    (key === "instagram" || key === "post_ext_b10078462e"
      ? SYS02_SHOWCASE_POSTS.post_ext_b10078462e
      : key === "tiktok" || key === "post_ext_19fdfb7f26"
      ? SYS02_SHOWCASE_POSTS.post_ext_19fdfb7f26
      : SYS02_SHOWCASE_POSTS.post_ext_dc6a96869a);
  return [
    `<div class="space-y-2">`,
    `<div class="flex items-center justify-between">`,
    `<span id="post-comments-count-label" class="text-[11px] font-bold uppercase tracking-wider text-gb-cyan flex items-center gap-1.5"><i class="fas fa-circle-notch fa-spin text-gb-cyan"></i> Comments on This Post (Loading...)</span>`,
    `</div>`,
    `<div id="post-comments-thread-list" class="space-y-2.5">`,
    `<div id="gb-savvy-zero-comments-box" data-record-id="${cfg.record_id}" data-loading-state="1" class="p-6 rounded-xl bg-slate-900/60 border border-cyan-500/30 text-center space-y-3 shadow-[0_0_25px_rgba(6,182,212,0.08)]">`,
    `<div class="relative w-12 h-12 mx-auto flex items-center justify-center">`,
    `<span class="absolute inset-0 rounded-full border-2 border-cyan-400/25 border-t-cyan-400 animate-spin"></span>`,
    `<span class="w-9 h-9 rounded-full bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-gb-cyan"><i class="fas fa-circle-notch fa-spin text-base"></i></span>`,
    `</div>`,
    `<div class="space-y-1">`,
    `<p class="text-xs font-bold text-slate-100 tracking-wide">Loading live comments from ${cfg.platform_label}...</p>`,
    `<p class="text-[11px] text-slate-400 max-w-xl mx-auto leading-relaxed">Fetching real-time comment thread &amp; <span class="text-gb-cyan font-semibold">GlennBot Automations' Gemini AI</span> replies for <span class="text-emerald-300 font-semibold">${cfg.account_name}</span>...</p>`,
    `</div>`,
    `<div class="pt-2 space-y-2 max-w-xl mx-auto text-left opacity-80">`,
    `<div class="p-3 rounded-lg bg-slate-800/50 border border-slate-700/60 animate-pulse space-y-2">`,
    `<div class="flex items-center gap-2.5"><div class="w-6 h-6 rounded-full bg-slate-700/80"></div><div class="h-2.5 w-28 rounded bg-slate-700/80"></div><div class="h-2 w-16 rounded bg-slate-800 ml-auto"></div></div>`,
    `<div class="h-2.5 w-3/4 rounded bg-slate-700/60"></div>`,
    `</div>`,
    `<div class="ml-6 p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/20 animate-pulse space-y-1.5">`,
    `<div class="flex items-center gap-2"><div class="h-2 w-24 rounded bg-cyan-500/30"></div><div class="h-2 w-14 rounded bg-emerald-500/20"></div></div>`,
    `<div class="h-2 w-5/6 rounded bg-slate-700/50"></div>`,
    `</div>`,
    `</div>`,
    `</div>`,
    `</div>`,
    `</div>`,
  ].join("");
}

export function generateLiveDmSessionIds(
  randomToken = null,
  timestampMs = Date.now(),
  accountId = "6af0b109818eb5c88d1e87a6",
  platform = "facebook"
) {
  const randPart =
    typeof randomToken === "string" && randomToken.trim()
      ? randomToken.trim().replace(/[^a-z0-9]/gi, "").slice(0, 7)
      : Math.random().toString(36).slice(2, 9);
  const tsNum = Math.trunc(Number(timestampMs) || Date.now());
  const tsPart = tsNum.toString(36);
  const cleanPlat = String(platform || "facebook").trim().toLowerCase();
  const cleanAccId =
    cleanPlat === "whatsapp"
      ? String(accountId || "").trim()
      : String(accountId || "6af0b109818eb5c88d1e87a6").trim();
  const prefix =
    cleanPlat === "whatsapp"
      ? "wa_live_dm"
      : cleanPlat === "instagram"
      ? "ig_live"
      : "fb_live";
  const sessionConvId = `${prefix}_${randPart}_${tsPart}`;
  const sessionConvKey = cleanAccId ? `${cleanAccId}_${sessionConvId}` : sessionConvId;
  return {
    sessionConvId,
    accountId: cleanAccId,
    sessionConvKey,
  };
}

export const SYS02_DM_SHOWCASE_CONFIG = {
  whatsappUrl: "https://wa.me/639952601753",
  whatsappPhone: "+63 995 260 1753",
  whatsappAccountId: "6b2217a2f209312492278d5b",
  whatsappAccountName: "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test",
  chooserOptions: ["facebook", "instagram", "whatsapp", "mock_chat"],
  facebook: {
    platform: "facebook",
    platform_label: "Facebook",
    page_header: "GlennBot Automations",
    page_subtitle: "Facebook Messenger • 24h Meta Window + Gemini 3.5 Flash Active",
    account_id: "6af0b109818eb5c88d1e87a6",
    account_name: "GlennBot Automations",
    direct_messenger_url: "https://www.facebook.com/messages/t/1340688402467466",
    direct_messenger_window_name: "GlennBotDirectFacebookMessengerFullView",
    direct_instagram_url: "https://www.instagram.com/direct/t/18131808028702166/",
    direct_instagram_window_name: "GlennBotDirectInstagramDmFullView",
    direct_whatsapp_url: "https://wa.me/639952601753",
    direct_whatsapp_window_name: "GlennBotDirectWhatsAppDmFullView",
    chooser_options: [
      {
        id: "gb-choose-fb-dm-btn",
        title: "Facebook (GlennBot Automations)",
        badge: "Direct Facebook Page Messenger",
        action: "openMaximizedDirectSocialDm('facebook')",
        url: "https://www.facebook.com/messages/t/1340688402467466",
      },
      {
        id: "gb-choose-ig-dm-btn",
        title: "Instagram (@glennard.tasico.va)",
        badge: "Direct Instagram DM",
        action: "openMaximizedDirectSocialDm('instagram')",
        url: "https://www.instagram.com/direct/t/18131808028702166/",
      },
      {
        id: "gb-choose-wa-dm-btn",
        title: "WhatsApp",
        subtitle: "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test",
        badge: "Open Chat ↗",
        action: "openWhatsAppInteractiveDmPopup()",
        url: "https://wa.me/639952601753",
      },
      {
        id: "gb-choose-mock-chat-dm-btn",
        title: "Mock Chat Test",
        badge: "Interactive Split-Screen Sandbox",
        action: "openDmSplitWorkspace('facebook')",
      },
    ],
    default_visitor_name: "Portfolio Client",
    visitor_name_placeholder: "Your Name (e.g. Alex)",
    new_blank_chat_label: "🔄 New Blank Chat",
    typing_indicator_text: "GlennBot Automations is typing via Gemini 3.5 Flash...",
    composer_placeholder: "Write a message to GlennBot Automations...",
    live_dm_post_endpoint: "/api/messages/portfolio_live_dm",
    get upstream_live_dm_post_endpoint() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/api/messages/portfolio_live_dm`;
    },
    poll_interval_ms: 2500,
    quick_starter_hints: [
      "Hi GlennBot! What automation services do you offer?",
      "How can your Python & AI workflows help my business save time?",
      "Magkano ang rate mo at paano mag-inquire?",
    ],
    status_bar_text:
      "🟢 LIVE MESSENGER SESSION • Synced in Real Time with Your Client Chat",
    refresh_btn_label: "🔄 Refresh Live Chat",
    base_popup_url:
      "/glennbot-popout?popout_mode=message_thread&platform=facebook&account_id=6af0b109818eb5c88d1e87a6&account_name=GlennBot+Automations",
    get base_upstream_url() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=message_thread&platform=facebook&account_id=6af0b109818eb5c88d1e87a6&account_name=GlennBot+Automations`;
    },
    popup_window_name: "GlennBotMessageThread_FB",
  },
  instagram: {
    platform: "instagram",
    platform_label: "Instagram Direct",
    page_header: "@glennard.tasico.va",
    page_subtitle: "Instagram Direct • 24h Meta Window + Gemini 3.5 Flash Active",
    account_id: "6ad9e9b2e5d470e468e58d87",
    account_name: "@glennard.tasico.va",
    direct_instagram_url: "https://www.instagram.com/direct/t/18131808028702166/",
    direct_instagram_window_name: "GlennBotDirectInstagramDmFullView",
    default_visitor_name: "Portfolio Client",
    visitor_name_placeholder: "Your Name (e.g. Alex)",
    new_blank_chat_label: "🔄 New Blank Chat",
    typing_indicator_text: "@glennard.tasico.va is typing via Gemini 3.5 Flash...",
    composer_placeholder: "Message @glennard.tasico.va on Instagram...",
    live_dm_post_endpoint: "/api/messages/portfolio_live_dm",
    get upstream_live_dm_post_endpoint() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/api/messages/portfolio_live_dm`;
    },
    poll_interval_ms: 2500,
    quick_starter_hints: [
      "Hi GlennBot! What automation services do you offer?",
      "How can your Python & AI workflows help my business save time?",
      "Magkano ang rate mo at paano mag-inquire?",
    ],
    status_bar_text:
      "🟢 LIVE INSTAGRAM DM SESSION • Synced in Real Time with Conversations.xlsx (Sheet2)",
    refresh_btn_label: "🔄 Refresh Live Chat",
    base_popup_url:
      "/glennbot-popout?popout_mode=message_thread&platform=instagram&account_id=6ad9e9b2e5d470e468e58d87&account_name=%40glennard.tasico.va",
    get base_upstream_url() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=message_thread&platform=instagram&account_id=6ad9e9b2e5d470e468e58d87&account_name=%40glennard.tasico.va`;
    },
    popup_window_name: "GlennBotMessageThread_IG",
  },
  whatsapp: {
    platform: "whatsapp",
    platform_label: "WhatsApp Messenger",
    page_header: "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test",
    page_subtitle: "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test",
    account_id: "6b2217a2f209312492278d5b",
    account_name: "GlennBot Automations (+63 995 260 1753)",
    phone: "+63 995 260 1753",
    direct_whatsapp_url: "https://wa.me/639952601753",
    direct_whatsapp_window_name: "GlennBotDirectWhatsAppDmFullView",
    external_btn_text: "Open AI Demo WhatsApp (+63 995 260 1753) ↗",
    default_visitor_name: "Portfolio Client",
    visitor_name_placeholder: "Your Name (e.g. Alex)",
    new_blank_chat_label: "🔄 New Blank Chat",
    typing_indicator_text: "GlennBot Automations (+63 995 260 1753) is typing via Gemini 3.5 Flash...",
    composer_placeholder: "Test GlennBot Automations (+63 995 260 1753) on WhatsApp...",
    live_dm_post_endpoint: "/api/messages/portfolio_live_dm",
    get upstream_live_dm_post_endpoint() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/api/messages/portfolio_live_dm`;
    },
    poll_interval_ms: 2500,
    quick_starter_hints: [
      "Hi Glennard! Can you build webhooks & automations?",
      "Magkano po magpagawa ng web app at AI chatbot?",
      "I'd like to discuss an Automation project",
    ],
    status_bar_text:
      "🟢 LIVE WHATSAPP AI DEMO SESSION (+63 995 260 1753) • GlennBot Automations (Conversations.xlsx Sheet2)",
    refresh_btn_label: "🔄 Refresh Live Chat",
    base_popup_url:
      "/glennbot-popout?popout_mode=message_thread&platform=whatsapp&account_id=6b2217a2f209312492278d5b&account_name=GlennBot+Automations+%28%2B63+995+260+1753%29",
    get base_upstream_url() {
      return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=message_thread&platform=whatsapp&account_id=6b2217a2f209312492278d5b&account_name=GlennBot+Automations+%28%2B63+995+260+1753%29`;
    },
    popup_window_name: "GlennBotMessageThread_WA",
  },
};

export function resolveDirectSocialDmTargetUrl(platform = "facebook") {
  const cleanPlat = String(platform || "facebook").trim().toLowerCase();
  if (cleanPlat === "whatsapp") {
    return "https://wa.me/639952601753";
  }
  if (cleanPlat === "instagram") {
    return "https://www.instagram.com/direct/t/18131808028702166/";
  }
  return "https://www.facebook.com/messages/t/1340688402467466";
}

export function computeMaximizedDirectMessengerFeatures(
  availW = 1920,
  availH = 1080,
  platform = "facebook"
) {
  const rawPlat = String(platform || "facebook").trim().toLowerCase();
  const platKey =
    rawPlat === "instagram"
      ? "instagram"
      : rawPlat === "whatsapp"
      ? "whatsapp"
      : "facebook";
  const safeW = Number(availW) > 0 ? Math.trunc(Number(availW)) : 1920;
  const safeH = Number(availH) > 0 ? Math.trunc(Number(availH)) : 1080;
  const features = [
    `width=${safeW}`,
    `height=${safeH}`,
    "left=0",
    "top=0",
    "screenX=0",
    "screenY=0",
    "resizable=yes",
    "scrollbars=yes",
    "status=yes",
    "toolbar=no",
    "menubar=no",
    "location=yes",
  ].join(",");
  return {
    platform: platKey,
    targetUrl: resolveDirectSocialDmTargetUrl(platKey),
    windowName:
      platKey === "instagram"
        ? "GlennBotDirectInstagramDmFullView"
        : platKey === "whatsapp"
        ? "GlennBotDirectWhatsAppDmFullView"
        : "GlennBotDirectFacebookMessengerFullView",
    availW: safeW,
    availH: safeH,
    features,
  };
}

export function buildPortfolioLiveDmPayload(
  sessionConvId,
  messageText,
  visitorName = "Portfolio Client",
  accountId = "",
  platform = "facebook",
  accountName = ""
) {
  const cleanConvId = String(sessionConvId || "").trim();
  const cleanPlat = String(platform || "facebook").trim().toLowerCase() || "facebook";
  const cfg = SYS02_DM_SHOWCASE_CONFIG[cleanPlat] || SYS02_DM_SHOWCASE_CONFIG.facebook;
  const rawAccId = String(accountId || "").trim();
  const isLegacyWaId =
    rawAccId === "6af6210fb722435238788b8f" || rawAccId === "6adda70399e7b30829e8859c";
  const cleanAccId =
    cleanPlat === "whatsapp"
      ? (!rawAccId || isLegacyWaId ? "6b2217a2f209312492278d5b" : rawAccId)
      : String(rawAccId || cfg.account_id || "6af0b109818eb5c88d1e87a6").trim();
  const cleanAccName = String(accountName || cfg.account_name || "GlennBot Automations").trim();
  const cleanVisitor = String(visitorName || "").trim() || "Portfolio Client";
  const cleanMsg = String(messageText || "").trim();
  return {
    conversation_id: cleanConvId,
    account_id: cleanAccId,
    account_name: cleanAccName,
    platform: cleanPlat,
    participant_name: cleanVisitor,
    message: cleanMsg,
  };
}

export function hasOwnReplyAfterLastUserMessage(messagesList = []) {
  if (!Array.isArray(messagesList) || messagesList.length === 0) return false;
  let lastUserIdx = -1;
  for (let i = 0; i < messagesList.length; i += 1) {
    const m = messagesList[i];
    if (m && !m.is_own) {
      lastUserIdx = i;
    }
  }
  if (lastUserIdx === -1) {
    return messagesList.some((m) => Boolean(m && m.is_own));
  }
  for (let j = lastUserIdx + 1; j < messagesList.length; j += 1) {
    const m = messagesList[j];
    if (m && m.is_own && String(m.message || m.text || m.content || "").trim()) {
      return true;
    }
  }
  return false;
}

export function deduplicateDmThreadMessages(messagesList = []) {
  if (!Array.isArray(messagesList) || messagesList.length === 0) return [];
  const isGenericFallback = (txt) =>
    String(txt || "").includes(
      "I'm GlennBot (powered by Gemini 3.5 Flash & synced with Conversations.xlsx Sheet2 + Script.xlsx)."
    );
  const deduped = [];
  const seenIds = new Set();
  for (const raw of messagesList) {
    if (!raw || typeof raw !== "object") continue;
    const msgText = String(raw.message || raw.text || raw.content || "").trim();
    if (!msgText) continue;
    const msgId = String(raw.id || raw.message_id || "").trim();
    if (msgId && seenIds.has(msgId)) continue;
    const isOwn = Boolean(raw.is_own);
    if (deduped.length > 0) {
      const prev = deduped[deduped.length - 1];
      const prevIsOwn = Boolean(prev.is_own);
      const prevText = String(prev.message || prev.text || prev.content || "").trim();
      if (!isOwn && !prevIsOwn && prevText.toLowerCase() === msgText.toLowerCase()) {
        continue;
      }
      if (isOwn && prevIsOwn) {
        if (isGenericFallback(prevText) && !isGenericFallback(msgText)) {
          deduped[deduped.length - 1] = { ...raw };
          if (msgId) seenIds.add(msgId);
        }
        continue;
      }
    }
    if (msgId) seenIds.add(msgId);
    deduped.push({ ...raw });
  }
  return deduped;
}

export function buildDmSplitWorkspaceConfig(
  platform = "facebook",
  sessionConvId = null,
  refreshTs = null
) {
  const cleanPlat = String(platform || "facebook").trim().toLowerCase();
  const cfg = SYS02_DM_SHOWCASE_CONFIG[cleanPlat] || SYS02_DM_SHOWCASE_CONFIG.facebook;
  const resolvedConvId =
    typeof sessionConvId === "string" &&
    (sessionConvId.trim().startsWith("fb_live_") ||
      sessionConvId.trim().startsWith("wa_live_dm_") ||
      sessionConvId.trim().startsWith("wa_live_") ||
      sessionConvId.trim().startsWith("ig_live_"))
      ? sessionConvId.trim()
      : generateLiveDmSessionIds(null, Date.now(), cfg.account_id, cleanPlat).sessionConvId;
  const sessionConvKey = cfg.account_id ? `${cfg.account_id}_${resolvedConvId}` : resolvedConvId;
  const refreshSuffix =
    refreshTs !== null && refreshTs !== undefined
      ? `&_refresh=${Math.trunc(Number(refreshTs) || Date.now())}`
      : "";
  const queryTail = `&conv_key=${encodeURIComponent(sessionConvKey)}&conv_id=${encodeURIComponent(resolvedConvId)}${refreshSuffix}`;
  return {
    ...cfg,
    sessionConvId: resolvedConvId,
    sessionConvKey,
    iframeUrl: `${cfg.base_popup_url}${queryTail}`,
    upstreamIframeUrl: `${cfg.base_upstream_url}${queryTail}`,
    threadPollUrl: `/api/messages/${encodeURIComponent(resolvedConvId)}/thread?account_id=${encodeURIComponent(cfg.account_id)}&force=false`,
    upstreamThreadPollUrl: `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/api/messages/${encodeURIComponent(resolvedConvId)}/thread?account_id=${encodeURIComponent(cfg.account_id)}&force=false`,
  };
}

export const SYS02_SAVVY_FINDS_COMMENT_DEMO = {
  recordId: "post_ext_dc6a96869a",
  fbPostId: "122118104811500702",
  permalink: "https://www.facebook.com/61595021080265/posts/122118104811500702/",
  igRecordId: "post_ext_b10078462e",
  igPostId: "17956773894039696",
  igPermalink: "https://www.instagram.com/p/DfkfvyEvx3b/",
  ttRecordId: "post_ext_19fdfb7f26",
  ttPostId: "7706791793546906901",
  ttPermalink: "https://www.tiktok.com/@glennbot.automation/photo/7706791793546906901",
  blockedSyntheticCommentIds: ["1175872974773981_1794243091445"],
  blockedSyntheticCommentTexts: [
    "may gusto ako itanong pwede ba?",
    "@glenn tasico thank you so much for the kind words! i really appreciate your support, and i'm thrilled to hear you're enjoying glennbot automations. let me know if you ever need anything!",
  ],
  blockedSyntheticCommentSubstrings: [
    "@glenn tasico thank you so much for the kind words!",
  ],
  commentId: "122118104811500702_1150007564513023",
  igCommentId: "18198560143393683",
  ttCommentId: "7706797468532458260",
  postPlatformId: "61595021080265_122118104811500702",
  savvyFindsAccountId: "6ada535d4c608095288e2104",
  glennBotAuthorId: "61595021080265",
  glennBotAuthorName: "GlennBot Automations",
  popupUrl:
    "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_dc6a96869a&comment_id=122118104811500702_1150007564513023",
  get upstreamUrl() {
    return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=comment_thread&record_id=post_ext_dc6a96869a&comment_id=122118104811500702_1150007564513023`;
  },
  popupWindowName: "GlennBotCommentThread_FB",
  igPopupUrl:
    "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_b10078462e&comment_id=18198560143393683",
  get igUpstreamUrl() {
    return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=comment_thread&record_id=post_ext_b10078462e&comment_id=18198560143393683`;
  },
  igPopupWindowName: "GlennBotCommentThread_IG",
  ttPopupUrl:
    "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_19fdfb7f26&comment_id=7706797468532458260",
  get ttUpstreamUrl() {
    return `${getGlennBotBaseUrl() || GLENNBOT_LIVE_ORIGIN}/?popout_mode=comment_thread&record_id=post_ext_19fdfb7f26&comment_id=7706797468532458260`;
  },
  ttPopupWindowName: "GlennBotCommentThread_TT",
  footerButtons: ["💬 Post a Comment", "✉️ Send a DM", "📧 Send an Email"],
};

export function buildSavvyFindsRoleReversalWebhookPayload(text = "", timestampMs = Date.now()) {
  const cleanText = String(text || "").trim();
  const simCid = `122118104811500702_${Math.trunc(Number(timestampMs) || Date.now())}`;
  return {
    event: "comment.received",
    platform: "facebook",
    accountId: SYS02_SAVVY_FINDS_COMMENT_DEMO.savvyFindsAccountId,
    accountName: "GlennBot Automations",
    comment: {
      id: simCid,
      postId: SYS02_SAVVY_FINDS_COMMENT_DEMO.recordId,
      platformPostId: SYS02_SAVVY_FINDS_COMMENT_DEMO.postPlatformId,
      text: cleanText,
      author: {
        id: SYS02_SAVVY_FINDS_COMMENT_DEMO.glennBotAuthorId,
        name: SYS02_SAVVY_FINDS_COMMENT_DEMO.glennBotAuthorName,
        username: SYS02_SAVVY_FINDS_COMMENT_DEMO.glennBotAuthorName,
        isOwner: false,
      },
      isOwnAccount: false,
      isOwner: false,
      parentId: SYS02_SAVVY_FINDS_COMMENT_DEMO.commentId,
    },
    post: {
      id: SYS02_SAVVY_FINDS_COMMENT_DEMO.recordId,
      platformPostId: SYS02_SAVVY_FINDS_COMMENT_DEMO.postPlatformId,
      accountId: SYS02_SAVVY_FINDS_COMMENT_DEMO.savvyFindsAccountId,
    },
  };
}

function isSyntheticBlockedEntry(obj) {
  if (!obj || typeof obj !== "object") return false;
  const cid = String(obj.comment_id || obj.id || "").trim();
  if (SYS02_SAVVY_FINDS_COMMENT_DEMO.blockedSyntheticCommentIds.includes(cid)) return true;
  const msg = String(obj.message || obj.comment_text || obj.text || "")
    .trim()
    .toLowerCase();
  if (SYS02_SAVVY_FINDS_COMMENT_DEMO.blockedSyntheticCommentTexts.includes(msg)) return true;
  if (
    SYS02_SAVVY_FINDS_COMMENT_DEMO.blockedSyntheticCommentSubstrings.some((sub) =>
      msg.includes(sub)
    )
  ) {
    return true;
  }
  return false;
}

function matchShowcaseConfigForComment(item) {
  if (!item || typeof item !== "object") return null;
  const recId = String(item.record_id || item.post_id || "").trim();
  if (SYS02_SHOWCASE_POSTS[recId]) return SYS02_SHOWCASE_POSTS[recId];
  const idFields = [
    String(item.comment_id || item.id || ""),
    String(item.external_post_id || ""),
    String(item.zernio_post_id || ""),
    String(item.post_permalink || ""),
    String(item.comment_permalink || ""),
  ];
  if (
    idFields.some(
      (f) =>
        f.includes("122118104811500702") ||
        f.includes("61595021080265") ||
        f.includes("1340688402467466_122118104811500702")
    )
  ) {
    return SYS02_SHOWCASE_POSTS.post_ext_dc6a96869a;
  }
  if (
    idFields.some(
      (f) => f.includes("17956773894039696") || f.includes("DfkfvyEvx3b") || f.includes("18198560143393683")
    )
  ) {
    return SYS02_SHOWCASE_POSTS.post_ext_b10078462e;
  }
  if (
    idFields.some(
      (f) => f.includes("7706791793546906901") || f.includes("7706797468532458260")
    )
  ) {
    return SYS02_SHOWCASE_POSTS.post_ext_19fdfb7f26;
  }
  return null;
}

export function filterPortfolioCommentsList(comments = []) {
  if (!Array.isArray(comments)) return [];
  const whitelistedTokens = new Set([
    "glennbot automations",
    "glennardtasico",
    "glennbot.automation",
    "glennard.tasico.va",
  ]);
  const kept = [];
  for (const item of comments) {
    if (!item || typeof item !== "object") continue;
    if (isSyntheticBlockedEntry(item)) continue;
    const cleanedReplies = Array.isArray(item.replies)
      ? item.replies.filter((r) => !isSyntheticBlockedEntry(r))
      : undefined;

    const showcaseCfg = matchShowcaseConfigForComment(item);
    if (showcaseCfg) {
      const normalized = {
        ...item,
        record_id: showcaseCfg.record_id,
        platform: showcaseCfg.platform,
        account_name: showcaseCfg.account_name,
        post_type: showcaseCfg.post_type,
        external_post_id: showcaseCfg.external_post_id,
        post_permalink: showcaseCfg.permalink_url,
        comment_permalink: showcaseCfg.permalink_url,
        post_caption: showcaseCfg.caption,
        caption: showcaseCfg.caption,
        can_reply: true,
      };
      if (cleanedReplies !== undefined) normalized.replies = cleanedReplies;
      kept.push(normalized);
      continue;
    }

    const acctLower = String(item.account_name || item.username || "")
      .trim()
      .replace(/^@+/, "")
      .toLowerCase();
    if (whitelistedTokens.has(acctLower)) {
      const copy = { ...item };
      if (cleanedReplies !== undefined) copy.replies = cleanedReplies;
      kept.push(copy);
    }
  }
  return kept;
}

export const SYS02_EMAIL_CHATBOT_CONFIG = {
  modalId: "gb-email-direct-modal",
  targetEmail: "glennard.tasico.va@gmail.com",
  headerBadge: "LIVE AI EMAIL AUTO-RESPONDER • GEMINI + GOOGLE DRIVE EXCEL SYNC",
  title: "📧 Test My Live AI Email Chatbot",
  copyBtnText: "📋 Copy Email",
  copiedBtnText: "✅ Copied glennard.tasico.va@gmail.com!",
  promptChips: [
    {
      label: "🤖 Ask about AI & n8n Automations",
      subject: "Inquiry: AI & n8n Automation Workflows",
      body: "Hi Glennard! Can you build custom webhooks, n8n workflows, and AI chatbots for my business?",
    },
    {
      label: "💼 Ask about VA Rates & Availability",
      subject: "Inquiry: Virtual Assistant Services & Availability",
      body: "Hi Glennard! What Virtual Assistant services do you offer and what is your current availability?",
    },
    {
      label: "🌐 Ask about Web Apps & Dashboards",
      subject: "Inquiry: Custom Web App & CRM Dashboard",
      body: "Hi Glennard! Tell me more about your GlennBot Automations dashboard and custom web app projects.",
    },
  ],
};

export function buildGmailComposeUrl(
  subject = SYS02_EMAIL_CHATBOT_CONFIG.promptChips[0].subject,
  body = SYS02_EMAIL_CHATBOT_CONFIG.promptChips[0].body,
  toEmail = SYS02_EMAIL_CHATBOT_CONFIG.targetEmail
) {
  const cleanTo = String(toEmail || SYS02_EMAIL_CHATBOT_CONFIG.targetEmail).trim();
  const cleanSubject =
    String(subject || "").trim() || SYS02_EMAIL_CHATBOT_CONFIG.promptChips[0].subject;
  const cleanBody =
    String(body || "").trim() || SYS02_EMAIL_CHATBOT_CONFIG.promptChips[0].body;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    cleanTo
  )}&su=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(cleanBody)}`;
}

export function buildGlennBotMailtoUrl(
  subject = SYS02_EMAIL_CHATBOT_CONFIG.promptChips[0].subject,
  body = SYS02_EMAIL_CHATBOT_CONFIG.promptChips[0].body,
  toEmail = SYS02_EMAIL_CHATBOT_CONFIG.targetEmail
) {
  const cleanTo = String(toEmail || SYS02_EMAIL_CHATBOT_CONFIG.targetEmail).trim();
  const cleanSubject =
    String(subject || "").trim() || SYS02_EMAIL_CHATBOT_CONFIG.promptChips[0].subject;
  const cleanBody =
    String(body || "").trim() || SYS02_EMAIL_CHATBOT_CONFIG.promptChips[0].body;
  return `mailto:${cleanTo}?subject=${encodeURIComponent(
    cleanSubject
  )}&body=${encodeURIComponent(cleanBody)}`;
}

export function filterPortfolioEmailAccounts(rawPayload = {}) {
  const src = rawPayload && typeof rawPayload === "object" ? rawPayload : {};
  const list = Array.isArray(src.accounts) ? src.accounts : [];
  const targetEmail = SYS02_EMAIL_CHATBOT_CONFIG.targetEmail.toLowerCase();
  const matched = list.find((item) => {
    if (!item || typeof item !== "object") return false;
    const addr = String(
      item.email_address || item.email || item.username || item.name || ""
    )
      .trim()
      .toLowerCase();
    return addr === targetEmail;
  });

  const normalized = matched
    ? {
        ...matched,
        id: String(matched.id || matched.account_id || "gmail_glennard_tasico_va"),
        account_id: String(matched.account_id || matched.id || "gmail_glennard_tasico_va"),
        platform: "gmail",
        provider: "gmail",
        email_address: targetEmail,
        email: targetEmail,
        status: "connected",
        connected: true,
      }
    : {
        id: "gmail_glennard_tasico_va",
        account_id: "gmail_glennard_tasico_va",
        platform: "gmail",
        provider: "gmail",
        email_address: targetEmail,
        email: targetEmail,
        name: targetEmail,
        display_name: "glennard.tasico.va@gmail.com (Gmail)",
        status: "connected",
        connected: true,
      };

  return {
    ...src,
    status: "success",
    accounts: [normalized],
    active_account_id: normalized.id,
    total_connected: 1,
  };
}

export function enforceEmailSentFolderUrl(rawUrl = "/api/email/messages") {
  const str = String(rawUrl || "/api/email/messages").trim();
  if (!str.includes("/api/email/messages")) return str;
  const parsed = new URL(str, "http://localhost:3000");
  parsed.searchParams.set("folder", "sent");
  const accId = parsed.searchParams.get("account_id");
  if (accId === "" || accId === "gmail_glennard_tasico_va") {
    parsed.searchParams.delete("account_id");
  }
  parsed.searchParams.delete("email_address");
  parsed.searchParams.delete("platform");
  return `${parsed.pathname}${parsed.search}`;
}

export const SYS02_PROJECT_SPEC = {
  sysId: "SYS-02",
  title: "Omnichannel AI Auto-Responder & Gemini Voice Q&A",
  endpoint:
    "POST /api/v1/voice/turn • POST /api/v1/ai/ask • /api/v1/messages/send • /api/v1/comments/reply • /api/email/messages",
  sourceFile:
    "routers/voice_routes.py • routers/ai_routes.py • routers/webhooks_routes.py • routers/automations_routes.py • routers/email_accounts_routes.py",
  stackPills: [
    "FastAPI",
    "PostgreSQL + pgvector",
    "Gemini AI (STT/TTS)",
    "n8n / Automations Modal",
    "Composio Gmail",
    "Meta Graph API",
    "GDrive Excel Sync",
  ],
  pipelineNodes: [
    {
      label: "4 INBOUND CHANNELS",
      title: "✉️ DMs (FB & IG) • 📧 Email (Composio Gmail) • 💬 Comments (FB & IG) • 🎙️ Live AI Voice Calls",
      accent: false,
    },
    {
      label: "PGVECTOR RAG & GEMINI AI",
      title: "PostgreSQL pgvector HNSW Hybrid RAG (Script.xlsx) + Gemini (LLM • STT • Neural TTS) + Conversations.xlsx",
      accent: true,
    },
    {
      label: "DUAL ORCHESTRATOR",
      title: "100% Pure n8n-Compatible JSON (GlennBot Automations Modal / External n8n • 503 Guard)",
      accent: false,
    },
  ],
  metrics: [
    { value: "24/7 Live", label: "Automations Modal + n8n" },
    { value: "4 Live Channels", label: "DM • Email • Comments • Voice" },
    { value: "100% Pure JSON", label: "pgvector RAG • Gemini STT/TTS" },
  ],
  workflows: [
    {
      slot: "dm",
      title: "Auto Reply to DMs (FB & IG)",
      nodes: 13,
      jsonFile: "Portfolio_SYS02_Auto_Reply_DM_Workflow.json",
      event: "message.received",
      storage: "Conversations.xlsx (Sheet2) • FIFO Queue",
      viewerUrl: "https://app.glennardtasico.com/api/automations/workflow-viewer?slot=dm",
    },
    {
      slot: "email",
      title: "Auto Reply to Email Threads (Gmail via Composio)",
      nodes: 13,
      jsonFile: "Portfolio_SYS02_Auto_Reply_Email_Workflow.json",
      event: "email.received",
      storage: "Conversations.xlsx (Sheet3) • FIFO Queue",
      viewerUrl: "https://app.glennardtasico.com/api/automations/workflow-viewer?slot=email",
    },
    {
      slot: "post",
      title: "Auto Reply to Social Post Comments (FB & IG)",
      nodes: 13,
      jsonFile: "Portfolio_SYS02_Auto_Reply_Post_Workflow.json",
      event: "comment.received",
      storage: "Conversations.xlsx (Sheet1) • FIFO Queue",
      viewerUrl: "https://app.glennardtasico.com/api/automations/workflow-viewer?slot=post",
    },
    {
      slot: "voice",
      title: "Auto Reply to Voice Calls (Live AI Voice Receptionist)",
      nodes: 11,
      jsonFile: "Portfolio_SYS02_Auto_Reply_Voice_Call_Workflow.json",
      event: "voice.received",
      storage: "Conversations.xlsx (Sheet2) • Webhook glennbot-automations-voice-call-ai-agent",
      viewerUrl: "https://app.glennardtasico.com/api/automations/workflow-viewer?slot=voice",
    },
  ],
  apiEndpoints: [
    { method: "GET", path: "/api/v1/voice/status", scope: "GlennBot VPS", description: "Checks active voice.received orchestrator (automations_modal / n8n / none) and available Gemini Neural TTS voices." },
    { method: "POST", path: "/api/v1/voice/turn", scope: "GlennBot VPS", description: "Runs the 11-node pure-JSON voice receptionist turn (Gemini STT -> pgvector RAG -> Spoken LLM -> Neural TTS WAV -> Booking Intent -> Sheet2 Log) with 503 workflow_inactive guard." },
    { method: "POST", path: "/api/v1/voice/transcribe", scope: "GlennBot VPS", description: "Transcribes recorded WebM/MP4 voice audio into text via Gemini STT." },
    { method: "POST", path: "/api/v1/voice/synthesize", scope: "GlennBot VPS", description: "Synthesizes spoken replies into Gemini Neural TTS WAV across 5 voices (Kore, Puck, Charon, Fenrir, Zephyr)." },
    { method: "GET", path: "/api/demo/voice-status", scope: "Portfolio Proxy", description: "Zero-secret server-side proxy forwarding orchestrator status to the portfolio Voice Modal." },
    { method: "POST", path: "/api/demo/voice-turn", scope: "Portfolio Proxy", description: "Zero-secret server-side proxy forwarding audio/text turns with 65s timeout and 503 paused pass-through." },
    { method: "POST", path: "/api/v1/ai/ask", scope: "GlennBot VPS", description: "Hybrid RAG (PostgreSQL pgvector HNSW cosine + keyword scoring on Script.xlsx) + Gemini LLM reply generator." },
    { method: "POST", path: "/api/v1/messages/send", scope: "GlennBot VPS", description: "Dispatches Direct Message auto-replies (FB Messenger, IG DM, WhatsApp) via Meta Graph / Zernio." },
    { method: "POST", path: "/api/v1/comments/reply", scope: "GlennBot VPS", description: "Publishes automated replies to Facebook & Instagram social post comments." },
    { method: "GET", path: "/api/email/messages", scope: "GlennBot VPS", description: "Reads Composio Gmail OAuth inbox/sent threads synced with Conversations.xlsx (Sheet3)." },
  ],
  channelOptions: [
    "💬 Post a Comment (13-Node FB & IG Comment Workflow — comment.received)",
    "✉️ Send a DM (13-Node FB & IG DM Workflow — message.received)",
    "📧 Send an Email (13-Node Composio Gmail Workflow — email.received)",
    "🎙️ Talk to AI Voice Agent (11-Node Live Voice Receptionist — voice.received)",
  ],
  channelPresets: {
    "💬 Post a Comment (13-Node FB & IG Comment Workflow — comment.received)": {
      channelKey: "social_comment",
      sender: "@client_lead_ph (Facebook / Instagram Post Comment)",
      message:
        "Hi Glennard! Can you build custom webhooks, n8n workflows, and AI chatbots for my business?",
      event: "comment.received",
      n8n_workflow: "Portfolio_SYS02_Auto_Reply_Post_Workflow.json (13 nodes • Sheet1 FIFO)",
      dispatched_via: "POST /api/v1/comments/reply",
    },
    "✉️ Send a DM (13-Node FB & IG DM Workflow — message.received)": {
      channelKey: "social_dm",
      sender: "@portfolio_client_dm (FB Messenger / IG DM • Conversations.xlsx Sheet2)",
      message:
        "Hi Glennard! What Virtual Assistant & AI Automation services do you offer and what is your current availability?",
      event: "message.received",
      n8n_workflow: "Portfolio_SYS02_Auto_Reply_DM_Workflow.json (13 nodes • Sheet2 FIFO)",
      dispatched_via: "POST /api/v1/messages/send",
    },
    "📧 Send an Email (13-Node Composio Gmail Workflow — email.received)": {
      channelKey: "email_oauth",
      sender: "client@enterprise-ops.io -> glennard.tasico.va@gmail.com",
      message:
        "Hi Glennard! Tell me more about your GlennBot Automations dashboard and custom web app projects.",
      event: "email.received",
      n8n_workflow: "Portfolio_SYS02_Auto_Reply_Email_Workflow.json (13 nodes • Sheet3 FIFO)",
      composio_tool: "GMAIL_SEND_EMAIL",
      authenticated_sender: "glennard.tasico.va@gmail.com",
      verified_in_folder: "Sent (/api/email/messages?folder=sent)",
      dispatched_via: "GMAIL_SEND_EMAIL (Composio Gmail OAuth • GET /api/email/messages?folder=sent)",
    },
    "🎙️ Talk to AI Voice Agent (11-Node Live Voice Receptionist — voice.received)": {
      channelKey: "voice_call",
      sender: "Portfolio Visitor (Voice Session • Kore Neural TTS)",
      message:
        "Hi! I'd like to hear about Glennard's AI automation stack and book a discovery call.",
      event: "voice.received",
      n8n_workflow: "Portfolio_SYS02_Auto_Reply_Voice_Call_Workflow.json (11 nodes • glennbot-automations-voice-call-ai-agent)",
      dispatched_via: "POST /api/v1/voice/turn (Gemini STT -> pgvector RAG -> Gemini Neural TTS WAV)",
    },
  },
  footerButtons: [
    "💬 Post a Comment",
    "✉️ Send a DM",
    "📧 Send an Email",
    "🎙️ Talk to AI Voice Agent",
  ],
};

export function resolveSys02ChannelPreset(channelLabel = "") {
  const raw = String(channelLabel || "").trim();
  if (SYS02_PROJECT_SPEC.channelPresets[raw]) {
    return SYS02_PROJECT_SPEC.channelPresets[raw];
  }
  const lower = raw.toLowerCase();
  if (
    lower.includes("voice") ||
    lower.includes("call") ||
    lower.includes("receptionist") ||
    lower.includes("stt") ||
    lower.includes("tts")
  ) {
    return SYS02_PROJECT_SPEC.channelPresets[
      "🎙️ Talk to AI Voice Agent (11-Node Live Voice Receptionist — voice.received)"
    ];
  }
  if (lower.includes("comment") || lower.includes("tiktok") || lower.includes("showcase")) {
    return SYS02_PROJECT_SPEC.channelPresets[
      "💬 Post a Comment (13-Node FB & IG Comment Workflow — comment.received)"
    ];
  }
  if (lower.includes("email") || lower.includes("gmail") || lower.includes("composio")) {
    return SYS02_PROJECT_SPEC.channelPresets[
      "📧 Send an Email (13-Node Composio Gmail Workflow — email.received)"
    ];
  }
  return SYS02_PROJECT_SPEC.channelPresets[
    "✉️ Send a DM (13-Node FB & IG DM Workflow — message.received)"
  ];
}

export const CLIENT_CONTACTS_CACHE_KEY = "gb_portfolio_client_contacts_v1";

export const SYS03_IMPORT_CONTACTS_CONFIG = {
  modalId: "gb-sys03-import-contacts-modal",
  title: "Import Contacts — Client Sandbox",
  privacyBadge:
    "🔒 Data Privacy Protected: Imported contacts are stored ONLY in your browser cache (localStorage) for this live demo and are never saved to GlennBot's self-hosted PostgreSQL database or Google Drive Media Vault.",
  cacheKey: CLIENT_CONTACTS_CACHE_KEY,
  popupUrl:
    "/glennbot-popout?popout_mode=workspace_view&tab=contacts&client_cache_only=1",
  popupWindowName: "GlennBotClientContactsPopup",
  popupWidth: 1260,
  popupHeight: 860,
  contactsViewBadgeText: "🔒 Saved in Your Browser Cache Only (Client Demo)",
  options: [
    {
      id: "gb-sys03-import-google-btn",
      title: "Import Google Contacts",
      subtitle:
        "Authenticate via Google OAuth 2.0 to preview your contacts in an isolated browser-cache session",
      action: "startSys03GoogleContactsImport()",
    },
    {
      id: "gb-sys03-import-apollo-csv-btn",
      title: "Import via Apollo CSV",
      subtitle:
        "Upload an Apollo.io .csv export — auto-extracts First Name, Last Name, Col E Company, Col F Email Address & Col T Contact Number",
      action: "triggerSys03ApolloCsvPicker()",
    },
  ],
};

export function buildSampleApolloCsvContent() {
  // 20-column (Col A = index 0 ... Col E = index 4 Company, Col F = index 5 Email, ... Col T = index 19 Contact Number)
  const headers = [
    "First Name", // Col A (0)
    "Last Name", // Col B (1)
    "Title", // Col C (2)
    "Seniority", // Col D (3)
    "Company", // Col E (4)
    "Email", // Col F (5)
    "Email Status", // Col G (6)
    "Stage", // Col H (7)
    "Lists", // Col I (8)
    "Industry", // Col J (9)
    "Employees", // Col K (10)
    "Person Linkedin Url", // Col L (11)
    "Website", // Col M (12)
    "City", // Col N (13)
    "State", // Col O (14)
    "Country", // Col P (15)
    "Company Address", // Col Q (16)
    "Company City", // Col R (17)
    "Company Country", // Col S (18)
    "Work Direct Phone", // Col T (19)
  ];
  const rows = [
    [
      "Sophia",
      "Reyes",
      "VP of Operations",
      "VP",
      "Nexus Logistics PH",
      "sophia.reyes@nexuslogistics.example.com",
      "Verified",
      "Cold",
      "Q4 Automation Leads",
      "Logistics & Supply Chain",
      "120",
      "https://linkedin.com/in/sophiareyes-demo",
      "https://nexuslogistics.example.com",
      "Makati",
      "Metro Manila",
      "Philippines",
      "Ayala Ave",
      "Makati",
      "Philippines",
      "+63 917 555 0142",
    ],
    [
      "Marcus",
      "Vance",
      "Head of RevOps",
      "Director",
      "CloudScale SaaS Inc.",
      "m.vance@cloudscalesaas.example.io",
      "Verified",
      "Cold",
      "Q4 Automation Leads",
      "Computer Software",
      "85",
      "https://linkedin.com/in/marcusvance-demo",
      "https://cloudscalesaas.example.io",
      "Austin",
      "Texas",
      "United States",
      "Congress Ave",
      "Austin",
      "United States",
      "+1 512-555-0198",
    ],
    [
      "Elena",
      "Rostova",
      "Chief Technology Officer",
      "C-Suite",
      "FinEdge Payments",
      "elena@finedgepay.example.com",
      "Verified",
      "Warm",
      "Q4 Automation Leads",
      "Financial Services",
      "210",
      "https://linkedin.com/in/elenarostova-demo",
      "https://finedgepay.example.com",
      "Singapore",
      "Central",
      "Singapore",
      "Raffles Place",
      "Singapore",
      "Singapore",
      "+65 8123 4567",
    ],
    [
      "David",
      "Chen",
      "Director of Supply Chain",
      "Director",
      "Precision Manufacturing Group",
      "dchen@precisionmfg.example.com",
      "Verified",
      "Cold",
      "Q4 Automation Leads",
      "Industrial Automation",
      "450",
      "https://linkedin.com/in/davidchen-demo",
      "https://precisionmfg.example.com",
      "Laguna",
      "Calabarzon",
      "Philippines",
      "Carmelray Industrial Park",
      "Calamba",
      "Philippines",
      "+63 918 555 0239",
    ],
    [
      "Hannah",
      "Alvarez",
      "Founder & Managing Partner",
      "Founder",
      "BrightPeak Digital Agency",
      "hannah@brightpeak.example.co",
      "Verified",
      "Warm",
      "Q4 Automation Leads",
      "Marketing & Advertising",
      "35",
      "https://linkedin.com/in/hannahalvarez-demo",
      "https://brightpeak.example.co",
      "Taguig",
      "Metro Manila",
      "Philippines",
      "BGC High Street",
      "Taguig",
      "Philippines",
      "+63 917 555 0891",
    ],
  ];
  const escapeCsvCell = (val) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  return [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ].join("\r\n");
}

export function parseCsvRows(csvText = "") {
  const text = String(csvText || "").replace(/^\uFEFF/, "");
  const rows = [];
  let curRow = [];
  let curCell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const nextCh = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && nextCh === '"') {
        curCell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        curCell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      curRow.push(curCell.trim());
      curCell = "";
    } else if (ch === "\r" && nextCh === "\n") {
      curRow.push(curCell.trim());
      if (curRow.some((c) => c !== "")) rows.push(curRow);
      curRow = [];
      curCell = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      curRow.push(curCell.trim());
      if (curRow.some((c) => c !== "")) rows.push(curRow);
      curRow = [];
      curCell = "";
    } else {
      curCell += ch;
    }
  }
  curRow.push(curCell.trim());
  if (curRow.some((c) => c !== "")) {
    rows.push(curRow);
  }
  return rows;
}

export function parseApolloCsvToClientContacts(
  csvText = "",
  nowIso = new Date().toISOString()
) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headerRow = rows[0].map((h) => String(h || "").trim().toLowerCase());
  const findColIdx = (candidates, fallbackIdx) => {
    for (const cand of candidates) {
      const idx = headerRow.indexOf(cand);
      if (idx !== -1) return idx;
    }
    for (const cand of candidates) {
      const idx = headerRow.findIndex((h) => h.includes(cand));
      if (idx !== -1) return idx;
    }
    return fallbackIdx;
  };

  const firstNameIdx = findColIdx(["first name", "firstname", "first_name"], 0);
  const lastNameIdx = findColIdx(["last name", "lastname", "last_name"], 1);
  const titleIdx = findColIdx(["title", "job title", "role", "position"], 2);
  // Column E (index 4) is Company in Apollo exports
  const companyIdx =
    headerRow[4] && (headerRow[4].includes("company") || headerRow[4].includes("organization"))
      ? 4
      : findColIdx(["company", "company name", "company_name", "organization", "account name"], 4);
  // Column F (index 5) is Email Address in Apollo exports
  const emailIdx =
    headerRow[5] && headerRow[5].includes("email")
      ? 5
      : findColIdx(["email", "email address", "work email", "primary email"], 5);
  // Column T (index 19) is Contact Number in Apollo exports
  const phoneIdx =
    headerRow[19] !== undefined &&
    (headerRow[19].includes("phone") ||
      headerRow[19].includes("contact") ||
      headerRow[19].includes("mobile") ||
      headerRow.length >= 20)
      ? 19
      : findColIdx(
          [
            "work direct phone",
            "corporate phone",
            "mobile phone",
            "first phone",
            "contact number",
            "phone",
          ],
          19
        );

  const contacts = [];
  for (let rIdx = 1; rIdx < rows.length; rIdx += 1) {
    const row = rows[rIdx];
    const firstName = String(row[firstNameIdx] || "").trim();
    const lastName = String(row[lastNameIdx] || "").trim();
    const jobTitle = String(row[titleIdx] || "").trim();
    const companyName = String(row[companyIdx] || row[4] || "").trim();
    const emailAddr = String(row[emailIdx] || row[5] || "").trim();
    let phoneNum = String(row[phoneIdx] || row[19] || "").trim();
    if (!phoneNum) {
      const altPhoneIdx = findColIdx(
        ["phone", "mobile", "contact number", "direct phone"],
        -1
      );
      if (altPhoneIdx >= 0 && row[altPhoneIdx]) {
        phoneNum = String(row[altPhoneIdx]).trim();
      }
    }

    const fullName =
      [firstName, lastName].filter(Boolean).join(" ").trim() ||
      (emailAddr ? emailAddr.split("@")[0] : "") ||
      `Contact ${rIdx}`;

    if (!firstName && !lastName && !emailAddr && !phoneNum && !companyName) {
      continue;
    }

    const contactId = `client_csv_${Date.now()}_${rIdx}`;
    contacts.push({
      id: contactId,
      contact_id: contactId,
      first_name: firstName || fullName.split(" ")[0] || "",
      last_name: lastName || fullName.split(" ").slice(1).join(" ") || "",
      name: fullName,
      full_name: fullName,
      company: companyName,
      company_name: companyName,
      email: emailAddr,
      email_address: emailAddr,
      phone: phoneNum,
      contact_number: phoneNum,
      title: jobTitle || "Lead",
      category: jobTitle || "Apollo CSV Lead",
      source: "Apollo CSV (Client Cache)",
      platform: "apollo_csv",
      created_at: nowIso,
      ephemeral_client_cache: true,
    });
  }
  return contacts;
}

export function mergeClientContactsCache(existingContacts = [], incomingContacts = []) {
  const safeExisting = Array.isArray(existingContacts) ? existingContacts : [];
  const safeIncoming = Array.isArray(incomingContacts) ? incomingContacts : [];
  const byKey = new Map();
  const order = [];

  const computeKey = (c, idx) => {
    const email = String(c.email || c.email_address || "").trim().toLowerCase();
    if (email) return `email:${email}`;
    const phone = String(c.phone || c.contact_number || "").replace(/\s+/g, "");
    if (phone) return `phone:${phone}`;
    const nameComp = `${String(c.name || c.full_name || "").trim().toLowerCase()}|${String(c.company || c.company_name || "").trim().toLowerCase()}`;
    if (nameComp !== "|") return `nc:${nameComp}`;
    return `id:${String(c.id || c.contact_id || idx)}`;
  };

  [...safeExisting, ...safeIncoming].forEach((raw, idx) => {
    if (!raw || typeof raw !== "object") return;
    const firstName = String(raw.first_name || "").trim();
    const lastName = String(raw.last_name || "").trim();
    const fullName =
      String(raw.name || raw.full_name || "").trim() ||
      [firstName, lastName].filter(Boolean).join(" ").trim() ||
      "Client Contact";
    const company = String(raw.company || raw.company_name || "").trim();
    const email = String(raw.email || raw.email_address || "").trim();
    const phone = String(raw.phone || raw.contact_number || "").trim();
    const id = String(raw.id || raw.contact_id || `client_contact_${Date.now()}_${idx}`);
    const normalized = {
      ...raw,
      id,
      contact_id: id,
      first_name: firstName || fullName.split(" ")[0] || "",
      last_name: lastName || fullName.split(" ").slice(1).join(" ") || "",
      name: fullName,
      full_name: fullName,
      company,
      company_name: company,
      email,
      email_address: email,
      phone,
      contact_number: phone,
      title: String(raw.title || raw.category || "Lead").trim(),
      category: String(raw.category || raw.title || "Client Imported").trim(),
      source: String(raw.source || "Client Browser Cache").trim(),
      platform: String(raw.platform || "apollo_csv").trim(),
      ephemeral_client_cache: true,
    };
    const key = computeKey(normalized, idx);
    if (!byKey.has(key)) {
      order.push(key);
    }
    byKey.set(key, { ...(byKey.get(key) || {}), ...normalized });
  });

  return order.map((k) => byKey.get(k));
}

export const CLIENT_CUSTOM_MESSAGE_CACHE_KEY = "gb_portfolio_client_custom_message_v1";

export const SYS03_CUSTOM_MESSAGE_ATTRIBUTES = [
  "[[First Name]]",
  "[[Middle Name]]",
  "[[Last Name]]",
  "[[Company Name]]",
  "[[Email Address]]",
  "[[Contact Number]]",
];

export function extractNormalizedContactFields(contact = {}) {
  const src = contact && typeof contact === "object" ? contact : {};
  const rawName = String(src.name || src.full_name || src.fullName || "")
    .trim()
    .replace(/\s+/g, " ");
  const nameParts = rawName ? rawName.split(" ") : [];

  let firstName = String(src.first_name ?? src.firstName ?? "").trim();
  let middleName = String(src.middle_name ?? src.middleName ?? "").trim();
  let lastName = String(src.last_name ?? src.lastName ?? "").trim();

  if (!firstName && nameParts.length >= 1) {
    firstName = nameParts[0];
  }
  if (!middleName && !lastName && nameParts.length >= 3) {
    middleName = nameParts.slice(1, -1).join(" ");
    lastName = nameParts[nameParts.length - 1];
  } else if (!lastName && nameParts.length >= 2) {
    if (!middleName && nameParts.length >= 3) {
      middleName = nameParts.slice(1, -1).join(" ");
      lastName = nameParts[nameParts.length - 1];
    } else {
      lastName = nameParts.slice(1).join(" ");
    }
  } else if (firstName && lastName && !middleName && nameParts.length >= 3) {
    const fnLower = firstName.toLowerCase();
    const lnLower = lastName.toLowerCase();
    if (
      nameParts[0].toLowerCase() === fnLower &&
      nameParts[nameParts.length - 1].toLowerCase() === lnLower
    ) {
      middleName = nameParts.slice(1, -1).join(" ");
    }
  }

  const companyName = String(
    src.company ?? src.company_name ?? src.companyName ?? src.organization ?? ""
  ).trim();
  const emailAddress = String(
    src.email ?? src.email_address ?? src.emailAddress ?? ""
  ).trim();
  const contactNumber = String(
    src.phone ?? src.contact_number ?? src.contactNumber ?? src.mobile ?? ""
  ).trim();

  return {
    firstName,
    middleName,
    lastName,
    companyName,
    emailAddress,
    contactNumber,
  };
}

export function resolveCustomMessageAttributes(templateText = "", contact = {}) {
  const rawTemplate = String(templateText ?? "");
  if (!rawTemplate) return "";
  const fields = extractNormalizedContactFields(contact);

  return rawTemplate
    .replace(/\[\[\s*first\s+name\s*\]\]/gi, fields.firstName)
    .replace(/\[\[\s*middle\s+name\s*\]\]/gi, fields.middleName)
    .replace(/\[\[\s*last\s+name\s*\]\]/gi, fields.lastName)
    .replace(/\[\[\s*company\s+name\s*\]\]/gi, fields.companyName)
    .replace(/\[\[\s*email\s+address\s*\]\]/gi, fields.emailAddress)
    .replace(/\[\[\s*contact\s+number\s*\]\]/gi, fields.contactNumber);
}

export function buildSys03BatchRowKey(sessionId = "", index = 0, email = "") {
  const cleanSession =
    String(sessionId || "")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "") || `s${Date.now().toString(36)}`;
  const cleanIdx = Math.max(0, Math.trunc(Number(index) || 0));
  const cleanEmail =
    String(email || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9@._-]/g, "") || `row${cleanIdx}`;
  return `portfolio_row_${cleanSession}_${cleanIdx}_${cleanEmail}`;
}

export function isValidSys03Sheet2Row(row = {}) {
  if (!row || typeof row !== "object") return false;
  const firstName = String(row.B ?? row.firstName ?? row.first_name ?? "").trim();
  const emailAddress = String(
    row.F ?? row.emailAddress ?? row.email_address ?? row.email ?? ""
  ).trim();
  const personalizedMessage = String(
    row.H ?? row.personalizedMessage ?? row.body ?? row.message ?? ""
  ).trim();

  if (!firstName && !emailAddress) {
    return false;
  }
  if (
    personalizedMessage.startsWith("{'id':") ||
    personalizedMessage.startsWith('{"id":')
  ) {
    return false;
  }
  return true;
}

export function buildComposeSheet2RowPayload(
  contact = {},
  status = "Waiting",
  templateText = "",
  batchRowKey = "",
  index = 0,
  sessionId = "batch"
) {
  const fields = extractNormalizedContactFields(contact);
  const resolvedMessage = resolveCustomMessageAttributes(templateText, contact);
  const cleanStatus = String(status || "Waiting").trim() || "Waiting";
  const cleanKey =
    String(batchRowKey || "").trim() ||
    buildSys03BatchRowKey(sessionId, index, fields.emailAddress);

  return {
    workbook_id: "Compose.xlsx",
    sheet_name: "Sheet2",
    match_column: "I",
    match_value: cleanKey,
    batchRowKey: cleanKey,
    row: {
      A: cleanStatus,
      B: fields.firstName,
      C: fields.middleName,
      D: fields.lastName,
      E: fields.companyName,
      F: fields.emailAddress,
      G: fields.contactNumber,
      H: resolvedMessage,
      I: cleanKey,
    },
  };
}

export const SYS03_PROJECT_SPEC = {
  sysId: "SYS-03",
  category: "CRM & Batch Emailing",
  endpoint: "POST /api/v1/spreadsheets/append-row • POST /api/email/send",
  demoEndpoint: "/api/demo/calendar-schedule",
  title: "CRM Contact Hub & Automated Batch Email Outreach",
  tagline:
    "Privacy-First Lead Importing (Google Contacts & Apollo CSV), Dynamic [[Attribute]] Message Composer & Live Batch Email Dispatch Synced to Compose.xlsx",
  pipelineNodes: [
    {
      label: "01 • Import Contacts",
      title: "Google OAuth & Apollo CSV → Browser Cache",
      accent: false,
    },
    {
      label: "02 • Create Custom Message",
      title: "[[Attributes]] Composer → Compose.xlsx (Sheet1)",
      accent: true,
    },
    {
      label: "03 • Send Batch Email",
      title: "Waiting → Sending → Done (Sheet2 + Gmail)",
      accent: false,
    },
  ],
  bottleneck:
    "Sales and operations teams waste hours manually cleaning Apollo CSV exports, copy-pasting prospect names and company details into repetitive outreach emails, and losing track of which leads are Waiting, Sending, or Done across spreadsheets—while demo users hesitate to test live CRM tools if their uploaded contact lists are permanently stored on a public server.",
  solution:
    "Engineered a 3-stage privacy-first CRM & Batch Email Outreach pipeline powered by FastAPI, Composio Gmail OAuth2, n8n workflows, and Google Drive Excel sync. Stage 1 ('Import Contacts') ingests leads via Google Contacts OAuth or a 20-column Apollo CSV parser strictly into the client's browser cache (localStorage) with 0% server/cloud retention. Stage 2 ('Create Custom Message') provides a dynamic template composer with clickable [[First Name]], [[Middle Name]], [[Last Name]], [[Company Name]], [[Email Address]], and [[Contact Number]] merge chips—isolating the active template in the client's browser while logging templates to Compose.xlsx (Sheet1, Column A). Stage 3 ('Send Batch Email') executes a sequential FIFO batch queue that resolves [[Attributes]] per contact, dispatches personalized emails via Composio Gmail OAuth, and updates status badges in-place from Waiting -> Sending -> Done in both the live UI and Compose.xlsx (Sheet2).",
  architectureSteps: [
    "📥 Import Contacts (Client Sandbox): Authenticates Google Contacts OAuth 2.0 or parses 20-column Apollo.io CSV exports (First/Last Name, Col E Company, Col F Email, Col T Phone) strictly into browser localStorage (gb_portfolio_client_contacts_v1) and auto-opens the isolated Contacts CRM view",
    "✍️ Create Custom Message ([[Attributes]] Engine): Composes outreach templates using clickable [[First Name]], [[Middle Name]], [[Last Name]], [[Company Name]], [[Email Address]], and [[Contact Number]] chips—cached locally per client and appended to Compose.xlsx -> Sheet1 (Column A)",
    "🚀 Send Batch Email (Phase 1 — Queue Waiting): Initializes deterministic batchRowKey IDs (portfolio_row_<session>_<idx>_<email>) and queues all imported contacts into Compose.xlsx -> Sheet2 with Column A status set to 'Waiting'",
    "⚡ Live Sequential Dispatch (Phase 2 — Sending -> Done): Iterates through each cached contact under an asyncio FIFO lock, updating Compose.xlsx (Sheet2) in-place (match_column='I') to 'Sending', dispatching the personalized email via POST /api/email/send (Composio Gmail OAuth), and marking the row 'Done'",
  ],
  metrics: [
    { value: "0% Server Retention", label: "Browser-Cache Contact Privacy" },
    { value: "6 [[Attributes]]", label: "Dynamic CRM Merge Tokens" },
    { value: "Waiting → Sending → Done", label: "Live Compose.xlsx (Sheet2) Sync" },
  ],
  sourceFile:
    "glennbot_automations/routers/sys03_crm_batch_outreach.py (Import Contacts + Custom Message + Batch Email)",
  sourceCode: `# ══════════════════════════════════════════════════════════════════════════════
# GLENNBOT AUTOMATIONS — SYS-03: CRM CONTACT HUB & BATCH EMAIL OUTREACH ENGINE
# Powers all 3 Portfolio Live Actions:
#   1) 📥 Import Contacts        -> Google Contacts OAuth2 & 20-Col Apollo CSV Sandbox
#   2) ✍️ Create Custom Message  -> [[Attributes]] Engine + Compose.xlsx (Sheet1 Col A)
#   3) 🚀 Send Batch Email       -> Waiting -> Sending -> Done (Sheet2 + Gmail OAuth)
# ══════════════════════════════════════════════════════════════════════════════
import asyncio
import re
from fastapi import APIRouter, UploadFile, File, Request
import httpx

router = APIRouter()
_SYS03_COMPOSE_SHEET_LOCK = asyncio.Lock()

# ── 1. 📥 IMPORT CONTACTS: Ephemeral Google OAuth & Apollo CSV Parser (0% DB Retention) ──
@router.post("/api/contacts/import/google")
async def import_google_contacts_ephemeral(request: Request):
    body = await request.json()
    # Fetches Google Contacts via Composio People API strictly for client browser localStorage
    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(
            f"{GLENNBOT_BASE_URL}/api/contacts/import/google?ephemeral=1&client_cache_only=1",
            headers=get_glennbot_headers(),
            json={**body, "ephemeral": True, "client_cache_only": True},
        )
        return resp.json()

# ── 2. ✍️ CREATE CUSTOM MESSAGE: Save Template to Browser Cache + Compose.xlsx (Sheet1 Col A) ──
@router.post("/api/glennbot/sys03/save-custom-message")
async def glennbot_sys03_save_custom_message(request: Request):
    payload = await request.json()
    composed_message = str((payload.get("row") or {}).get("A") or payload.get("message") or "").strip()
    sheet1_payload = {
        "workbook_id": "Compose.xlsx",
        "sheet_name": "Sheet1",
        "actionMode": "save_custom_message",
        "row": {"A": composed_message},
    }
    async with _SYS03_COMPOSE_SHEET_LOCK:
        ok, data = await _sync_glennbot_compose_spreadsheet(sheet1_payload)
    return {"status": "success", "workbook_id": "Compose.xlsx", "sheet_name": "Sheet1", "synced": ok}

# ── 3. 🚀 SEND BATCH EMAIL: Resolve [[Attributes]] + Sync Waiting -> Sending -> Done (Sheet2) ──
def resolve_custom_message_attributes(template: str, contact: dict) -> str:
    tokens = {
        "first name": contact.get("firstName", ""),
        "middle name": contact.get("middleName", ""),
        "last name": contact.get("lastName", ""),
        "company name": contact.get("companyName", ""),
        "email address": contact.get("emailAddress", ""),
        "contact number": contact.get("contactNumber", ""),
    }
    return re.sub(
        r"\\[\\[\\s*([^\\[\\]]+?)\\s*\\]\\]",
        lambda m: tokens.get(re.sub(r"\\s+", " ", m.group(1).strip().lower()), m.group(0)),
        template or "",
    )

@router.post("/api/glennbot/sys03/batch-step")
async def glennbot_sys03_batch_step(request: Request):
    payload = await request.json()
    action_mode = payload.get("actionMode", "send_and_mark_done")
    batch_key = payload["batchRowKey"]  # e.g. portfolio_row_<session>_<idx>_<email>
    row_data = payload["row"]           # Col A: Waiting | Sending | Done, Col B..H: CRM + Message, Col I: batchRowKey

    async with _SYS03_COMPOSE_SHEET_LOCK:
        if action_mode == "send_and_mark_done":
            await _dispatch_glennbot_single_email(
                to_email=row_data["F"], subject=payload["subject"], body_text=row_data["H"]
            )
        await _sync_glennbot_compose_spreadsheet({
            "workbook_id": "Compose.xlsx",
            "sheet_name": "Sheet2",
            "match_column": "I",
            "match_value": batch_key,
            "row": row_data,
        })
    return {"status": "success", "actionMode": action_mode, "batchRowKey": batch_key, "sheet_status": row_data["A"]}`,
  stagePresets: {
    "📥 01. Import Contacts — Google OAuth & 20-Col Apollo CSV -> Browser Cache (localStorage)": {
      contact_sample:
        "Sophia Reyes | Nexus Logistics PH | sophia.reyes@nexuslogistics.example.com | +63 917 555 0142",
      template_message:
        "Hi [[First Name]] [[Last Name]], I noticed [[Company Name]] is scaling operations—would love to share how GlennBot Automations can streamline your workflows! Reachable at [[Email Address]] / [[Contact Number]].",
    },
    "✍️ 02. Create Custom Message — Dynamic [[Attributes]] Composer -> Compose.xlsx (Sheet1 Col A)": {
      contact_sample:
        "Marcus Vance | CloudScale SaaS Inc. | m.vance@cloudscalesaas.example.io | +1 512-555-0198",
      template_message:
        "Hello [[First Name]], quick note for the [[Company Name]] RevOps team—our FastAPI + n8n batch outreach engine personalizes every email using [[Email Address]] and [[Contact Number]] tokens.",
    },
    "🚀 03. Send Batch Email — Sequential Waiting -> Sending -> Done (Compose.xlsx Sheet2 + Gmail OAuth)": {
      contact_sample:
        "Elena Rostova | FinEdge Payments | elena@finedgepay.example.com | +65 8123 4567",
      template_message:
        "Dear [[First Name]] [[Last Name]], following up with [[Company Name]] regarding automated CRM pipelines and 1-click Gmail OAuth outreach. Best regards, Glennard.",
    },
  },
  widgetFields: [
    {
      name: "stage",
      label: "Select SYS-03 Pipeline Stage to Simulate",
      type: "select",
      options: [
        "📥 01. Import Contacts — Google OAuth & 20-Col Apollo CSV -> Browser Cache (localStorage)",
        "✍️ 02. Create Custom Message — Dynamic [[Attributes]] Composer -> Compose.xlsx (Sheet1 Col A)",
        "🚀 03. Send Batch Email — Sequential Waiting -> Sending -> Done (Compose.xlsx Sheet2 + Gmail OAuth)",
      ],
    },
    {
      name: "contact_sample",
      label:
        "Sample Lead Record (First/Last Name | Col E Company | Col F Email | Col T Phone)",
      type: "text",
      value:
        "Sophia Reyes | Nexus Logistics PH | sophia.reyes@nexuslogistics.example.com | +63 917 555 0142",
    },
    {
      name: "template_message",
      label: "Custom Outreach Template with [[Attributes]]",
      type: "textarea",
      value:
        "Hi [[First Name]] [[Last Name]], I noticed [[Company Name]] is scaling operations—would love to share how GlennBot Automations can streamline your workflows! Reachable at [[Email Address]] / [[Contact Number]].",
    },
  ],
};

export const SYS04_PAYPAL_BACKEND_BASE_URL = "https://app.glennardtasico.com";

export const SYS04_PAYPAL_ALLOWED_ORIGINS = Object.freeze([
  "https://app.glennardtasico.com",
  "https://glennbot.2.29.196.54.sslip.io",
]);

export function isAllowedSys04PayPalOrigin(origin) {
  const clean = String(origin || "").trim();
  return Boolean(clean && SYS04_PAYPAL_ALLOWED_ORIGINS.includes(clean));
}

export const GLENNBOT_THEME_CHANGE_MESSAGE_TYPE = "GLENNBOT_THEME_CHANGE";

export function normalizePortfolioTheme(theme = "dark") {
  return String(theme || "").trim().toLowerCase() === "light" ? "light" : "dark";
}

export function buildGlennBotThemeChangeMessage(theme = "dark") {
  return {
    type: GLENNBOT_THEME_CHANGE_MESSAGE_TYPE,
    theme: normalizePortfolioTheme(theme),
  };
}

export const SYS04_PAYPAL_BACKEND_CONFIG = {
  modalId: "gb-sys04-paypal-modal",
  modalTitle: "Test Payment Using PayPal",
  backendBaseUrl: SYS04_PAYPAL_BACKEND_BASE_URL,
  checkoutWidgetUrl: `${SYS04_PAYPAL_BACKEND_BASE_URL}/api/paypal/checkout-widget`,
  postMessageEventType: "GLENNBOT_PAYPAL_PAYMENT_COMPLETED",
  senderReceiptEmail: "glennard.tasico.va@gmail.com",
  defaultProduct: {
    amount: "9.99",
    currency: "USD",
    product_name: "GlennBot Digital Automation Blueprint & Template Pack (SYS-04)",
  },
};

export function buildSys04PayPalCheckoutWidgetUrl(theme = "dark", cacheBustTs = null) {
  const normalizedTheme = normalizePortfolioTheme(theme);
  const base = `${SYS04_PAYPAL_BACKEND_CONFIG.checkoutWidgetUrl}?theme=${encodeURIComponent(
    normalizedTheme
  )}`;
  if (cacheBustTs !== null && cacheBustTs !== undefined && String(cacheBustTs).trim() !== "") {
    return `${base}&_t=${encodeURIComponent(String(cacheBustTs))}`;
  }
  return base;
}

export function formatSys04PayPalCompletionSummary(data = {}) {
  const d = data && typeof data === "object" ? data : {};
  const orderId = String(d.order_id || d.orderID || d.id || "PAYPAL-SANDBOX-ORDER").trim();
  const captureId = String(d.capture_id || d.captureId || "COMPLETED").trim();
  const customerEmail = String(d.customer_email || d.payer_email || "").trim();
  const customerName = String(d.customer_name || d.payer_name || "Portfolio Tester").trim();
  const amount = String(d.amount || SYS04_PAYPAL_BACKEND_CONFIG.defaultProduct.amount).trim();
  const currency = String(d.currency || SYS04_PAYPAL_BACKEND_CONFIG.defaultProduct.currency).trim();
  const productName = String(
    d.product_name || SYS04_PAYPAL_BACKEND_CONFIG.defaultProduct.product_name
  ).trim();
  const emailSent =
    d.receipt_email_sent !== undefined
      ? Boolean(d.receipt_email_sent)
      : Boolean(customerEmail);
  return {
    orderId,
    captureId,
    customerEmail,
    customerName,
    amount,
    currency,
    productName,
    emailSent,
    senderReceiptEmail: SYS04_PAYPAL_BACKEND_CONFIG.senderReceiptEmail,
  };
}

export const GLENNBOT_WORKFLOW_BACKEND_BASE_URL = "https://app.glennardtasico.com";

export const WORKFLOW_BUBBLE_MENU_MAPPING = {
  post: {
    sysId: "SYS-02",
    slot: "post",
    spreadsheetSlot: "sys02",
    workflowTitle: "Auto Reply to Post (GlennBot Automations)",
    buttons: ["💬 Post a Comment"],
  },
  dm: {
    sysId: "SYS-02",
    slot: "dm",
    spreadsheetSlot: "sys02",
    workflowTitle: "Auto Reply to DM (GlennBot Automations)",
    buttons: ["✉️ Send a DM"],
  },
  email: {
    sysId: "SYS-02",
    slot: "email",
    spreadsheetSlot: "sys02",
    workflowTitle: "Auto Reply to Email (GlennBot Automations)",
    buttons: ["📧 Send an Email"],
  },
  voice: {
    sysId: "SYS-02",
    slot: "voice",
    spreadsheetSlot: "sys02",
    workflowTitle: "Auto Reply to Voice Calls (11-Node JSON Workflow)",
    buttons: ["🎙️ Talk to AI Voice Agent"],
  },
  sys03: {
    sysId: "SYS-03",
    slot: "sys03",
    spreadsheetSlot: "sys03",
    workflowTitle:
      "Portfolio SYS-03 — Custom Message & Batch Email Automation (Compose.xlsx)",
    buttons: [
      "📥 Import Contacts",
      "✍️ Create Custom Message",
      "🚀 Send Batch Email",
    ],
  },
  sys04: {
    sysId: "SYS-04",
    slot: "sys04",
    spreadsheetSlot: "sys04",
    workflowTitle:
      "Portfolio SYS-04 — PayPal Paid Customer Logger (Paid Customer.xlsx)",
    buttons: [
      "💳 Test Payment",
      "📊 View Paid Customer List",
    ],
  },
};

export function resolveSpreadsheetSlotForWorkflowSlot(slot) {
  const cleanSlot = String(slot || "").trim().toLowerCase();
  if (
    cleanSlot === "post" ||
    cleanSlot === "dm" ||
    cleanSlot === "email" ||
    cleanSlot === "voice" ||
    cleanSlot === "sys02"
  ) {
    return "sys02";
  }
  if (cleanSlot === "sys03") {
    return "sys03";
  }
  if (cleanSlot === "sys04") {
    return "sys04";
  }
  return "";
}

export function buildSpreadsheetViewerUrl(slot, theme = "dark", cacheBustTs = null) {
  const resolvedSlot = resolveSpreadsheetSlotForWorkflowSlot(slot);
  if (!resolvedSlot) return "";
  const normalizedTheme = normalizePortfolioTheme(theme);
  const base = `${GLENNBOT_WORKFLOW_BACKEND_BASE_URL}/api/automations/spreadsheet-viewer?slot=${encodeURIComponent(
    resolvedSlot
  )}&theme=${encodeURIComponent(normalizedTheme)}`;
  if (cacheBustTs !== null && cacheBustTs !== undefined && String(cacheBustTs).trim() !== "") {
    return `${base}&_t=${encodeURIComponent(String(cacheBustTs))}`;
  }
  return base;
}

export function buildWorkflowViewerUrl(slot) {
  const cleanSlot = String(slot || "").trim();
  return `${GLENNBOT_WORKFLOW_BACKEND_BASE_URL}/api/automations/workflow-viewer?slot=${encodeURIComponent(
    cleanSlot
  )}`;
}

export function buildPublicWorkflowJsonUrl(slot) {
  const cleanSlot = String(slot || "").trim();
  return `${GLENNBOT_WORKFLOW_BACKEND_BASE_URL}/api/automations/public-workflow?slot=${encodeURIComponent(
    cleanSlot
  )}`;
}

export function buildWorkflowCopySuccessToastMessage(workflowTitle) {
  const title = String(workflowTitle || "").trim();
  return `✅ Copied '${title}' JSON! Open your n8n Canvas and press Ctrl+V.`;
}

export const CLIENT_CONTACT_LINKS = {
  whatsapp: "https://wa.me/639952601753",
  upwork: "https://www.upwork.com/freelancers/~01b1f751cc384842f0",
  linkedin: "https://www.linkedin.com/in/glennard-tasico-8235a312a/",
  facebook: "https://www.facebook.com/glenn.bossun/",
  instagram: "https://www.instagram.com/glenntasico/",
  tiktok: "https://www.tiktok.com/@glennard.tasico",
};

export const PORTFOLIO_EMAIL_SESSION_KEY = "gb_portfolio_visitor_email_session_v1";
export const PORTFOLIO_EMAIL_DEFAULT_ORIGIN = "https://app.glennardtasico.com";
export const PORTFOLIO_EMAIL_RECIPIENT = "glennardtasico@gmail.com";
export const PORTFOLIO_EMAIL_OAUTH_DONE_TYPE = "GLENNBOT_PORTFOLIO_EMAIL_OAUTH_DONE";

export function resolvePortfolioEmailApiConfig(baseUrl = "") {
  const cleanedBase = String(baseUrl || "").trim().replace(/\/+$/, "");
  const isLegacyRenderDefault =
    cleanedBase === "https://glennbotautomations-3wq8.onrender.com";
  const resolvedOrigin =
    cleanedBase && !isLegacyRenderDefault ? cleanedBase : PORTFOLIO_EMAIL_DEFAULT_ORIGIN;

  let primaryOrigin = PORTFOLIO_EMAIL_DEFAULT_ORIGIN;
  try {
    primaryOrigin = new URL(resolvedOrigin).origin;
  } catch (_) {
    primaryOrigin = PORTFOLIO_EMAIL_DEFAULT_ORIGIN;
  }

  const allowedOrigins = new Set([PORTFOLIO_EMAIL_DEFAULT_ORIGIN, primaryOrigin]);
  if (cleanedBase) {
    try {
      allowedOrigins.add(new URL(cleanedBase).origin);
    } catch (_) {
      // ignore malformed override
    }
  }

  return {
    origin: primaryOrigin,
    apiBase: `${primaryOrigin}/api/public/portfolio-email`,
    allowedOrigins: Array.from(allowedOrigins),
  };
}

export function buildPortfolioEmailOAuthUrl(
  provider,
  callbackOrigin,
  apiBase = `${PORTFOLIO_EMAIL_DEFAULT_ORIGIN}/api/public/portfolio-email`
) {
  const normalizedProvider =
    String(provider || "").trim().toLowerCase() === "microsoft" ? "microsoft" : "gmail";
  const cleanApi = String(apiBase || "").trim().replace(/\/+$/, "");
  const cleanCallback = String(callbackOrigin || "").trim();
  return `${cleanApi}/oauth/redirect?provider=${encodeURIComponent(
    normalizedProvider
  )}&callback_origin=${encodeURIComponent(cleanCallback)}`;
}

export function isAllowedPortfolioEmailOrigin(origin, allowedOrigins = [PORTFOLIO_EMAIL_DEFAULT_ORIGIN]) {
  const clean = String(origin || "").trim();
  if (!clean) return false;
  return Array.isArray(allowedOrigins) && allowedOrigins.includes(clean);
}

export function parsePortfolioEmailOAuthMessage(
  eventOrigin,
  data,
  allowedOrigins = [PORTFOLIO_EMAIL_DEFAULT_ORIGIN]
) {
  if (!isAllowedPortfolioEmailOrigin(eventOrigin, allowedOrigins)) {
    return { matched: false, status: "ignored", session: null, error: "" };
  }
  if (!data || typeof data !== "object" || data.type !== PORTFOLIO_EMAIL_OAUTH_DONE_TYPE) {
    return { matched: false, status: "ignored", session: null, error: "" };
  }
  const status = String(data.status || "").trim().toLowerCase();
  if (status === "success" && data.session_token) {
    const provider =
      String(data.provider || "").trim().toLowerCase() === "microsoft" ? "microsoft" : "gmail";
    return {
      matched: true,
      status: "success",
      session: {
        session_token: String(data.session_token),
        provider,
        email_address: String(data.email_address || "").trim(),
        display_name: String(data.display_name || "").trim(),
        expires_at: data.expires_at ? String(data.expires_at) : "",
      },
      error: "",
    };
  }
  return {
    matched: true,
    status: "error",
    session: null,
    error: String(data.error || data.message || "Sign-in was cancelled or could not be completed.").trim(),
  };
}

export function isPortfolioEmailSessionExpired(session, nowMs = Date.now()) {
  if (!session || typeof session !== "object" || !session.session_token) return true;
  if (!session.expires_at) return false;
  const parsed = Date.parse(session.expires_at);
  if (Number.isNaN(parsed)) return false;
  return parsed <= nowMs;
}

export function validateWorkflowAuditForm(input) {
  const fullName = String(input?.fullName || "").trim();
  const workEmail = String(input?.workEmail || "").trim();
  const projectType = String(input?.projectType || "").trim();
  const message = String(input?.message || "").trim();

  if (!fullName) {
    return { valid: false, field: "fullName", error: "Please enter your full name." };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!workEmail || !emailPattern.test(workEmail)) {
    return { valid: false, field: "workEmail", error: "Please enter a valid work email address." };
  }
  if (!projectType) {
    return { valid: false, field: "projectType", error: "Please select a project type." };
  }
  if (message.length < 8) {
    return {
      valid: false,
      field: "message",
      error: "Please briefly describe the manual process you want to automate (at least 8 characters).",
    };
  }

  return {
    valid: true,
    field: null,
    error: "",
    data: { fullName, workEmail, projectType, message },
  };
}

export function formatWorkflowAuditBrief(data) {
  const fullName = String(data?.fullName || "").trim();
  const workEmail = String(data?.workEmail || "").trim();
  const projectType = String(data?.projectType || "").trim();
  const message = String(data?.message || "").trim();

  return [
    "Hi Glennard! I'd like to request a Free Automation Blueprint.",
    "",
    `Name: ${fullName}`,
    `Work Email: ${workEmail}`,
    `Project Type: ${projectType}`,
    `Manual Process to Automate: ${message}`,
  ].join("\n");
}

export function buildWhatsAppAuditUrl(data) {
  const brief = formatWorkflowAuditBrief(data);
  return `${CLIENT_CONTACT_LINKS.whatsapp}?text=${encodeURIComponent(brief)}`;
}

export function buildPortfolioEmailAuditPrefill(data) {
  const fullName = String(data?.fullName || "").trim();
  const projectType = String(data?.projectType || "").trim() || "Workflow Automation";
  return {
    subject: `Automation Inquiry — ${projectType}`,
    body: formatWorkflowAuditBrief(data),
    senderName: fullName,
    projectType,
  };
}

export function buildPortfolioEmailSendPayload(input) {
  const session_token = String(input?.sessionToken || input?.session_token || "").trim();
  const subject = String(input?.subject || "").trim();
  const body = String(input?.body || "").trim();
  const sender_name = String(input?.senderName || input?.sender_name || "").trim();
  const project_type = String(input?.projectType || input?.project_type || "").trim();
  const send_copy_to_self = Boolean(input?.sendCopyToSelf ?? input?.send_copy_to_self);

  if (!session_token) {
    return { valid: false, error: "Please sign in with Google or Microsoft before sending." };
  }
  if (!subject) {
    return { valid: false, error: "Please enter an email subject." };
  }
  if (!body) {
    return { valid: false, error: "Please enter your message before sending." };
  }

  return {
    valid: true,
    error: "",
    payload: {
      session_token,
      subject,
      body,
      sender_name,
      project_type,
      send_copy_to_self,
    },
  };
}

export function formatPortfolioEmailSentMessage(visitorEmail) {
  const cleanEmail = String(visitorEmail || "").trim();
  return cleanEmail
    ? `Email sent to ${PORTFOLIO_EMAIL_RECIPIENT} from ${cleanEmail}!`
    : `Email sent to ${PORTFOLIO_EMAIL_RECIPIENT}!`;
}

export const SYS03_DEMO_SENDER_EMAIL = "glennard.tasico.va@gmail.com";

export function formatSys03VisitorProviderLabel(provider) {
  return String(provider || "").trim().toLowerCase() === "microsoft" ? "Outlook" : "Gmail";
}

export function formatSys03BatchSenderStatusChip(session) {
  if (!session || !session.session_token) return "";
  const email = String(session.email_address || session.display_name || "Connected Account").trim();
  const providerLabel = formatSys03VisitorProviderLabel(session.provider);
  return `Sending as: ${email} (${providerLabel}) • Browser-Only Session`;
}

export function canStartSys03BatchSend({
  contactsCount = 0,
  senderMode = "demo",
  visitorSession = null,
  inFlight = false,
} = {}) {
  if (inFlight) {
    return { allowed: false, reason: "Batch dispatch is already running." };
  }
  if (!contactsCount || contactsCount <= 0) {
    return { allowed: false, reason: "Import at least one contact before starting batch send." };
  }
  if (senderMode === "visitor_oauth") {
    if (!visitorSession || !visitorSession.session_token || isPortfolioEmailSessionExpired(visitorSession)) {
      return {
        allowed: false,
        reason: "Connect your Google (Gmail) or Microsoft (Outlook) account above to send from your own email.",
      };
    }
  }
  return { allowed: true, reason: "" };
}

export function buildSys03BatchStepBPayload({
  batchRowKey,
  to,
  subject,
  body,
  row,
  senderMode = "demo",
  visitorSessionToken = "",
}) {
  const basePayload = {
    actionMode: "send_and_mark_done",
    workbook_id: "Compose.xlsx",
    sheet_name: "Sheet2",
    match_column: "I",
    match_value: batchRowKey,
    batchRowKey,
    to,
    subject,
    body,
    row,
  };
  if (senderMode === "visitor_oauth") {
    return {
      ...basePayload,
      sender_mode: "visitor_oauth",
      visitor_session_token: String(visitorSessionToken || "").trim(),
    };
  }
  return basePayload;
}

export function formatSys03BatchCompletionBanner({ count = 0, senderMode = "demo", session = null } = {}) {
  const total = Number(count) || 0;
  if (senderMode === "visitor_oauth" && session && session.email_address) {
    const providerLabel = formatSys03VisitorProviderLabel(session.provider);
    return `✓ Batch Email Outreach Complete! ${total} personalized email(s) dispatched from your connected ${providerLabel} account (${session.email_address}) and marked 'Done' in Compose.xlsx (Sheet2).`;
  }
  return `✓ Batch Email Outreach Complete! All ${total} personalized email(s) dispatched from ${SYS03_DEMO_SENDER_EMAIL} and marked 'Done' in Compose.xlsx (Sheet2).`;
}

// =========================================================================
// SYS-02: LIVE AI VOICE RECEPTIONIST PURE HELPERS
// =========================================================================
export const VOICE_AGENT_AVAILABLE_VOICES = Object.freeze([
  "Kore",
  "Puck",
  "Charon",
  "Fenrir",
  "Zephyr",
]);

export const VOICE_WORKFLOW_VIEWER_URL =
  "https://app.glennardtasico.com/api/automations/workflow-viewer?slot=voice";

export const VOICE_MAX_HISTORY_TURNS = 6;

export function formatVoiceOrchestratorBadge(statusPayload = {}) {
  const raw = String(
    (statusPayload && statusPayload.active_orchestrator) || "none"
  )
    .trim()
    .toLowerCase();

  if (raw === "automations_modal") {
    return {
      key: "automations_modal",
      label: "Automations Modal",
      isActive: true,
      tone: "emerald",
    };
  }
  if (raw === "n8n") {
    return {
      key: "n8n",
      label: "n8n",
      isActive: true,
      tone: "cyan",
    };
  }
  return {
    key: "none",
    label: "Workflow Paused",
    isActive: false,
    tone: "amber",
  };
}

export function appendVoiceHistoryTurn(
  history = [],
  callerText = "",
  assistantText = "",
  maxTurns = VOICE_MAX_HISTORY_TURNS
) {
  const base = Array.isArray(history)
    ? history
        .filter((item) => item && typeof item === "object")
        .map((item) => ({
          role:
            String(item.role || "").trim().toLowerCase() === "assistant"
              ? "assistant"
              : "user",
          text: String(item.text || item.content || "").trim(),
        }))
        .filter((item) => Boolean(item.text))
    : [];

  const cleanCaller = String(callerText || "").trim();
  const cleanAssistant = String(assistantText || "").trim();
  if (cleanCaller) {
    base.push({ role: "user", text: cleanCaller });
  }
  if (cleanAssistant) {
    base.push({ role: "assistant", text: cleanAssistant });
  }
  const limit = Math.max(1, Number(maxTurns) || VOICE_MAX_HISTORY_TURNS) * 2;
  return base.slice(-limit);
}

export function buildVoiceTurnPayload({
  audioBase64 = "",
  audioMimeType = "",
  transcript = "",
  sessionId = "",
  callerName = "",
  voiceName = "Kore",
  history = [],
  enableTts = true,
} = {}) {
  const cleanAudio = String(audioBase64 || "").trim();
  const cleanTranscript = String(transcript || "").trim();
  const cleanCaller = String(callerName || "").trim() || "Portfolio Visitor";
  const cleanVoice = VOICE_AGENT_AVAILABLE_VOICES.includes(String(voiceName || "").trim())
    ? String(voiceName).trim()
    : "Kore";
  const cleanSession = String(sessionId || "").trim() || `voice_${Date.now()}`;
  const cleanHistory = appendVoiceHistoryTurn(history, "", "", VOICE_MAX_HISTORY_TURNS);

  const payload = {
    session_id: cleanSession,
    caller_name: cleanCaller,
    voice_name: cleanVoice,
    history: cleanHistory,
    enable_tts: Boolean(enableTts),
  };

  if (cleanAudio) {
    payload.audio_base64 = cleanAudio;
    payload.audio_mime_type = String(audioMimeType || "audio/webm").trim() || "audio/webm";
  }
  if (cleanTranscript) {
    payload.transcript = cleanTranscript;
  }
  return payload;
}

export function buildSafeAudioDataUrl(audioBase64 = "", audioMimeType = "audio/wav") {
  const cleanB64 = String(audioBase64 || "").replace(/\s+/g, "");
  if (!cleanB64 || !/^[A-Za-z0-9+/=]+$/.test(cleanB64)) {
    return null;
  }
  const cleanMime = String(audioMimeType || "audio/wav").trim();
  if (!/^audio\/[a-z0-9.+-]+$/i.test(cleanMime)) {
    return `data:audio/wav;base64,${cleanB64}`;
  }
  return `data:${cleanMime};base64,${cleanB64}`;
}

export function parseVoiceTurnResponse(statusCode = 200, payload = {}) {
  const data = payload && typeof payload === "object" ? payload : {};
  const errorCode = String(data.error || data.code || "").trim().toLowerCase();
  const isWorkflowPaused =
    Number(statusCode) === 503 || errorCode === "workflow_inactive";

  if (isWorkflowPaused) {
    return {
      ok: false,
      isWorkflowPaused: true,
      errorMessage:
        String(data.message || data.detail || "").trim() ||
        "The Voice Call (voice.received) automation workflow is currently paused in GlennBot Automations / n8n.",
      callerTranscript: "",
      replyText: "",
      audioDataUrl: null,
      ttsMode: "none",
      wantsBooking: false,
      ragSources: [],
      orchestrator: "none",
    };
  }

  if (Number(statusCode) >= 400) {
    return {
      ok: false,
      isWorkflowPaused: false,
      errorMessage:
        String(data.message || data.detail || data.error || "").trim() ||
        `Voice turn failed (HTTP ${statusCode}).`,
      callerTranscript: "",
      replyText: "",
      audioDataUrl: null,
      ttsMode: "none",
      wantsBooking: false,
      ragSources: [],
      orchestrator: "",
    };
  }

  const callerTranscript = String(
    data.caller_transcript || data.user_transcript || data.transcript || ""
  ).trim();
  const replyText = String(
    data.reply_text || data.response_text || data.reply || data.text || ""
  ).trim();

  const rawAudioB64 = data.audio_base64 ? String(data.audio_base64).trim() : "";
  const rawAudioMime = String(data.audio_mime_type || "audio/wav").trim();
  const audioDataUrl = rawAudioB64
    ? buildSafeAudioDataUrl(rawAudioB64, rawAudioMime)
    : null;
  const ttsMode = audioDataUrl ? "audio" : "browser_fallback";

  const rawSources =
    data.rag_sources ||
    data.script_matches ||
    data.sources ||
    data.kb_matches ||
    [];
  const ragSources = Array.isArray(rawSources)
    ? rawSources
        .map((src) => {
          if (typeof src === "string") return src.trim();
          if (src && typeof src === "object") {
            return String(
              src.label || src.topic || src.keyword || src.title || src.source || ""
            ).trim();
          }
          return "";
        })
        .filter(Boolean)
        .slice(0, 4)
    : [];

  const speechLang = String(data.speech_lang || "en-US").trim() || "en-US";
  const detectedLanguage = String(data.detected_language || "").trim();
  const ttsProvider = String(
    data.tts_provider || (audioDataUrl ? "gemini" : "browser_fallback")
  )
    .trim()
    .toLowerCase();
  const ttsQuotaExhausted = Boolean(data.tts_quota_exhausted);
  const ttsFallbackReason = String(data.tts_fallback_reason || "").trim();
  const ttsStatusMessage = String(data.tts_status_message || "").trim();

  return {
    ok: true,
    isWorkflowPaused: false,
    errorMessage: "",
    callerTranscript,
    replyText,
    audioDataUrl,
    ttsMode,
    speechLang,
    detectedLanguage,
    ttsProvider,
    ttsQuotaExhausted,
    ttsFallbackReason,
    ttsStatusMessage,
    wantsBooking: Boolean(data.wants_booking),
    ragSources,
    orchestrator: String(data.orchestrator || data.active_orchestrator || "").trim().toLowerCase(),
  };
}

/**
 * Select the best available browser SpeechSynthesisVoice matching a BCP-47 speech_lang tag.
 * For Filipino/Tagalog (fil-PH / tl-PH), prioritizes voices with lang starting with "fil" or "tl"
 * or voice names mentioning "Filipino" / "Tagalog", falling back cleanly to null if none installed.
 */
export function selectBestSpeechSynthesisVoice(voices = [], speechLang = "en-US") {
  const list = Array.isArray(voices) ? voices.filter((v) => v && typeof v === "object") : [];
  if (list.length === 0) return null;

  const target = String(speechLang || "en-US").trim().toLowerCase() || "en-us";
  const base = target.split("-")[0];

  const isFilipinoTarget = base === "fil" || base === "tl";
  if (isFilipinoTarget) {
    const exactFil = list.find((v) => {
      const l = String(v.lang || "").trim().toLowerCase();
      return l === target || l === "fil-ph" || l === "tl-ph";
    });
    if (exactFil) return exactFil;

    const prefixFil = list.find((v) => {
      const l = String(v.lang || "").trim().toLowerCase();
      return l.startsWith("fil") || l.startsWith("tl");
    });
    if (prefixFil) return prefixFil;

    const nameFil = list.find((v) => {
      const n = String(v.name || "").trim().toLowerCase();
      return n.includes("filipino") || n.includes("tagalog");
    });
    if (nameFil) return nameFil;

    return null;
  }

  const exactMatch = list.find((v) => String(v.lang || "").trim().toLowerCase() === target);
  if (exactMatch) return exactMatch;

  const baseMatch = list.find((v) => {
    const l = String(v.lang || "").trim().toLowerCase();
    return l === base || l.startsWith(`${base}-`);
  });
  if (baseMatch) return baseMatch;

  return null;
}

/**
 * Format a clean, compact Detected Language badge label for the Voice Modal.
 */
export function formatVoiceDetectedLanguageBadge(detectedLanguage = "", speechLang = "") {
  const rawLang = String(detectedLanguage || "").trim();
  const rawCode = String(speechLang || "").trim();
  const lowerLang = rawLang.toLowerCase();
  const lowerCode = rawCode.toLowerCase();

  if (!rawLang && !rawCode) {
    return "Auto-Detect Language";
  }

  if (
    lowerCode.startsWith("fil") ||
    lowerCode.startsWith("tl") ||
    lowerLang.includes("tagalog") ||
    lowerLang.includes("taglish") ||
    lowerLang.includes("filipino")
  ) {
    const code = rawCode || "fil-PH";
    const label =
      rawLang && (lowerLang.includes("taglish") || lowerLang.includes("tagalog") || lowerLang.includes("filipino"))
        ? rawLang
        : "Tagalog / Taglish";
    return label.includes(`(${code})`) ? label : `${label} (${code})`;
  }

  const KNOWN_LANG_LABELS = {
    "en-us": "English",
    "en-gb": "English (UK)",
    "en-ph": "English (PH)",
    en: "English",
    "es-es": "Spanish",
    "es-mx": "Spanish",
    es: "Spanish",
    "fr-fr": "French",
    fr: "French",
    "de-de": "German",
    de: "German",
    "ja-jp": "Japanese",
    ja: "Japanese",
    "ko-kr": "Korean",
    ko: "Korean",
    "zh-cn": "Chinese",
    zh: "Chinese",
    "pt-br": "Portuguese",
    pt: "Portuguese",
  };

  if (rawLang && rawCode) {
    return rawLang.includes(`(${rawCode})`) ? rawLang : `${rawLang} (${rawCode})`;
  }
  if (rawLang) {
    return rawLang;
  }
  const baseCode = lowerCode.split("-")[0];
  const mappedName = KNOWN_LANG_LABELS[lowerCode] || KNOWN_LANG_LABELS[baseCode] || "Detected";
  return `${mappedName} (${rawCode})`;
}

/**
 * Resolve Voice Engine badge tone/label and Free-Tier TTS Quota warning banner state
 * from either /api/demo/voice-status or /api/demo/voice-turn responses.
 */
export function resolveVoiceEngineStatus(payload = {}, { isInitialStatus = false } = {}) {
  const data = payload && typeof payload === "object" ? payload : {};
  const speechLang = String(data.speech_lang || "").trim();
  const effectiveSpeechLang = speechLang || "en-US";
  const detectedLanguage = String(data.detected_language || "").trim();
  const hasAudio = Boolean(data.audio_base64 && String(data.audio_base64).trim());
  const ttsProvider = String(data.tts_provider || "").trim().toLowerCase();
  const ttsQuotaExhausted = Boolean(data.tts_quota_exhausted);
  const ttsFallbackReason = String(data.tts_fallback_reason || "").trim();
  const ttsStatusMessage = String(data.tts_status_message || "").trim();

  const languageBadgeLabel = formatVoiceDetectedLanguageBadge(detectedLanguage, speechLang);

  if (ttsQuotaExhausted) {
    return {
      speechLang: effectiveSpeechLang,
      detectedLanguage,
      languageBadgeLabel,
      ttsProvider: ttsProvider || "browser_fallback",
      ttsQuotaExhausted: true,
      ttsFallbackReason,
      engineBadgeTone: "amber",
      engineBadgeLabel: `⚠️ Browser Voice (${effectiveSpeechLang})`,
      showQuotaBanner: true,
      quotaBannerText:
        ttsStatusMessage ||
        `Gemini Free-Tier TTS Quota Reached — Switched to Browser Voice (${effectiveSpeechLang})`,
    };
  }

  if (hasAudio || (!isInitialStatus && ttsProvider && ttsProvider !== "browser_fallback")) {
    return {
      speechLang: effectiveSpeechLang,
      detectedLanguage,
      languageBadgeLabel,
      ttsProvider: ttsProvider || "gemini",
      ttsQuotaExhausted: false,
      ttsFallbackReason,
      engineBadgeTone: "emerald",
      engineBadgeLabel: "✨ Gemini Neural Voice",
      showQuotaBanner: false,
      quotaBannerText: "",
    };
  }

  if (ttsProvider === "browser_fallback" || (!isInitialStatus && !hasAudio)) {
    return {
      speechLang: effectiveSpeechLang,
      detectedLanguage,
      languageBadgeLabel,
      ttsProvider: "browser_fallback",
      ttsQuotaExhausted: false,
      ttsFallbackReason,
      engineBadgeTone: "amber",
      engineBadgeLabel: `🔊 Browser Voice (${effectiveSpeechLang})`,
      showQuotaBanner: false,
      quotaBannerText: ttsStatusMessage,
    };
  }

  return {
    speechLang: effectiveSpeechLang,
    detectedLanguage,
    languageBadgeLabel,
    ttsProvider: ttsProvider || "gemini",
    ttsQuotaExhausted: false,
    ttsFallbackReason,
    engineBadgeTone: "emerald",
    engineBadgeLabel: "✨ Gemini Neural Voice",
    showQuotaBanner: false,
    quotaBannerText: "",
  };
}

/**
 * Pure geometry helper for the floating workflow hover bubble menu.
 * Positions the outer transparent hover-bridge wrapper flush with (and overlapping by 2px into)
 * the trigger button's top edge, using an internal 12px bottom padding bridge so there is
 * zero dead hover space between the trigger button and the visible bubble card.
 */
export const WORKFLOW_BUBBLE_BRIDGE_PADDING_PX = 12;
export const WORKFLOW_BUBBLE_TRIGGER_OVERLAP_PX = 2;
export const WORKFLOW_BUBBLE_HIDE_DELAY_MS = 180;

export function computeWorkflowBubblePosition(
  triggerRect,
  bubbleWidth = 268,
  viewportWidth = 1440
) {
  const safeRect = triggerRect || { left: 0, top: 100, width: 120, height: 44 };
  const safeBubbleWidth = Number(bubbleWidth) > 0 ? Number(bubbleWidth) : 268;
  const safeViewportWidth = Number(viewportWidth) > 0 ? Number(viewportWidth) : 1440;
  const halfWidth = safeBubbleWidth / 2;
  const rawCenterX = Number(safeRect.left || 0) + Number(safeRect.width || 0) / 2;
  const clampedCenterX = Math.max(
    halfWidth + 12,
    Math.min(safeViewportWidth - halfWidth - 12, rawCenterX)
  );
  const arrowOffsetPx = Math.max(
    18,
    Math.min(
      safeBubbleWidth - 18,
      safeBubbleWidth / 2 + (rawCenterX - clampedCenterX)
    )
  );
  // Flush with the trigger button's top edge (+2px overlap eliminates subpixel / hover-lift dead gaps)
  const topY = Math.max(
    64,
    Math.round(Number(safeRect.top || 0)) + WORKFLOW_BUBBLE_TRIGGER_OVERLAP_PX
  );

  return {
    left: Math.round(clampedCenterX),
    top: topY,
    arrowOffsetPx: Math.round(arrowOffsetPx),
    bridgePaddingBottomPx: WORKFLOW_BUBBLE_BRIDGE_PADDING_PX,
    triggerOverlapPx: WORKFLOW_BUBBLE_TRIGGER_OVERLAP_PX,
  };
}

/**
 * Pure state-transition guard for the workflow hover bubble menu.
 * Prevents sibling trigger buttons (such as top-row "Send a DM" / "Post a Comment")
 * from stealing activeMenuKey while the pointer is inside the currently open popover or hover bridge.
 */
export function shouldSwitchWorkflowBubbleOnHover(state, nextMenuKey) {
  const safeState = state || {};
  const activeKey = safeState.activeMenuKey ? String(safeState.activeMenuKey).trim() : "";
  const candidateKey = nextMenuKey ? String(nextMenuKey).trim() : "";
  if (!candidateKey) return false;
  if (activeKey && candidateKey === activeKey) {
    return true;
  }
  if (safeState.isPointerInsideBubble && activeKey && candidateKey !== activeKey) {
    return false;
  }
  return true;
}

/**
 * SYS-05: VAPI AI Voice Receptionist & Live Appointment Booking — pure configuration,
 * status badge, bubble viewer URL, and live transcript state helpers (zero secrets).
 */
export const SYS05_VAPI_CONFIG_URL = `${GLENNBOT_WORKFLOW_BACKEND_BASE_URL}/api/v1/portfolio/vapi/config`;
export const SYS05_VAPI_SDK_ESM_URL = "https://esm.sh/@vapi-ai/web@2.5.2?bundle";
export const SYS05_DEFAULT_HOST_EMAIL = "glennard.tasico.va@gmail.com";
export const LIVE_AUDIT_DEFAULT_HOST_EMAIL = "glennardtasico@gmail.com";
export const LIVE_AUDIT_DEFAULT_CALENDAR_VIEWER_PATH = "/api/v1/portfolio/live-audit/calendar/viewer";
export const SYS05_DEFAULT_BUBBLE_URLS = {
  workflow_viewer: "/api/v1/automations/workflow-viewer?slot=sys05",
  workflow_json: "/api/v1/automations/public-workflow?slot=sys05&raw=1",
  spreadsheet_viewer: "/api/v1/automations/spreadsheet-viewer?slot=sys05",
  spreadsheet_json: "/api/v1/automations/public-spreadsheet?slot=sys05",
  calendar_viewer: "/api/v1/portfolio/calendar/viewer",
};

export const SYS05_PROJECT_SPEC = {
  sysId: "SYS-05",
  projectId: "vapi-voice-booking",
  title: "VAPI AI Voice Receptionist & Live Appointment Booking",
  category: "AI Voice & Scheduling",
  subtitle:
    "Real-time VAPI voice AI that checks live multi-timezone calendar availability, verifies caller email letter-by-letter, sends Google Meet / Zoom invites, and logs every booking to Appointment.xlsx.",
  techStack: [
    "VAPI Voice AI",
    "n8n / Pure JSON",
    "Multi-Timezone Calendar",
    "Google Meet & Zoom",
    "Appointment.xlsx",
  ],
  appointmentColumns: [
    "Timestamp",
    "Full Name",
    "Phone Number",
    "Email Address",
    "Meeting Date",
    "Meeting Time",
    "Platform",
    "Meeting Link",
    "Status",
    "Notes / Purpose",
  ],
  highlights: [
    {
      kicker: "Global Multi-Timezone",
      title: "Automatic DST-Safe Conversion",
      body: "Resolves any caller IANA timezone (PH, US, UK, Dubai, AU) with DST-safe conversion and dual Caller + Manila host time logging.",
    },
    {
      kicker: "Zero Double-Bookings",
      title: "Real-Time Interval Overlap Guard",
      body: "Checks exact caller-requested From → To windows against live synced Google Calendar & Zoom events before confirming.",
    },
    {
      kicker: "3-Step Email Accuracy",
      title: "Letter-by-Letter Verification",
      body: "Mandatory 3-Step Stop-and-Spell email & phone read-back verification eliminates speech-to-text typos prior to booking.",
    },
    {
      kicker: "100% Pure JSON Portable",
      title: "Dual-Orchestrator Ready",
      body: "Zero hardcoded backend booking rules; pause, resume, or import anytime inside GlennBot Automations Modal or external n8n.",
    },
  ],
};

export function resolveDualTrackVapiConfig(rawConfig = {}, track = "sys05") {
  const data = rawConfig && typeof rawConfig === "object" ? rawConfig : {};
  const normalizedTrack = String(track || "").trim().toLowerCase() === "live_audit" ? "live_audit" : "sys05";
  const topAssistantName =
    data.assistant_name && String(data.assistant_name).trim()
      ? String(data.assistant_name).trim()
      : "Riley";

  if (normalizedTrack === "live_audit") {
    const liveAudit = data.live_audit && typeof data.live_audit === "object" ? data.live_audit : {};
    const livePublicKey = String(liveAudit.public_key || data.public_key || "").trim();
    const liveAssistantId = String(liveAudit.assistant_id || data.assistant_id || "").trim();
    const hostEmail = String(liveAudit.calendar_host_email || LIVE_AUDIT_DEFAULT_HOST_EMAIL).trim();
    const calendarViewerPath = String(
      liveAudit.calendar_viewer_url || LIVE_AUDIT_DEFAULT_CALENDAR_VIEWER_PATH
    ).trim();
    const configured =
      typeof liveAudit.configured === "boolean"
        ? liveAudit.configured
        : Boolean(data.configured && livePublicKey && liveAssistantId);
    const bookingActive =
      typeof liveAudit.booking_automation_active === "boolean"
        ? liveAudit.booking_automation_active
        : Boolean(data.booking_automation_active);
    const calendarConnected =
      typeof liveAudit.calendar_connected === "boolean"
        ? liveAudit.calendar_connected
        : typeof data.calendar_connected === "boolean"
        ? data.calendar_connected
        : true;
    const privacyProtected =
      typeof liveAudit.privacy_protected === "boolean" ? liveAudit.privacy_protected : true;

    return {
      track: "live_audit",
      configured,
      public_key: livePublicKey,
      assistant_id: liveAssistantId,
      assistant_name: topAssistantName,
      calendar_host_email: hostEmail,
      booking_automation_active: bookingActive,
      calendar_connected: calendarConnected,
      calendar_viewer_url: calendarViewerPath,
      privacy_protected: privacyProtected,
      isDemoSandbox: false,
      allowWorkflowActions: false,
    };
  }

  const bubbleUrls =
    data.bubble_menu_urls && typeof data.bubble_menu_urls === "object"
      ? data.bubble_menu_urls
      : {};
  const sys05CalendarConnected =
    typeof data.calendar_connected === "boolean" ? data.calendar_connected : true;
  return {
    track: "sys05",
    configured: Boolean(data.configured),
    public_key: String(data.public_key || "").trim(),
    assistant_id: String(data.assistant_id || "").trim(),
    assistant_name: topAssistantName,
    calendar_host_email: String(data.calendar_host_email || SYS05_DEFAULT_HOST_EMAIL).trim(),
    booking_automation_active: Boolean(data.booking_automation_active),
    calendar_connected: sys05CalendarConnected,
    calendar_viewer_url: String(
      bubbleUrls.calendar_viewer || SYS05_DEFAULT_BUBBLE_URLS.calendar_viewer
    ).trim(),
    workflow_viewer_url: String(
      bubbleUrls.workflow_viewer || SYS05_DEFAULT_BUBBLE_URLS.workflow_viewer
    ).trim(),
    spreadsheet_viewer_url: String(
      bubbleUrls.spreadsheet_viewer || SYS05_DEFAULT_BUBBLE_URLS.spreadsheet_viewer
    ).trim(),
    workflow_json_url: String(
      bubbleUrls.workflow_json || SYS05_DEFAULT_BUBBLE_URLS.workflow_json
    ).trim(),
    privacy_protected: false,
    isDemoSandbox: true,
    allowWorkflowActions: true,
  };
}

export function resolveSys05LiveStatusPill(config = {}) {
  const data = config && typeof config === "object" ? config : {};
  const configured = Boolean(data.configured);
  const bookingActive = Boolean(data.booking_automation_active);
  const calendarConnected = data.calendar_connected !== false;

  if (configured && bookingActive && calendarConnected) {
    return {
      label: "LIVE VOICE BOOKING",
      tone: "emerald",
      canCall: Boolean(data.public_key && data.assistant_id),
      bookingActive: true,
    };
  }
  if (configured && (!bookingActive || !calendarConnected)) {
    return {
      label: "VOICE Q&A ONLY (BOOKING PAUSED)",
      tone: "amber",
      canCall: Boolean(data.public_key && data.assistant_id),
      bookingActive: false,
    };
  }
  return {
    label: "VAPI VOICE READY",
    tone: "neutral",
    canCall: false,
    bookingActive: false,
  };
}

export function buildSys05ViewerUrl(pathOrUrl, theme = "dark", forceReload = false) {
  const cleanTheme = normalizePortfolioTheme(theme);
  const raw = String(pathOrUrl || SYS05_DEFAULT_BUBBLE_URLS.workflow_viewer).trim();
  const fullBase = raw.startsWith("http://") || raw.startsWith("https://")
    ? raw
    : `${GLENNBOT_WORKFLOW_BACKEND_BASE_URL}${raw.startsWith("/") ? raw : `/${raw}`}`;
  const sep = fullBase.includes("?") ? "&" : "?";
  const withTheme = fullBase.includes("theme=")
    ? fullBase.replace(/([?&]theme=)[^&]*/i, `$1${encodeURIComponent(cleanTheme)}`)
    : `${fullBase}${sep}theme=${encodeURIComponent(cleanTheme)}`;
  return forceReload ? `${withTheme}&_t=${Date.now()}` : withTheme;
}

export function buildDualTrackViewerModalDescriptor(kind = "sys05_calendar", rawConfig = {}, theme = "dark") {
  const cleanTheme = normalizePortfolioTheme(theme);
  const cleanKind = String(kind || "sys05_calendar").trim().toLowerCase();

  if (cleanKind === "live_audit_calendar") {
    const liveCfg = resolveDualTrackVapiConfig(rawConfig, "live_audit");
    const iframeUrl = buildSys05ViewerUrl(liveCfg.calendar_viewer_url, cleanTheme, false);
    const endpointPath = iframeUrl.replace(GLENNBOT_WORKFLOW_BACKEND_BASE_URL, "");
    return {
      kind: "live_audit_calendar",
      eyebrow: "FREE 15-MIN AUDIT • PRIVACY-PROTECTED LIVE CALENDAR",
      title: "📅 Live Client Audit Calendar Appointments",
      subtitle: `Real Client Schedule (${liveCfg.calendar_host_email}) • Client Name & Email Hidden for Privacy`,
      badgeLabel: "Privacy-Masked Real Schedule",
      endpointPath,
      iframeUrl,
      hostEmail: liveCfg.calendar_host_email,
      privacyProtected: true,
    };
  }

  const demoCfg = resolveDualTrackVapiConfig(rawConfig, "sys05");
  if (cleanKind === "sys05_workflow") {
    const iframeUrl = buildSys05ViewerUrl(demoCfg.workflow_viewer_url, cleanTheme, false);
    const endpointPath = iframeUrl.replace(GLENNBOT_WORKFLOW_BACKEND_BASE_URL, "");
    return {
      kind: "sys05_workflow",
      eyebrow: "SYS-05 DEMO SANDBOX • READ-ONLY VAPI WORKFLOW CANVAS",
      title: "🔍 SYS-05 VAPI Booking Workflow (Read-Only Canvas)",
      subtitle: `Live Demo Sandbox (${demoCfg.calendar_host_email}) • 100% Pure JSON Portable Workflow`,
      badgeLabel: "100% Read-Only Workflow Canvas",
      endpointPath,
      iframeUrl,
      hostEmail: demoCfg.calendar_host_email,
      privacyProtected: false,
    };
  }

  if (cleanKind === "sys05_spreadsheet") {
    const iframeUrl = buildSys05ViewerUrl(demoCfg.spreadsheet_viewer_url, cleanTheme, false);
    const endpointPath = iframeUrl.replace(GLENNBOT_WORKFLOW_BACKEND_BASE_URL, "");
    return {
      kind: "sys05_spreadsheet",
      eyebrow: `SYS-05 DEMO SANDBOX (${demoCfg.calendar_host_email}) • LIVE GOOGLE DRIVE SYNC`,
      title: "📊 SYS-05 Live Booking Log (Appointment.xlsx)",
      subtitle: `Live Demo Sandbox (${demoCfg.calendar_host_email}) • Demo bookings stay separate from real client audits`,
      badgeLabel: "100% Read-Only Live Sheet",
      endpointPath,
      iframeUrl,
      hostEmail: demoCfg.calendar_host_email,
      privacyProtected: false,
    };
  }

  const iframeUrl = buildSys05ViewerUrl(demoCfg.calendar_viewer_url, cleanTheme, false);
  const endpointPath = iframeUrl.replace(GLENNBOT_WORKFLOW_BACKEND_BASE_URL, "");
  return {
    kind: "sys05_calendar",
    eyebrow: "SYS-05 DEMO SANDBOX • LIVE MULTI-TIMEZONE CALENDAR",
    title: "📅 SYS-05 Demo Calendar Appointments",
    subtitle: `Live Demo Sandbox (${demoCfg.calendar_host_email}) • Separate from Real Client Audits`,
    badgeLabel: "Live Demo Sandbox Calendar",
    endpointPath,
    iframeUrl,
    hostEmail: demoCfg.calendar_host_email,
    privacyProtected: false,
  };
}

export function formatCallDurationMMSS(totalSeconds = 0) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function upsertVapiTranscriptEntry(entries = [], msg = {}) {
  const list = Array.isArray(entries) ? entries.slice() : [];
  if (!msg || typeof msg !== "object" || msg.type !== "transcript") {
    return list;
  }
  const text = String(msg.transcript || "").trim();
  if (!text) return list;

  const role = String(msg.role || "assistant").trim().toLowerCase() === "user" ? "user" : "assistant";
  const isFinal = String(msg.transcriptType || "final").trim().toLowerCase() === "final";

  const last = list[list.length - 1];
  if (last && last.role === role && !last.isFinal) {
    list[list.length - 1] = { role, text, isFinal };
  } else {
    list.push({ role, text, isFinal });
  }
  return list.slice(-40);
}

export function resolveVapiVoicePhaseState(
  phase = "idle",
  assistantName = "Riley",
  track = "sys05",
  calendarHostEmail = ""
) {
  const normalized = String(phase || "idle").trim().toLowerCase();
  const cleanName = String(assistantName || "Riley").trim() || "Riley";
  const isLiveAudit = String(track || "").trim().toLowerCase() === "live_audit";
  const hostEmail =
    String(calendarHostEmail || "").trim() ||
    (isLiveAudit ? LIVE_AUDIT_DEFAULT_HOST_EMAIL : SYS05_DEFAULT_HOST_EMAIL);

  if (normalized === "connecting") {
    return {
      phase: "connecting",
      label: "Connecting",
      headerState: "Connecting…",
      sublabel: "Connecting microphone and VAPI real-time voice stream…",
      activeBars: false,
    };
  }
  if (normalized === "listening") {
    return {
      phase: "listening",
      label: "Listening",
      headerState: "Listening…",
      sublabel: "Speak naturally to check calendar availability or book your meeting.",
      activeBars: true,
    };
  }
  if (normalized === "speaking") {
    return {
      phase: "speaking",
      label: "Speaking",
      headerState: `${cleanName} is Speaking…`,
      sublabel: `${cleanName} is replying live via voice.`,
      activeBars: true,
    };
  }
  if (normalized === "muted") {
    return {
      phase: "muted",
      label: "Muted",
      headerState: "Mic Muted",
      sublabel: "Your microphone is muted. Tap Unmute Mic to continue speaking.",
      activeBars: false,
    };
  }
  if (normalized === "ended") {
    return {
      phase: "ended",
      label: "Call Ended",
      headerState: "Call Ended",
      sublabel: isLiveAudit
        ? "Call finished. Open Calendar Appointments to confirm your audit slot."
        : "Call finished. Check Appointment.xlsx or Calendar Appointments to view your booking.",
      activeBars: false,
    };
  }
  if (normalized === "error") {
    return {
      phase: "error",
      label: "Disconnected",
      headerState: "Call Disconnected",
      sublabel: "Voice connection interrupted. Check microphone permissions and try again.",
      activeBars: false,
    };
  }
  return {
    phase: "idle",
    label: "Ready",
    headerState: "Ready to Call",
    sublabel: isLiveAudit
      ? `Tap Book 15-Min Audit above to speak live with ${cleanName} and reserve a slot on ${hostEmail}.`
      : `Tap Call above to speak live with ${cleanName} and book a demo slot on ${hostEmail}.`,
    activeBars: false,
  };
}






