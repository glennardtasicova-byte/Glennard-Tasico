// Portfolio Theme Switcher, Viewport-Aware Scroll Reveal, Role Typing Illumination & Animated Circuit Engine
const GLENNBOT_BASE_URL = (
  (window.__GLENNBOT_ENV__ && window.__GLENNBOT_ENV__.GLENNBOT_BASE_URL) ||
  ""
).replace(/\/+$/, "");
const GLENNBOT_API_BASE_URL = (
  (window.__GLENNBOT_ENV__ && window.__GLENNBOT_ENV__.GLENNBOT_API_BASE_URL) ||
  (GLENNBOT_BASE_URL ? `${GLENNBOT_BASE_URL}/api/v1` : "")
).replace(/\/+$/, "");
window.GLENNBOT_BASE_URL = GLENNBOT_BASE_URL;
window.GLENNBOT_API_BASE_URL = GLENNBOT_API_BASE_URL;

function openGlennBotLivePopup(tabName, mode = "workspace_view", width = 1240, height = 860) {
  const isFullOrRelativeUrl =
    typeof tabName === "string" && /^(\/|https?:\/\/)/i.test(tabName.trim());
  const cleanTab = isFullOrRelativeUrl ? "scheduler" : String(tabName || "scheduler").trim();
  const url = isFullOrRelativeUrl
    ? tabName.trim()
    : `/glennbot-popout?popout_mode=${encodeURIComponent(mode)}&tab=${encodeURIComponent(cleanTab)}&_ts=${Date.now()}`;
  const availW = window.screen?.availWidth || window.screen?.width || 1440;
  const availH = window.screen?.availHeight || window.screen?.height || 900;
  const w = Math.min(width, availW - 40);
  const h = Math.min(height, availH - 80);
  const left = Math.max(0, Math.round((availW - w) / 2));
  const top = Math.max(0, Math.round((availH - h) / 2));
  const features = `width=${w},height=${h},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes`;
  const win = window.open(url, `GlennBotExpanded_${cleanTab}`, features);
  if (win) win.focus();
  return win;
}
window.openGlennBotLivePopup = openGlennBotLivePopup;

function openGlennBotCustomPopup(url, windowName = "GlennBotCustomPopup", width = 1100, height = 860) {
  const cleanUrl = String(url || "/glennbot-popout").trim();
  const sep = cleanUrl.includes("?") ? "&" : "?";
  const finalUrl = cleanUrl.includes("_ts=") ? cleanUrl : `${cleanUrl}${sep}_ts=${Date.now()}`;
  const availW = window.screen?.availWidth || window.screen?.width || 1440;
  const availH = window.screen?.availHeight || window.screen?.height || 900;
  const w = Math.min(Number(width) || 1100, availW - 40);
  const h = Math.min(Number(height) || 860, availH - 80);
  const left = Math.max(0, Math.round((availW - w) / 2));
  const top = Math.max(0, Math.round((availH - h) / 2));
  const features = `width=${w},height=${h},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes`;
  const win = window.open(finalUrl, String(windowName || "GlennBotCustomPopup"), features);
  if (win) win.focus();
  return win;
}
window.openGlennBotCustomPopup = openGlennBotCustomPopup;

const SHARED_SHOWCASE_CAPTION_TEXT =
  "Hello future clients! Feel free to leave a comment on this sample post, and this AI-powered chatbot (powered by Gemini) will instantly answer any questions you have about my background, skills, and services. Everything you need to know about me is already loaded into its knowledge base. Go ahead and test it out—drop a comment below!";

const COMMENT_SPLIT_PLATFORMS = {
  facebook: {
    key: "facebook",
    platformLabel: "Facebook",
    badgeText: "GlennBot Automations — Facebook Page",
    badgeClass: "is-facebook",
    iconClass: "fab fa-facebook",
    postTypeLabel: "Text Post • Live Gemini AI",
    recordId: "post_ext_dc6a96869a",
    commentId: "122118104811500702_1150007564513023",
    proxyDashboardUrl:
      "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_dc6a96869a&comment_id=122118104811500702_1150007564513023",
    upstreamDashboardUrl:
      `${GLENNBOT_BASE_URL}/?popout_mode=comment_thread&record_id=post_ext_dc6a96869a&comment_id=122118104811500702_1150007564513023`,
    actualPostUrl: "https://www.facebook.com/61595021080265/posts/122118104811500702/",
    primaryBtnText: "Open / Focus Actual Facebook Post Window",
    dashboardWindowName: "GlennBotCommentThread_FB",
    dockedWindowName: "GlennBotDockedSocialPost_facebook",
    caption: SHARED_SHOWCASE_CAPTION_TEXT,
  },
  instagram: {
    key: "instagram",
    platformLabel: "Instagram",
    badgeText: "GlennBot Automations — Instagram",
    badgeClass: "is-instagram",
    iconClass: "fab fa-instagram",
    postTypeLabel: "Image Post • Live Gemini AI (@glennard.tasico.va)",
    recordId: "post_ext_b10078462e",
    commentId: "18198560143393683",
    proxyDashboardUrl:
      "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_b10078462e&comment_id=18198560143393683",
    upstreamDashboardUrl:
      `${GLENNBOT_BASE_URL}/?popout_mode=comment_thread&record_id=post_ext_b10078462e&comment_id=18198560143393683`,
    actualPostUrl: "https://www.instagram.com/p/DfkfvyEvx3b/",
    primaryBtnText: "Open / Focus Actual Instagram Post Window",
    dashboardWindowName: "GlennBotCommentThread_IG",
    dockedWindowName: "GlennBotDockedSocialPost_instagram",
    caption: SHARED_SHOWCASE_CAPTION_TEXT,
  },
  tiktok: {
    key: "tiktok",
    platformLabel: "TikTok",
    badgeText: "GlennBot Automations — TikTok (@glennbot.automation)",
    badgeClass: "is-tiktok",
    iconClass: "fab fa-tiktok",
    postTypeLabel: "Photo Post • Live Gemini AI (@glennbot.automation)",
    recordId: "post_ext_19fdfb7f26",
    commentId: "7706797468532458260",
    proxyDashboardUrl:
      "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_19fdfb7f26&comment_id=7706797468532458260",
    upstreamDashboardUrl:
      `${GLENNBOT_BASE_URL}/?popout_mode=comment_thread&record_id=post_ext_19fdfb7f26&comment_id=7706797468532458260`,
    actualPostUrl: "https://www.tiktok.com/@glennbot.automation/photo/7706791793546906901",
    primaryBtnText: "Open / Focus Actual TikTok Post Window",
    dashboardWindowName: "GlennBotCommentThread_TT",
    dockedWindowName: "GlennBotDockedSocialPost_tiktok",
    caption: SHARED_SHOWCASE_CAPTION_TEXT,
  },
};
window.COMMENT_SPLIT_PLATFORMS = COMMENT_SPLIT_PLATFORMS;

let activeCommentSplitPlatform = "facebook";
let activeDockedSocialPopupRef = null;

function computeRightDockedPopupFeatures(platform) {
  const availW = window.screen?.availWidth || window.innerWidth || 1440;
  const availH = window.screen?.availHeight || window.innerHeight || 900;
  const screenLeft = window.screenLeft !== undefined ? window.screenLeft : window.screenX || 0;
  const screenTop = window.screenTop !== undefined ? window.screenTop : window.screenY || 0;
  const platKey = String(platform || activeCommentSplitPlatform || "facebook")
    .trim()
    .toLowerCase();
  const isInstagram = platKey === "instagram";

  // Instagram Web switches to its compact 2-column side-by-side desktop layout at >= 736px width.
  // Capping Instagram's popup to 760px-820px (~43% of a 1920px screen) keeps the comment box visible
  // on the right while preserving the full 57%-58% left side (~1,090px) for the Live GlennBot Dashboard.
  const minW = isInstagram ? (availW < 1400 ? 760 : 780) : 500;
  const maxW = isInstagram
    ? Math.min(availW - 24, availW < 1600 ? 800 : 820)
    : availW - 24;
  const widthRatio = isInstagram ? 0.43 : 0.42;
  const heightRatio = isInstagram ? 0.92 : 0.86;
  const rightMargin = isInstagram ? 8 : 20;

  const popupWidth = Math.min(maxW, Math.max(minW, Math.round(availW * widthRatio)));
  const popupHeight = Math.min(availH - 16, Math.max(680, Math.round(availH * heightRatio)));
  const popupLeft = Math.max(screenLeft, Math.round(screenLeft + availW - popupWidth - rightMargin));
  const popupTop = Math.max(screenTop, Math.round(screenTop + (availH - popupHeight) / 2));
  const features = `width=${popupWidth},height=${popupHeight},left=${popupLeft},top=${popupTop},menubar=no,toolbar=no,location=yes,status=no,resizable=yes,scrollbars=yes`;
  return {
    popupWidth,
    popupHeight,
    popupLeft,
    popupTop,
    features,
  };
}
window.computeRightDockedPopupFeatures = computeRightDockedPopupFeatures;

function openDockedSocialPostPopup(platform) {
  const platKey =
    platform && COMMENT_SPLIT_PLATFORMS[String(platform).toLowerCase()]
      ? String(platform).toLowerCase()
      : activeCommentSplitPlatform;
  const cfg = COMMENT_SPLIT_PLATFORMS[platKey] || COMMENT_SPLIT_PLATFORMS.facebook;
  const { popupWidth, popupHeight, popupLeft, popupTop, features } =
    computeRightDockedPopupFeatures(platKey);
  const win = window.open(cfg.actualPostUrl, cfg.dockedWindowName, features);
  if (win) {
    activeDockedSocialPopupRef = win;
    try {
      win.resizeTo(popupWidth, popupHeight);
      win.moveTo(popupLeft, popupTop);
    } catch (_) {
      // Cross-origin windows ignore resizeTo after navigation; initial features apply on creation
    }
    win.focus();
  }
  return win;
}
window.openDockedSocialPostPopup = openDockedSocialPostPopup;

function updateCommentSplitWorkspaceDOM(platform, reloadIframe = true) {
  const platKey =
    platform && COMMENT_SPLIT_PLATFORMS[String(platform).toLowerCase()]
      ? String(platform).toLowerCase()
      : "facebook";
  activeCommentSplitPlatform = platKey;
  const cfg = COMMENT_SPLIT_PLATFORMS[platKey];
  const ts = Date.now();

  const fbBtn = document.getElementById("gb-split-toggle-facebook");
  const igBtn = document.getElementById("gb-split-toggle-instagram");
  const ttBtn = document.getElementById("gb-split-toggle-tiktok");
  if (fbBtn) fbBtn.classList.toggle("is-active", platKey === "facebook");
  if (igBtn) igBtn.classList.toggle("is-active", platKey === "instagram");
  if (ttBtn) ttBtn.classList.toggle("is-active", platKey === "tiktok");

  const splitGrid = document.querySelector(".gb-split-workspace-grid");
  if (splitGrid) {
    splitGrid.classList.toggle("is-instagram-layout", platKey === "instagram");
  }

  const iframe = document.getElementById("gb-comment-split-iframe");
  if (iframe && reloadIframe) {
    iframe.setAttribute("data-upstream-url", `${cfg.upstreamDashboardUrl}&_ts=${ts}`);
    iframe.setAttribute("data-platform", platKey);
    iframe.src = `${cfg.proxyDashboardUrl}&_ts=${ts}`;
  }

  const badgeEl = document.getElementById("gb-split-platform-badge");
  const badgeIconEl = document.getElementById("gb-split-platform-badge-icon");
  const badgeTextEl = document.getElementById("gb-split-platform-badge-text");
  if (badgeEl) {
    badgeEl.classList.remove("is-facebook", "is-instagram", "is-tiktok");
    badgeEl.classList.add(cfg.badgeClass);
  }
  if (badgeIconEl) badgeIconEl.className = cfg.iconClass;
  if (badgeTextEl) badgeTextEl.textContent = cfg.badgeText;

  const postTypeTag = document.getElementById("gb-split-post-type-tag");
  if (postTypeTag) postTypeTag.textContent = cfg.postTypeLabel;

  const captionTextEl = document.getElementById("gb-split-caption-text");
  if (captionTextEl) captionTextEl.textContent = `"${cfg.caption}"`;

  const actualLinkEl = document.getElementById("gb-split-actual-post-link");
  if (actualLinkEl) {
    actualLinkEl.href = cfg.actualPostUrl;
    actualLinkEl.textContent = cfg.actualPostUrl;
  }

  const stepPlatNameEl = document.getElementById("gb-split-step-platform-name");
  if (stepPlatNameEl) stepPlatNameEl.textContent = cfg.platformLabel;

  const primaryBtnIcon = document.getElementById("gb-split-primary-btn-icon");
  const primaryBtnText = document.getElementById("gb-split-primary-btn-text");
  if (primaryBtnIcon) primaryBtnIcon.className = cfg.iconClass;
  if (primaryBtnText) primaryBtnText.textContent = cfg.primaryBtnText;
}

function openCommentSplitWorkspace(platform = "facebook", autoOpenDocked = true) {
  const platKey =
    platform && COMMENT_SPLIT_PLATFORMS[String(platform).toLowerCase()]
      ? String(platform).toLowerCase()
      : "facebook";
  closeCommentPlatformChooser();

  // Open the right-docked actual social post window immediately on the user's click gesture
  if (autoOpenDocked) {
    openDockedSocialPostPopup(platKey);
  }

  const modal = document.getElementById("gb-comment-split-workspace-modal");
  if (!modal) {
    const cfg = COMMENT_SPLIT_PLATFORMS[platKey] || COMMENT_SPLIT_PLATFORMS.facebook;
    return openGlennBotCustomPopup(cfg.proxyDashboardUrl, cfg.dashboardWindowName, 1100, 860);
  }

  updateCommentSplitWorkspaceDOM(platKey, true);
  modal.hidden = false;
  document.body.style.overflow = "hidden";

  if (!modal.dataset.boundSplitListeners) {
    modal.dataset.boundSplitListeners = "true";
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeCommentSplitWorkspace();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        e.stopPropagation();
        closeCommentSplitWorkspace();
      }
    });
  }
}
window.openCommentSplitWorkspace = openCommentSplitWorkspace;

function switchCommentSplitPlatform(platform = "facebook", autoOpenDocked = true) {
  const platKey =
    platform && COMMENT_SPLIT_PLATFORMS[String(platform).toLowerCase()]
      ? String(platform).toLowerCase()
      : "facebook";
  if (autoOpenDocked) {
    openDockedSocialPostPopup(platKey);
  }
  updateCommentSplitWorkspaceDOM(platKey, true);
}
window.switchCommentSplitPlatform = switchCommentSplitPlatform;

function refreshCommentSplitIframe() {
  const cfg =
    COMMENT_SPLIT_PLATFORMS[activeCommentSplitPlatform] ||
    COMMENT_SPLIT_PLATFORMS.facebook;
  const iframe = document.getElementById("gb-comment-split-iframe");
  const icon = document.getElementById("gb-split-refresh-icon");
  const ts = Date.now();
  if (icon) {
    icon.classList.add("fa-spin");
    window.setTimeout(() => icon.classList.remove("fa-spin"), 700);
  }
  if (iframe) {
    iframe.setAttribute("data-upstream-url", `${cfg.upstreamDashboardUrl}&_ts=${ts}`);
    iframe.src = `${cfg.proxyDashboardUrl}&_ts=${ts}`;
  }
}
window.refreshCommentSplitIframe = refreshCommentSplitIframe;

function openLeftDashboardInSeparateWindow() {
  const cfg =
    COMMENT_SPLIT_PLATFORMS[activeCommentSplitPlatform] ||
    COMMENT_SPLIT_PLATFORMS.facebook;
  return openGlennBotCustomPopup(cfg.proxyDashboardUrl, cfg.dashboardWindowName, 1100, 860);
}
window.openLeftDashboardInSeparateWindow = openLeftDashboardInSeparateWindow;

function closeCommentSplitWorkspace() {
  const modal = document.getElementById("gb-comment-split-workspace-modal");
  if (modal) {
    modal.hidden = true;
    const inspectorModal = document.getElementById("project-inspector-modal");
    if (!inspectorModal || inspectorModal.hidden) {
      document.body.style.overflow = "";
    }
  }
}
window.closeCommentSplitWorkspace = closeCommentSplitWorkspace;

function openCommentPlatformChooser() {
  const chooser = document.getElementById("gb-comment-platform-chooser-modal");
  if (!chooser) {
    return openCommentSplitWorkspace("facebook", true);
  }
  chooser.hidden = false;
  if (!chooser.dataset.boundListeners) {
    chooser.dataset.boundListeners = "true";
    chooser.addEventListener("click", (e) => {
      if (e.target === chooser) closeCommentPlatformChooser();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !chooser.hidden) {
        e.stopPropagation();
        closeCommentPlatformChooser();
      }
    });
  }
}
window.openCommentPlatformChooser = openCommentPlatformChooser;

function closeCommentPlatformChooser() {
  const chooser = document.getElementById("gb-comment-platform-chooser-modal");
  if (chooser) chooser.hidden = true;
}
window.closeCommentPlatformChooser = closeCommentPlatformChooser;

const DM_SPLIT_PLATFORMS = {
  facebook: {
    key: "facebook",
    label: "Facebook Messenger",
    platformLabel: "Facebook",
    pageName: "GlennBot Automations",
    pageHeader: "GlennBot Automations",
    pageSubtitle:
      "Facebook Messenger • 24h Meta Window + Gemini 3.5 Flash Active",
    handle: "GlennBot Automations • Facebook Page",
    accountId: "6af0b109818eb5c88d1e87a6",
    accountName: "GlennBot Automations",
    externalUrl: "https://www.facebook.com/messages/t/1340688402467466",
    externalBtnText: "Open Facebook Messenger ↗",
    placeholder: "Write a message to GlennBot Automations...",
    defaultVisitorName: "Portfolio Client",
    visitorNamePlaceholder: "Your Name (e.g. Alex)",
    newBlankChatLabel: "🔄 New Blank Chat",
    typingIndicatorText:
      "GlennBot Automations is typing via Gemini 3.5 Flash...",
    composerPlaceholder: "Write a message to GlennBot Automations...",
    clientViewPill: "Facebook Messenger (Client View)",
    iconClass: "fab fa-facebook-messenger",
    liveDmPostEndpoint: "/api/messages/portfolio_live_dm",
    upstreamLiveDmPostEndpoint:
      `${GLENNBOT_BASE_URL}/api/messages/portfolio_live_dm`,
    pollIntervalMs: 2500,
    statusBarText:
      "🟢 LIVE MESSENGER SESSION • Synced in Real Time with Your Client Chat",
    refreshBtnLabel: "🔄 Refresh Live Chat",
    baseProxyDashboardUrl:
      "/glennbot-popout?popout_mode=message_thread&platform=facebook&account_id=6af0b109818eb5c88d1e87a6&account_name=GlennBot+Automations",
    baseUpstreamDashboardUrl:
      `${GLENNBOT_BASE_URL}/?popout_mode=message_thread&platform=facebook&account_id=6af0b109818eb5c88d1e87a6&account_name=GlennBot+Automations`,
    directMessengerUrl: "https://www.facebook.com/messages/t/1340688402467466",
    directMessengerWindowName: "GlennBotDirectFacebookMessengerFullView",
    dashboardWindowName: "GlennBotMessageThread_FB",
    quickStarterHints: [
      "Hi GlennBot! What automation services do you offer?",
      "How can your Python & AI workflows help my business save time?",
      "Magkano ang rate mo at paano mag-inquire?",
    ],
  },
  instagram: {
    key: "instagram",
    label: "Instagram Direct",
    platformLabel: "Instagram",
    pageName: "@glennard.tasico.va",
    pageHeader: "@glennard.tasico.va",
    pageSubtitle:
      "Instagram Direct • 24h Meta Window + Gemini 3.5 Flash Active",
    handle: "@glennard.tasico.va • Instagram Direct",
    accountId: "6ad9e9b2e5d470e468e58d87",
    accountName: "@glennard.tasico.va",
    externalUrl: "https://www.instagram.com/direct/t/18131808028702166/",
    externalBtnText: "Open Instagram (@glennard.tasico.va) ↗",
    placeholder: "Message @glennard.tasico.va on Instagram...",
    defaultVisitorName: "Portfolio Client",
    visitorNamePlaceholder: "Your Name (e.g. Alex)",
    newBlankChatLabel: "🔄 New Blank Chat",
    typingIndicatorText:
      "@glennard.tasico.va is typing via Gemini 3.5 Flash...",
    composerPlaceholder: "Message @glennard.tasico.va on Instagram...",
    clientViewPill: "Instagram Direct (Client View)",
    iconClass: "fab fa-instagram",
    liveDmPostEndpoint: "/api/messages/portfolio_live_dm",
    upstreamLiveDmPostEndpoint:
      `${GLENNBOT_BASE_URL}/api/messages/portfolio_live_dm`,
    pollIntervalMs: 2500,
    statusBarText:
      "🟢 LIVE INSTAGRAM DM SESSION • Synced in Real Time with Conversations.xlsx (Sheet2)",
    refreshBtnLabel: "🔄 Refresh Live Chat",
    baseProxyDashboardUrl:
      "/glennbot-popout?popout_mode=message_thread&platform=instagram&account_id=6ad9e9b2e5d470e468e58d87&account_name=%40glennard.tasico.va",
    baseUpstreamDashboardUrl:
      `${GLENNBOT_BASE_URL}/?popout_mode=message_thread&platform=instagram&account_id=6ad9e9b2e5d470e468e58d87&account_name=%40glennard.tasico.va`,
    directMessengerUrl: "https://www.instagram.com/direct/t/18131808028702166/",
    directMessengerWindowName: "GlennBotDirectInstagramDmFullView",
    dashboardWindowName: "GlennBotMessageThread_IG",
    quickStarterHints: [
      "Hi GlennBot! What automation services do you offer?",
      "How can your Python & AI workflows help my business save time?",
      "Magkano ang rate mo at paano mag-inquire?",
    ],
  },
  whatsapp: {
    key: "whatsapp",
    label: "WhatsApp Messenger",
    platformLabel: "WhatsApp",
    pageName: "GlennBot Automations (+63 995 260 1753)",
    pageHeader: "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test",
    pageSubtitle: "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test",
    handle: "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test",
    accountId: "6b2217a2f209312492278d5b",
    accountName: "GlennBot Automations (+63 995 260 1753)",
    externalUrl: "https://wa.me/639952601753",
    externalBtnText: "Open AI Demo WhatsApp (+63 995 260 1753) ↗",
    placeholder: "Test GlennBot Automations (+63 995 260 1753) on WhatsApp...",
    defaultVisitorName: "Portfolio Client",
    visitorNamePlaceholder: "Your Name (e.g. Alex)",
    newBlankChatLabel: "🔄 New Blank Chat",
    typingIndicatorText:
      "GlennBot Automations (+63 995 260 1753) is typing via Gemini 3.5 Flash...",
    composerPlaceholder:
      "Test GlennBot Automations (+63 995 260 1753) on WhatsApp...",
    clientViewPill: "WhatsApp AI Demo (Client View)",
    iconClass: "fab fa-whatsapp",
    liveDmPostEndpoint: "/api/messages/portfolio_live_dm",
    upstreamLiveDmPostEndpoint:
      `${GLENNBOT_BASE_URL}/api/messages/portfolio_live_dm`,
    pollIntervalMs: 2500,
    statusBarText:
      "🟢 LIVE WHATSAPP AI DEMO SESSION (+63 995 260 1753) • GlennBot Automations (Conversations.xlsx Sheet2)",
    refreshBtnLabel: "🔄 Refresh Live Chat",
    baseProxyDashboardUrl:
      "/glennbot-popout?popout_mode=message_thread&platform=whatsapp&account_id=6b2217a2f209312492278d5b&account_name=GlennBot+Automations+%28%2B63+995+260+1753%29",
    baseUpstreamDashboardUrl:
      `${GLENNBOT_BASE_URL}/?popout_mode=message_thread&platform=whatsapp&account_id=6b2217a2f209312492278d5b&account_name=GlennBot+Automations+%28%2B63+995+260+1753%29`,
    directMessengerUrl: "https://wa.me/639952601753",
    directMessengerWindowName: "GlennBotDirectWhatsAppDmFullView",
    dashboardWindowName: "GlennBotMessageThread_WA",
    quickStarterHints: [
      "Hi Glennard! Can you build webhooks & automations?",
      "Magkano po magpagawa ng web app at AI chatbot?",
      "I'd like to discuss an Automation project",
    ],
  },
};
window.DM_SPLIT_PLATFORMS = DM_SPLIT_PLATFORMS;

const DIRECT_SOCIAL_DM_URLS = {
  facebook: "https://www.facebook.com/messages/t/1340688402467466",
  instagram: "https://www.instagram.com/direct/t/18131808028702166/",
  whatsapp: "https://wa.me/639952601753",
};
window.DIRECT_SOCIAL_DM_URLS = DIRECT_SOCIAL_DM_URLS;

let directSocialDmWinRefs = {
  facebook: null,
  instagram: null,
  whatsapp: null,
};

function openMaximizedDirectSocialDm(platform = "facebook", customUrl = null) {
  const rawPlat = String(platform || "facebook").toLowerCase();
  const platKey =
    rawPlat === "instagram"
      ? "instagram"
      : rawPlat === "whatsapp"
      ? "whatsapp"
      : "facebook";
  const targetUrl =
    typeof customUrl === "string" && customUrl.trim()
      ? customUrl.trim()
      : DIRECT_SOCIAL_DM_URLS[platKey];
  const winName =
    platKey === "instagram"
      ? "GlennBotDirectInstagramDmFullView"
      : platKey === "whatsapp"
      ? "GlennBotDirectWhatsAppDmFullView"
      : "GlennBotDirectFacebookMessengerFullView";

  const availW =
    window.screen && window.screen.availWidth
      ? window.screen.availWidth
      : window.innerWidth || 1920;
  const availH =
    window.screen && window.screen.availHeight
      ? window.screen.availHeight
      : window.innerHeight || 1080;
  const features = [
    `width=${availW}`,
    `height=${availH}`,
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

  const existingWin = directSocialDmWinRefs[platKey];
  if (existingWin && !existingWin.closed) {
    try {
      existingWin.location.href = targetUrl;
      existingWin.moveTo(0, 0);
      existingWin.resizeTo(availW, availH);
      existingWin.focus();
      return existingWin;
    } catch (_) {}
  }

  const win = window.open(targetUrl, winName, features);
  directSocialDmWinRefs[platKey] = win;

  if (win) {
    try {
      win.moveTo(0, 0);
      win.resizeTo(availW, availH);
      win.focus();
    } catch (_) {}
  } else {
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  }
  return win;
}
window.openMaximizedDirectSocialDm = openMaximizedDirectSocialDm;
window.openMaximizedFacebookMessengerDirect = () =>
  openMaximizedDirectSocialDm("facebook");
window.openMaximizedInstagramDirect = () =>
  openMaximizedDirectSocialDm("instagram");
window.openMaximizedWhatsAppDirect = () =>
  openMaximizedDirectSocialDm("whatsapp");

let activeDmSplitPlatform = "facebook";
let activeDmSessionConvId = "";
let activeDmClientConvId = "";
let activeDmSessionConvKey = "";
let activeDmAccountId = "6af0b109818eb5c88d1e87a6";
let dmClientMessages = [];
let activeDmClientMessages = [];
let dmClientWaitingForAi = false;
let dmClientAwaitingAiReply = false;
let dmClientPollTimer = null;
let dmClientSendingInFlight = false;

function generateNewDmSessionIds(
  accountId = "6af0b109818eb5c88d1e87a6",
  platform = activeDmSplitPlatform
) {
  const cleanPlat = String(platform || "facebook").toLowerCase();
  const prefix =
    cleanPlat === "whatsapp"
      ? "wa_live_dm"
      : cleanPlat === "instagram"
      ? "ig_live"
      : "fb_live";
  const sessionConvId = `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
  const cleanAccId =
    cleanPlat === "whatsapp"
      ? String(accountId || "").trim()
      : String(accountId || "6af0b109818eb5c88d1e87a6").trim();
  const sessionConvKey = cleanAccId ? `${cleanAccId}_${sessionConvId}` : sessionConvId;
  return {
    sessionConvId,
    accountId: cleanAccId,
    sessionConvKey,
  };
}
window.generateNewDmSessionIds = generateNewDmSessionIds;

window.getActiveDmSessionConvId = function () {
  return activeDmSessionConvId;
};
window.getActiveDmSessionConvKey = function () {
  return activeDmSessionConvKey;
};

function escapeDmHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDmBubbleTime(tsValue) {
  if (!tsValue) return "Just now";
  try {
    const dt = new Date(tsValue);
    if (Number.isNaN(dt.getTime())) return String(tsValue);
    return dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch (_) {
    return "Just now";
  }
}

function setDmTypingIndicatorVisible(isVisible) {
  const nextState = Boolean(isVisible);
  dmClientWaitingForAi = nextState;
  dmClientAwaitingAiReply = nextState;
  const typingEl = document.getElementById("gb-dm-typing-indicator");
  if (typingEl) {
    typingEl.hidden = !nextState;
  }
  if (nextState) {
    scrollDmClientChatToBottom();
  }
}

function scrollDmClientChatToBottom() {
  const scrollEl = document.getElementById("gb-dm-client-chat-scroll");
  if (!scrollEl) return;
  scrollEl.scrollTop = scrollEl.scrollHeight;
}

function hasOwnReplyAfterLastUserMessage(messagesList) {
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

function renderDmClientBubbles(messagesList = dmClientMessages, showTyping) {
  if (typeof showTyping === "boolean") {
    setDmTypingIndicatorVisible(showTyping);
  }
  const listEl = document.getElementById("gb-dm-client-messages-list");
  if (!listEl) return;
  const items = Array.isArray(messagesList) ? messagesList : [];
  if (!items.length) {
    listEl.innerHTML = "";
    return;
  }

  const cfg =
    DM_SPLIT_PLATFORMS[activeDmSplitPlatform] || DM_SPLIT_PLATFORMS.facebook;
  const visitorInput = document.getElementById("gb-dm-visitor-name-input");
  const fallbackVisitorName =
    (visitorInput && visitorInput.value ? visitorInput.value.trim() : "") ||
    "Portfolio Client";

  const html = items
    .map((m) => {
      const isGlennBotReply = Boolean(m && m.is_own);
      const rawText = String((m && (m.message || m.text || m.content)) || "").trim();
      if (!rawText) return "";
      const timeLabel = formatDmBubbleTime(m.timestamp || m.created_at);
      if (isGlennBotReply) {
        return `
          <div class="gb-dm-msg-row is-glennbot" data-msg-id="${escapeDmHtml(m.id || m.message_id || "")}">
            <div class="gb-dm-msg-avatar">
              <i class="fas fa-robot" aria-hidden="true"></i>
            </div>
            <div class="gb-dm-msg-content">
              <div class="gb-dm-msg-meta">
                <span class="gb-dm-msg-author-badge">${escapeDmHtml(cfg.accountName || "GlennBot Automations")}</span>
                <span class="gb-dm-msg-ai-tag">Gemini 3.5 Flash</span>
                <span class="gb-dm-msg-time">${escapeDmHtml(timeLabel)}</span>
              </div>
              <div class="gb-dm-bubble is-glennbot">${escapeDmHtml(rawText).replace(/\n/g, "<br>")}</div>
            </div>
          </div>
        `;
      }

      const clientName =
        String(m.sender_name || m.participant_name || fallbackVisitorName).trim() ||
        "Portfolio Client";
      return `
        <div class="gb-dm-msg-row is-client" data-msg-id="${escapeDmHtml(m.id || m.message_id || "")}">
          <div class="gb-dm-msg-content is-client">
            <div class="gb-dm-msg-meta is-client">
              <span class="gb-dm-msg-client-name">${escapeDmHtml(clientName)}</span>
              <span class="gb-dm-msg-time">${escapeDmHtml(timeLabel)}</span>
            </div>
            <div class="gb-dm-bubble is-client">${escapeDmHtml(rawText).replace(/\n/g, "<br>")}</div>
          </div>
        </div>
      `;
    })
    .join("");

  listEl.innerHTML = html;
}
function renderDmClientMessages(messagesList = dmClientMessages, showTyping) {
  return renderDmClientBubbles(messagesList, showTyping);
}
window.renderDmClientBubbles = renderDmClientBubbles;
window.renderDmClientMessages = renderDmClientMessages;

function notifyRightDashboardIframeLiveDmUpdate() {
  const cfg =
    DM_SPLIT_PLATFORMS[activeDmSplitPlatform] || DM_SPLIT_PLATFORMS.facebook;
  const iframe = document.getElementById("gb-dm-split-iframe");
  if (iframe && iframe.contentWindow) {
    try {
      iframe.contentWindow.postMessage(
        {
          type: "gb_live_dm_updated",
          conv_id: activeDmSessionConvId,
          conv_key: activeDmSessionConvKey,
          account_id: cfg.accountId,
          platform: cfg.key,
        },
        "*"
      );
    } catch (_) {}
  }
}

function applyServerThreadMessages(serverMessages) {
  if (!Array.isArray(serverMessages)) return;
  const previousCount = dmClientMessages.length;
  const prevOwnCount = dmClientMessages.filter((m) => m && m.is_own).length;

  if (serverMessages.length === 0 && dmClientMessages.length > 0 && dmClientWaitingForAi) {
    // Keep optimistic client bubble visible while waiting for the server write to settle
    return;
  }

  const cfg =
    DM_SPLIT_PLATFORMS[activeDmSplitPlatform] || DM_SPLIT_PLATFORMS.facebook;
  const normalizedList = serverMessages.map((m, idx) => ({
    id: m.id || m.message_id || `srv_${idx}`,
    is_own: Boolean(m.is_own),
    sender_name:
      m.sender_name ||
      (m.is_own ? cfg.accountName || "GlennBot Automations" : "Portfolio Client"),
    message: String(m.message || m.text || m.content || ""),
    timestamp: m.timestamp || m.created_at || new Date().toISOString(),
  }));

  const dedupedList = [];
  const seenIds = new Set();
  for (const item of normalizedList) {
    const cleanText = String(item.message || "").trim();
    if (!cleanText) continue;
    const msgId = String(item.id || "").trim();
    if (msgId && !msgId.startsWith("srv_") && seenIds.has(msgId)) continue;
    if (dedupedList.length > 0) {
      const prev = dedupedList[dedupedList.length - 1];
      const prevText = String(prev.message || "").trim();
      if (!item.is_own && !prev.is_own && prevText.toLowerCase() === cleanText.toLowerCase()) {
        continue;
      }
      if (item.is_own && prev.is_own) {
        const isGenericFallback = (txt) =>
          txt.includes(
            "I'm GlennBot (powered by Gemini 3.5 Flash & synced with Conversations.xlsx Sheet2 + Script.xlsx)."
          );
        if (isGenericFallback(prevText) && !isGenericFallback(cleanText)) {
          dedupedList[dedupedList.length - 1] = item;
          if (msgId) seenIds.add(msgId);
        }
        continue;
      }
    }
    if (msgId) seenIds.add(msgId);
    dedupedList.push(item);
  }

  dmClientMessages = dedupedList;
  activeDmClientMessages = dmClientMessages;

  const newOwnCount = dmClientMessages.filter((m) => m && m.is_own).length;
  const lastMsg = dmClientMessages[dmClientMessages.length - 1];
  const ownReplyArrived =
    newOwnCount > prevOwnCount ||
    Boolean(lastMsg && lastMsg.is_own) ||
    hasOwnReplyAfterLastUserMessage(dmClientMessages);

  if (ownReplyArrived) {
    dmClientAwaitingAiReply = false;
    dmClientWaitingForAi = false;
    renderDmClientBubbles(activeDmClientMessages, false);
    scrollDmClientChatToBottom();
    notifyRightDashboardIframeLiveDmUpdate();
    return;
  }

  renderDmClientBubbles(activeDmClientMessages);

  if (dmClientMessages.length !== previousCount) {
    scrollDmClientChatToBottom();
    notifyRightDashboardIframeLiveDmUpdate();
  }
}

async function pollDmClientThread() {
  const modal = document.getElementById("gb-dm-split-workspace-modal");
  if (!modal || modal.hidden || !activeDmSessionConvId) return;

  const cfg = DM_SPLIT_PLATFORMS[activeDmSplitPlatform] || DM_SPLIT_PLATFORMS.facebook;
  activeDmClientConvId = activeDmSessionConvId;
  activeDmAccountId =
    cfg.key === "whatsapp"
      ? String(activeDmAccountId || "").trim()
      : activeDmAccountId || cfg.accountId || "";
  const pollUrl = `/api/messages/${encodeURIComponent(activeDmClientConvId)}/thread?account_id=${encodeURIComponent(activeDmAccountId)}&platform=${encodeURIComponent(cfg.key)}&force=false&_ts=${Date.now()}`;

  try {
    const res = await fetch(pollUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data && Array.isArray(data.messages)) {
      applyServerThreadMessages(data.messages);
    }
  } catch (_) {}
}
window.pollDmClientThread = pollDmClientThread;

function startDmClientPolling() {
  stopDmClientPolling();
  const cfg = DM_SPLIT_PLATFORMS[activeDmSplitPlatform] || DM_SPLIT_PLATFORMS.facebook;
  dmClientPollTimer = window.setInterval(() => {
    pollDmClientThread();
  }, cfg.pollIntervalMs || 2500);
}

function stopDmClientPolling() {
  if (dmClientPollTimer) {
    window.clearInterval(dmClientPollTimer);
    dmClientPollTimer = null;
  }
}

async function sendPortfolioLiveDmMessage(rawText) {
  const messageText = String(rawText || "").trim();
  if (!messageText || dmClientSendingInFlight) return;

  const cfg = DM_SPLIT_PLATFORMS[activeDmSplitPlatform] || DM_SPLIT_PLATFORMS.facebook;
  if (!activeDmSessionConvId) {
    const generated = generateNewDmSessionIds(cfg.accountId, cfg.key);
    activeDmSessionConvId = generated.sessionConvId;
    activeDmClientConvId = generated.sessionConvId;
    activeDmSessionConvKey = generated.sessionConvKey;
    activeDmAccountId = generated.accountId;
  } else {
    activeDmClientConvId = activeDmSessionConvId;
    activeDmAccountId = cfg.accountId;
  }

  const visitorInput = document.getElementById("gb-dm-visitor-name-input");
  const visitorName =
    (visitorInput && visitorInput.value ? visitorInput.value.trim() : "") ||
    cfg.defaultVisitorName ||
    "Portfolio Client";

  const msgInput = document.getElementById("gb-dm-client-message-input");
  if (msgInput && msgInput.value.trim() === messageText) {
    msgInput.value = "";
  }

  // 1. Optimistically append the visitor's message bubble to the Left Panel chat area and show typing indicator
  const optimisticMsg = {
    id: `opt_${Date.now()}`,
    is_own: false,
    sender_name: visitorName,
    message: messageText,
    timestamp: new Date().toISOString(),
  };
  dmClientMessages = [...dmClientMessages, optimisticMsg];
  activeDmClientMessages = dmClientMessages;
  dmClientAwaitingAiReply = true;
  renderDmClientBubbles(activeDmClientMessages, true);
  scrollDmClientChatToBottom();

  const sendBtn = document.getElementById("gb-dm-client-send-btn");
  dmClientSendingInFlight = true;
  if (sendBtn) sendBtn.disabled = true;

  const payload = {
    conversation_id: activeDmSessionConvId,
    account_id: cfg.accountId || (cfg.key === "whatsapp" ? "6b2217a2f209312492278d5b" : ""),
    account_name: cfg.accountName,
    platform: cfg.key || "facebook",
    participant_name: visitorName || "Portfolio Client",
    message: messageText,
  };

  try {
    const res = await fetch(cfg.liveDmPostEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      const boundAccId = String(
        (data && (data.account_id || (data.conversation && data.conversation.account_id))) || ""
      ).trim();
      if (boundAccId) {
        activeDmAccountId = boundAccId;
      }
      if (data && Array.isArray(data.messages)) {
        applyServerThreadMessages(data.messages);
        if (hasOwnReplyAfterLastUserMessage(data.messages)) {
          dmClientAwaitingAiReply = false;
          renderDmClientBubbles(activeDmClientMessages, false);
        }
      } else {
        await pollDmClientThread();
      }
      notifyRightDashboardIframeLiveDmUpdate();
    } else {
      await pollDmClientThread();
    }
  } catch (_) {
    await pollDmClientThread();
  } finally {
    dmClientSendingInFlight = false;
    if (sendBtn) sendBtn.disabled = false;
  }
}
window.sendPortfolioLiveDmMessage = sendPortfolioLiveDmMessage;
window.sendLiveClientDmMessage = sendPortfolioLiveDmMessage;

function submitDmClientComposer() {
  const msgInput = document.getElementById("gb-dm-client-message-input");
  if (!msgInput) return;
  const text = String(msgInput.value || "").trim();
  if (!text) return;
  msgInput.value = "";
  sendPortfolioLiveDmMessage(text);
}
window.submitDmClientComposer = submitDmClientComposer;

function updateDmSplitWorkspaceDOM(
  platform = "facebook",
  reloadIframe = true,
  generateFreshSession = true
) {
  const platKey =
    platform && DM_SPLIT_PLATFORMS[String(platform).toLowerCase()]
      ? String(platform).toLowerCase()
      : "facebook";
  activeDmSplitPlatform = platKey;
  const cfg = DM_SPLIT_PLATFORMS[platKey] || DM_SPLIT_PLATFORMS.facebook;

  if (generateFreshSession || !activeDmSessionConvId) {
    const generated = generateNewDmSessionIds(cfg.accountId, platKey);
    activeDmSessionConvId = generated.sessionConvId;
    activeDmClientConvId = generated.sessionConvId;
    activeDmSessionConvKey = generated.sessionConvKey;
    activeDmAccountId = generated.accountId;
    dmClientMessages = [];
    activeDmClientMessages = [];
    dmClientAwaitingAiReply = false;
    renderDmClientBubbles([], false);
  }

  const fbBtn = document.getElementById("gb-dm-split-toggle-facebook");
  if (fbBtn) fbBtn.classList.toggle("is-active", platKey === "facebook");
  const igBtn = document.getElementById("gb-dm-split-tab-instagram");
  if (igBtn) igBtn.classList.toggle("is-active", platKey === "instagram");
  const waBtn = document.getElementById("gb-dm-split-tab-whatsapp");
  if (waBtn) waBtn.classList.toggle("is-active", platKey === "whatsapp");

  const pageTitleEl = document.getElementById("gb-dm-page-title");
  if (pageTitleEl) pageTitleEl.textContent = cfg.pageHeader;

  const pageSubtitleEl = document.getElementById("gb-dm-page-subtitle");
  if (pageSubtitleEl) pageSubtitleEl.textContent = cfg.pageSubtitle;

  const clientViewPillEl = document.querySelector(".gb-dm-client-view-pill");
  if (clientViewPillEl && cfg.clientViewPill) {
    clientViewPillEl.textContent = cfg.clientViewPill;
  }

  const msgInputEl = document.getElementById("gb-dm-client-message-input");
  if (msgInputEl) {
    msgInputEl.placeholder =
      cfg.placeholder || cfg.composerPlaceholder || "Write a message to GlennBot Automations...";
  }

  const typingTextEl = document.getElementById("gb-dm-typing-text");
  if (typingTextEl && cfg.typingIndicatorText) {
    typingTextEl.textContent = cfg.typingIndicatorText;
  }

  const pillsListEl = document.getElementById("gb-dm-starter-pills-list");
  if (pillsListEl && Array.isArray(cfg.quickStarterHints)) {
    const icons = ["💬", "⚡", "💼"];
    pillsListEl.innerHTML = cfg.quickStarterHints
      .map(
        (hint, idx) => `
          <button
            type="button"
            class="gb-dm-starter-pill"
            data-hint-text="${escapeDmHtml(hint)}"
            onclick="sendPortfolioLiveDmMessage(this.getAttribute('data-hint-text'));"
          >
            <span class="gb-dm-starter-pill-icon">${icons[idx % icons.length]}</span>
            <span class="gb-dm-starter-pill-text">"${escapeDmHtml(hint)}"</span>
            <span class="gb-dm-starter-pill-send">Send &rarr;</span>
          </button>
        `
      )
      .join("");
  }

  const statusTextEl = document.getElementById("gb-dm-live-status-text");
  if (statusTextEl) statusTextEl.textContent = cfg.statusBarText;

  const sessionBadgeEl = document.getElementById("gb-dm-session-id-badge");
  if (sessionBadgeEl) sessionBadgeEl.textContent = activeDmSessionConvId;

  const clientCard = document.getElementById("gb-dm-messenger-client-card");
  if (clientCard) {
    clientCard.setAttribute("data-session-conv-id", activeDmSessionConvId);
    clientCard.setAttribute("data-session-conv-key", activeDmSessionConvKey);
    clientCard.setAttribute("data-platform", platKey);
    clientCard.setAttribute(
      "data-thread-poll-url",
      `${GLENNBOT_BASE_URL}/api/messages/${encodeURIComponent(activeDmSessionConvId)}/thread?account_id=${encodeURIComponent(cfg.accountId)}&force=false`
    );
  }

  const iframe = document.getElementById("gb-dm-split-iframe");
  if (iframe && reloadIframe) {
    const queryTail = `&conv_key=${encodeURIComponent(activeDmSessionConvKey)}&conv_id=${encodeURIComponent(activeDmSessionConvId)}`;
    const upstreamUrl = `${cfg.baseUpstreamDashboardUrl}${queryTail}`;
    const proxyUrl = `${cfg.baseProxyDashboardUrl}${queryTail}`;
    iframe.setAttribute("data-upstream-url", upstreamUrl);
    iframe.setAttribute("data-session-conv-id", activeDmSessionConvId);
    iframe.setAttribute("data-session-conv-key", activeDmSessionConvKey);
    iframe.setAttribute("data-platform", platKey);
    iframe.src = proxyUrl;
  }
}

function startNewBlankDmSession() {
  updateDmSplitWorkspaceDOM(activeDmSplitPlatform, true, true);
  startDmClientPolling();
}
window.startNewBlankDmSession = startNewBlankDmSession;
window.resetDmBlankSession = startNewBlankDmSession;

function openDmSplitWorkspace(platform = "facebook") {
  const platKey =
    platform && DM_SPLIT_PLATFORMS[String(platform).toLowerCase()]
      ? String(platform).toLowerCase()
      : "facebook";
  closeDmPlatformChooser();
  closeWhatsAppInteractiveDmPopup();

  const modal = document.getElementById("gb-dm-split-workspace-modal");
  if (!modal) {
    const cfg = DM_SPLIT_PLATFORMS[platKey] || DM_SPLIT_PLATFORMS.facebook;
    const generated = generateNewDmSessionIds(cfg.accountId, platKey);
    activeDmSessionConvId = generated.sessionConvId;
    activeDmSessionConvKey = generated.sessionConvKey;
    return openGlennBotCustomPopup(
      `${cfg.baseProxyDashboardUrl}&conv_key=${encodeURIComponent(activeDmSessionConvKey)}&conv_id=${encodeURIComponent(activeDmSessionConvId)}`,
      cfg.dashboardWindowName,
      1100,
      860
    );
  }

  updateDmSplitWorkspaceDOM(platKey, true, true);
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  startDmClientPolling();

  if (!modal.dataset.boundDmSplitListeners) {
    modal.dataset.boundDmSplitListeners = "true";
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeDmSplitWorkspace();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        e.stopPropagation();
        closeDmSplitWorkspace();
      }
    });
  }
}
window.openDmSplitWorkspace = openDmSplitWorkspace;

function switchDmSplitPlatform(platform = "facebook") {
  const platKey =
    platform && DM_SPLIT_PLATFORMS[String(platform).toLowerCase()]
      ? String(platform).toLowerCase()
      : "facebook";
  updateDmSplitWorkspaceDOM(platKey, true, true);
  startDmClientPolling();
}
window.switchDmSplitPlatform = switchDmSplitPlatform;

function refreshDmSplitIframe() {
  const cfg = DM_SPLIT_PLATFORMS[activeDmSplitPlatform] || DM_SPLIT_PLATFORMS.facebook;
  const iframe = document.getElementById("gb-dm-split-iframe");
  const btn = document.getElementById("gb-dm-refresh-live-chat-btn");
  if (!activeDmSessionConvId) {
    const generated = generateNewDmSessionIds(cfg.accountId, cfg.key);
    activeDmSessionConvId = generated.sessionConvId;
    activeDmSessionConvKey = generated.sessionConvKey;
  }
  const refreshTs = Date.now();
  if (btn) {
    btn.classList.add("is-refreshing");
    window.setTimeout(() => btn.classList.remove("is-refreshing"), 700);
  }
  if (iframe) {
    const queryTail = `&conv_key=${encodeURIComponent(activeDmSessionConvKey)}&conv_id=${encodeURIComponent(activeDmSessionConvId)}&_refresh=${refreshTs}`;
    iframe.setAttribute(
      "data-upstream-url",
      `${cfg.baseUpstreamDashboardUrl}${queryTail}`
    );
    iframe.setAttribute("data-session-conv-id", activeDmSessionConvId);
    iframe.setAttribute("data-session-conv-key", activeDmSessionConvKey);
    iframe.src = `${cfg.baseProxyDashboardUrl}${queryTail}`;
  }
  pollDmClientThread();
}
window.refreshDmSplitIframe = refreshDmSplitIframe;

function closeDmSplitWorkspace() {
  stopDmClientPolling();
  const modal = document.getElementById("gb-dm-split-workspace-modal");
  if (modal) {
    modal.hidden = true;
    const inspectorModal = document.getElementById("project-inspector-modal");
    if (!inspectorModal || inspectorModal.hidden) {
      document.body.style.overflow = "";
    }
  }
}
window.closeDmSplitWorkspace = closeDmSplitWorkspace;

function openDmPlatformChooser() {
  const chooser = document.getElementById("gb-dm-platform-chooser-modal");
  if (!chooser) {
    return openDmSplitWorkspace("facebook");
  }
  chooser.hidden = false;
  if (!chooser.dataset.boundDmListeners) {
    chooser.dataset.boundDmListeners = "true";
    chooser.addEventListener("click", (e) => {
      if (e.target === chooser) closeDmPlatformChooser();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !chooser.hidden) {
        e.stopPropagation();
        closeDmPlatformChooser();
      }
    });
  }
}
window.openDmPlatformChooser = openDmPlatformChooser;

function closeDmPlatformChooser() {
  const chooser = document.getElementById("gb-dm-platform-chooser-modal");
  if (chooser) chooser.hidden = true;
}
window.closeDmPlatformChooser = closeDmPlatformChooser;

function openWhatsAppInteractiveDmPopup() {
  closeDmPlatformChooser();
  const waModal = document.getElementById("gb-whatsapp-direct-modal");
  if (!waModal) {
    return openMaximizedDirectSocialDm("whatsapp");
  }
  waModal.hidden = false;
  const inputEl = document.getElementById("gb-wa-popup-message-input");
  if (inputEl && !inputEl.value.trim()) {
    inputEl.value = "Hi Glennard! Can you build webhooks & automations?";
  }
  if (!waModal.dataset.boundWaListeners) {
    waModal.dataset.boundWaListeners = "true";
    waModal.addEventListener("click", (e) => {
      if (e.target === waModal) closeWhatsAppInteractiveDmPopup();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !waModal.hidden) {
        e.stopPropagation();
        closeWhatsAppInteractiveDmPopup();
      }
    });
  }
}
window.openWhatsAppInteractiveDmPopup = openWhatsAppInteractiveDmPopup;

function closeWhatsAppInteractiveDmPopup() {
  const waModal = document.getElementById("gb-whatsapp-direct-modal");
  if (waModal) waModal.hidden = true;
}
window.closeWhatsAppInteractiveDmPopup = closeWhatsAppInteractiveDmPopup;

function selectWhatsAppStarterChip(chipText) {
  const inputEl = document.getElementById("gb-wa-popup-message-input");
  if (!inputEl) return;
  inputEl.value = String(chipText || "").trim();
  inputEl.focus();
}
window.selectWhatsAppStarterChip = selectWhatsAppStarterChip;

async function copyWhatsAppNumber() {
  const phoneText = "+63 995 260 1753";
  const labelEl = document.getElementById("gb-wa-copy-btn-label");
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(phoneText);
    }
  } catch (_) {}
  if (labelEl) {
    const prev = labelEl.textContent;
    labelEl.textContent = "✓ Copied +63 995 260 1753!";
    window.setTimeout(() => {
      labelEl.textContent = prev || "📋 Copy Number";
    }, 2000);
  }
  return phoneText;
}
window.copyWhatsAppNumber = copyWhatsAppNumber;

function launchExternalWhatsAppPopup() {
  const inputEl = document.getElementById("gb-wa-popup-message-input");
  const rawMessage = inputEl && inputEl.value ? inputEl.value.trim() : "";
  const baseWaUrl = DIRECT_SOCIAL_DM_URLS.whatsapp || "https://wa.me/639952601753";
  const finalUrl = rawMessage
    ? `${baseWaUrl}?text=${encodeURIComponent(rawMessage)}`
    : baseWaUrl;
  closeWhatsAppInteractiveDmPopup();
  return openMaximizedDirectSocialDm("whatsapp", finalUrl);
}
window.launchExternalWhatsAppPopup = launchExternalWhatsAppPopup;

function startLiveWhatsAppChatFromPopup() {
  const inputEl = document.getElementById("gb-wa-popup-message-input");
  const rawMessage =
    (inputEl && inputEl.value ? inputEl.value.trim() : "") ||
    "Hi Glennard! Can you build webhooks & automations?";
  closeWhatsAppInteractiveDmPopup();
  openDmSplitWorkspace("whatsapp");
  const splitInputEl = document.getElementById("gb-dm-client-message-input");
  if (splitInputEl) {
    splitInputEl.value = rawMessage;
  }
  sendPortfolioLiveDmMessage(rawMessage);
}
window.startLiveWhatsAppChatFromPopup = startLiveWhatsAppChatFromPopup;

const GLENNBOT_TARGET_EMAIL = "glennard.tasico.va@gmail.com";

function openEmailInteractivePopup() {
  closeDmPlatformChooser();
  closeWhatsAppInteractiveDmPopup();
  const emailModal = document.getElementById("gb-email-direct-modal");
  if (!emailModal) {
    return openGlennBotLivePopup("email");
  }
  emailModal.hidden = false;
  const subjEl = document.getElementById("gb-email-custom-subject");
  const bodyEl = document.getElementById("gb-email-custom-body");
  if (subjEl && !subjEl.value.trim()) {
    subjEl.value = "Inquiry: AI & n8n Automation Workflows";
  }
  if (bodyEl && !bodyEl.value.trim()) {
    bodyEl.value =
      "Hi Glennard! Can you build custom webhooks, n8n workflows, and AI chatbots for my business?";
  }
  if (!emailModal.dataset.boundEmailListeners) {
    emailModal.dataset.boundEmailListeners = "true";
    emailModal.addEventListener("click", (e) => {
      if (e.target === emailModal) closeEmailInteractivePopup();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !emailModal.hidden) {
        e.stopPropagation();
        closeEmailInteractivePopup();
      }
    });
  }
}
window.openEmailInteractivePopup = openEmailInteractivePopup;

function closeEmailInteractivePopup() {
  const emailModal = document.getElementById("gb-email-direct-modal");
  if (emailModal) emailModal.hidden = true;
}
window.closeEmailInteractivePopup = closeEmailInteractivePopup;

async function copyGlennBotEmailAddress() {
  const emailText = GLENNBOT_TARGET_EMAIL;
  const labelEl = document.getElementById("gb-email-copy-btn-label");
  const btnEl = document.getElementById("gb-email-copy-btn");
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(emailText);
    }
  } catch (_) {}
  const targetEl = labelEl || btnEl;
  if (targetEl) {
    const prev = targetEl.textContent;
    targetEl.textContent = "✅ Copied glennard.tasico.va@gmail.com!";
    window.setTimeout(() => {
      targetEl.textContent = prev || "📋 Copy Email";
    }, 2200);
  }
  return emailText;
}
window.copyGlennBotEmailAddress = copyGlennBotEmailAddress;

function selectEmailPromptChip(subjectText, bodyText) {
  const subjEl = document.getElementById("gb-email-custom-subject");
  const bodyEl = document.getElementById("gb-email-custom-body");
  if (subjEl && typeof subjectText === "string") {
    subjEl.value = subjectText.trim();
  }
  if (bodyEl && typeof bodyText === "string") {
    bodyEl.value = bodyText.trim();
    bodyEl.focus();
  }
}
window.selectEmailPromptChip = selectEmailPromptChip;

function launchGlennBotGmailCompose() {
  const subjEl = document.getElementById("gb-email-custom-subject");
  const bodyEl = document.getElementById("gb-email-custom-body");
  const subject =
    (subjEl && subjEl.value ? subjEl.value.trim() : "") ||
    "Inquiry: AI & n8n Automation Workflows";
  const body =
    (bodyEl && bodyEl.value ? bodyEl.value.trim() : "") ||
    "Hi Glennard! Can you build custom webhooks, n8n workflows, and AI chatbots for my business?";
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    GLENNBOT_TARGET_EMAIL
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(gmailUrl, "_blank", "noopener,noreferrer");
  return gmailUrl;
}
window.launchGlennBotGmailCompose = launchGlennBotGmailCompose;

function launchGlennBotMailto() {
  const subjEl = document.getElementById("gb-email-custom-subject");
  const bodyEl = document.getElementById("gb-email-custom-body");
  const subject =
    (subjEl && subjEl.value ? subjEl.value.trim() : "") ||
    "Inquiry: AI & n8n Automation Workflows";
  const body =
    (bodyEl && bodyEl.value ? bodyEl.value.trim() : "") ||
    "Hi Glennard! Can you build custom webhooks, n8n workflows, and AI chatbots for my business?";
  const mailtoUrl = `mailto:${GLENNBOT_TARGET_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
  window.location.href = mailtoUrl;
  return mailtoUrl;
}
window.launchGlennBotMailto = launchGlennBotMailto;

// ============================================================================
// SYS-03: IMPORT CONTACTS — CLIENT SANDBOX (STRICT BROWSER CACHE-ONLY PRIVACY)
// ============================================================================
const CLIENT_CONTACTS_CACHE_KEY = "gb_portfolio_client_contacts_v1";
window.CLIENT_CONTACTS_CACHE_KEY = CLIENT_CONTACTS_CACHE_KEY;

function getClientCachedContacts() {
  try {
    const raw = localStorage.getItem(CLIENT_CONTACTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}
window.getClientCachedContacts = getClientCachedContacts;

function saveClientCachedContacts(contactsList) {
  const safeList = Array.isArray(contactsList) ? contactsList : [];
  try {
    localStorage.setItem(CLIENT_CONTACTS_CACHE_KEY, JSON.stringify(safeList));
  } catch (_) {}
  updateSys03CachedContactsCountBadge();
  return safeList;
}
window.saveClientCachedContacts = saveClientCachedContacts;

function parseCsvRowsMain(csvText = "") {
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

function parseApolloCsvToClientContacts(
  csvText = "",
  nowIso = new Date().toISOString()
) {
  const rows = parseCsvRowsMain(csvText);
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
    headerRow[4] &&
    (headerRow[4].includes("company") || headerRow[4].includes("organization"))
      ? 4
      : findColIdx(
          [
            "company",
            "company name",
            "company_name",
            "organization",
            "account name",
          ],
          4
        );
  // Column F (index 5) is Email Address in Apollo exports
  const emailIdx =
    headerRow[5] && headerRow[5].includes("email")
      ? 5
      : findColIdx(
          ["email", "email address", "work email", "primary email"],
          5
        );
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
window.parseApolloCsvToClientContacts = parseApolloCsvToClientContacts;

function mergeClientContactsCache(existingContacts = [], incomingContacts = []) {
  const safeExisting = Array.isArray(existingContacts) ? existingContacts : [];
  const safeIncoming = Array.isArray(incomingContacts) ? incomingContacts : [];
  const byKey = new Map();
  const order = [];

  const computeKey = (c, idx) => {
    const email = String(c.email || c.email_address || "").trim().toLowerCase();
    if (email) return `email:${email}`;
    const phone = String(c.phone || c.contact_number || "").replace(/\s+/g, "");
    if (phone) return `phone:${phone}`;
    const nameComp = `${String(c.name || c.full_name || "")
      .trim()
      .toLowerCase()}|${String(c.company || c.company_name || "")
      .trim()
      .toLowerCase()}`;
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
    const id = String(
      raw.id || raw.contact_id || `client_contact_${Date.now()}_${idx}`
    );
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
window.mergeClientContactsCache = mergeClientContactsCache;

function mergeSys03CachedContacts(incomingContacts = []) {
  const existing = getClientCachedContacts();
  const merged = mergeClientContactsCache(existing, incomingContacts);
  saveClientCachedContacts(merged);
  updateSys03CachedContactsCountBadge();
  broadcastSys03ContactsCacheUpdate(merged);
  return merged;
}
window.mergeSys03CachedContacts = mergeSys03CachedContacts;

let _sys03ContactsPopupWinRef = null;
let _sys03PendingGoogleOAuth = {
  connected_account_id: "",
  entity_id: "",
  account_email: "",
  pollTimer: null,
  syncInFlight: false,
};
window._sys03PendingGoogleOAuth = _sys03PendingGoogleOAuth;

function broadcastSys03ContactsCacheUpdate(contactsList) {
  const safeContacts = Array.isArray(contactsList)
    ? contactsList
    : getClientCachedContacts();
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel("glennbot_portfolio_contacts_channel");
      bc.postMessage({
        type: "GLENNBOT_CLIENT_CONTACTS_CACHE_UPDATED",
        contacts: safeContacts,
        timestamp: Date.now(),
      });
      bc.close();
    }
  } catch (_) {}

  try {
    if (_sys03ContactsPopupWinRef && !_sys03ContactsPopupWinRef.closed) {
      _sys03ContactsPopupWinRef.postMessage(
        {
          type: "GLENNBOT_CLIENT_CONTACTS_CACHE_UPDATED",
          contacts: safeContacts,
          timestamp: Date.now(),
        },
        "*"
      );
    }
  } catch (_) {}
}
window.broadcastSys03ContactsCacheUpdate = broadcastSys03ContactsCacheUpdate;

function renderSys03InlineCachedContactsPreview(contactsOverride = null) {
  const wrapEl = document.getElementById("gb-sys03-inline-cached-preview-wrap");
  const countBadgeEl = document.getElementById(
    "gb-sys03-inline-cached-preview-count"
  );
  const tbodyEl = document.getElementById(
    "gb-sys03-inline-cached-preview-tbody"
  );
  if (!wrapEl || !tbodyEl) return;

  const cached = Array.isArray(contactsOverride)
    ? contactsOverride
    : getClientCachedContacts();

  if (!cached.length) {
    wrapEl.hidden = true;
    wrapEl.style.display = "none";
    tbodyEl.innerHTML = "";
    if (countBadgeEl) countBadgeEl.textContent = "0 Contacts";
    return;
  }

  wrapEl.hidden = false;
  wrapEl.style.display = "block";
  if (countBadgeEl) {
    countBadgeEl.textContent = `${cached.length} Contact${
      cached.length === 1 ? "" : "s"
    } Ready in Browser Cache`;
  }

  tbodyEl.innerHTML = cached
    .map((c) => {
      const fullName = String(c.name || c.full_name || "").trim();
      const firstName =
        String(c.first_name || "").trim() ||
        (fullName ? fullName.split(/\s+/)[0] : "—");
      const lastName =
        String(c.last_name || "").trim() ||
        (fullName ? fullName.split(/\s+/).slice(1).join(" ") : "—") ||
        "—";
      const company =
        String(c.company || c.company_name || "").trim() || "—";
      const email =
        String(c.email || c.email_address || "").trim() || "—";
      const phone =
        String(c.phone || c.contact_number || "").trim() || "—";
      const rawPlatform = String(c.platform || c.source || "").toLowerCase();
      const isGoogle = rawPlatform.includes("google");
      const sourceLabel = isGoogle ? "Google Contacts" : "Apollo CSV";
      const badgeStyle = isGoogle
        ? "background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.4); color: #7dd3fc;"
        : "background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.4); color: #6ee7b7;";

      return `<tr style="border-bottom: 1px solid rgba(51, 65, 85, 0.45);">
        <td style="padding: 7px 10px; color: #f8fafc; font-weight: 600;">${escapeDmHtml(
          firstName
        )}</td>
        <td style="padding: 7px 10px; color: #e2e8f0;">${escapeDmHtml(
          lastName
        )}</td>
        <td style="padding: 7px 10px; color: #cbd5e1;">${escapeDmHtml(
          company
        )}</td>
        <td style="padding: 7px 10px; color: #38bdf8; font-family: monospace;">${escapeDmHtml(
          email
        )}</td>
        <td style="padding: 7px 10px; color: #cbd5e1; font-family: monospace;">${escapeDmHtml(
          phone
        )}</td>
        <td style="padding: 7px 10px;">
          <span style="display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 999px; font-size: 0.65rem; font-weight: 700; ${badgeStyle}">${escapeDmHtml(
        sourceLabel
      )}</span>
        </td>
      </tr>`;
    })
    .join("");
}
window.renderSys03InlineCachedContactsPreview =
  renderSys03InlineCachedContactsPreview;

function updateSys03CachedContactsCountBadge() {
  const cached = getClientCachedContacts();
  const countEl = document.getElementById("gb-sys03-cached-count-label");
  if (countEl) {
    countEl.textContent = `View Cached Contacts (${cached.length})`;
  }
  const openBtn = document.getElementById("gb-sys03-open-cached-contacts-btn");
  if (openBtn) {
    if (cached.length > 0) {
      openBtn.style.background = "rgba(16, 185, 129, 0.16)";
      openBtn.style.borderColor = "rgba(16, 185, 129, 0.55)";
      openBtn.style.color = "#34d399";
    } else {
      openBtn.style.background = "rgba(30, 41, 59, 0.85)";
      openBtn.style.borderColor = "rgba(148, 163, 184, 0.3)";
      openBtn.style.color = "#e2e8f0";
    }
  }
  renderSys03InlineCachedContactsPreview(cached);
}
window.updateSys03CachedContactsCountBadge =
  updateSys03CachedContactsCountBadge;

function setSys03ImportStatusMessage(
  msg,
  isError = false,
  isLoading = false
) {
  const textStr = String(msg || "");
  const statusEl = document.getElementById("gb-sys03-import-status-msg");
  if (statusEl) {
    statusEl.textContent = textStr;
    statusEl.style.color = isError
      ? "#f87171"
      : isLoading
      ? "#38bdf8"
      : "#34d399";
  }

  const bannerEl = document.getElementById("sys03-import-contacts-status");
  if (bannerEl) {
    if (!textStr || textStr === "Ready for browser-cache import") {
      bannerEl.style.display = "none";
      bannerEl.innerHTML = "";
    } else {
      bannerEl.style.display = "flex";
      bannerEl.style.borderColor = isError
        ? "rgba(248, 113, 113, 0.45)"
        : isLoading
        ? "rgba(56, 189, 248, 0.45)"
        : "rgba(16, 185, 129, 0.45)";
      bannerEl.style.color = isError
        ? "#fca5a5"
        : isLoading
        ? "#7dd3fc"
        : "#6ee7b7";
      const iconHtml = isLoading
        ? '<i class="fas fa-circle-notch fa-spin" aria-hidden="true"></i>'
        : isError
        ? '<i class="fas fa-exclamation-circle" aria-hidden="true"></i>'
        : '<i class="fas fa-check-circle" aria-hidden="true"></i>';
      bannerEl.innerHTML = `${iconHtml} <span>${escapeDmHtml(textStr)}</span>`;
    }
  }
}

function openSys03ImportContactsModal(triggerBtn) {
  if (triggerBtn && typeof triggerBtn.blur === "function") {
    try {
      triggerBtn.blur();
    } catch (_) {}
  }
  const modal = document.getElementById("gb-sys03-import-contacts-modal");
  if (!modal) {
    return openSys03CachedContactsPopupWindow();
  }
  updateSys03CachedContactsCountBadge();
  setSys03ImportStatusMessage("Ready for browser-cache import", false, false);
  const statusEl = document.getElementById("gb-sys03-import-status-msg");
  if (statusEl) statusEl.style.color = "#94a3b8";
  modal.hidden = false;

  if (!modal.dataset.boundSys03Listeners) {
    modal.dataset.boundSys03Listeners = "true";
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeSys03ImportContactsModal();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        e.stopPropagation();
        closeSys03ImportContactsModal();
      }
    });
  }
  return modal;
}
window.openSys03ImportContactsModal = openSys03ImportContactsModal;

function closeSys03ImportContactsModal() {
  const modal = document.getElementById("gb-sys03-import-contacts-modal");
  if (modal) {
    modal.hidden = true;
  }
}
window.closeSys03ImportContactsModal = closeSys03ImportContactsModal;

function openSys03CachedContactsPopupWindow() {
  updateSys03CachedContactsCountBadge();
  const popupWin = openGlennBotCustomPopup(
    "/glennbot-popout?popout_mode=workspace_view&tab=contacts&focus=contacts&client_cache_only=1",
    "GlennBotClientContactsPopup",
    1260,
    860
  );
  _sys03ContactsPopupWinRef = popupWin;
  broadcastSys03ContactsCacheUpdate(getClientCachedContacts());
  window.setTimeout(() => {
    broadcastSys03ContactsCacheUpdate(getClientCachedContacts());
  }, 450);
  return popupWin;
}
window.openSys03CachedContactsPopupWindow = openSys03CachedContactsPopupWindow;
function launchSys03ClientContactsPopup() {
  return openSys03CachedContactsPopupWindow();
}
window.launchSys03ClientContactsPopup = launchSys03ClientContactsPopup;

function triggerSys03ApolloCsvPicker() {
  const fileInput = document.getElementById("gb-sys03-apollo-csv-file-input");
  if (!fileInput) return;
  fileInput.value = "";
  fileInput.click();
}
window.triggerSys03ApolloCsvPicker = triggerSys03ApolloCsvPicker;

async function handleSys03ApolloCsvFileSelect(event) {
  const input = event && event.target ? event.target : null;
  const file = input && input.files && input.files[0] ? input.files[0] : null;
  if (!file) return;

  setSys03ImportStatusMessage(
    `Parsing ${file.name} in browser cache...`,
    false,
    true
  );
  try {
    const csvText = await file.text();
    let extracted = parseApolloCsvToClientContacts(csvText);

    // Optional ephemeral server parse fallback if custom header format needed
    if (!extracted.length) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        const resp = await fetch("/api/contacts/import/apollo-csv?ephemeral=1", {
          method: "POST",
          body: formData,
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data && Array.isArray(data.contacts)) {
            extracted = data.contacts;
          }
        }
      } catch (_) {}
    }

    if (!extracted.length) {
      setSys03ImportStatusMessage(
        "No valid contacts found in CSV. Try 'Download Sample Apollo CSV' below!",
        true,
        false
      );
      return;
    }

    mergeSys03CachedContacts(extracted);
    setSys03ImportStatusMessage(
      `✓ Cached ${extracted.length} contacts in browser localStorage! Previewing below & opening Contacts CRM...`,
      false,
      false
    );
    openSys03CachedContactsPopupWindow();
  } catch (err) {
    setSys03ImportStatusMessage(
      "Could not read CSV file. Please upload a valid .csv file.",
      true,
      false
    );
  }
}
window.handleSys03ApolloCsvFileSelect = handleSys03ApolloCsvFileSelect;

function buildSampleApolloCsvContentMain() {
  const headers = [
    "First Name",
    "Last Name",
    "Title",
    "Seniority",
    "Company",
    "Email",
    "Email Status",
    "Stage",
    "Lists",
    "Industry",
    "Employees",
    "Person Linkedin Url",
    "Website",
    "City",
    "State",
    "Country",
    "Company Address",
    "Company City",
    "Company Country",
    "Work Direct Phone",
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

function downloadSampleApolloCsv() {
  const csvContent = buildSampleApolloCsvContentMain();
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "sample_apollo_contacts_export.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  setSys03ImportStatusMessage(
    "✓ Downloaded sample_apollo_contacts_export.csv — click 'Import via Apollo CSV' to upload it!",
    false,
    false
  );
  return csvContent;
}
window.downloadSampleApolloCsv = downloadSampleApolloCsv;

async function finalizeSys03GoogleContactsSync(overridePayload = {}) {
  if (_sys03PendingGoogleOAuth.syncInFlight) return;
  _sys03PendingGoogleOAuth.syncInFlight = true;

  if (_sys03PendingGoogleOAuth.pollTimer) {
    window.clearInterval(_sys03PendingGoogleOAuth.pollTimer);
    _sys03PendingGoogleOAuth.pollTimer = null;
  }

  setSys03ImportStatusMessage(
    "Syncing your Google Contacts into your browser cache (0% server retention)...",
    false,
    true
  );

  try {
    let importedContacts = [];

    if (
      overridePayload &&
      Array.isArray(overridePayload.contacts) &&
      overridePayload.contacts.length > 0
    ) {
      importedContacts = overridePayload.contacts;
    } else {
      const reqBody = {
        connected_account_id:
          (overridePayload && overridePayload.connected_account_id) ||
          _sys03PendingGoogleOAuth.connected_account_id ||
          "",
        entity_id:
          (overridePayload && overridePayload.entity_id) ||
          _sys03PendingGoogleOAuth.entity_id ||
          "",
        account_email:
          (overridePayload &&
            (overridePayload.account_email || overridePayload.email)) ||
          _sys03PendingGoogleOAuth.account_email ||
          "",
        ephemeral: true,
        client_cache_only: true,
      };

      const resp = await fetch(
        "/api/contacts/import/google?ephemeral=1&client_cache_only=1",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(reqBody),
        }
      );
      if (resp.ok) {
        const syncData = await resp.json();
        if (
          syncData &&
          Array.isArray(syncData.contacts) &&
          syncData.contacts.length > 0
        ) {
          importedContacts = syncData.contacts;
        }
      }
    }

    if (importedContacts.length > 0) {
      mergeSys03CachedContacts(importedContacts);
      setSys03ImportStatusMessage(
        `Successfully imported ${importedContacts.length} Google Contact(s) into your browser cache!`,
        false,
        false
      );
      openSys03CachedContactsPopupWindow();
    } else {
      updateSys03CachedContactsCountBadge();
      setSys03ImportStatusMessage(
        "Google Contacts session finished (0 new contacts returned). Opening Contacts Sandbox...",
        false,
        false
      );
      openSys03CachedContactsPopupWindow();
    }
  } catch (err) {
    setSys03ImportStatusMessage(
      "Could not complete Google Contacts sync. Please try again or import via Apollo CSV.",
      true,
      false
    );
  } finally {
    _sys03PendingGoogleOAuth.syncInFlight = false;
  }
}
window.finalizeSys03GoogleContactsSync = finalizeSys03GoogleContactsSync;

async function startSys03GoogleContactsImport() {
  if (_sys03PendingGoogleOAuth.pollTimer) {
    window.clearInterval(_sys03PendingGoogleOAuth.pollTimer);
    _sys03PendingGoogleOAuth.pollTimer = null;
  }
  _sys03PendingGoogleOAuth.syncInFlight = false;

  setSys03ImportStatusMessage(
    "Starting isolated Google Contacts OAuth 2.0 session...",
    false,
    true
  );
  const width = 580;
  const height = 700;
  const left = Math.max(0, Math.round((window.screen.width - width) / 2));
  const top = Math.max(0, Math.round((window.screen.height - height) / 2));
  const features = `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=no`;

  let oauthPopup = window.open(
    "about:blank",
    "GlennBotGoogleContactsOAuth",
    features
  );

  const attachOAuthPopupCloseMonitor = (popupRef) => {
    if (!popupRef) return;
    if (_sys03PendingGoogleOAuth.pollTimer) {
      window.clearInterval(_sys03PendingGoogleOAuth.pollTimer);
    }
    _sys03PendingGoogleOAuth.pollTimer = window.setInterval(() => {
      if (!popupRef || popupRef.closed) {
        window.clearInterval(_sys03PendingGoogleOAuth.pollTimer);
        _sys03PendingGoogleOAuth.pollTimer = null;
        finalizeSys03GoogleContactsSync();
      }
    }, 1000);
  };

  try {
    const res = await fetch(
      "/api/oauth/google-contacts/start?ephemeral=1&client_cache_only=1",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ephemeral: true,
          client_cache_only: true,
          callback_origin: window.location.origin,
        }),
      }
    );
    const data = await res.json();
    if (data && typeof data === "object") {
      _sys03PendingGoogleOAuth.connected_account_id =
        data.connected_account_id || "";
      _sys03PendingGoogleOAuth.entity_id = data.entity_id || "";
      _sys03PendingGoogleOAuth.account_email =
        data.account_email || data.email || "";
      _sys03PendingGoogleOAuth.syncInFlight = false;
    }

    const redirectUrl =
      (data && (data.auth_url || data.redirect_url || data.url)) || "";

    if (redirectUrl) {
      if (oauthPopup && !oauthPopup.closed) {
        oauthPopup.location.href = redirectUrl;
        oauthPopup.focus();
      } else {
        oauthPopup = window.open(
          redirectUrl,
          "GlennBotGoogleContactsOAuth",
          features
        );
      }
      setSys03ImportStatusMessage(
        "Complete Google sign-in in the popup window to sync your contacts into browser cache...",
        false,
        true
      );
      attachOAuthPopupCloseMonitor(oauthPopup);
      return;
    }

    if (data && Array.isArray(data.contacts) && data.contacts.length > 0) {
      if (oauthPopup && !oauthPopup.closed) oauthPopup.close();
      await finalizeSys03GoogleContactsSync(data);
      return;
    }
  } catch (_) {}

  if (oauthPopup && !oauthPopup.closed) {
    oauthPopup.location.href = `/api/oauth/google-contacts/redirect?ephemeral=1&client_cache_only=1&callback_origin=${encodeURIComponent(
      window.location.origin
    )}`;
    oauthPopup.focus();
    attachOAuthPopupCloseMonitor(oauthPopup);
  }
}
window.startSys03GoogleContactsImport = startSys03GoogleContactsImport;

window.addEventListener("message", async (event) => {
  const payload = event && event.data ? event.data : null;
  if (!payload || typeof payload !== "object") return;

  if (
    payload.type === "GLENNBOT_GOOGLE_CONTACTS_IMPORT_DONE" ||
    payload.type === "gb_google_contacts_ephemeral_import"
  ) {
    await finalizeSys03GoogleContactsSync(payload);
  }
});

// ============================================================================
// SYS-03: CREATE CUSTOM MESSAGE & SEND BATCH EMAIL (CLIENT SANDBOX + COMPOSE.XLSX)
// ============================================================================
const CLIENT_CUSTOM_MESSAGE_CACHE_KEY = "gb_portfolio_client_custom_message_v1";
const SYS03_DEFAULT_SUBJECT_TEMPLATE = "Quick question for [[Company Name]]";
const SYS03_DEFAULT_BODY_TEMPLATE =
  "Hi [[First Name]] [[Last Name]],\n\nI came across [[Company Name]] and wanted to share how we help operations teams automate CRM outreach and n8n workflows.\n\nWould love to connect with you at [[Email Address]] or [[Contact Number]].\n\nBest regards,\nGlennard";

let _sys03ActiveComposerField = "body";
let _sys03PrereqNextAction = "import_contacts";
let _sys03BatchSendInFlight = false;

function extractNormalizedContactFields(contact = {}) {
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
window.extractNormalizedContactFields = extractNormalizedContactFields;

function resolveCustomMessageAttributes(templateText = "", contact = {}) {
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
window.resolveCustomMessageAttributes = resolveCustomMessageAttributes;

function buildSys03BatchRowKey(sessionId = "", index = 0, email = "") {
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
window.buildSys03BatchRowKey = buildSys03BatchRowKey;

function isValidSys03Sheet2Row(row = {}) {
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
window.isValidSys03Sheet2Row = isValidSys03Sheet2Row;

function getClientCachedCustomMessage() {
  try {
    const raw = window.localStorage.getItem(CLIENT_CUSTOM_MESSAGE_CACHE_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const msg = String(parsed.message ?? parsed.body ?? "").trim();
        const subj =
          String(parsed.subject ?? "").trim() || SYS03_DEFAULT_SUBJECT_TEMPLATE;
        return {
          subject: subj,
          message: msg,
          body: msg,
          updated_at: parsed.updated_at || null,
        };
      }
      if (typeof parsed === "string") {
        return {
          subject: SYS03_DEFAULT_SUBJECT_TEMPLATE,
          message: parsed.trim(),
          body: parsed.trim(),
          updated_at: null,
        };
      }
    } catch (_) {
      const plain = String(raw || "").trim();
      if (plain) {
        return {
          subject: SYS03_DEFAULT_SUBJECT_TEMPLATE,
          message: plain,
          body: plain,
          updated_at: null,
        };
      }
    }
  } catch (_) {}
  return null;
}
window.getClientCachedCustomMessage = getClientCachedCustomMessage;

function saveClientCachedCustomMessage(subjectText, messageText) {
  const cleanSubj =
    String(subjectText || "").trim() || SYS03_DEFAULT_SUBJECT_TEMPLATE;
  const cleanMsg = String(messageText || "").trim();
  const payload = {
    subject: cleanSubj,
    message: cleanMsg,
    body: cleanMsg,
    updated_at: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(
      CLIENT_CUSTOM_MESSAGE_CACHE_KEY,
      JSON.stringify(payload)
    );
  } catch (_) {}
  return payload;
}
window.saveClientCachedCustomMessage = saveClientCachedCustomMessage;

function openSys03PrereqGuardModal(mode = "import_contacts") {
  _sys03PrereqNextAction = mode;
  const modal = document.getElementById("gb-sys03-prereq-guard-modal");
  const msgEl = document.getElementById("gb-sys03-prereq-guard-message");
  const btnLabelEl = document.getElementById("gb-sys03-prereq-action-label");
  if (!modal) return null;

  if (mode === "create_custom_message") {
    if (msgEl) {
      msgEl.textContent =
        "Please compose and save your custom outreach message first using 'Create Custom Message' before launching 'Send Batch Email'.";
    }
    if (btnLabelEl) {
      btnLabelEl.textContent = "✍️ Open Create Custom Message";
    }
  } else {
    if (msgEl) {
      msgEl.textContent =
        "Please import your contacts first using the 'Import Contacts' button before composing a custom message or sending a batch email.";
    }
    if (btnLabelEl) {
      btnLabelEl.textContent = "📥 Import Contacts";
    }
  }

  modal.hidden = false;
  return modal;
}
window.openSys03PrereqGuardModal = openSys03PrereqGuardModal;

function closeSys03PrereqGuardModal() {
  const modal = document.getElementById("gb-sys03-prereq-guard-modal");
  if (modal) modal.hidden = true;
}
window.closeSys03PrereqGuardModal = closeSys03PrereqGuardModal;

function handleSys03PrereqPrimaryAction() {
  closeSys03PrereqGuardModal();
  if (_sys03PrereqNextAction === "create_custom_message") {
    openSys03CreateCustomMessageModal();
  } else {
    openSys03ImportContactsModal();
  }
}
window.handleSys03PrereqPrimaryAction = handleSys03PrereqPrimaryAction;

function setSys03ActiveComposerField(fieldName = "body") {
  _sys03ActiveComposerField = fieldName === "subject" ? "subject" : "body";
  const indicator = document.getElementById("gb-sys03-active-field-indicator");
  if (indicator) {
    indicator.innerHTML =
      _sys03ActiveComposerField === "subject"
        ? 'Inserting into: <strong style="color: #38bdf8;">Email Subject Line</strong>'
        : 'Inserting into: <strong style="color: #34d399;">Email Message Body</strong>';
  }
}
window.setSys03ActiveComposerField = setSys03ActiveComposerField;

function insertSys03AttributeToken(tokenStr) {
  const token = String(tokenStr || "");
  if (!token) return;

  const subjectInput = document.getElementById("gb-sys03-custom-subject-input");
  const bodyTextarea = document.getElementById(
    "gb-sys03-custom-message-textarea"
  );
  const targetEl =
    _sys03ActiveComposerField === "subject" && subjectInput
      ? subjectInput
      : bodyTextarea || subjectInput;

  if (!targetEl) return;

  const start =
    typeof targetEl.selectionStart === "number"
      ? targetEl.selectionStart
      : targetEl.value.length;
  const end =
    typeof targetEl.selectionEnd === "number"
      ? targetEl.selectionEnd
      : targetEl.value.length;
  const before = targetEl.value.slice(0, start);
  const after = targetEl.value.slice(end);
  targetEl.value = `${before}${token}${after}`;

  const nextCursor = start + token.length;
  try {
    targetEl.focus();
    targetEl.setSelectionRange(nextCursor, nextCursor);
  } catch (_) {}

  updateSys03CustomMessageLivePreview();
}
window.insertSys03AttributeToken = insertSys03AttributeToken;

function updateSys03CustomMessageLivePreview() {
  const contacts = getClientCachedContacts();
  const sampleContact =
    contacts.length > 0
      ? contacts[0]
      : {
          first_name: "Sophia",
          middle_name: "Marie",
          last_name: "Reyes",
          company: "Nexus Logistics PH",
          email: "sophia.reyes@nexuslogistics.example.com",
          phone: "+63 917 555 0142",
        };

  const countLabel = document.getElementById("gb-sys03-composer-contact-count");
  if (countLabel) {
    countLabel.textContent = `${contacts.length} cached contact${
      contacts.length === 1 ? "" : "s"
    }`;
  }

  const fields = extractNormalizedContactFields(sampleContact);
  const contactLabelEl = document.getElementById(
    "gb-sys03-live-preview-contact-label"
  );
  if (contactLabelEl) {
    const fullName = [fields.firstName, fields.middleName, fields.lastName]
      .filter(Boolean)
      .join(" ");
    contactLabelEl.textContent = `Previewing 1st Contact: ${
      fullName || "Contact #1"
    } (${fields.emailAddress || "No Email"})`;
  }

  const subjectInput = document.getElementById("gb-sys03-custom-subject-input");
  const bodyTextarea = document.getElementById(
    "gb-sys03-custom-message-textarea"
  );
  const rawSubject = subjectInput
    ? subjectInput.value
    : SYS03_DEFAULT_SUBJECT_TEMPLATE;
  const rawBody = bodyTextarea ? bodyTextarea.value : "";

  const previewSubjectEl = document.getElementById(
    "gb-sys03-live-preview-subject"
  );
  if (previewSubjectEl) {
    previewSubjectEl.textContent =
      resolveCustomMessageAttributes(rawSubject, sampleContact) ||
      "(Empty subject)";
  }

  const previewBodyEl = document.getElementById("gb-sys03-live-preview-body");
  if (previewBodyEl) {
    const resolvedBody = resolveCustomMessageAttributes(rawBody, sampleContact);
    previewBodyEl.textContent =
      resolvedBody ||
      "(Type your custom message above or click an attribute chip like [[First Name]] to preview live resolution)";
  }
}
window.updateSys03CustomMessageLivePreview = updateSys03CustomMessageLivePreview;

function openSys03CreateCustomMessageModal(triggerBtn) {
  if (triggerBtn && typeof triggerBtn.blur === "function") {
    try {
      triggerBtn.blur();
    } catch (_) {}
  }

  const contacts = getClientCachedContacts();
  if (!Array.isArray(contacts) || contacts.length === 0) {
    return openSys03PrereqGuardModal("import_contacts");
  }

  const modal = document.getElementById("gb-sys03-custom-message-modal");
  if (!modal) return null;

  const cachedMsg = getClientCachedCustomMessage();
  const subjectInput = document.getElementById("gb-sys03-custom-subject-input");
  const bodyTextarea = document.getElementById(
    "gb-sys03-custom-message-textarea"
  );

  if (subjectInput) {
    subjectInput.value =
      cachedMsg && cachedMsg.subject
        ? cachedMsg.subject
        : SYS03_DEFAULT_SUBJECT_TEMPLATE;
  }
  if (bodyTextarea) {
    bodyTextarea.value =
      cachedMsg && typeof cachedMsg.message === "string" && cachedMsg.message.trim()
        ? cachedMsg.message
        : SYS03_DEFAULT_BODY_TEMPLATE;
  }

  const badgeEl = document.getElementById("gb-sys03-custom-msg-status-badge");
  if (badgeEl) {
    badgeEl.style.display = "none";
    badgeEl.innerHTML = "";
  }

  setSys03ActiveComposerField("body");
  updateSys03CustomMessageLivePreview();
  modal.hidden = false;
  return modal;
}
window.openSys03CreateCustomMessageModal = openSys03CreateCustomMessageModal;

function closeSys03CreateCustomMessageModal() {
  const modal = document.getElementById("gb-sys03-custom-message-modal");
  if (modal) modal.hidden = true;
}
window.closeSys03CreateCustomMessageModal = closeSys03CreateCustomMessageModal;

async function saveSys03CustomMessage() {
  const subjectInput = document.getElementById("gb-sys03-custom-subject-input");
  const bodyTextarea = document.getElementById(
    "gb-sys03-custom-message-textarea"
  );
  const badgeEl = document.getElementById("gb-sys03-custom-msg-status-badge");
  const saveBtn = document.getElementById("gb-sys03-save-custom-msg-btn");

  const subjectVal =
    (subjectInput && subjectInput.value.trim()) ||
    SYS03_DEFAULT_SUBJECT_TEMPLATE;
  const bodyVal = (bodyTextarea && bodyTextarea.value.trim()) || "";

  if (!bodyVal) {
    if (badgeEl) {
      badgeEl.style.display = "flex";
      badgeEl.style.borderColor = "rgba(248, 113, 113, 0.45)";
      badgeEl.style.color = "#fca5a5";
      badgeEl.innerHTML =
        '<i class="fas fa-exclamation-circle"></i> <span>Please enter a custom message body before saving.</span>';
    }
    return null;
  }

  // 1. Save immediately in Client Browser Cache (localStorage: gb_portfolio_client_custom_message_v1)
  const savedLocal = saveClientCachedCustomMessage(subjectVal, bodyVal);

  if (saveBtn) saveBtn.disabled = true;
  if (badgeEl) {
    badgeEl.style.display = "flex";
    badgeEl.style.borderColor = "rgba(56, 189, 248, 0.45)";
    badgeEl.style.color = "#7dd3fc";
    badgeEl.innerHTML =
      '<i class="fas fa-circle-notch fa-spin"></i> <span>Saving custom message to browser session &amp; syncing Compose.xlsx (Sheet1 Col A)...</span>';
  }

  // 2. Emit email.batch (save_custom_message) via backend proxy
  try {
    const saveResp = await fetch("/api/glennbot/sys03/save-custom-message", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        actionMode: "save_custom_message",
        workbook_id: "Compose.xlsx",
        sheet_name: "Sheet1",
        subject: subjectVal,
        message: bodyVal,
        row: {
          A: bodyVal,
        },
      }),
    });
    const saveData = await saveResp.json().catch(() => ({}));
    if (
      !saveResp.ok ||
      saveResp.status === 409 ||
      saveData.status === "inactive" ||
      saveData.status === "paused" ||
      saveData.status === "error" ||
      saveData.code === "automation_inactive"
    ) {
      if (saveBtn) saveBtn.disabled = false;
      const errMsg = String(
        saveData.message ||
          saveData.detail ||
          "Batch Email automation is paused or deleted in GlennBot. Message was NOT synced to Compose.xlsx."
      ).trim();
      if (badgeEl) {
        badgeEl.style.display = "flex";
        badgeEl.style.borderColor = "rgba(248, 113, 113, 0.5)";
        badgeEl.style.color = "#fca5a5";
        badgeEl.innerHTML = `<i class="fas fa-exclamation-circle"></i> <span>${escapeDmHtml(errMsg)}</span>`;
      }
      return null;
    }
  } catch (_) {
    if (saveBtn) saveBtn.disabled = false;
    if (badgeEl) {
      badgeEl.style.display = "flex";
      badgeEl.style.borderColor = "rgba(248, 113, 113, 0.5)";
      badgeEl.style.color = "#fca5a5";
      badgeEl.innerHTML =
        '<i class="fas fa-exclamation-circle"></i> <span>Unable to reach GlennBot automation engine. Message was NOT synced to Compose.xlsx.</span>';
    }
    return null;
  }

  if (saveBtn) saveBtn.disabled = false;
  if (badgeEl) {
    badgeEl.style.display = "flex";
    badgeEl.style.borderColor = "rgba(16, 185, 129, 0.45)";
    badgeEl.style.color = "#6ee7b7";
    badgeEl.innerHTML =
      '<i class="fas fa-check-circle"></i> <span>Custom message saved to your browser session! Ready for Send Batch Email.</span>';
  }

  return savedLocal;
}
window.saveSys03CustomMessage = saveSys03CustomMessage;

function buildSys03StatusBadgeHtml(statusText = "Waiting") {
  const clean = String(statusText || "Waiting").trim();
  const lower = clean.toLowerCase();
  if (lower === "done") {
    return `<span class="gb-sys03-status-badge is-done" data-status="Done" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(16,185,129,0.16);border:1px solid rgba(16,185,129,0.5);color:#34d399;font-size:11.5px;font-weight:800;"><i class="fas fa-check-circle"></i><span>Done</span></span>`;
  }
  if (lower === "sending") {
    return `<span class="gb-sys03-status-badge is-sending" data-status="Sending" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(14,165,233,0.18);border:1px solid rgba(56,189,248,0.6);color:#38bdf8;font-size:11.5px;font-weight:800;box-shadow:0 0 12px rgba(56,189,248,0.28);"><i class="fas fa-circle-notch fa-spin"></i><span>Sending</span></span>`;
  }
  return `<span class="gb-sys03-status-badge is-waiting" data-status="Waiting" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.42);color:#fbbf24;font-size:11.5px;font-weight:800;"><i class="fas fa-clock"></i><span>Waiting</span></span>`;
}
window.buildSys03StatusBadgeHtml = buildSys03StatusBadgeHtml;

function renderSys03BatchEmailQueueTable() {
  const tbody = document.getElementById("gb-sys03-batch-email-tbody");
  const summaryEl = document.getElementById("gb-sys03-batch-summary-counts");
  const subjectPreviewEl = document.getElementById(
    "gb-sys03-batch-subject-preview"
  );
  if (!tbody) return;

  const contacts = getClientCachedContacts();
  const cachedMsg = getClientCachedCustomMessage();
  const rawTemplate =
    (cachedMsg && cachedMsg.message) || SYS03_DEFAULT_BODY_TEMPLATE;
  const rawSubject =
    (cachedMsg && cachedMsg.subject) || SYS03_DEFAULT_SUBJECT_TEMPLATE;

  if (subjectPreviewEl) {
    subjectPreviewEl.textContent = rawSubject;
  }

  let waitingCount = 0;
  let sendingCount = 0;
  let doneCount = 0;

  const rowsHtml = contacts
    .map((contact, idx) => {
      const fields = extractNormalizedContactFields(contact);
      const status = String(contact.batch_status || "Waiting").trim();
      const sLower = status.toLowerCase();
      if (sLower === "done") doneCount += 1;
      else if (sLower === "sending") sendingCount += 1;
      else waitingCount += 1;

      const resolvedMsg = resolveCustomMessageAttributes(rawTemplate, contact);
      const rowKey =
        contact.batch_row_key ||
        buildSys03BatchRowKey("preview", idx, fields.emailAddress);

      return `
        <tr data-batch-row-index="${idx}" data-batch-row-key="${escapeDmHtml(rowKey)}" style="border-bottom: 1px solid rgba(148, 163, 184, 0.14);">
          <td id="gb-sys03-batch-status-badge-${idx}" data-col="status" style="padding: 10px 12px; white-space: nowrap;">
            ${buildSys03StatusBadgeHtml(status)}
          </td>
          <td data-col="first_name" style="padding: 10px 12px; color: #f8fafc; font-weight: 600;">
            ${escapeDmHtml(fields.firstName || "—")}
          </td>
          <td data-col="middle_name" style="padding: 10px 12px; color: #cbd5e1;">
            ${escapeDmHtml(fields.middleName || "—")}
          </td>
          <td data-col="last_name" style="padding: 10px 12px; color: #f8fafc; font-weight: 600;">
            ${escapeDmHtml(fields.lastName || "—")}
          </td>
          <td data-col="company_name" style="padding: 10px 12px; color: #38bdf8; font-weight: 600;">
            ${escapeDmHtml(fields.companyName || "—")}
          </td>
          <td data-col="email_address" style="padding: 10px 12px; color: #34d399; font-family: 'JetBrains Mono', monospace; font-size: 11.5px;">
            ${escapeDmHtml(fields.emailAddress || "—")}
          </td>
          <td data-col="contact_number" style="padding: 10px 12px; color: #cbd5e1; font-family: 'JetBrains Mono', monospace; font-size: 11.5px;">
            ${escapeDmHtml(fields.contactNumber || "—")}
          </td>
          <td data-col="personalized_message" style="padding: 10px 12px; color: #e2e8f0; font-size: 12px; line-height: 1.45; max-width: 360px; white-space: pre-wrap;">${escapeDmHtml(
            resolvedMsg
          )}</td>
        </tr>
      `;
    })
    .join("");

  tbody.innerHTML = rowsHtml;

  if (summaryEl) {
    summaryEl.textContent = `${contacts.length} Total • ${waitingCount} Waiting • ${sendingCount} Sending • ${doneCount} Done`;
  }
}
window.renderSys03BatchEmailQueueTable = renderSys03BatchEmailQueueTable;

const SYS03_DEMO_SENDER_EMAIL = "glennard.tasico.va@gmail.com";
const SYS03_VISITOR_EMAIL_SESSION_KEY = "gb_portfolio_visitor_email_session_v1";

function formatSys03VisitorProviderLabel(provider) {
  return String(provider || "").trim().toLowerCase() === "microsoft"
    ? "Outlook"
    : "Gmail";
}

function getSys03VisitorEmailSession() {
  if (
    window.__gbVisitorEmailSession &&
    typeof window.__gbVisitorEmailSession.load === "function"
  ) {
    return window.__gbVisitorEmailSession.load();
  }
  try {
    const raw = window.localStorage.getItem(SYS03_VISITOR_EMAIL_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.session_token) {
      window.localStorage.removeItem(SYS03_VISITOR_EMAIL_SESSION_KEY);
      return null;
    }
    if (parsed.expires_at) {
      const expMs = Date.parse(parsed.expires_at);
      if (!Number.isNaN(expMs) && expMs <= Date.now()) {
        window.localStorage.removeItem(SYS03_VISITOR_EMAIL_SESSION_KEY);
        return null;
      }
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

function clearSys03VisitorEmailSession() {
  if (
    window.__gbVisitorEmailSession &&
    typeof window.__gbVisitorEmailSession.clear === "function"
  ) {
    window.__gbVisitorEmailSession.clear();
    return;
  }
  try {
    window.localStorage.removeItem(SYS03_VISITOR_EMAIL_SESSION_KEY);
  } catch (_) {}
}

function getSys03SelectedSenderMode() {
  const visitorRadio = document.getElementById("gb-sys03-sender-visitor");
  return visitorRadio && visitorRadio.checked ? "visitor_oauth" : "demo";
}

function syncSys03SenderSelectorUI() {
  const senderMode = getSys03SelectedSenderMode();
  const session = getSys03VisitorEmailSession();
  const hasValidSession = Boolean(session && session.session_token);

  const demoRadio = document.getElementById("gb-sys03-sender-demo");
  const visitorRadio = document.getElementById("gb-sys03-sender-visitor");
  const demoOption = document.getElementById("gb-sys03-sender-option-demo");
  const visitorOption = document.getElementById("gb-sys03-sender-option-visitor");
  const authPanel = document.getElementById("gb-sys03-visitor-auth-panel");
  const disconnectedEl = document.getElementById("gb-sys03-visitor-disconnected");
  const connectedEl = document.getElementById("gb-sys03-visitor-connected");
  const chipTextEl = document.getElementById("gb-sys03-visitor-status-chip-text");
  const disconnectBtn = document.getElementById("gb-sys03-visitor-disconnect-btn");
  const startBtn = document.getElementById("gb-sys03-start-batch-send-btn");

  if (demoOption) {
    demoOption.classList.toggle("is-selected", senderMode === "demo");
  }
  if (visitorOption) {
    visitorOption.classList.toggle("is-selected", senderMode === "visitor_oauth");
  }
  if (demoRadio) demoRadio.disabled = _sys03BatchSendInFlight;
  if (visitorRadio) visitorRadio.disabled = _sys03BatchSendInFlight;
  if (disconnectBtn) disconnectBtn.disabled = _sys03BatchSendInFlight;

  if (authPanel) {
    authPanel.hidden = senderMode !== "visitor_oauth";
  }

  if (senderMode === "visitor_oauth") {
    if (hasValidSession) {
      const providerLabel = formatSys03VisitorProviderLabel(session.provider);
      const emailDisplay =
        String(session.email_address || session.display_name || "Connected Account").trim();
      if (chipTextEl) {
        chipTextEl.textContent = `Sending as: ${emailDisplay} (${providerLabel}) • Browser-Only Session`;
      }
      if (disconnectedEl) disconnectedEl.hidden = true;
      if (connectedEl) connectedEl.hidden = false;
    } else {
      if (disconnectedEl) disconnectedEl.hidden = false;
      if (connectedEl) connectedEl.hidden = true;
    }
  }

  if (startBtn) {
    const blockedByAuth = senderMode === "visitor_oauth" && !hasValidSession;
    startBtn.disabled = _sys03BatchSendInFlight || blockedByAuth;
    startBtn.setAttribute("aria-disabled", startBtn.disabled ? "true" : "false");
    startBtn.title = blockedByAuth
      ? "Connect your Google (Gmail) or Microsoft (Outlook) account above to start batch sending."
      : "";
  }
}
window.syncSys03SenderSelectorUI = syncSys03SenderSelectorUI;

function initSys03SenderAccountSelector() {
  const demoRadio = document.getElementById("gb-sys03-sender-demo");
  const visitorRadio = document.getElementById("gb-sys03-sender-visitor");
  const connectGoogleBtn = document.getElementById("gb-sys03-connect-google-btn");
  const connectMicrosoftBtn = document.getElementById("gb-sys03-connect-microsoft-btn");
  const disconnectBtn = document.getElementById("gb-sys03-visitor-disconnect-btn");

  const handleModeChange = () => {
    syncSys03SenderSelectorUI();
    if (getSys03SelectedSenderMode() === "visitor_oauth") {
      const cached = getSys03VisitorEmailSession();
      if (
        cached &&
        window.__gbVisitorEmailSession &&
        typeof window.__gbVisitorEmailSession.verifyStatus === "function"
      ) {
        window.__gbVisitorEmailSession.verifyStatus(cached);
      }
    }
  };

  if (demoRadio) {
    demoRadio.addEventListener("change", handleModeChange);
  }
  if (visitorRadio) {
    visitorRadio.addEventListener("change", handleModeChange);
  }

  const triggerVisitorOAuth = (provider) => {
    if (
      window.__gbVisitorEmailSession &&
      typeof window.__gbVisitorEmailSession.openOAuthPopup === "function"
    ) {
      const opened = window.__gbVisitorEmailSession.openOAuthPopup(provider, {
        onPopupBlocked: (msg) => setSys03BatchBanner(msg, "error"),
      });
      if (opened) {
        setSys03BatchBanner(
          `Waiting for ${formatSys03VisitorProviderLabel(provider)} authorization in the popup window...`,
          "info"
        );
      }
    }
  };

  if (connectGoogleBtn) {
    connectGoogleBtn.addEventListener("click", () => triggerVisitorOAuth("gmail"));
  }
  if (connectMicrosoftBtn) {
    connectMicrosoftBtn.addEventListener("click", () => triggerVisitorOAuth("microsoft"));
  }

  if (disconnectBtn) {
    disconnectBtn.addEventListener("click", () => {
      if (
        window.__gbVisitorEmailSession &&
        typeof window.__gbVisitorEmailSession.disconnect === "function"
      ) {
        window.__gbVisitorEmailSession.disconnect();
      } else {
        clearSys03VisitorEmailSession();
      }
      syncSys03SenderSelectorUI();
      setSys03BatchBanner(
        "Disconnected your browser-only email session. Connect Gmail or Outlook above to send from your own account, or switch back to the GlennBot Demo Email.",
        "info"
      );
    });
  }

  window.addEventListener("gb:portfolio-email-session-changed", () => {
    syncSys03SenderSelectorUI();
    const modal = document.getElementById("gb-sys03-batch-email-modal");
    if (modal && !modal.hidden && !_sys03BatchSendInFlight) {
      const session = getSys03VisitorEmailSession();
      if (getSys03SelectedSenderMode() === "visitor_oauth" && session && session.session_token) {
        const providerLabel = formatSys03VisitorProviderLabel(session.provider);
        setSys03BatchBanner(
          `Connected ${providerLabel} account (${session.email_address || "ready"}) in your browser-only session. Ready to start batch send.`,
          "done"
        );
      }
    }
  });

  window.addEventListener("storage", (e) => {
    if (e && e.key === SYS03_VISITOR_EMAIL_SESSION_KEY) {
      syncSys03SenderSelectorUI();
    }
  });

  syncSys03SenderSelectorUI();
}

function openSys03SendBatchEmailModal(triggerBtn) {
  if (triggerBtn && typeof triggerBtn.blur === "function") {
    try {
      triggerBtn.blur();
    } catch (_) {}
  }

  const contacts = getClientCachedContacts();
  if (!Array.isArray(contacts) || contacts.length === 0) {
    return openSys03PrereqGuardModal("import_contacts");
  }

  const cachedMsg = getClientCachedCustomMessage();
  if (!cachedMsg || !String(cachedMsg.message || "").trim()) {
    return openSys03PrereqGuardModal("create_custom_message");
  }

  const modal = document.getElementById("gb-sys03-batch-email-modal");
  if (!modal) return null;

  const bannerEl = document.getElementById("gb-sys03-batch-status-banner");
  if (bannerEl && !_sys03BatchSendInFlight) {
    bannerEl.style.display = "none";
    bannerEl.innerHTML = "";
  }

  renderSys03BatchEmailQueueTable();
  syncSys03SenderSelectorUI();
  if (getSys03SelectedSenderMode() === "visitor_oauth") {
    const cachedSession = getSys03VisitorEmailSession();
    if (
      cachedSession &&
      window.__gbVisitorEmailSession &&
      typeof window.__gbVisitorEmailSession.verifyStatus === "function"
    ) {
      window.__gbVisitorEmailSession.verifyStatus(cachedSession);
    }
  }
  modal.hidden = false;
  return modal;
}
window.openSys03SendBatchEmailModal = openSys03SendBatchEmailModal;

function closeSys03SendBatchEmailModal() {
  const modal = document.getElementById("gb-sys03-batch-email-modal");
  if (modal) modal.hidden = true;
}
window.closeSys03SendBatchEmailModal = closeSys03SendBatchEmailModal;

function setSys03BatchBanner(text, tone = "info") {
  const bannerEl = document.getElementById("gb-sys03-batch-status-banner");
  if (!bannerEl) return;
  if (!text) {
    bannerEl.style.display = "none";
    bannerEl.innerHTML = "";
    return;
  }
  bannerEl.style.display = "flex";
  if (tone === "done") {
    bannerEl.style.borderColor = "rgba(16, 185, 129, 0.5)";
    bannerEl.style.color = "#6ee7b7";
    bannerEl.innerHTML = `<i class="fas fa-check-circle"></i> <span>${escapeDmHtml(text)}</span>`;
  } else if (tone === "error") {
    bannerEl.style.borderColor = "rgba(248, 113, 113, 0.5)";
    bannerEl.style.color = "#fca5a5";
    bannerEl.innerHTML = `<i class="fas fa-exclamation-circle"></i> <span>${escapeDmHtml(text)}</span>`;
  } else {
    bannerEl.style.borderColor = "rgba(56, 189, 248, 0.5)";
    bannerEl.style.color = "#7dd3fc";
    bannerEl.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> <span>${escapeDmHtml(text)}</span>`;
  }
}

async function startSys03BatchEmailSend() {
  if (_sys03BatchSendInFlight) return;
  const rawContacts = getClientCachedContacts();
  if (!Array.isArray(rawContacts) || rawContacts.length === 0) {
    openSys03PrereqGuardModal("import_contacts");
    return;
  }

  const cachedMsg = getClientCachedCustomMessage();
  if (!cachedMsg || !String(cachedMsg.message || "").trim()) {
    openSys03PrereqGuardModal("create_custom_message");
    return;
  }

  // Filter out any malformed/blank contacts where both First Name and Email Address are empty
  const contacts = rawContacts.filter((c) => {
    const f = extractNormalizedContactFields(c);
    return Boolean(f.firstName || f.emailAddress);
  });
  if (contacts.length === 0) {
    openSys03PrereqGuardModal("import_contacts");
    return;
  }

  const senderMode = getSys03SelectedSenderMode();
  const visitorSession =
    senderMode === "visitor_oauth" ? getSys03VisitorEmailSession() : null;

  if (senderMode === "visitor_oauth" && (!visitorSession || !visitorSession.session_token)) {
    syncSys03SenderSelectorUI();
    setSys03BatchBanner(
      "Please connect your Google (Gmail) or Microsoft (Outlook) account above before starting batch send.",
      "error"
    );
    return;
  }

  _sys03BatchSendInFlight = true;
  const startBtn = document.getElementById("gb-sys03-start-batch-send-btn");
  const startLabel = document.getElementById("gb-sys03-start-batch-send-label");
  if (startBtn) startBtn.disabled = true;
  if (startLabel) startLabel.textContent = "Dispatching Batch Emails...";
  syncSys03SenderSelectorUI();

  // Generate sessionId ONCE at the start of the batch run for deterministic batchRowKeys
  const sessionId = Date.now().toString(36);
  const subjectTemplate =
    cachedMsg.subject || SYS03_DEFAULT_SUBJECT_TEMPLATE;
  const bodyTemplate = cachedMsg.message;

  try {
    // =========================================================================
    // PHASE 1: Queue All Contacts as "Waiting" + Sync to Compose.xlsx (Sheet2)
    // =========================================================================
    const queuedContacts = contacts.map((c, idx) => {
      const fields = extractNormalizedContactFields(c);
      const batchRowKey = buildSys03BatchRowKey(
        sessionId,
        idx,
        fields.emailAddress
      );
      return {
        ...c,
        batch_status: "Waiting",
        batch_row_key: batchRowKey,
      };
    });
    saveClientCachedContacts(queuedContacts);
    renderSys03BatchEmailQueueTable();

    setSys03BatchBanner(
      `Phase 1/2: Queueing ${queuedContacts.length} contact(s) as 'Waiting' in Compose.xlsx (Sheet2)...`,
      "info"
    );

    const waitingSheetRows = queuedContacts
      .map((c, idx) => {
        const fields = extractNormalizedContactFields(c);
        const batchRowKey =
          c.batch_row_key ||
          buildSys03BatchRowKey(sessionId, idx, fields.emailAddress);
        const resolvedMessage = resolveCustomMessageAttributes(bodyTemplate, c);
        return {
          workbook_id: "Compose.xlsx",
          sheet_name: "Sheet2",
          match_column: "I",
          match_value: batchRowKey,
          batchRowKey,
          row: {
            A: "Waiting",
            B: fields.firstName,
            C: fields.middleName,
            D: fields.lastName,
            E: fields.companyName,
            F: fields.emailAddress,
            G: fields.contactNumber,
            H: resolvedMessage,
            I: batchRowKey,
          },
        };
      })
      .filter((item) => isValidSys03Sheet2Row(item.row));

    const isAutomationInactive = (resp, data) =>
      Boolean(
        (resp && resp.status === 409) ||
          (data &&
            (data.status === "inactive" ||
              data.status === "paused" ||
              data.code === "automation_inactive"))
      );

    // Wait for Phase 1 to 100% resolve before entering the Phase 2 loop
    try {
      const phase1Resp = await fetch("/api/glennbot/sys03/batch-progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          actionMode: "queue_batch_waiting",
          workbook_id: "Compose.xlsx",
          sheet_name: "Sheet2",
          rows: waitingSheetRows,
        }),
      });
      const phase1Data = await phase1Resp.json().catch(() => ({}));
      if (isAutomationInactive(phase1Resp, phase1Data)) {
        renderSys03BatchEmailQueueTable();
        setSys03BatchBanner(
          String(
            phase1Data.message ||
              "Batch Email automation is paused or deleted in GlennBot."
          ).trim(),
          "error"
        );
        return;
      }
      if (!phase1Resp.ok || phase1Data.status === "error") {
        renderSys03BatchEmailQueueTable();
        setSys03BatchBanner(
          String(
            phase1Data.message ||
              phase1Data.detail ||
              "Failed to queue batch rows in GlennBot. Batch dispatch stopped."
          ).trim(),
          "error"
        );
        return;
      }
    } catch (_) {
      renderSys03BatchEmailQueueTable();
      setSys03BatchBanner(
        "Network error while queueing batch emails in GlennBot. Batch dispatch stopped.",
        "error"
      );
      return;
    }

    // =========================================================================
    // PHASE 2: Sequential Live Dispatch (Waiting -> Sending -> Done)
    // =========================================================================
    for (let i = 0; i < queuedContacts.length; i += 1) {
      const currentContact = queuedContacts[i];
      const fields = extractNormalizedContactFields(currentContact);
      const batchRowKey =
        currentContact.batch_row_key ||
        buildSys03BatchRowKey(sessionId, i, fields.emailAddress);
      currentContact.batch_row_key = batchRowKey;

      const resolvedSubject = resolveCustomMessageAttributes(
        subjectTemplate,
        currentContact
      );
      const resolvedBody = resolveCustomMessageAttributes(
        bodyTemplate,
        currentContact
      );

      const stepARow = {
        A: "Sending",
        B: fields.firstName,
        C: fields.middleName,
        D: fields.lastName,
        E: fields.companyName,
        F: fields.emailAddress,
        G: fields.contactNumber,
        H: resolvedBody,
        I: batchRowKey,
      };
      if (!isValidSys03Sheet2Row(stepARow)) {
        continue;
      }

      // Step A: Mark current contact as "Sending" in UI, localStorage, and Compose.xlsx (Sheet2)
      queuedContacts[i].batch_status = "Sending";
      saveClientCachedContacts(queuedContacts);
      renderSys03BatchEmailQueueTable();

      setSys03BatchBanner(
        `Sending (${i + 1}/${queuedContacts.length}): Dispatching personalized email to ${
          fields.emailAddress || fields.firstName || "Recipient"
        }...`,
        "info"
      );

      try {
        const stepAResp = await fetch("/api/glennbot/sys03/batch-step", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            actionMode: "mark_batch_sending",
            workbook_id: "Compose.xlsx",
            sheet_name: "Sheet2",
            match_column: "I",
            match_value: batchRowKey,
            batchRowKey,
            row: stepARow,
          }),
        });
        const stepAData = await stepAResp.json().catch(() => ({}));
        if (isAutomationInactive(stepAResp, stepAData)) {
          queuedContacts[i].batch_status = "Waiting";
          saveClientCachedContacts(queuedContacts);
          renderSys03BatchEmailQueueTable();
          setSys03BatchBanner(
            String(
              stepAData.message ||
                "Batch Email automation is paused or deleted in GlennBot."
            ).trim(),
            "error"
          );
          return;
        }
        if (!stepAResp.ok || stepAData.status === "error") {
          queuedContacts[i].batch_status = "Waiting";
          saveClientCachedContacts(queuedContacts);
          renderSys03BatchEmailQueueTable();
          setSys03BatchBanner(
            String(
              stepAData.message ||
                stepAData.detail ||
                "Failed to update row to Sending in GlennBot. Batch dispatch stopped."
            ).trim(),
            "error"
          );
          return;
        }
      } catch (_) {
        queuedContacts[i].batch_status = "Waiting";
        saveClientCachedContacts(queuedContacts);
        renderSys03BatchEmailQueueTable();
        setSys03BatchBanner(
          "Network error while updating batch status in GlennBot. Batch dispatch stopped.",
          "error"
        );
        return;
      }

      // Step B: Send Personalized Email + Update Compose.xlsx (Sheet2) to "Done"
      const stepBRow = {
        A: "Done",
        B: fields.firstName,
        C: fields.middleName,
        D: fields.lastName,
        E: fields.companyName,
        F: fields.emailAddress,
        G: fields.contactNumber,
        H: resolvedBody,
        I: batchRowKey,
      };
      const stepBPayload = {
        actionMode: "send_and_mark_done",
        workbook_id: "Compose.xlsx",
        sheet_name: "Sheet2",
        match_column: "I",
        match_value: batchRowKey,
        batchRowKey,
        to: fields.emailAddress,
        subject: resolvedSubject,
        body: resolvedBody,
        row: stepBRow,
      };
      if (senderMode === "visitor_oauth" && visitorSession && visitorSession.session_token) {
        stepBPayload.sender_mode = "visitor_oauth";
        stepBPayload.visitor_session_token = visitorSession.session_token;
      }

      try {
        const stepBResp = await fetch("/api/glennbot/sys03/batch-step", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(stepBPayload),
        });
        const stepBData = await stepBResp.json().catch(() => ({}));

        if (isAutomationInactive(stepBResp, stepBData)) {
          queuedContacts[i].batch_status = "Waiting";
          saveClientCachedContacts(queuedContacts);
          renderSys03BatchEmailQueueTable();
          setSys03BatchBanner(
            String(
              stepBData.message ||
                "Batch Email automation is paused or deleted in GlennBot."
            ).trim(),
            "error"
          );
          return;
        }

        if (
          senderMode === "visitor_oauth" &&
          (stepBResp.status === 401 ||
            stepBResp.status === 403 ||
            stepBData.code === "visitor_session_expired")
        ) {
          queuedContacts[i].batch_status = "Waiting";
          saveClientCachedContacts(queuedContacts);
          renderSys03BatchEmailQueueTable();
          clearSys03VisitorEmailSession();
          setSys03BatchBanner(
            "Your connected email session expired. Batch dispatch stopped without using the demo account — please reconnect Gmail or Outlook above and try again.",
            "error"
          );
          return;
        }

        if (
          !stepBResp.ok ||
          stepBData.status === "error" ||
          stepBData.email_sent === false
        ) {
          queuedContacts[i].batch_status = "Waiting";
          saveClientCachedContacts(queuedContacts);
          renderSys03BatchEmailQueueTable();
          const errDetail = String(
            stepBData.detail ||
              stepBData.error ||
              stepBData.message ||
              (senderMode === "visitor_oauth"
                ? "Failed to send email from your connected account. Batch dispatch stopped."
                : "Failed to dispatch batch email via GlennBot. Batch dispatch stopped.")
          ).trim();
          setSys03BatchBanner(errDetail, "error");
          return;
        }
      } catch (_) {
        queuedContacts[i].batch_status = "Waiting";
        saveClientCachedContacts(queuedContacts);
        renderSys03BatchEmailQueueTable();
        setSys03BatchBanner(
          senderMode === "visitor_oauth"
            ? "Network error while sending from your connected email account. Batch dispatch stopped cleanly — please try again."
            : "Network error while dispatching batch email via GlennBot. Batch dispatch stopped cleanly — please try again.",
          "error"
        );
        return;
      }

      queuedContacts[i].batch_status = "Done";
      saveClientCachedContacts(queuedContacts);
      renderSys03BatchEmailQueueTable();
    }

    if (senderMode === "visitor_oauth" && visitorSession) {
      const providerLabel = formatSys03VisitorProviderLabel(visitorSession.provider);
      const senderEmail = String(visitorSession.email_address || "").trim();
      const accountSuffix = senderEmail ? ` (${senderEmail})` : "";
      setSys03BatchBanner(
        `✓ Batch Email Outreach Complete! Dispatched ${queuedContacts.length} personalized email(s) from your connected ${providerLabel} account${accountSuffix} and marked 'Done' in Compose.xlsx (Sheet2).`,
        "done"
      );
    } else {
      setSys03BatchBanner(
        `✓ Batch Email Outreach Complete! Dispatched ${queuedContacts.length} personalized email(s) from ${SYS03_DEMO_SENDER_EMAIL} and marked 'Done' in Compose.xlsx (Sheet2).`,
        "done"
      );
    }
  } finally {
    _sys03BatchSendInFlight = false;
    if (startLabel) startLabel.textContent = "Start Batch Email Send";
    syncSys03SenderSelectorUI();
  }
}
window.startSys03BatchEmailSend = startSys03BatchEmailSend;

(function () {
  const STORAGE_KEY = "glenn_portfolio_theme";

  function getActivePortfolioTheme() {
    return document.documentElement.getAttribute("data-theme") === "light"
      ? "light"
      : "dark";
  }

  function broadcastThemeChangeToGlennBotIframes(theme) {
    const currentTheme = theme === "light" ? "light" : "dark";
    const targetOrigin = "https://glennbot.2.29.196.54.sslip.io";
    const payload = {
      type: "GLENNBOT_THEME_CHANGE",
      theme: currentTheme,
    };

    const spreadsheetIframe = document.getElementById("gb-spreadsheet-viewer-iframe");
    if (spreadsheetIframe && spreadsheetIframe.getAttribute("src") && spreadsheetIframe.contentWindow) {
      try {
        spreadsheetIframe.contentWindow.postMessage(payload, targetOrigin);
      } catch (_e) {
        // Ignore cross-origin frame postMessage errors if iframe is unloading
      }
      const sheetModal = document.getElementById("gb-spreadsheet-viewer-modal");
      const activeSheetSlot = sheetModal ? sheetModal.getAttribute("data-spreadsheet-slot") : "";
      const sheetEndpointLabel = document.getElementById("gb-spreadsheet-viewer-endpoint-label");
      if (sheetEndpointLabel && activeSheetSlot) {
        sheetEndpointLabel.textContent =
          activeSheetSlot === "sys05"
            ? `/api/v1/automations/spreadsheet-viewer?slot=sys05&theme=${currentTheme}`
            : `/api/automations/spreadsheet-viewer?slot=${activeSheetSlot}&theme=${currentTheme}`;
      }
    }

    const inPageViewerIframe = document.getElementById("gb-inpage-viewer-iframe");
    if (inPageViewerIframe && inPageViewerIframe.getAttribute("src") && inPageViewerIframe.contentWindow) {
      try {
        inPageViewerIframe.contentWindow.postMessage(payload, targetOrigin);
      } catch (_e) {
        // Ignore cross-origin frame postMessage errors if iframe is unloading
      }
      const inPageEndpointLabel = document.getElementById("gb-inpage-viewer-endpoint-label");
      if (inPageEndpointLabel && inPageEndpointLabel.textContent) {
        const prevText = inPageEndpointLabel.textContent.trim();
        if (/[?&]theme=/i.test(prevText)) {
          inPageEndpointLabel.textContent = prevText.replace(/([?&])theme=[^&]*/i, `$1theme=${currentTheme}`);
        } else if (prevText) {
          inPageEndpointLabel.textContent = `${prevText}${prevText.includes("?") ? "&" : "?"}theme=${currentTheme}`;
        }
      }
    }

    if (typeof syncSys05ExternalViewerLinks === "function") {
      syncSys05ExternalViewerLinks(currentTheme);
    }

    const paypalIframe = document.getElementById("gb-sys04-paypal-widget-iframe");
    if (paypalIframe && paypalIframe.getAttribute("src")) {
      if (paypalIframe.contentWindow) {
        try {
          paypalIframe.contentWindow.postMessage(payload, targetOrigin);
        } catch (_e) {
          // Ignore cross-origin frame postMessage errors if iframe is unloading
        }
      }
      const paypalEndpointLabel = document.getElementById("gb-sys04-paypal-endpoint-label");
      if (paypalEndpointLabel) {
        paypalEndpointLabel.textContent = `/api/paypal/checkout-widget?theme=${currentTheme}`;
      }
      if (paypalIframe.getAttribute("data-loaded-theme") !== currentTheme) {
        paypalIframe.setAttribute("data-loaded-theme", currentTheme);
        paypalIframe.setAttribute(
          "src",
          `https://glennbot.2.29.196.54.sslip.io/api/paypal/checkout-widget?theme=${encodeURIComponent(
            currentTheme
          )}`
        );
      }
    }
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    const toggleBtn = document.getElementById("theme-toggle");
    const normalized = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", normalized);

    if (toggleBtn) {
      const nextModeLabel =
        normalized === "dark" ? "Switch to light mode" : "Switch to dark mode";
      toggleBtn.setAttribute("aria-label", nextModeLabel);
      toggleBtn.setAttribute("title", nextModeLabel);
      toggleBtn.setAttribute(
        "aria-pressed",
        normalized === "light" ? "true" : "false"
      );
    }

    broadcastThemeChangeToGlennBotIframes(normalized);
  }

  function togglePortfolioThemeFromModal() {
    const active = getActivePortfolioTheme();
    const next = active === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (_e) {
      // Ignore storage write errors
    }
    return next;
  }

  window.togglePortfolioThemeFromModal = togglePortfolioThemeFromModal;
  window.broadcastThemeChangeToGlennBotIframes = broadcastThemeChangeToGlennBotIframes;

  function initThemeToggle() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById("theme-toggle");

    let currentTheme = root.getAttribute("data-theme") || "dark";
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        currentTheme = saved;
      }
    } catch (e) {
      // Ignore storage access errors in restricted frames
    }
    applyTheme(currentTheme);

    if (toggleBtn && !toggleBtn.dataset.themeBound) {
      toggleBtn.dataset.themeBound = "true";
      toggleBtn.addEventListener("click", () => {
        togglePortfolioThemeFromModal();
      });
    }
  }

  function initRoleTypingEffect() {
    const roleEl = document.getElementById("hero-typing-role");
    if (!roleEl || roleEl.dataset.typingInitialized) return;
    roleEl.dataset.typingInitialized = "true";

    const fullText = (
      roleEl.getAttribute("data-typing-text") ||
      roleEl.textContent ||
      "AI Automation Specialist & Web Application Developer"
    ).trim();

    roleEl.setAttribute("aria-label", fullText);
    roleEl.textContent = "";

    const charSpans = [];
    const words = fullText.split(" ");

    words.forEach((word, wIdx) => {
      const wordWrap = document.createElement("span");
      wordWrap.className = "role-word";
      wordWrap.setAttribute("aria-hidden", "true");

      for (let i = 0; i < word.length; i++) {
        const chSpan = document.createElement("span");
        chSpan.className = "role-char";
        chSpan.textContent = word[i];
        wordWrap.appendChild(chSpan);
        charSpans.push(chSpan);
      }

      roleEl.appendChild(wordWrap);

      if (wIdx < words.length - 1) {
        const spaceSpan = document.createElement("span");
        spaceSpan.className = "role-char role-space";
        spaceSpan.setAttribute("aria-hidden", "true");
        spaceSpan.textContent = " ";
        roleEl.appendChild(spaceSpan);
        charSpans.push(spaceSpan);
      }
    });

    if (!charSpans.length) return;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      charSpans.forEach((sp) => sp.classList.add("is-lit"));
      charSpans[charSpans.length - 1].classList.add("is-caret-pos");
      return;
    }

    const TYPING_SPEED_MS = 48; // Normal per-letter typing speed
    const REPEAT_DELAY_MS = 5000; // Wait 5 seconds before repeating the typing cycle
    let currentIdx = -1;

    function setCaretAt(index) {
      for (let i = 0; i < charSpans.length; i++) {
        if (i === index) {
          charSpans[i].classList.add("is-caret-pos");
        } else {
          charSpans[i].classList.remove("is-caret-pos");
        }
      }
    }

    function startTypingPass() {
      // Reset all letters to dim/faint ("malabo / matamlay na kulay") while keeping the full word intact
      for (let i = 0; i < charSpans.length; i++) {
        charSpans[i].classList.remove("is-lit", "is-caret-pos");
      }
      currentIdx = 0;

      function stepLetter() {
        if (window.__PAUSE_BG_ANIMATIONS) return;
        if (currentIdx < charSpans.length) {
          charSpans[currentIdx].classList.add("is-lit");
          setCaretAt(currentIdx);
          currentIdx++;
          window.setTimeout(stepLetter, TYPING_SPEED_MS);
        } else {
          // Keep blinking "|" at the end of the fully lit title for 5 seconds, then replay
          setCaretAt(charSpans.length - 1);
          window.setTimeout(startTypingPass, REPEAT_DELAY_MS);
        }
      }

      stepLetter();
    }

    // Start the first typing pass right as Step 3 ("AI Automation Specialist & Web Application Developer") floats in
    window.setTimeout(startTypingPass, 580);
  }

  function initScrollReveal() {
    const revealItems = Array.from(document.querySelectorAll(".scroll-reveal"));
    if (!revealItems.length) return;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      revealItems.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    revealItems.forEach((el) => {
      const rawDelay = parseInt(
        el.getAttribute("data-reveal-delay") || "0",
        10
      );
      const delayMs = Number.isFinite(rawDelay) ? Math.max(0, rawDelay) : 0;
      el.style.setProperty("--reveal-delay", `${delayMs}ms`);

      // Keep the Hero outer card container visible at t=0 so its inner .hero-intro-item elements play their sequential float-in cleanly
      if (el.classList.contains("resume-header-card")) {
        el.classList.add("is-visible");
      }
    });

    document.documentElement.classList.add("js-scroll-ready");

    let ticking = false;

    function updateRevealStates() {
      ticking = false;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const docHeight = document.documentElement.scrollHeight;
      const nearPageBottom = scrollY + vh >= docHeight - 28;

      const topExitBoundary = 82;
      const bottomEnterBoundary = nearPageBottom ? vh * 0.99 : vh * 0.91;

      revealItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const isInsideViewport =
          rect.top < bottomEnterBoundary && rect.bottom > topExitBoundary;

        if (isInsideViewport) {
          el.classList.remove("is-scrolled-past");
          el.classList.add("is-visible");
        } else if (rect.bottom <= topExitBoundary) {
          el.classList.remove("is-visible");
          el.classList.add("is-scrolled-past");
        } else {
          el.classList.remove("is-visible", "is-scrolled-past");
        }
      });
    }

    function requestTick() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateRevealStates);
      }
    }

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick, { passive: true });

    // Wait one paint frame after adding .js-scroll-ready so initial-viewport elements smoothly float in
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(updateRevealStates);
    });
  }

  function initCircuitCanvas() {
    const canvas = document.getElementById("circuit-bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let traces = [];
    let pulses = [];

    function createSeededRandom(seed) {
      let s = seed;
      return function () {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };
    }

    function buildCircuitNetwork() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth || document.documentElement.clientWidth;
      height = window.innerHeight || document.documentElement.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      traces = [];
      pulses = [];

      const rand = createSeededRandom(20261107);
      const gridStep = width < 768 ? 56 : 68;
      const cols = Math.ceil(width / gridStep) + 1;
      const rows = Math.ceil(height / gridStep) + 1;

      const traceCount = width < 768 ? 22 : 38;
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ];

      for (let t = 0; t < traceCount; t++) {
        let cx = Math.floor(rand() * cols) * gridStep;
        let cy = Math.floor(rand() * rows) * gridStep;
        const points = [{ x: cx, y: cy }];
        const segments = 3 + Math.floor(rand() * 4);

        for (let s = 0; s < segments; s++) {
          const useChamfer = s % 2 === 1 && rand() > 0.35;
          const dirIdx = useChamfer
            ? 4 + Math.floor(rand() * 4)
            : Math.floor(rand() * 4);
          const dir = dirs[dirIdx];
          const stepMult = useChamfer ? 1 : 1 + Math.floor(rand() * 3);
          const nx = cx + dir[0] * gridStep * stepMult;
          const ny = cy + dir[1] * gridStep * stepMult;

          if (
            nx < -gridStep ||
            nx > width + gridStep ||
            ny < -gridStep ||
            ny > height + gridStep
          ) {
            continue;
          }
          if (nx === cx && ny === cy) continue;

          points.push({ x: nx, y: ny });
          cx = nx;
          cy = ny;
        }

        if (points.length >= 2) {
          const segLengths = [];
          let totalLen = 0;
          for (let i = 0; i < points.length - 1; i++) {
            const dx = points[i + 1].x - points[i].x;
            const dy = points[i + 1].y - points[i].y;
            const len = Math.hypot(dx, dy);
            segLengths.push(len);
            totalLen += len;
          }

          if (totalLen > 40) {
            const isCyanVariant = t % 3 === 0;
            traces.push({
              points,
              segLengths,
              totalLen,
              isCyanVariant,
            });
          }
        }
      }

      const pulseCount = Math.min(traces.length, width < 768 ? 16 : 28);
      for (let i = 0; i < pulseCount; i++) {
        const trace = traces[i % traces.length];
        pulses.push({
          trace,
          dist: rand() * trace.totalLen,
          speed: 55 + rand() * 75,
          tailLen: 48 + rand() * 44,
          direction: i % 4 === 0 ? -1 : 1,
        });
      }
    }

    function getPointAtDistance(trace, d) {
      const clamped = Math.max(0, Math.min(trace.totalLen, d));
      let acc = 0;
      for (let i = 0; i < trace.segLengths.length; i++) {
        const segLen = trace.segLengths[i];
        if (clamped <= acc + segLen || i === trace.segLengths.length - 1) {
          const t = segLen > 0 ? (clamped - acc) / segLen : 0;
          const p0 = trace.points[i];
          const p1 = trace.points[i + 1];
          return {
            x: p0.x + (p1.x - p0.x) * t,
            y: p0.y + (p1.y - p0.y) * t,
          };
        }
        acc += segLen;
      }
      return trace.points[trace.points.length - 1];
    }

    let lastTime = performance.now();

    function renderFrame(now) {
      if (window.__PAUSE_BG_ANIMATIONS) return;
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      const isLight =
        document.documentElement.getAttribute("data-theme") === "light";

      ctx.clearRect(0, 0, width, height);

      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 0; i < traces.length; i++) {
        const tr = traces[i];
        ctx.strokeStyle = isLight
          ? tr.isCyanVariant
            ? "rgba(2, 132, 199, 0.14)"
            : "rgba(5, 150, 105, 0.15)"
          : tr.isCyanVariant
          ? "rgba(12, 230, 255, 0.10)"
          : "rgba(0, 214, 155, 0.11)";

        ctx.beginPath();
        ctx.moveTo(tr.points[0].x, tr.points[0].y);
        for (let j = 1; j < tr.points.length; j++) {
          ctx.lineTo(tr.points[j].x, tr.points[j].y);
        }
        ctx.stroke();

        const startPt = tr.points[0];
        const endPt = tr.points[tr.points.length - 1];
        ctx.fillStyle = isLight
          ? "rgba(5, 150, 105, 0.22)"
          : "rgba(0, 214, 155, 0.20)";

        ctx.beginPath();
        ctx.arc(startPt.x, startPt.y, 2.6, 0, Math.PI * 2);
        ctx.arc(endPt.x, endPt.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        if (!prefersReducedMotion) {
          p.dist += p.speed * dt * p.direction;
          if (p.direction > 0 && p.dist > p.trace.totalLen + p.tailLen) {
            p.dist = -10;
          } else if (p.direction < 0 && p.dist < -p.tailLen) {
            p.dist = p.trace.totalLen + 10;
          }
        }

        const headDist = p.dist;
        const tailDist = p.dist - p.tailLen * p.direction;

        const visibleStart = Math.max(0, Math.min(p.trace.totalLen, tailDist));
        const visibleEnd = Math.max(0, Math.min(p.trace.totalLen, headDist));

        if (Math.abs(visibleEnd - visibleStart) < 2) continue;

        const steps = 8;
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const d = visibleStart + ((visibleEnd - visibleStart) * s) / steps;
          const pt = getPointAtDistance(p.trace, d);
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }

        const headPt = getPointAtDistance(p.trace, visibleEnd);
        const tailPt = getPointAtDistance(p.trace, visibleStart);

        const grad = ctx.createLinearGradient(
          tailPt.x,
          tailPt.y,
          headPt.x,
          headPt.y
        );

        if (isLight) {
          const headColor = p.trace.isCyanVariant
            ? "rgba(2, 132, 199, 0.72)"
            : "rgba(5, 150, 105, 0.75)";
          grad.addColorStop(0, "rgba(5, 150, 105, 0)");
          grad.addColorStop(1, headColor);
        } else {
          const headColor = p.trace.isCyanVariant
            ? "rgba(12, 230, 255, 0.78)"
            : "rgba(0, 214, 155, 0.80)";
          grad.addColorStop(0, "rgba(0, 214, 155, 0)");
          grad.addColorStop(1, headColor);
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        if (headDist >= 0 && headDist <= p.trace.totalLen) {
          ctx.beginPath();
          ctx.arc(headPt.x, headPt.y, 2.7, 0, Math.PI * 2);
          ctx.fillStyle = isLight
            ? p.trace.isCyanVariant
              ? "#0284c7"
              : "#059669"
            : p.trace.isCyanVariant
            ? "#0ce6ff"
            : "#00d69b";
          ctx.fill();
        }
      }

      if (!prefersReducedMotion && !window.__PAUSE_BG_ANIMATIONS) {
        window.requestAnimationFrame(renderFrame);
      }
    }

    buildCircuitNetwork();
    window.addEventListener("resize", buildCircuitNetwork, { passive: true });
    window.requestAnimationFrame(renderFrame);
  }

  function initFeaturedProjectsInspector() {
    const modal = document.getElementById("project-inspector-modal");
    if (!modal || modal.dataset.boundInspector) return;
    modal.dataset.boundInspector = "true";

    const closeBtn = document.getElementById("project-modal-close");
    const sysIdEl = document.getElementById("modal-project-sysid");
    const categoryEl = document.getElementById("modal-project-category");
    const endpointEl = document.getElementById("modal-project-endpoint");
    const titleEl = document.getElementById("modal-project-title");

    const tabButtons = Array.from(modal.querySelectorAll("[data-modal-tab]"));
    const panelCaseStudy = document.getElementById("modal-panel-case-study");
    const panelSourceCode = document.getElementById("modal-panel-source-code");
    const panelLiveWidget = document.getElementById("modal-panel-live-widget");

    const PROJECTS_DATA = {
      "social-scheduler": {
        sysId: "SYS-01",
        category: "Social & AI Publishing",
        endpoint: "POST /api/ai/ask • POST /api/schedule • GET /api/scheduled",
        demoEndpoint: "/api/demo/ai-caption",
        title: "AI Content & Omnichannel Social Scheduler",
        tagline:
          "Context-Aware Gemini 3.5 Flash Caption Engine + Zero-RAM Zernio Media Cloud & APScheduler Queue",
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
        bottleneck:
          "Content teams and founders spend hours manually generating platform-specific captions, uploading heavy video reels across separate tabs, and tracking scheduled posts across Facebook, Instagram, TikTok, and YouTube.",
        solution:
          "Architected a unified FastAPI + APScheduler + Zernio Social API publishing engine (`routers/ai_routes.py` & `routers/scheduler_routes.py`) powered by **Gemini 3.5 Flash (`POST /api/ai/ask`)**, **PostgreSQL (`glennbot_scheduled_posts`)**, and **Google Drive Vault**. Directly powers the 3 live interactive modules below:",
        architectureSteps: [
          "**📝 Create Post (`#view-scheduler`)**: Generates platform-tailored viral titles, captions & hashtags via `POST /api/ai/ask` (`Gemini 3.5 Flash`) and attaches media via chunked streaming (`POST /api/schedule/chunked/init`, `POST /api/schedule/chunked/zernio-presign` / `/api/schedule/chunked/part-url`, and `POST /api/schedule/chunked/complete`) or Google Drive Vault (`/api/files`).",
          "**Zero-RAM Media Pipeline (`routers/scheduler_routes.py`)**: Streams video/image uploads directly to **Zernio Presigned Media Cloud** or **Google Drive Vault (`1f_3d1208297331d7315be76821c07867`)** without buffering large files in server RAM.",
          "**⏳ Queue (`#view-queue` / `GET /api/scheduled`)**: Persists jobs in self-hosted **PostgreSQL + pgvector** (`glennbot_scheduled_posts`) on Hetzner Cloud, registers exact execution timers in **APScheduler** (`post_to_facebook`, `post_to_instagram`, `post_to_tiktok`, `post_to_youtube`), and auto-reconciles live publish status with Zernio API (`sync_single_scheduled_row_with_zernio`).",
          "**📅 Calendar (`#view-calendar`)**: Visualizes all queued, scheduled, and published posts across the 4 connected showcase accounts (**Facebook: GlennBot Automations**, **Instagram: @glennard.tasico.va**, **TikTok: @glennbot.automation**, **YouTube: glennardtasico**).",
        ],
        metrics: [
          { value: "85% Faster", label: "Content Production" },
          { value: "4 Channels", label: "FB • IG • TikTok • YT" },
          { value: "24/7 Queue", label: "APScheduler + PostgreSQL (pgvector)" },
        ],
        sourceFile: "routers/ai_routes.py • routers/scheduler_routes.py (GlennBot Automations)",
        sourceCode: `# glennbot_automations/routers/ai_routes.py & routers/scheduler_routes.py
from fastapi import APIRouter, Form, File, UploadFile, Request
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import text
from datetime import datetime
from typing import Optional
import uuid, pytz

from core.database import db_engine, scheduler, _coerce_db_datetime
from services.ai_service import _execute_glennbot_ask_ai_core
from services.zernio_service import (
    _upload_local_file_to_zernio_media,
    register_scheduled_post_on_zernio,
    sync_single_scheduled_row_with_zernio,
    post_to_facebook, post_to_instagram, post_to_tiktok, post_to_youtube,
)
from services.gdrive_service import _upload_local_file_to_gdrive_temp

router = APIRouter()

# ── 1. 📝 CREATE POST: Gemini 3.5 Flash Caption & Hashtag Generator (routers/ai_routes.py) ──
@router.post("/api/ai/ask")
async def api_ask_ai(request: Request):
    data = await request.json()
    return await run_in_threadpool(
        lambda: _execute_glennbot_ask_ai_core(
            user_topic=str(data.get("topic") or data.get("prompt") or "").strip(),
            tone_str=str(data.get("tone") or "engaging").strip(),
            lang_str=str(data.get("language") or "taglish").strip(),
            post_type_str=str(data.get("post_type") or "reels").strip(),
            platforms_list=data.get("platforms") or ["facebook", "instagram", "tiktok", "youtube"],
            use_search=bool(data.get("use_search", True)),
        )
    )

# ── 2. 📝 CREATE POST -> ⏳ QUEUE: Zero-RAM Media Stream & APScheduler (routers/scheduler_routes.py) ──
@router.post("/api/schedule")
async def receive_schedule(
    platform: str = Form(...),
    post_type: str = Form(...),
    pageId: str = Form(""),
    accountName: str = Form(""),
    date_val: str = Form("", alias="date"),
    time_val: str = Form("", alias="time"),
    title: str = Form(""),
    caption: str = Form(""),
    media: Optional[UploadFile] = File(None),
    vault_media_file_id: str = Form(""),
):
    manila_tz = pytz.timezone("Asia/Manila")
    scheduled_time = manila_tz.localize(
        datetime.strptime(f"{date_val} {time_val}", "%Y-%m-%d %H:%M")
    )
    record_id = f"post_{uuid.uuid4().hex[:12]}"

    # Persist initial job state in PostgreSQL (glennbot_scheduled_posts)
    with db_engine.begin() as conn:
        conn.execute(
            text("""
                INSERT INTO glennbot_scheduled_posts
                (id, platform, page_id, account_name, post_type, caption,
                 scheduled_time, status, status_message)
                VALUES (:id, :platform, :page_id, :account_name, :post_type, :caption,
                        :sched_time, 'processing_payload', 'Streaming media to Zernio Cloud...')
            """),
            {
                "id": record_id, "platform": platform, "page_id": pageId,
                "account_name": accountName or platform.capitalize(),
                "post_type": post_type, "caption": title.strip() or caption,
                "sched_time": scheduled_time,
            },
        )

    # Stream directly to Zernio Presigned Media Cloud or Google Drive Vault (Zero RAM overhead)
    media_url = _upload_local_file_to_zernio_media(media) or _upload_local_file_to_gdrive_temp(media)

    # Register native APScheduler job & Zernio schedule for FB / IG / TikTok / YouTube
    dispatch_fn = {
        "facebook": post_to_facebook,
        "instagram": post_to_instagram,
        "tiktok": post_to_tiktok,
        "youtube": post_to_youtube,
    }[platform.lower()]

    scheduler.add_job(
        dispatch_fn, "date", run_date=scheduled_time, id=record_id, replace_existing=True,
        args=[pageId, post_type, title, caption, media_url, None, record_id],
    )
    return {"status": "success", "job_id": record_id, "scheduled_time": scheduled_time.isoformat()}

# ── 3. ⏳ QUEUE & 📅 CALENDAR: Live Status Sync (routers/scheduler_routes.py) ──
@router.get("/api/scheduled")
def get_scheduled_posts(month: Optional[int] = None, year: Optional[int] = None):
    manila_tz = pytz.timezone("Asia/Manila")
    with db_engine.connect() as conn:
        rows = conn.execute(
            text("SELECT * FROM glennbot_scheduled_posts ORDER BY scheduled_time ASC")
        ).mappings().all()

    items = []
    for row in rows:
        synced = sync_single_scheduled_row_with_zernio(dict(row))
        sched_dt = _coerce_db_datetime(row.get("scheduled_time"), manila_tz)
        if month and year and (not sched_dt or sched_dt.month != month or sched_dt.year != year):
            continue
        items.append({**dict(row), **synced, "scheduled_iso": sched_dt.isoformat() if sched_dt else ""})
    return {"status": "success", "items": items}`,
        workflowPresets: {
          "📝 Create Post — AI Caption + Multi-Platform Schedule (FB, IG, TikTok, YouTube)": {
            platforms:
              "Facebook (GlennBot Automations), Instagram (@glennard.tasico.va), TikTok (@glennbot.automation), YouTube (glennardtasico)",
            topic:
              "Launch our 24/7 AI Omnichannel Automation showcase video across Facebook, Instagram Reels, TikTok, and YouTube Shorts via Zernio Presigned Media Cloud.",
          },
          "⏳ Queue — Inspect APScheduler & Zernio Presigned Media Pipeline": {
            platforms:
              "Facebook (GlennBot Automations), Instagram (@glennard.tasico.va), TikTok (@glennbot.automation), YouTube (glennardtasico)",
            topic:
              "Inspect live APScheduler queue jobs in PostgreSQL (glennbot_scheduled_posts) and stream 4K Reel via Zero-RAM Zernio Presigned Upload.",
          },
          "📅 Calendar — Sync Published & Queued Posts Across 4 Connected Accounts": {
            platforms:
              "Facebook (GlennBot Automations), Instagram (@glennard.tasico.va), TikTok (@glennbot.automation), YouTube (glennardtasico)",
            topic:
              "Reconcile monthly content calendar status (sync_single_scheduled_row_with_zernio) across all 4 connected accounts for November 2026.",
          },
        },
        widgetFields: [
          {
            name: "workflow",
            label: "Select SYS-01 Workflow to Simulate",
            type: "select",
            options: [
              "📝 Create Post — AI Caption + Multi-Platform Schedule (FB, IG, TikTok, YouTube)",
              "⏳ Queue — Inspect APScheduler & Zernio Presigned Media Pipeline",
              "📅 Calendar — Sync Published & Queued Posts Across 4 Connected Accounts",
            ],
          },
          {
            name: "platforms",
            label: "Target Connected Accounts",
            type: "text",
            value:
              "Facebook (GlennBot Automations), Instagram (@glennard.tasico.va), TikTok (@glennbot.automation), YouTube (glennardtasico)",
          },
          {
            name: "topic",
            label: "Campaign Topic / Schedule Payload",
            type: "textarea",
            value:
              "Launch our 24/7 AI Omnichannel Automation showcase video across Facebook, Instagram Reels, TikTok, and YouTube Shorts via Zernio Presigned Media Cloud.",
          },
        ],
      },
      "omnichannel-inbox": {
        sysId: "SYS-02",
        category: "Omnichannel & AI Voice",
        endpoint:
          "POST /api/v1/voice/turn • POST /api/v1/ai/ask • /api/v1/messages/send • /api/v1/comments/reply • /api/email/messages",
        demoEndpoint: "/api/demo/inbox-triage",
        title: "Omnichannel AI Auto-Responder & Gemini Voice Q&A",
        tagline:
          "4 Live Autonomous Channels (DM, Email, Comments, AI Voice) • PostgreSQL pgvector HNSW Hybrid RAG • Gemini AI (LLM + STT + Neural TTS) • Portable n8n / Automations Modal JSON",
        pipelineNodes: [
          {
            label: "4 INBOUND CHANNELS",
            title: "✉️ DMs (FB & IG) • 📧 Email (Composio Gmail) • 💬 Comments (FB & IG) • 🎙️ Live AI Voice Calls",
            accent: false,
          },
          {
            label: "PGVECTOR RAG & GEMINI AI",
            title: "Self-Hosted PostgreSQL pgvector HNSW Hybrid RAG (Script.xlsx) + Gemini (LLM • STT • Neural TTS) + Conversations.xlsx",
            accent: true,
          },
          {
            label: "DUAL ORCHESTRATOR",
            title: "100% Pure n8n-Compatible JSON (GlennBot Automations Modal / External n8n • Automatic Failover + 503 Guard)",
            accent: false,
          },
        ],
        bottleneck:
          "Inbound leads and customer inquiries arrive simultaneously across 4 live channels—Facebook & Instagram DMs, Gmail email threads, social post comments, and live voice inquiries—causing slow manual replies, missed calls, hallucinated AI answers without strict knowledge grounding, fragmented thread memory across sheets, and fragile platform-locked automation scripts.",
        solution:
          "Engineered a 4-channel, 100% pure n8n-compatible JSON automation suite hosted on **Hetzner Cloud VPS** (`https://glennbot.2.29.196.54.sslip.io/`) powered by **Python FastAPI**, **Self-Hosted PostgreSQL + `pgvector` HNSW Hybrid RAG (`Script.xlsx`)**, **Gemini AI (LLM + STT + Neural TTS)**, **Google Drive & Excel Sync (`Conversations.xlsx`)**, **Composio (Gmail)**, and **Meta Graph API (FB/IG)**. Every SYS-02 workflow executes natively inside **GlennBot Automations Modal** OR imports directly into **external n8n** with zero code changes—featuring automatic failover and a strict **`503 workflow_inactive`** guard whenever a workflow is paused.",
        architectureSteps: [
          "**✉️ Direct Messages — FB & IG DMs (13-Node JSON Workflow • `Portfolio_SYS02_Auto_Reply_DM_Workflow.json`)**: Listens on event `message.received` under a deterministic FIFO queue, retrieves sliding-window history from **`Conversations.xlsx` (Sheet2)**, grounds Gemini against **`Script.xlsx`** via PostgreSQL `pgvector` HNSW Hybrid RAG, dispatches via `POST /api/v1/messages/send` (Meta Graph API / Zernio), and logs every turn back to Sheet2.",
          "**📧 Email Threads — Gmail via Composio (13-Node JSON Workflow • `Portfolio_SYS02_Auto_Reply_Email_Workflow.json`)**: Triggered on `email.received` in a FIFO queue, loads prior email context from **`Conversations.xlsx` (Sheet3)**, retrieves verified knowledge from **`Script.xlsx`** via `pgvector` Hybrid RAG, sends structured replies through **Composio Gmail OAuth** (`GMAIL_SEND_EMAIL`), and syncs verified replies via `GET /api/email/messages?folder=sent`.",
          "**💬 Social Post Comments — FB & IG Comments (13-Node JSON Workflow • `Portfolio_SYS02_Auto_Reply_Post_Workflow.json`)**: Triggered on `comment.received` in a FIFO queue, queries **`Script.xlsx`** via `pgvector` Hybrid RAG and **`Conversations.xlsx` (Sheet1)** memory, and publishes accurate public replies via `POST /api/v1/comments/reply`.",
          "**🎙️ Live AI Voice Calls — 11-Node Pure-JSON Voice Receptionist (`Portfolio_SYS02_Auto_Reply_Voice_Call_Workflow.json`)**: Triggered by webhook `glennbot-automations-voice-call-ai-agent` (`voice.received`): **(1)** Webhook Trigger → **(2)** Transcribe Voice Audio (**Gemini STT**) → **(3)** Read **`Conversations.xlsx` Sheet2** (sliding-window call memory) → **(4)** Search **`Script.xlsx`** via **PostgreSQL `pgvector` HNSW Hybrid RAG** → **(5)** Build Spoken Prompt → **(6)** Save Caller Turn → **(7)** Generate Spoken AI Reply (**Gemini LLM**) → **(8)** Synthesize Neural Voice Audio (**Gemini Neural TTS WAV** across 5 voices: `Kore`, `Puck`, `Charon`, `Fenrir`, `Zephyr` + graceful browser `SpeechSynthesis` fallback) → **(9)** Format Response & Detect Booking Intent → **(10)** Save AI Turn to **`Conversations.xlsx`** → **(11)** Respond to Webhook.",
        ],
        caseStudyHighlights: [
          {
            kicker: "Dual-Orchestrator Portability",
            title: "GlennBot Automations Modal ↔ External n8n",
            body: "All 4 workflows (50 total JSON nodes: 13 + 13 + 13 + 11) are 100% pure n8n-compatible JSON with zero hardcoded backend bypasses—executing natively in GlennBot Automations Modal or importing into external n8n with automatic failover and a strict HTTP 503 workflow_inactive guard when paused.",
          },
          {
            kicker: "Zero-Hallucination Grounding",
            title: "PostgreSQL pgvector HNSW Hybrid RAG + Memory",
            body: "Every text and voice turn combines pgvector cosine similarity with keyword scoring over Script.xlsx alongside sliding-window conversation memory in Conversations.xlsx (Sheet1 Comments, Sheet2 DMs & Voice, Sheet3 Email).",
          },
          {
            kicker: "Interactive Voice Conversion",
            title: "Booking-Intent Detection & 5 Neural Voices",
            body: "The 11-node Voice Receptionist detects scheduling intent (wants_booking) in real time, renders an instant Book Discovery Call CTA into the live calendar, and synthesizes natural Gemini Neural TTS WAV audio across Kore, Puck, Charon, Fenrir, and Zephyr.",
          },
          {
            kicker: "Enterprise Scale Path",
            title: "Zero-Cost Webhook Pipeline → Sub-Second Telephony",
            body: "Proves full STT → pgvector RAG → Spoken LLM → Neural TTS orchestration at near-zero webhook cost, while cleanly scaling to sub-second streaming telephony (WebRTC, Twilio Media Streams, or Vapi) for enterprise call centers without rewriting RAG or workflow logic.",
          },
        ],
        workflows: [
          {
            slot: "dm",
            title: "Auto Reply to Direct Messages (FB & IG)",
            nodes: "13 Nodes",
            jsonFile: "Portfolio_SYS02_Auto_Reply_DM_Workflow.json",
            meta: "Event: message.received • Conversations.xlsx (Sheet2) • FIFO Queue",
            description: "Meta Graph / Zernio DM ingest -> pgvector Hybrid RAG (Script.xlsx) -> Gemini reply -> Sheet2 memory log.",
            viewerUrl: "https://glennbot.2.29.196.54.sslip.io/api/automations/workflow-viewer?slot=dm",
            isVoice: false,
          },
          {
            slot: "email",
            title: "Auto Reply to Email Threads (Gmail via Composio)",
            nodes: "13 Nodes",
            jsonFile: "Portfolio_SYS02_Auto_Reply_Email_Workflow.json",
            meta: "Event: email.received • Conversations.xlsx (Sheet3) • FIFO Queue",
            description: "Composio Gmail trigger -> pgvector Hybrid RAG (Script.xlsx) -> Gemini email_reply -> GMAIL_SEND_EMAIL & Sheet3 log.",
            viewerUrl: "https://glennbot.2.29.196.54.sslip.io/api/automations/workflow-viewer?slot=email",
            isVoice: false,
          },
          {
            slot: "post",
            title: "Auto Reply to Social Post Comments (FB & IG)",
            nodes: "13 Nodes",
            jsonFile: "Portfolio_SYS02_Auto_Reply_Post_Workflow.json",
            meta: "Event: comment.received • Conversations.xlsx (Sheet1) • FIFO Queue",
            description: "FB/IG comment webhook -> pgvector Hybrid RAG (Script.xlsx) -> Gemini comment_reply -> public comment dispatch.",
            viewerUrl: "https://glennbot.2.29.196.54.sslip.io/api/automations/workflow-viewer?slot=post",
            isVoice: false,
          },
          {
            slot: "voice",
            title: "Auto Reply to Voice Calls (AI Voice Receptionist)",
            nodes: "11 Nodes",
            jsonFile: "Portfolio_SYS02_Auto_Reply_Voice_Call_Workflow.json",
            meta: "Event: voice.received • Webhook: glennbot-automations-voice-call-ai-agent • Sheet2",
            description: "Gemini STT -> Sheet2 call memory -> pgvector HNSW RAG -> Spoken LLM -> Gemini Neural TTS WAV (5 voices) -> Booking intent -> Respond to Webhook.",
            viewerUrl: "https://glennbot.2.29.196.54.sslip.io/api/automations/workflow-viewer?slot=voice",
            isVoice: true,
          },
        ],
        apiSpecs: [
          { method: "GET", path: "/api/v1/voice/status", scope: "GlennBot VPS", desc: "Returns active_orchestrator (automations_modal / n8n / none) and 5 Gemini Neural TTS voices." },
          { method: "POST", path: "/api/v1/voice/turn", scope: "GlennBot VPS", desc: "Executes the 11-node pure-JSON voice.received workflow; returns HTTP 503 workflow_inactive when paused." },
          { method: "POST", path: "/api/v1/voice/transcribe", scope: "GlennBot VPS", desc: "Gemini STT endpoint converting caller WebM/MP4 audio into clean transcripts." },
          { method: "POST", path: "/api/v1/voice/synthesize", scope: "GlennBot VPS", desc: "Gemini Neural TTS WAV synthesis (Kore, Puck, Charon, Fenrir, Zephyr) with browser fallback." },
          { method: "GET", path: "/api/demo/voice-status", scope: "Portfolio Proxy", desc: "Zero-secret server-side proxy fetching voice orchestrator health for the portfolio modal." },
          { method: "POST", path: "/api/demo/voice-turn", scope: "Portfolio Proxy", desc: "Zero-secret server-side proxy (65s timeout) forwarding voice turns & passing through 503 paused status." },
          { method: "POST", path: "/api/v1/ai/ask", scope: "GlennBot VPS", desc: "PostgreSQL pgvector HNSW Hybrid RAG (Script.xlsx) + Gemini LLM reply generator." },
          { method: "POST", path: "/api/v1/messages/send", scope: "GlennBot VPS", desc: "Dispatches automated FB/IG Direct Message replies via Meta Graph API / Zernio." },
          { method: "POST", path: "/api/v1/comments/reply", scope: "GlennBot VPS", desc: "Publishes automated replies to Facebook & Instagram social post comments." },
          { method: "GET", path: "/api/email/messages", scope: "GlennBot VPS", desc: "Reads Composio Gmail OAuth inbox & sent threads synced with Conversations.xlsx (Sheet3)." },
          { method: "POST", path: "/api/v1/spreadsheets/append-row", scope: "GlennBot VPS", desc: "Logs caller/sender turns and AI replies into Google Drive Conversations.xlsx (Sheet1–Sheet3)." },
        ],
        metrics: [
          { value: "24/7 Live", label: "Automations Modal + n8n" },
          { value: "4 Live Channels", label: "DM • Email • Comments • Voice" },
          { value: "100% Pure JSON", label: "pgvector RAG • Gemini STT/TTS" },
        ],
        sourceFile:
          "routers/voice_routes.py • routers/ai_routes.py • routers/webhooks_routes.py • routers/automations_routes.py • routers/email_accounts_routes.py",
        sourceCode: `# glennbot_automations (Hetzner VPS: https://glennbot.2.29.196.54.sslip.io/)
# 4-Channel SYS-02: Omnichannel AI Auto-Responder & Live AI Voice Receptionist
# Pure n8n-Compatible JSON Workflows: DM (13 nodes) • Email (13 nodes) • Post Comments (13 nodes) • Voice Calls (11 nodes)
from fastapi import APIRouter, Request, Query
from fastapi.responses import JSONResponse
from fastapi.concurrency import run_in_threadpool
from routers.internal_api_routes import _verify_internal_api_key
from services.ai_service import _execute_glennbot_ask_ai_core
from services.voice_service import (
    get_active_voice_orchestrator,
    dispatch_voice_received_workflow,
    transcribe_audio_with_gemini,
    synthesize_neural_tts_wav,
)

router = APIRouter()

# ── 1. 🎙️ LIVE AI VOICE CALLS: 11-Node Pure-JSON Orchestrator (routers/voice_routes.py) ──
# Portfolio Proxy: GET /api/demo/voice-status & POST /api/demo/voice-turn (65s timeout, zero browser secrets)
@router.get("/api/v1/voice/status")
async def v1_voice_status(request: Request):
    _verify_internal_api_key(request)
    # Reports active_orchestrator: "automations_modal" | "n8n" | "none"
    return await get_active_voice_orchestrator(
        event="voice.received",
        webhook_slug="glennbot-automations-voice-call-ai-agent",
        available_voices=["Kore", "Puck", "Charon", "Fenrir", "Zephyr"],
    )

@router.post("/api/v1/voice/turn")
async def v1_voice_turn(request: Request):
    _verify_internal_api_key(request)
    payload = await request.json()
    # Runs Portfolio_SYS02_Auto_Reply_Voice_Call_Workflow.json (11 nodes):
    # Webhook -> Gemini STT -> Read Conversations.xlsx (Sheet2) -> pgvector HNSW RAG (Script.xlsx)
    # -> Build Spoken Prompt -> Save Caller Turn -> Spoken Gemini Reply -> Gemini Neural TTS WAV
    # -> Format & Detect Booking Intent -> Save AI Turn -> Respond to Webhook
    result = await dispatch_voice_received_workflow(payload)
    if result.get("error") == "workflow_inactive":
        return JSONResponse(status_code=503, content=result)
    return result

@router.post("/api/v1/voice/transcribe")
async def v1_voice_transcribe(request: Request):
    _verify_internal_api_key(request)
    data = await request.json()
    return await transcribe_audio_with_gemini(
        audio_base64=data["audio_base64"],
        audio_mime_type=data.get("audio_mime_type", "audio/webm"),
    )

@router.post("/api/v1/voice/synthesize")
async def v1_voice_synthesize(request: Request):
    _verify_internal_api_key(request)
    data = await request.json()
    return await synthesize_neural_tts_wav(
        text=data["text"],
        voice_name=data.get("voice_name", "Kore"),
    )

# ── 2. 🧠 PGVECTOR HNSW HYBRID RAG + GEMINI AI (routers/ai_routes.py) ──
@router.post("/api/v1/ai/ask")
async def v1_ask_glennbot_ai(request: Request):
    _verify_internal_api_key(request)
    data = await request.json()
    # Searches Script.xlsx via self-hosted PostgreSQL pgvector HNSW cosine + keyword Hybrid RAG
    return await run_in_threadpool(
        lambda: _execute_glennbot_ask_ai_core(
            user_topic=str(data.get("message") or data.get("prompt") or "").strip(),
            mode_str=str(data.get("mode") or "chatbot_reply").strip(),  # dm | email | comment | voice
            sender_name=str(data.get("sender_name") or "Client").strip(),
            use_excel_kb=True,
        )
    )

# ── 3. ✉️ DM, 💬 COMMENT & 📧 EMAIL DISPATCH (automations_routes.py & email_accounts_routes.py) ──
@router.post("/api/v1/messages/send")
async def api_v1_send_message(request: Request):
    _verify_internal_api_key(request)
    data = await request.json()
    return await _dispatch_meta_dm_reply(
        account_id=data["account_id"],
        conversation_id=data["conversation_id"],
        platform=data.get("platform", "facebook"),
        message=data["message"],
    )

@router.post("/api/v1/comments/reply")
async def api_v1_reply_to_comment(request: Request):
    _verify_internal_api_key(request)
    data = await request.json()
    return await _dispatch_comment_reply(
        post_id=data["post_id"], comment_id=data["comment_id"], message=data["message"]
    )

@router.get("/api/email/messages")
async def api_get_single_account_emails(
    account_id: str = Query("gmail_glennard_tasico_va"),
    folder: str = Query("sent"),
    limit: int = Query(30),
):
    return await _sync_composio_gmail_messages(
        account_id=account_id,
        account_email="glennard.tasico.va@gmail.com",
        folder=folder,
        limit=limit,
    )`,
        channelPresets: {
          "💬 Post a Comment (13-Node FB & IG Comment Workflow — comment.received)": {
            sender: "@client_lead_ph (Facebook / Instagram Post Comment)",
            message:
              "Hi Glennard! Can you build custom webhooks, n8n workflows, and AI chatbots for my business?",
          },
          "✉️ Send a DM (13-Node FB & IG DM Workflow — message.received)": {
            sender: "@portfolio_client_dm (FB Messenger / IG DM • Conversations.xlsx Sheet2)",
            message:
              "Hi Glennard! What Virtual Assistant & AI Automation services do you offer and what is your current availability?",
          },
          "📧 Send an Email (13-Node Composio Gmail Workflow — email.received)": {
            sender: "client@enterprise-ops.io -> glennard.tasico.va@gmail.com",
            message:
              "Hi Glennard! Tell me more about your GlennBot Automations dashboard and custom web app projects.",
          },
          "🎙️ Talk to AI Voice Agent (11-Node Live Voice Receptionist — voice.received)": {
            sender: "Portfolio Visitor (Voice Session • Kore Neural TTS)",
            message:
              "Hi! I'd like to hear about Glennard's AI automation stack and book a discovery call.",
          },
        },
        widgetFields: [
          {
            name: "channel",
            label: "Inbound Source Channel (4 Live Autonomous Channels)",
            type: "select",
            options: [
              "💬 Post a Comment (13-Node FB & IG Comment Workflow — comment.received)",
              "✉️ Send a DM (13-Node FB & IG DM Workflow — message.received)",
              "📧 Send an Email (13-Node Composio Gmail Workflow — email.received)",
              "🎙️ Talk to AI Voice Agent (11-Node Live Voice Receptionist — voice.received)",
            ],
          },
          {
            name: "sender",
            label: "Sender Handle / Caller Identity",
            type: "text",
            value: "@client_lead_ph (Facebook / Instagram Post Comment)",
          },
          {
            name: "message",
            label: "Sample Message or Spoken Transcript",
            type: "textarea",
            value:
              "Hi Glennard! Can you build custom webhooks, n8n workflows, and AI chatbots for my business?",
          },
        ],
      },
      "calendar-orchestrator": {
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
      },
      "sheets-capacity-sync": {
        sysId: "SYS-04",
        category: "Payments & Fulfillment",
        endpoint: "POST /api/paypal/capture-order • POST /api/v1/spreadsheets/append-row",
        demoEndpoint: "/api/demo/paypal-sync",
        title: "PayPal Payment, Receipt & Customer Sync Engine",
        tagline:
          "Zero-Secret PayPal Checkout, Automated Gmail Receipt Fulfillment & Real-Time n8n Paid Customer.xlsx Sync",
        pipelineNodes: [
          {
            label: "01 • PayPal Checkout",
            title: "Theme-Adaptive Hosted Widget (/api/paypal/capture-order)",
            accent: false,
          },
          {
            label: "02 • Receipt & n8n Trigger",
            title: "Gmail Receipt (glennard.tasico.va@gmail.com) + payment.completed",
            accent: true,
          },
          {
            label: "03 • Paid Customer Sync",
            title: "Receipt Parser → Paid Customer.xlsx (Google Drive)",
            accent: false,
          },
        ],
        bottleneck:
          "Digital product sellers and service teams often verify PayPal payments manually, copy-paste Order and Capture IDs into confirmation emails, and hand-type buyer details into tracking spreadsheets—causing fulfillment delays, duplicate entries, and security risks when payment keys are placed in frontend repositories.",
        solution:
          "Built a 3-stage zero-secret payment and fulfillment pipeline powered by FastAPI, PayPal REST v2, Composio/Gmail SMTP, n8n workflows, and 2-way Google Drive Excel sync. Stage 1 embeds GlennBot's Dark/Light theme-adaptive PayPal Sandbox checkout iframe with zero PayPal credentials stored in the Portfolio repository. Stage 2 captures approved orders server-side via POST /api/paypal/capture-order, dispatches an automated digital product receipt email from glennard.tasico.va@gmail.com, and emits the payment.completed event. Stage 3 triggers the active n8n workflow ('Portfolio SYS-04 — PayPal Paid Customer Logger'), which parses the receipt email fields and atomically upserts Columns A–F (Full Name, Amount Paid, PayPal Order ID, Transaction / Capture ID, Date & Time Manila, Status) into Paid Customer.xlsx by Order ID while syncing live to the Read-Only Paid Customer List viewer.",
        architectureSteps: [
          "💳 Zero-Secret PayPal Checkout: Loads GlennBot's theme-adaptive /api/paypal/checkout-widget iframe and initializes orders securely through POST /api/paypal/create-order.",
          "📧 Server-Side Capture & Receipt Fulfillment: POST /api/paypal/capture-order verifies payment with PayPal REST v2, emails the digital product receipt from glennard.tasico.va@gmail.com, and fires payment.completed.",
          "🤖 Active n8n Receipt Parser Workflow: Filters payment.completed events from glennard.tasico.va@gmail.com and extracts Full Name, Amount Paid, PayPal Order ID, Capture ID, Manila timestamp, and Status.",
          "📊 Atomic Paid Customer.xlsx Upsert: Calls POST /api/v1/spreadsheets/append-row (match_column: 'C') to upsert the customer row without overwriting Row 1 headers, syncing to Google Drive & the Read-Only Viewer.",
        ],
        metrics: [
          { value: "0 Secrets", label: "In Portfolio Repo" },
          { value: "6 Columns", label: "Live Paid Customer Sync" },
          { value: "100% Auto", label: "Receipt + Sheet Upsert" },
        ],
        sourceFile: "glennbot_automations/routers/automations_routes.py",
        sourceCode: `from datetime import datetime
from zoneinfo import ZoneInfo
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(tags=["PayPal Fulfillment & Paid Customer Sync"])
MANILA_TZ = ZoneInfo("Asia/Manila")

class PayPalCaptureRequest(BaseModel):
    order_id: str
    customer_name: str = "Portfolio Client"
    customer_email: str
    amount: str = "0.00"
    currency: str = "USD"
    send_receipt_email: bool = True

@router.post("/api/paypal/capture-order")
async def capture_paypal_order_and_sync_sheet(payload: PayPalCaptureRequest):
    # 1. Verify & capture order server-side via PayPal REST v2 (zero secrets in Portfolio)
    capture_id = await paypal_rest_v2_capture(payload.order_id)
    paid_at_manila = datetime.now(MANILA_TZ).strftime("%Y-%m-%d %I:%M:%S %p")
    amount_label = f"$\{payload.amount\} \{payload.currency\}"

    # 2. Send automated Digital Product & Receipt Email via glennard.tasico.va@gmail.com
    receipt_result = await send_gmail_receipt(
        from_email="glennard.tasico.va@gmail.com",
        to_email=payload.customer_email,
        customer_name=payload.customer_name,
        order_id=payload.order_id,
        capture_id=capture_id,
        amount_paid=amount_label,
        paid_at=paid_at_manila,
    )

    # 3. Emit payment.completed event -> Active n8n Paid Customer Logger workflow
    payment_record = {
        "full_name": payload.customer_name,
        "amount_paid": amount_label,
        "paypal_order_id": payload.order_id,
        "capture_id": capture_id,
        "date_time_manila": paid_at_manila,
        "status": "COMPLETED",
        "receipt_from": "glennard.tasico.va@gmail.com",
    }
    _dispatch_outbound_n8n_webhook_async("payment.completed", payment_record)

    # 4. Atomic upsert into Paid Customer.xlsx (Sheet1, match_column="C" -> PayPal Order ID)
    sheet_sync = await append_or_upsert_spreadsheet_row(
        workbook_id="Paid Customer.xlsx",
        sheet_name="Sheet1",
        match_column="C",
        match_value=payload.order_id,
        row={
            "A": payload.customer_name,     # Full Name
            "B": amount_label,              # Amount Paid
            "C": payload.order_id,          # PayPal Order ID
            "D": capture_id,                # Transaction / Capture ID
            "E": paid_at_manila,            # Date & Time (Manila)
            "F": "COMPLETED",               # Status
        },
    )
    return {"status": "COMPLETED", "receipt": receipt_result, "sheet_sync": sheet_sync}`,
        widgetFields: [
          {
            name: "customer_name",
            label: "Customer Full Name",
            type: "text",
            value: "Glennard Tasico",
          },
          {
            name: "payment_mode",
            label: "PayPal Fulfillment Mode",
            type: "select",
            options: [
              "PayPal Sandbox Capture + Gmail Receipt + Paid Customer.xlsx Sync",
              "Upsert Existing Order ID (match_column: C)",
              "Digital Product Receipt Dispatch (glennard.tasico.va@gmail.com)",
            ],
          },
          {
            name: "amount_usd",
            label: "Payment Amount (USD)",
            type: "text",
            value: "$0.00 USD (Free Sample Test Payment)",
          },
        ],
      },
      "vapi-voice-booking": {
        sysId: "SYS-05",
        title: "VAPI AI Voice Receptionist & Live Appointment Booking",
        category: "Voice AI & Scheduling",
        endpoint: "GET /api/v1/portfolio/vapi/config • POST /api/v1/calendar/schedule • POST /api/v1/spreadsheets/append-row",
        demoEndpoint: "/api/demo/vapi-booking",
        tagline:
          "Real-Time VAPI Voice AI, Multi-Timezone DST-Safe Calendar Availability, 3-Step Stop-and-Spell Email Verification & Live Appointment.xlsx Sync",
        pipelineNodes: [
          {
            label: "01 • VAPI Voice AI",
            title: "English, Tagalog & Taglish (Riley)",
            accent: false,
          },
          {
            label: "02 • Pure-JSON Tool",
            title: "vapi.tool_call (Automations / n8n)",
            accent: true,
          },
          {
            label: "03 • Live Calendar",
            title: "DST-Safe Multi-Timezone Overlap Check",
            accent: false,
          },
          {
            label: "04 • 3-Step Verify",
            title: "Stop-and-Spell Email & Phone Confirm",
            accent: true,
          },
          {
            label: "05 • Invite & Log",
            title: "Google Meet / Zoom + Appointment.xlsx",
            accent: false,
          },
        ],
        caseStudyHighlights: [
          {
            kicker: "Global Scheduling",
            title: "Global Multi-Timezone",
            body: "Supports callers in Asia/Manila, US Eastern/Pacific, Europe/London, Asia/Dubai, and Australia/Sydney with automatic DST-safe IANA conversion.",
          },
          {
            kicker: "Conflict Prevention",
            title: "Zero Double-Bookings",
            body: "Every requested slot runs live overlap detection against existing Google Calendar events before confirming or offering alternative open windows.",
          },
          {
            kicker: "High-Precision Capture",
            title: "3-Step Email Accuracy",
            body: "Stop-and-Spell protocol eliminates ASR typos: the caller spells the email, Riley repeats it back character-by-character, and waits for an explicit 'Yes'.",
          },
          {
            kicker: "Zero-Lock-In Architecture",
            title: "100% Pure JSON Portable",
            body: "Zero hardcoded calendar or spreadsheet logic in the Portfolio backend—works seamlessly inside GlennBot Automations Modal or pasted into external n8n.",
          },
        ],
        workflows: [
          {
            title: "Portfolio SYS-05 — VAPI Live Calendar Booking",
            nodes: "Pure JSON",
            meta: "Event: vapi.tool_call • Google Calendar / Zoom + Appointment.xlsx",
            description:
              "Handles check_calendar_availability and book_calendar_meeting VAPI tool calls with DST-safe global timezone overlap checks, Google Meet / Zoom invite creation, Pending fallback when organizer auth is offline, and 10-column Appointment.xlsx logging.",
            jsonFile: "Portfolio_SYS05_VAPI_Appointment_Booking_Workflow.json",
            viewerUrl:
              "https://glennbot.2.29.196.54.sslip.io/api/v1/automations/workflow-viewer?slot=sys05",
            isVoice: true,
          },
        ],
        apiSpecs: [
          {
            method: "GET",
            path: "/api/v1/portfolio/vapi/config",
            scope: "Public Config",
            desc: "Returns dual-track public VAPI assistant_id, public_key, live booking_automation_active status, calendar_host_email, and viewer URLs (top-level SYS-05 demo sandbox + nested live_audit real client track) with zero private secrets exposed.",
          },
          {
            method: "GET",
            path: "/api/v1/calendar/events",
            scope: "Availability",
            desc: "Queries live calendar events across global IANA timezones for real-time DST-safe overlap detection during voice calls.",
          },
          {
            method: "POST",
            path: "/api/v1/calendar/schedule",
            scope: "Booking",
            desc: "Creates the Google Meet or Zoom calendar invite and returns the confirmed join URL (or flags Pending if organizer is signed out).",
          },
          {
            method: "POST",
            path: "/api/v1/spreadsheets/append-row",
            scope: "Live Log",
            desc: "Appends all 10 verified appointment columns into Appointment.xlsx synced live with Google Drive and the Read-Only Viewer.",
          },
          {
            method: "GET",
            path: "/api/v1/automations/workflow-viewer?slot=sys05",
            scope: "Canvas",
            desc: "Theme-adaptive read-only workflow canvas supporting Dark/Light URL params and instant GLENNBOT_THEME_CHANGE postMessage updates.",
          },
          {
            method: "GET",
            path: "/api/v1/automations/spreadsheet-viewer?slot=sys05",
            scope: "Live Sheet",
            desc: "Theme-adaptive 10-column live Appointment.xlsx viewer with 8-second auto-refresh.",
          },
        ],
        bottleneck:
          "Manual phone and chat appointment booking creates missed calls, timezone math errors across global clients (PH, US, UK, Dubai, AU), double-booked calendar slots, and misheard email addresses from speech-to-text transcription that bounce meeting invites.",
        solution:
          "Built SYS-05 as a 100% pure JSON-driven VAPI Voice AI receptionist orchestrated through GlennBot Automations & n8n. Callers speak naturally in English, Tagalog, or Taglish to Riley—who checks real-time DST-safe multi-timezone availability, enforces a strict 3-Step Stop-and-Spell email & phone verification protocol, dispatches Google Meet or Zoom invites, and logs all 10 booking columns live to Appointment.xlsx with resilient Pending fallback whenever the organizer is signed out.",
        architectureSteps: [
          "Caller Speaks Naturally (English, Tagalog, or Taglish) → VAPI voice assistant invokes check_calendar_availability.",
          "Pure-JSON Workflow Execution (vapi.tool_call) → GlennBot Automations / n8n queries GET /api/v1/calendar/events and performs DST-safe global timezone overlap checking across IANA zones (PH, US, UK, Dubai, AU).",
          "3-Step Stop-and-Spell Email & Phone Verification → Caller spells email → AI repeats letter-by-letter → waits for explicit 'Yes' confirmation before booking.",
          "Live Booking & Invite Dispatch → book_calendar_meeting calls POST /api/v1/calendar/schedule (creates Google Meet / Zoom link and dispatches calendar invites) + POST /api/v1/spreadsheets/append-row to log the booking into Appointment.xlsx.",
          "Resilient Organizer Fallback → Even if the organizer is signed out of Google Calendar, the workflow gracefully preserves the booking in Appointment.xlsx with Status = Pending (Send Invite Later) and confirms orally to the caller.",
        ],
        metrics: [
          { value: "Global IANA", label: "Multi-Timezone DST-Safe" },
          { value: "0 Conflicts", label: "Live Calendar Overlap Check" },
          { value: "3-Step Spell", label: "Verified Caller Email" },
          { value: "100% JSON", label: "Portable Modal & n8n" },
        ],
        sourceFile: "glennbot_automations/workflows/Portfolio_SYS05_VAPI_Appointment_Booking_Workflow.json",
        sourceCode: `// SYS-05 Pure-JSON VAPI Tool-Call Orchestration Contract
// Executed inside GlennBot Automations Modal or external n8n (zero hardcoded Portfolio booking logic)

async function handleVapiToolCall(event) {
  const { toolName, args } = event; // event.type === "vapi.tool_call"

  if (toolName === "check_calendar_availability") {
    // 1. Query live events with DST-safe global IANA timezone window
    const events = await fetchGlennBot("/api/v1/calendar/events", {
      query: {
        start_iso: args.start_iso,
        end_iso: args.end_iso,
        timezone: args.timezone_iana, // e.g., Asia/Manila, America/New_York, Europe/London
      },
    });
    return detectOverlapAndSuggestSlots(events, args);
  }

  if (toolName === "book_calendar_meeting") {
    // 2. Requires explicit 3-Step Stop-and-Spell email confirmation from caller
    let inviteStatus = "Confirmed";
    let meetingLink = "";
    try {
      const scheduled = await fetchGlennBot("/api/v1/calendar/schedule", {
        method: "POST",
        body: {
          caller_name: args.caller_name,
          caller_email: args.verified_email,
          caller_phone: args.caller_phone,
          start_iso: args.start_iso,
          end_iso: args.end_iso,
          timezone: args.timezone_iana,
          platform: args.meeting_platform, // "Google Meet" | "Zoom"
        },
      });
      meetingLink = scheduled.meeting_url || "";
    } catch (_organizerSignedOut) {
      // 3. Resilient fallback: preserve booking cleanly when organizer auth is offline
      inviteStatus = "Pending (Send Invite Later)";
    }

    // 4. Append all 10 columns live into Appointment.xlsx
    return fetchGlennBot("/api/v1/spreadsheets/append-row", {
      method: "POST",
      body: {
        workbook: "Appointment.xlsx",
        row: {
          caller_name: args.caller_name,
          caller_email: args.verified_email,
          caller_phone: args.caller_phone,
          timezone: args.timezone_iana,
          platform: args.meeting_platform,
          meeting_link: meetingLink,
          status: inviteStatus,
        },
      },
    });
  }
}`,
        widgetFields: [
          {
            name: "caller_name",
            label: "Caller Full Name",
            type: "text",
            value: "Alex Rivera",
          },
          {
            name: "caller_email",
            label: "Verified Caller Email (Stop-and-Spell)",
            type: "text",
            value: "alex.rivera@example.com",
          },
          {
            name: "timezone_iana",
            label: "Caller Timezone (IANA)",
            type: "select",
            options: [
              "Asia/Manila",
              "America/New_York",
              "America/Los_Angeles",
              "Europe/London",
              "Asia/Dubai",
              "Australia/Sydney",
            ],
          },
          {
            name: "meeting_platform",
            label: "Meeting Platform",
            type: "select",
            options: ["Google Meet", "Zoom"],
          },
        ],
      },
    };
    PROJECTS_DATA["crm-batch-outreach"] = PROJECTS_DATA["calendar-orchestrator"];
    PROJECTS_DATA["paypal-payment-sync"] = PROJECTS_DATA["sheets-capacity-sync"];
    PROJECTS_DATA["sys05-vapi-booking"] = PROJECTS_DATA["vapi-voice-booking"];
    window.projectCaseStudies = PROJECTS_DATA;

    let activeProjectId = "social-scheduler";
    let activeTab = "case-study";

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function formatInlineMarkdown(str) {
      return escapeHtml(str)
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");
    }

    // Auto-Authenticated Live Expanded Views Registry for SYS-01 via /glennbot-popout proxy
    const SYS01_LIVE_EXPANDED_VIEWS = {
      scheduler: {
        tab: "scheduler",
        shortLabel: "📝 Create Post",
        title: "Create Post Expanded View",
        fullTitle: "Create & Schedule Post — Expanded View",
        subtitle: "Multi-Platform Publisher, Media Studio & AI Caption Workspace",
        icon: "fas fa-paper-plane",
        width: 1240,
        height: 860,
        url: "/glennbot-popout?popout_mode=workspace_view&tab=scheduler",
        upstreamUrl: `${GLENNBOT_BASE_URL}/?popout_mode=workspace_view&tab=scheduler`,
      },
      queue: {
        tab: "queue",
        shortLabel: "⏳ Queue",
        title: "Queue Expanded View",
        fullTitle: "Publishing Queue & History — Expanded View",
        subtitle: "Live Scheduled, Published & Draft Social Posts Monitor",
        icon: "fas fa-stream",
        width: 1220,
        height: 840,
        url: "/glennbot-popout?popout_mode=workspace_view&tab=queue",
        upstreamUrl: `${GLENNBOT_BASE_URL}/?popout_mode=workspace_view&tab=queue`,
      },
      calendar: {
        tab: "calendar",
        shortLabel: "📅 Calendar",
        title: "Calendar Expanded View",
        fullTitle: "Social Media Content Calendar — Expanded View",
        subtitle: "Visual Monthly Schedule of Queued & Published Omnichannel Social Posts",
        icon: "fas fa-calendar-alt",
        width: 1260,
        height: 860,
        url: "/glennbot-popout?popout_mode=workspace_view&tab=calendar",
        upstreamUrl: `${GLENNBOT_BASE_URL}/?popout_mode=workspace_view&tab=calendar`,
      },
    };

    let activeSys01ExpandedTab = "scheduler";

    function setActiveTab(tabName) {
      activeTab = tabName;
      tabButtons.forEach((btn) => {
        const isMatch = btn.getAttribute("data-modal-tab") === tabName;
        btn.classList.toggle("is-active", isMatch);
        btn.setAttribute("aria-selected", isMatch ? "true" : "false");
      });

      const map = {
        "case-study": panelCaseStudy,
        "source-code": panelSourceCode,
        "live-widget": panelLiveWidget,
      };

      Object.keys(map).forEach((key) => {
        const panel = map[key];
        if (!panel) return;
        if (key === tabName) {
          panel.hidden = false;
          panel.classList.add("is-active");
        } else {
          panel.hidden = true;
          panel.classList.remove("is-active");
        }
      });
    }

    function renderGlennBotSchedulerWorkspace(container) {
      if (!container) return;

      const activeView =
        SYS01_LIVE_EXPANDED_VIEWS[activeSys01ExpandedTab] ||
        SYS01_LIVE_EXPANDED_VIEWS.scheduler;

      const cardsHtml = Object.keys(SYS01_LIVE_EXPANDED_VIEWS)
        .map((key) => {
          const item = SYS01_LIVE_EXPANDED_VIEWS[key];
          const isCurrent = key === activeSys01ExpandedTab;
          return `
            <div class="gb-live-view-card ${isCurrent ? "is-active" : ""}" data-live-card="${escapeHtml(item.tab)}">
              <div class="gb-live-view-card-top">
                <span class="gb-live-view-badge">${escapeHtml(item.shortLabel)}</span>
                <span class="gb-live-view-dims">${item.width}&times;${item.height} Pop-Out</span>
              </div>
              <h5 class="gb-live-view-title">${escapeHtml(item.title)}</h5>
              <p class="gb-live-view-desc">${escapeHtml(item.subtitle)}</p>
              <div class="gb-live-url-pill" title="${escapeHtml(item.url)}">
                <code>${escapeHtml(item.url)}</code>
              </div>
              <div class="gb-live-view-actions">
                <button
                  type="button"
                  class="gb-btn-popup-launch"
                  data-popup-tab="${escapeHtml(item.tab)}"
                  data-popup-width="${item.width}"
                  data-popup-height="${item.height}"
                >
                  <span>🗗 Launch Centered Pop-Up</span>
                </button>
                <button
                  type="button"
                  class="gb-btn-frame-switch ${isCurrent ? "is-selected" : ""}"
                  data-frame-tab="${escapeHtml(item.tab)}"
                >
                  <span>${isCurrent ? "✓ Active in Live Frame" : "Load in Embedded Frame"}</span>
                </button>
              </div>
            </div>
          `;
        })
        .join("");

      container.innerHTML = `
        <div class="gb-scheduler-workspace" id="gb-scheduler-app">
          <!-- Top Sub-Navigation Bar for the 3 Live Expanded Views -->
          <div class="gb-subnav-bar">
            <div class="gb-subnav-tabs" role="tablist" aria-label="GlennBot Live Expanded Views">
              ${Object.keys(SYS01_LIVE_EXPANDED_VIEWS)
                .map((key) => {
                  const item = SYS01_LIVE_EXPANDED_VIEWS[key];
                  const isCurrent = key === activeSys01ExpandedTab;
                  return `
                    <button
                      type="button"
                      role="tab"
                      aria-selected="${isCurrent ? "true" : "false"}"
                      class="gb-subnav-btn ${isCurrent ? "is-active" : ""}"
                      data-gb-subtab="${escapeHtml(item.tab)}"
                    >
                      <span>${escapeHtml(item.shortLabel)}</span>
                      <span class="gb-subnav-badge">?tab=${escapeHtml(item.tab)}</span>
                    </button>
                  `;
                })
                .join("")}
            </div>
            <div class="gb-workspace-status">
              <span class="status-dot-live" aria-hidden="true"></span>
              <span>Live Standalone Mode &bull; <code>?popout_mode=workspace_view</code></span>
              <button
                type="button"
                id="gb-popup-active-top-btn"
                class="gb-btn-top-popout"
                data-popup-tab="${escapeHtml(activeView.tab)}"
                data-popup-width="${activeView.width}"
                data-popup-height="${activeView.height}"
              >
                <span>🗗 Open ${escapeHtml(activeView.shortLabel)} Pop-Up Window</span>
              </button>
            </div>
          </div>

          <!-- 3 Real Live Expanded View Launcher Cards -->
          <div class="gb-live-cards-grid">
            ${cardsHtml}
          </div>

          <!-- Embedded Live Workspace Frame connected directly to GLENNBOT_BASE_URL -->
          <div class="gb-live-iframe-shell">
            <div class="gb-live-iframe-toolbar">
              <div class="gb-live-iframe-meta">
                <span class="status-dot-live" aria-hidden="true"></span>
                <strong id="gb-live-iframe-title">${escapeHtml(activeView.fullTitle)}</strong>
                <code id="gb-live-iframe-url" class="gb-live-iframe-url-code">${escapeHtml(activeView.url)}</code>
              </div>
              <div class="gb-live-iframe-controls">
                <button type="button" id="gb-reload-iframe-btn" class="gb-btn-iframe-reload">
                  <span>🔄 Reload Live View</span>
                </button>
                <button
                  type="button"
                  id="gb-popup-iframe-btn"
                  class="gb-btn-popup-launch"
                  data-popup-tab="${escapeHtml(activeView.tab)}"
                  data-popup-width="${activeView.width}"
                  data-popup-height="${activeView.height}"
                >
                  <span>🗗 Pop Out Centered Desktop Window (${activeView.width}&times;${activeView.height})</span>
                </button>
              </div>
            </div>
            <div class="gb-live-iframe-viewport">
              <iframe
                id="gb-live-workspace-iframe"
                class="gb-live-workspace-iframe"
                src="${escapeHtml(activeView.url)}"
                title="${escapeHtml(activeView.fullTitle)}"
                loading="lazy"
                allow="clipboard-read; clipboard-write"
              ></iframe>
            </div>
          </div>
        </div>
      `;

      // Bind all centered pop-up buttons to openGlennBotLivePopup(tabName, 'workspace_view', width, height)
      container.querySelectorAll("[data-popup-tab]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const tabName = btn.getAttribute("data-popup-tab") || "scheduler";
          const w = parseInt(btn.getAttribute("data-popup-width") || "1240", 10);
          const h = parseInt(btn.getAttribute("data-popup-height") || "860", 10);
          openGlennBotLivePopup(tabName, "workspace_view", w, h);
        });
      });

      // Bind sub-tab buttons & frame switcher buttons
      function switchLiveExpandedTab(targetTab) {
        if (!SYS01_LIVE_EXPANDED_VIEWS[targetTab]) return;
        activeSys01ExpandedTab = targetTab;
        renderGlennBotSchedulerWorkspace(container);
      }

      container.querySelectorAll("[data-gb-subtab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetTab = btn.getAttribute("data-gb-subtab");
          if (targetTab) switchLiveExpandedTab(targetTab);
        });
      });

      container.querySelectorAll("[data-frame-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetTab = btn.getAttribute("data-frame-tab");
          if (targetTab) switchLiveExpandedTab(targetTab);
        });
      });

      const reloadBtn = container.querySelector("#gb-reload-iframe-btn");
      const iframeEl = container.querySelector("#gb-live-workspace-iframe");
      if (reloadBtn && iframeEl) {
        reloadBtn.addEventListener("click", () => {
          const curView =
            SYS01_LIVE_EXPANDED_VIEWS[activeSys01ExpandedTab] ||
            SYS01_LIVE_EXPANDED_VIEWS.scheduler;
          iframeEl.src = `${curView.url}&_ts=${Date.now()}`;
        });
      }
    }

    function renderProjectPanels(projectId) {
      const proj = PROJECTS_DATA[projectId];
      if (!proj) return;

      sysIdEl.textContent = proj.sysId;
      categoryEl.textContent = proj.category;
      endpointEl.textContent = proj.endpoint;
      titleEl.textContent = proj.title;

      // 1. Render Case Study Tab (including the 3-step pipeline diagram & KPI strip moved from outer card)
      const pipelineHtml = Array.isArray(proj.pipelineNodes)
        ? `
        <div class="project-pipeline-visual modal-pipeline-strip" aria-label="System Architecture Flow">
          ${proj.pipelineNodes
            .map(
              (node, idx) => `
            <div class="pipeline-node ${node.accent ? "pipeline-node-accent" : ""}">
              <span class="pipeline-node-label">${escapeHtml(node.label)}</span>
              <strong class="pipeline-node-title">${escapeHtml(node.title)}</strong>
            </div>
            ${idx < proj.pipelineNodes.length - 1 ? '<span class="pipeline-arrow" aria-hidden="true">&rarr;</span>' : ""}
          `
            )
            .join("")}
        </div>`
        : "";

      const caseFooterHtml =
        projectId === "social-scheduler"
          ? `
        <div class="modal-case-footer modal-case-footer-sys01">
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            onclick="event.stopPropagation(); openGlennBotLivePopup('scheduler');"
            title="Open Create Post Expanded View"
          >
            <span>📝 Create Post</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            onclick="event.stopPropagation(); openGlennBotLivePopup('queue');"
            title="Open Queue Expanded View"
          >
            <span>⏳ Queue</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            onclick="event.stopPropagation(); openGlennBotLivePopup('calendar');"
            title="Open Calendar Expanded View"
          >
            <span>📅 Calendar</span>
          </button>
        </div>`
          : projectId === "omnichannel-inbox"
          ? `
        <div class="modal-case-footer modal-case-footer-sys02">
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            data-workflow-slot="post"
            data-workflow-title="Auto Reply to Post (GlennBot Automations)"
            onclick="event.stopPropagation(); openCommentPlatformChooser(this);"
            title="Choose Facebook, Instagram, or TikTok Post on GlennBot Automations and watch Gemini AI auto-reply"
          >
            <span>💬 Post a Comment</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            data-workflow-slot="dm"
            data-workflow-title="Auto Reply to DM (GlennBot Automations)"
            onclick="event.stopPropagation(); openDmPlatformChooser(this);"
            title="Send a DM on Facebook Messenger to GlennBot Automations and watch Gemini 3.5 Flash auto-reply live"
          >
            <span>✉️ Send a DM</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher btn-sys02-email"
            data-workflow-slot="email"
            data-workflow-title="Auto Reply to Email (GlennBot Automations)"
            onclick="event.stopPropagation(); openEmailInteractivePopup();"
            title="Test the Live AI Email Auto-Responder (Gemini + Google Drive Excel Sync)"
          >
            <span>📧 Send an Email</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher btn-sys02-voice"
            data-workflow-slot="voice"
            data-workflow-title="Auto Reply to Voice Calls (11-Node JSON Workflow)"
            onclick="event.stopPropagation(); openSys02VoiceAgentModal();"
            title="Talk live with GlennBot's AI Voice Receptionist (Gemini STT/TTS + Script.xlsx pgvector RAG)"
          >
            <span>🎙️ Talk to AI Voice Agent</span>
          </button>
        </div>`
          : projectId === "calendar-orchestrator" || projectId === "crm-batch-outreach"
          ? `
        <div class="modal-case-footer modal-case-footer-sys02">
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher btn-sys03-import"
            data-workflow-slot="sys03"
            data-workflow-title="Portfolio SYS-03 — Custom Message &amp; Batch Email Automation (Compose.xlsx)"
            onclick="event.stopPropagation(); openSys03ImportContactsModal(this);"
          >
            <span>📥 Import Contacts</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            data-workflow-slot="sys03"
            data-workflow-title="Portfolio SYS-03 — Custom Message &amp; Batch Email Automation (Compose.xlsx)"
            onclick="event.stopPropagation(); openSys03CreateCustomMessageModal(this);"
          >
            <span>✍️ Create Custom Message</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            data-workflow-slot="sys03"
            data-workflow-title="Portfolio SYS-03 — Custom Message &amp; Batch Email Automation (Compose.xlsx)"
            onclick="event.stopPropagation(); openSys03SendBatchEmailModal(this);"
          >
            <span>🚀 Send Batch Email</span>
          </button>
        </div>`
          : projectId === "vapi-voice-booking"
          ? `
        <div class="modal-case-footer modal-case-footer-sys02">
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            data-workflow-slot="sys05"
            data-workflow-title="Portfolio SYS-05 — VAPI Live Calendar Booking (Appointment.xlsx)"
            onclick="event.stopPropagation(); openSys05VapiModal(this, 'sys05');"
          >
            <span>📞 Call AI Receptionist (Riley)</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            data-workflow-slot="sys05"
            data-workflow-title="Portfolio SYS-05 — VAPI Live Calendar Booking (Appointment.xlsx)"
            onclick="event.stopPropagation(); openGlennBotSpreadsheetViewerModal('sys05');"
          >
            <span>📊 View Appointment.xlsx</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            data-workflow-slot="sys05"
            data-workflow-title="Portfolio SYS-05 — VAPI Live Calendar Booking (Appointment.xlsx)"
            onclick="event.stopPropagation(); openSys05CalendarViewerModal();"
          >
            <span>📅 View Calendar Appointments</span>
          </button>
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            data-workflow-slot="sys05"
            data-workflow-title="Portfolio SYS-05 — VAPI Live Calendar Booking (Appointment.xlsx)"
            onclick="event.stopPropagation(); openSys05WorkflowViewerModal();"
          >
            <span>🔍 View Workflow</span>
          </button>
          <button type="button" class="btn-project-widget" data-switch-tab="live-widget">
            <span>⚡ Preview Tool Payload &rarr;</span>
          </button>
        </div>`
          : `
        <div class="modal-case-footer modal-case-footer-sys02">
          <button
            type="button"
            class="btn-sys01-popout btn-live-launcher"
            onclick="event.stopPropagation(); openSys04PayPalModal(this);"
          >
            <span>💳 Test Payment</span>
          </button>
          <button type="button" class="btn-project-widget" data-switch-tab="live-widget">
            <span>⚡ Launch Interactive Widget &rarr;</span>
          </button>
        </div>`;

      const highlightsHtml =
        Array.isArray(proj.caseStudyHighlights) && proj.caseStudyHighlights.length > 0
          ? `
        <div class="modal-highlights-section">
          <h4 class="modal-section-heading">Key Engineering Highlights &amp; Outcomes</h4>
          <div class="modal-highlights-grid">
            ${proj.caseStudyHighlights
              .map(
                (item) => `
              <div class="modal-highlight-card">
                <span class="modal-highlight-kicker">${escapeHtml(item.kicker)}</span>
                <h5 class="modal-highlight-title">${escapeHtml(item.title)}</h5>
                <p class="modal-highlight-body">${escapeHtml(item.body)}</p>
              </div>`
              )
              .join("")}
          </div>
        </div>`
          : "";

      panelCaseStudy.innerHTML = `
        ${pipelineHtml}
        <div class="modal-case-grid">
          <div class="modal-case-card">
            <span class="modal-section-eyebrow">Operational Bottleneck</span>
            <h4 class="modal-section-heading">The Challenge</h4>
            <p class="modal-section-text">${formatInlineMarkdown(proj.bottleneck)}</p>
          </div>
          <div class="modal-case-card modal-case-card-accent">
            <span class="modal-section-eyebrow">Engineered Solution</span>
            <h4 class="modal-section-heading">GlennBot Architecture</h4>
            <p class="modal-section-text">${formatInlineMarkdown(proj.solution)}</p>
          </div>
        </div>
        <div class="modal-arch-steps">
          <h4 class="modal-section-heading">End-to-End Execution Pipeline</h4>
          <ol class="modal-step-list">
            ${proj.architectureSteps
              .map(
                (step, idx) => `
              <li>
                <span class="modal-step-num">0${idx + 1}</span>
                <span>${formatInlineMarkdown(step)}</span>
              </li>`
              )
              .join("")}
          </ol>
        </div>
        ${highlightsHtml}
        <div class="modal-kpi-row">
          ${proj.metrics
            .map(
              (m) => `
            <div class="modal-kpi-box">
              <strong class="modal-kpi-val">${escapeHtml(m.value)}</strong>
              <span class="modal-kpi-lbl">${escapeHtml(m.label)}</span>
            </div>`
            )
            .join("")}
        </div>
        ${caseFooterHtml}
      `;

      const switchBtn = panelCaseStudy.querySelector("[data-switch-tab]");
      if (switchBtn) {
        switchBtn.addEventListener("click", () => setActiveTab("live-widget"));
      }

      // 2. Render Source Code, Portable Workflows & Technical Specifications Tab
      const workflowsSubnote =
        Array.isArray(proj.workflows) && proj.workflows.length === 1
          ? "This 100% pure-JSON workflow executes natively inside GlennBot Automations Modal or imports directly into external n8n with zero code changes."
          : "All 4 live workflows execute natively inside GlennBot Automations Modal or import directly into external n8n with zero code changes and automatic failover.";

      const workflowsHtml =
        Array.isArray(proj.workflows) && proj.workflows.length > 0
          ? `
        <div class="modal-workflows-section">
          <h4 class="modal-section-heading">Portable Pure-JSON Workflows (Automations Modal &amp; External n8n)</h4>
          <p class="modal-section-subnote">${workflowsSubnote}</p>
          <div class="modal-workflows-grid">
            ${proj.workflows
              .map(
                (wf) => `
              <div class="modal-workflow-card${wf.isVoice ? " is-voice" : ""}">
                <div>
                  <div class="modal-workflow-top">
                    <h5 class="modal-workflow-title">${escapeHtml(wf.title)}</h5>
                    <span class="modal-workflow-nodes">${escapeHtml(wf.nodes)}</span>
                  </div>
                  <div class="modal-workflow-meta">${escapeHtml(wf.meta)}</div>
                  <p class="modal-workflow-desc">${escapeHtml(wf.description)}</p>
                </div>
                <div class="modal-workflow-footer">
                  <span class="modal-workflow-file" title="${escapeHtml(wf.jsonFile)}">${escapeHtml(wf.jsonFile)}</span>
                  <a
                    href="${escapeHtml(projectId === "vapi-voice-booking" ? buildSys05WorkflowViewerUrl() : wf.viewerUrl)}"
                    ${
                      projectId === "vapi-voice-booking"
                        ? 'data-sys05-viewer-kind="workflow" onclick="event.preventDefault(); event.stopPropagation(); openSys05WorkflowViewerModal();"'
                        : 'target="_blank" rel="noopener noreferrer"'
                    }
                    class="modal-workflow-viewer-link"
                  >View Workflow ↗</a>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>`
          : "";

      const apiSpecsHtml =
        Array.isArray(proj.apiSpecs) && proj.apiSpecs.length > 0
          ? `
        <div class="modal-specs-section">
          <h4 class="modal-section-heading">API Endpoints &amp; Technical Specifications</h4>
          <div class="modal-specs-table-wrap">
            <table class="modal-specs-table">
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Endpoint</th>
                  <th>Layer</th>
                  <th>Production Behavior</th>
                </tr>
              </thead>
              <tbody>
                ${proj.apiSpecs
                  .map(
                    (spec) => `
                  <tr>
                    <td><span class="modal-spec-method${spec.method === "GET" ? " is-get" : ""}">${escapeHtml(spec.method)}</span></td>
                    <td><code>${escapeHtml(spec.path)}</code></td>
                    <td>${escapeHtml(spec.scope)}</td>
                    <td>${escapeHtml(spec.desc)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`
          : "";

      panelSourceCode.innerHTML = `
        ${workflowsHtml}
        ${apiSpecsHtml}
        <div class="code-viewer-frame">
          <div class="code-viewer-topbar">
            <span class="code-file-path">${escapeHtml(proj.sourceFile)}</span>
            <button type="button" class="btn-copy-code" id="modal-copy-code-btn">Copy Code</button>
          </div>
          <pre class="code-viewer-pre"><code>${escapeHtml(proj.sourceCode)}</code></pre>
        </div>
        ${projectId === "social-scheduler" || projectId === "omnichannel-inbox" || projectId === "calendar-orchestrator" || projectId === "vapi-voice-booking" ? caseFooterHtml : ""}
      `;

      const copyBtn = document.getElementById("modal-copy-code-btn");
      if (copyBtn) {
        copyBtn.addEventListener("click", () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(proj.sourceCode).catch(() => {});
          }
          copyBtn.textContent = "Copied to Clipboard ✓";
          window.setTimeout(() => {
            copyBtn.textContent = "Copy FastAPI Code";
          }, 1800);
        });
      }

      // 3. Render Tab 03: Live Interactive API Widget for SYS-01..04
      const fieldsHtml = proj.widgetFields
        .map((field) => {
          if (field.type === "select") {
            return `
              <label class="widget-field">
                <span class="widget-field-label">${escapeHtml(field.label)}</span>
                <select name="${escapeHtml(field.name)}" class="widget-input">
                  ${field.options
                    .map(
                      (opt) =>
                        `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`
                    )
                    .join("")}
                </select>
              </label>`;
          }
          if (field.type === "textarea") {
            return `
              <label class="widget-field">
                <span class="widget-field-label">${escapeHtml(field.label)}</span>
                <textarea name="${escapeHtml(field.name)}" rows="3" class="widget-input">${escapeHtml(field.value || "")}</textarea>
              </label>`;
          }
          return `
            <label class="widget-field">
              <span class="widget-field-label">${escapeHtml(field.label)}</span>
              <input type="${escapeHtml(field.type || "text")}" name="${escapeHtml(field.name)}" value="${escapeHtml(field.value || "")}" class="widget-input" />
            </label>`;
        })
        .join("");

      panelLiveWidget.innerHTML = `
        <div class="live-widget-grid">
          <form id="live-api-widget-form" class="live-widget-form">
            <div class="widget-form-header">
              <span class="status-dot-live" aria-hidden="true"></span>
              <span>Live FastAPI Endpoint: <code>${escapeHtml(proj.endpoint)}</code></span>
            </div>
            ${fieldsHtml}
            <button type="submit" id="widget-submit-btn" class="btn-widget-execute">
              <span>Execute Live API Request</span>
            </button>
          </form>

          <div class="live-widget-output">
            <div class="widget-output-topbar">
              <span>Server Telemetry &amp; JSON Response</span>
              <span id="widget-status-badge" class="widget-status-pill">READY &bull; 200 OK</span>
            </div>
            <pre id="widget-json-output" class="widget-json-pre">Click "Execute Live API Request" to send a real POST payload to the FastAPI backend...</pre>
          </div>
        </div>
        ${projectId === "social-scheduler" || projectId === "omnichannel-inbox" || projectId === "calendar-orchestrator" ? caseFooterHtml : ""}
      `;

      const form = document.getElementById("live-api-widget-form");
      const jsonOut = document.getElementById("widget-json-output");
      const statusBadge = document.getElementById("widget-status-badge");
      const submitBtn = document.getElementById("widget-submit-btn");

      async function executeDemoRequest() {
        if (!form || !jsonOut) return;
        const formData = new FormData(form);
        const payload = {};
        formData.forEach((val, key) => {
          payload[key] = val;
        });

        if (submitBtn) submitBtn.disabled = true;
        if (statusBadge) statusBadge.textContent = "EXECUTING...";

        try {
          const res = await fetch(proj.demoEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (statusBadge) {
            statusBadge.textContent = `200 OK • ${data.latency_ms || 18}ms`;
          }
          jsonOut.textContent = JSON.stringify(data, null, 2);
        } catch (err) {
          if (statusBadge) statusBadge.textContent = "ERROR";
          jsonOut.textContent = JSON.stringify(
            { status: "error", message: String(err) },
            null,
            2
          );
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      }

      if (form) {
        if (proj.workflowPresets) {
          const workflowSelect = form.querySelector('select[name="workflow"]');
          const platformsInput = form.querySelector('input[name="platforms"]');
          const topicInput = form.querySelector('textarea[name="topic"], input[name="topic"]');
          if (workflowSelect) {
            workflowSelect.addEventListener("change", () => {
              const preset = proj.workflowPresets[workflowSelect.value];
              if (preset) {
                if (platformsInput && preset.platforms) platformsInput.value = preset.platforms;
                if (topicInput && preset.topic) topicInput.value = preset.topic;
              }
              executeDemoRequest();
            });
          }
        }

        if (proj.channelPresets) {
          const channelSelect = form.querySelector('select[name="channel"]');
          const senderInput = form.querySelector('input[name="sender"]');
          const messageInput = form.querySelector('textarea[name="message"]');
          if (channelSelect) {
            channelSelect.addEventListener("change", () => {
              const preset = proj.channelPresets[channelSelect.value];
              if (preset) {
                if (senderInput) senderInput.value = preset.sender;
                if (messageInput) messageInput.value = preset.message;
              }
              executeDemoRequest();
            });
          }
        }

        if (proj.stagePresets) {
          const stageSelect = form.querySelector('select[name="stage"]');
          const contactSampleInput = form.querySelector('input[name="contact_sample"]');
          const templateMsgInput = form.querySelector('textarea[name="template_message"]');
          if (stageSelect) {
            stageSelect.addEventListener("change", () => {
              const preset = proj.stagePresets[stageSelect.value];
              if (preset) {
                if (contactSampleInput && preset.contact_sample) {
                  contactSampleInput.value = preset.contact_sample;
                }
                if (templateMsgInput && preset.template_message) {
                  templateMsgInput.value = preset.template_message;
                }
              }
              executeDemoRequest();
            });
          }
        }

        form.addEventListener("submit", (e) => {
          e.preventDefault();
          executeDemoRequest();
        });
      }

      // Automatically run an initial live request so the user immediately sees real telemetry
      executeDemoRequest();
    }

    function openProjectModal(projectId, initialTab) {
      activeProjectId = projectId in PROJECTS_DATA ? projectId : "social-scheduler";
      renderProjectPanels(activeProjectId);
      setActiveTab(initialTab || "case-study");
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeProjectModal() {
      modal.hidden = true;
      document.body.style.overflow = "";
    }

    // Bind buttons with [data-project-open]
    document.querySelectorAll("[data-project-open]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const projId = btn.getAttribute("data-project-open");
        const tab = btn.getAttribute("data-tab") || "case-study";
        openProjectModal(projId, tab);
      });
    });

    // Bind clicking anywhere on a .project-showcase-card
    document.querySelectorAll(".project-showcase-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("button, a, .project-tryme-dock, .project-tryme-callout")) return;
        const banner = e.target.closest(".webcard-banner");
        if (banner && banner.getAttribute("data-suppress-click") === "1") {
          banner.removeAttribute("data-suppress-click");
          return;
        }
        const projId = card.getAttribute("data-project-id");
        openProjectModal(projId, "case-study");
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target.closest("button, a, .project-tryme-dock, .project-tryme-callout")) return;
          e.preventDefault();
          const projId = card.getAttribute("data-project-id");
          openProjectModal(projId, "case-study");
        }
      });
    });

    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetTab = btn.getAttribute("data-modal-tab");
        if (targetTab) setActiveTab(targetTab);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeProjectModal);
    }

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closeProjectModal();
      }
    });
    document.addEventListener("click", (e) => {
      const emailBtn = e.target && e.target.closest ? e.target.closest(".btn-sys02-email") : null;
      if (emailBtn) {
        e.preventDefault();
        e.stopPropagation();
        openEmailInteractivePopup();
        return;
      }
      const sys03ImportBtn =
        e.target && e.target.closest
          ? e.target.closest("#btn-sys03-import-contacts, .btn-sys03-import")
          : null;
      if (sys03ImportBtn) {
        e.preventDefault();
        e.stopPropagation();
        openSys03ImportContactsModal(sys03ImportBtn);
      }
    });
  }

  function initEqualizeProjectWebCards() {
    const grid = document.querySelector(".projects-grid-2x2");
    if (!grid) return;

    function syncHeights() {
      const cards = Array.from(grid.querySelectorAll(".project-showcase-card"));
      if (!cards.length) return;

      const selectors = [
        ".project-title-row",
        ".project-tryme-callout",
        ".project-tryme-buttons",
        ".project-footer-links",
      ];

      // Reset inline minHeight before measuring natural wrapped heights
      selectors.forEach((sel) => {
        cards.forEach((card) => {
          const el = card.querySelector(sel);
          if (el) el.style.minHeight = "";
        });
      });

      // On mobile single-column stack (<= 768px), let each card size naturally
      if (window.innerWidth <= 768) {
        return;
      }

      selectors.forEach((sel) => {
        let maxH = 0;
        const elements = [];
        cards.forEach((card) => {
          const el = card.querySelector(sel);
          if (el) {
            elements.push(el);
            const h = Math.ceil(el.getBoundingClientRect().height);
            if (h > maxH) maxH = h;
          }
        });
        if (maxH > 0) {
          elements.forEach((el) => {
            el.style.minHeight = maxH + "px";
          });
        }
      });
    }

    syncHeights();
    window.addEventListener("load", syncHeights);
    window.addEventListener("resize", syncHeights);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncHeights).catch(() => {});
    }
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        window.requestAnimationFrame(syncHeights);
      });
      ro.observe(grid);
    }
  }

  function initWebcardBannerMagnifier() {
    const banners = document.querySelectorAll(".webcard-banner");
    if (!banners.length) return;

    banners.forEach((banner) => {
      // Inject magnifying glass lens ring if not already present
      if (!banner.querySelector(".webcard-magnifier-lens")) {
        const lens = document.createElement("span");
        lens.className = "webcard-magnifier-lens";
        lens.setAttribute("aria-hidden", "true");
        banner.appendChild(lens);
      }

      function updateMagnifierCoords(clientX, clientY, isTouch) {
        const rect = banner.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const rawX = ((clientX - rect.left) / rect.width) * 100;
        const rawY = ((clientY - rect.top) / rect.height) * 100;
        const pctX = Math.max(0, Math.min(100, rawX));
        // On touch devices, offset Y slightly upward so the user's finger doesn't cover the zoomed text
        const adjustedY = isTouch ? rawY - 8 : rawY;
        const pctY = Math.max(0, Math.min(100, adjustedY));

        banner.style.setProperty("--zoom-x", pctX.toFixed(2) + "%");
        banner.style.setProperty("--zoom-y", pctY.toFixed(2) + "%");
        banner.style.setProperty("--lens-x", pctX.toFixed(2) + "%");
        banner.style.setProperty("--lens-y", Math.max(0, Math.min(100, rawY)).toFixed(2) + "%");
      }

      function resetMagnifier() {
        banner.classList.remove("is-magnifying");
      }

      // Desktop Mouse Hover & Move
      banner.addEventListener("mouseenter", (e) => {
        banner.classList.add("is-magnifying");
        updateMagnifierCoords(e.clientX, e.clientY, false);
      });

      banner.addEventListener("mousemove", (e) => {
        if (!banner.classList.contains("is-magnifying")) {
          banner.classList.add("is-magnifying");
        }
        updateMagnifierCoords(e.clientX, e.clientY, false);
      });

      banner.addEventListener("mouseleave", () => {
        resetMagnifier();
      });

      // Mobile Browser Hold-Touch + Finger Drag
      let holdTimer = null;
      let isTouchMagnifying = false;
      let startX = 0;
      let startY = 0;

      banner.addEventListener(
        "touchstart",
        (e) => {
          if (!e.touches || e.touches.length !== 1) return;
          const touch = e.touches[0];
          startX = touch.clientX;
          startY = touch.clientY;
          isTouchMagnifying = false;

          if (holdTimer) clearTimeout(holdTimer);
          holdTimer = setTimeout(() => {
            isTouchMagnifying = true;
            banner.setAttribute("data-suppress-click", "1");
            banner.classList.add("is-magnifying");
            updateMagnifierCoords(touch.clientX, touch.clientY, true);
          }, 150);
        },
        { passive: true }
      );

      banner.addEventListener(
        "touchmove",
        (e) => {
          if (!e.touches || e.touches.length !== 1) return;
          const touch = e.touches[0];
          if (!isTouchMagnifying) {
            const dx = Math.abs(touch.clientX - startX);
            const dy = Math.abs(touch.clientY - startY);
            // If user starts scrolling before hold timer fires, cancel hold timer
            if (dx > 12 || dy > 12) {
              if (holdTimer) {
                clearTimeout(holdTimer);
                holdTimer = null;
              }
            }
            return;
          }
          // Actively magnifying via hold + drag: prevent page scroll while panning banner zoom
          if (e.cancelable) e.preventDefault();
          updateMagnifierCoords(touch.clientX, touch.clientY, true);
        },
        { passive: false }
      );

      function endTouchMagnifier() {
        if (holdTimer) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
        if (isTouchMagnifying) {
          isTouchMagnifying = false;
          resetMagnifier();
        }
      }

      banner.addEventListener("touchend", endTouchMagnifier, { passive: true });
      banner.addEventListener("touchcancel", endTouchMagnifier, { passive: true });
    });
  }

  // =========================================================================
  // SYS-04: TEST PAYMENT USING PAYPAL (FULL-WIDTH LIVE EMBEDDED WIDGET + THEME SYNC)
  // =========================================================================
  const SYS04_PAYPAL_BACKEND_BASE_URL = "https://glennbot.2.29.196.54.sslip.io";
  const SYS04_PAYPAL_ENDPOINTS = {
    checkoutWidget: `${SYS04_PAYPAL_BACKEND_BASE_URL}/api/paypal/checkout-widget`,
  };
  const SYS04_DEFAULT_PRODUCT = {
    amount: "9.99",
    currency: "USD",
    product_name: "GlennBot Digital Automation Blueprint & Template Pack (SYS-04)",
  };

  function escapeSys04Html(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderSys04PayPalConfirmationBanner(payloadData, isError) {
    const banner = document.getElementById("gb-sys04-paypal-confirmation-banner");
    if (!banner) return;
    if (isError) {
      banner.style.display = "block";
      banner.style.background = "rgba(239, 68, 68, 0.14)";
      banner.style.borderColor = "rgba(239, 68, 68, 0.45)";
      banner.style.color = "#fca5a5";
      banner.innerHTML = `<strong>⚠️ PayPal Notice:</strong> ${escapeSys04Html(
        typeof payloadData === "string" ? payloadData : payloadData?.message || "Payment error"
      )}`;
      return;
    }

    const d = payloadData && typeof payloadData === "object" ? payloadData : {};
    const orderId = d.order_id || d.orderID || d.id || "PAYPAL-ORDER-VERIFIED";
    const captureId = d.capture_id || d.captureId || "COMPLETED";
    const customerEmail = d.customer_email || d.payer_email || "";
    const customerName = d.customer_name || d.payer_name || "Portfolio Client";
    const amount = d.amount || SYS04_DEFAULT_PRODUCT.amount;
    const currency = d.currency || SYS04_DEFAULT_PRODUCT.currency;
    const productName = d.product_name || SYS04_DEFAULT_PRODUCT.product_name;

    banner.style.display = "block";
    banner.style.background = "rgba(16, 185, 129, 0.14)";
    banner.style.borderColor = "rgba(16, 185, 129, 0.48)";
    banner.style.color = "#6ee7b7";
    banner.innerHTML = `
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div>
          <div style="font-size:13.5px; font-weight:800; color:#34d399; margin-bottom:4px;">
            ✅ PayPal Payment Completed &amp; Digital Product Receipt Dispatched!
          </div>
          <div style="font-size:12.5px; color:#d1fae5; line-height:1.5;">
            • <strong>Order ID:</strong> <code style="color:#38bdf8;">${escapeSys04Html(orderId)}</code>
            &nbsp;&bull;&nbsp; <strong>Capture ID:</strong> <code style="color:#34d399;">${escapeSys04Html(captureId)}</code><br/>
            • <strong>Product:</strong> ${escapeSys04Html(productName)} (<strong>$${escapeSys04Html(amount)} ${escapeSys04Html(currency)}</strong>)<br/>
            • <strong>Receipt &amp; Delivery:</strong> ${
              customerEmail
                ? `Automated digital product &amp; receipt email sent from <strong>glennard.tasico.va@gmail.com</strong> to <strong>${escapeSys04Html(customerEmail)}</strong> (${escapeSys04Html(customerName)})`
                : `Logged in GlennBot Automations Backend for <strong>${escapeSys04Html(customerName)}</strong>`
            }
          </div>
        </div>
        <span style="font-size:11px; font-weight:800; padding:4px 10px; border-radius:999px; background:rgba(16,185,129,0.22); border:1px solid rgba(52,211,153,0.5); color:#a7f3d0; white-space:nowrap;">
          GLENNBOT_PAYPAL_PAYMENT_COMPLETED
        </span>
      </div>
    `;
  }

  function buildSys04PayPalWidgetThemeUrl(forceReload) {
    const currentTheme = getActivePortfolioTheme();
    const baseUrl = SYS04_PAYPAL_ENDPOINTS.checkoutWidget;
    const themedUrl = `${baseUrl}?theme=${encodeURIComponent(currentTheme)}`;
    return forceReload ? `${themedUrl}&_t=${Date.now()}` : themedUrl;
  }

  function ensureSys04PayPalWidgetIframeLoaded(forceReload) {
    const iframe = document.getElementById("gb-sys04-paypal-widget-iframe");
    if (!iframe) return;
    const currentTheme = getActivePortfolioTheme();
    const loadedTheme = iframe.getAttribute("data-loaded-theme") || "";
    const endpointLabel = document.getElementById("gb-sys04-paypal-endpoint-label");
    if (endpointLabel) {
      endpointLabel.textContent = `/api/paypal/checkout-widget?theme=${currentTheme}`;
    }

    if (forceReload || !iframe.getAttribute("src") || loadedTheme !== currentTheme) {
      iframe.setAttribute("data-loaded-theme", currentTheme);
      iframe.setAttribute("src", buildSys04PayPalWidgetThemeUrl(Boolean(forceReload)));
    } else if (iframe.contentWindow) {
      try {
        iframe.contentWindow.postMessage(
          { type: "GLENNBOT_THEME_CHANGE", theme: currentTheme },
          "*"
        );
      } catch (_e) {}
    }
  }

  function openSys04PayPalModal() {
    const modal = document.getElementById("gb-sys04-paypal-modal");
    if (!modal) return;
    modal.hidden = false;
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    ensureSys04PayPalWidgetIframeLoaded(false);
  }

  function closeSys04PayPalModal() {
    const modal = document.getElementById("gb-sys04-paypal-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function reloadSys04PayPalWidgetIframe() {
    ensureSys04PayPalWidgetIframeLoaded(true);
  }

  function openSys04PayPalPopupWindow() {
    const url = buildSys04PayPalWidgetThemeUrl(false);
    const width = 560;
    const height = 740;
    const left = Math.max(0, Math.round((window.screen.availWidth - width) / 2));
    const top = Math.max(0, Math.round((window.screen.availHeight - height) / 2));
    const features = `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`;
    window.open(url, "GlennBotSys04PayPalCheckout", features);
  }

  // Listen for GLENNBOT_PAYPAL_PAYMENT_COMPLETED from embedded checkout-widget iframe or popup
  window.addEventListener("message", (event) => {
    const msg = event && event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "GLENNBOT_PAYPAL_PAYMENT_COMPLETED") {
      renderSys04PayPalConfirmationBanner(msg.data || msg, false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const paypalModal = document.getElementById("gb-sys04-paypal-modal");
    if (paypalModal && !paypalModal.hidden) {
      closeSys04PayPalModal();
    }
    const sheetModal = document.getElementById("gb-spreadsheet-viewer-modal");
    if (sheetModal && !sheetModal.hidden) {
      closeGlennBotSpreadsheetViewerModal();
      e.stopImmediatePropagation();
      return;
    }
  });

  window.openSys04PayPalModal = openSys04PayPalModal;
  window.closeSys04PayPalModal = closeSys04PayPalModal;
  window.reloadSys04PayPalWidgetIframe = reloadSys04PayPalWidgetIframe;
  window.openSys04PayPalPopupWindow = openSys04PayPalPopupWindow;

  // =========================================================================
  // SYS-02, SYS-03, SYS-04 & SYS-05: FLOATING HOVER / MOBILE LONG-PRESS WORKFLOW BUBBLE MENU
  // =========================================================================
  const WORKFLOW_BACKEND_BASE_URL = "https://glennbot.2.29.196.54.sslip.io";
  const ALLOWED_WORKFLOW_SLOTS = {
    post: "Auto Reply to Post (GlennBot Automations)",
    dm: "Auto Reply to DM (GlennBot Automations)",
    email: "Auto Reply to Email (GlennBot Automations)",
    voice: "Auto Reply to Voice Calls (11-Node JSON Workflow)",
    sys03: "Portfolio SYS-03 — Custom Message & Batch Email Automation (Compose.xlsx)",
    sys04: "Portfolio SYS-04 — PayPal Paid Customer Logger (Paid Customer.xlsx)",
    sys05: "Portfolio SYS-05 — VAPI Live Calendar Booking (Appointment.xlsx)",
  };
  let _sys05VapiConfigCache = null;
  const WORKFLOW_LONG_PRESS_MS = 450;

  let _activeWorkflowTriggerBtn = null;
  let _workflowBubbleHideTimer = null;
  let _workflowToastHideTimer = null;
  const _workflowBubbleState = {
    activeMenuKey: null,
    isPointerInsideBubble: false,
  };
  const WORKFLOW_BUBBLE_TRIGGER_OVERLAP_PX = 2;
  const WORKFLOW_BUBBLE_HIDE_DELAY_MS = 180;

  function resolveWorkflowTriggerMenuKey(btn) {
    if (!btn || typeof btn.getAttribute !== "function") return "";
    const slot = (btn.getAttribute("data-workflow-slot") || "").trim();
    const id = (btn.id || "").trim();
    if (id) return `${slot}:${id}`;
    const title = (btn.getAttribute("data-workflow-title") || "").trim();
    return `${slot}:${title}`;
  }

  function setActiveWorkflowTriggerHighlight(activeBtn) {
    document
      .querySelectorAll("button[data-workflow-slot].is-workflow-bubble-active")
      .forEach((el) => {
        if (el !== activeBtn) {
          el.classList.remove("is-workflow-bubble-active");
        }
      });
    if (activeBtn && activeBtn.classList) {
      activeBtn.classList.add("is-workflow-bubble-active");
    }
  }

  function isEligibleSys02OrSys03WorkflowButton(btn) {
    if (!btn || typeof btn.getAttribute !== "function") return false;
    const slot = (btn.getAttribute("data-workflow-slot") || "").trim();
    if (!slot || !Object.prototype.hasOwnProperty.call(ALLOWED_WORKFLOW_SLOTS, slot)) {
      return false;
    }
    // Strictly block SYS-01 card if ever present (SYS-02, SYS-03, and SYS-04 are allowed)
    const parentCard = btn.closest("[data-project-id]");
    if (parentCard) {
      const pid = parentCard.getAttribute("data-project-id");
      if (pid === "social-scheduler") {
        return false;
      }
    }
    return true;
  }

  function clearWorkflowBubbleHideTimer() {
    if (_workflowBubbleHideTimer) {
      clearTimeout(_workflowBubbleHideTimer);
      _workflowBubbleHideTimer = null;
    }
  }

  function hideWorkflowBubbleMenu() {
    clearWorkflowBubbleHideTimer();
    const bubble = document.getElementById("gb-workflow-bubble-menu");
    if (bubble) {
      bubble.classList.remove("is-visible");
      bubble.hidden = true;
      bubble.setAttribute("data-active-slot", "");
      bubble.setAttribute("data-active-title", "");
      bubble.setAttribute("data-active-menu-key", "");
    }
    setActiveWorkflowTriggerHighlight(null);
    _activeWorkflowTriggerBtn = null;
    _workflowBubbleState.activeMenuKey = null;
    _workflowBubbleState.isPointerInsideBubble = false;
  }

  function scheduleHideWorkflowBubbleMenu(delayMs = WORKFLOW_BUBBLE_HIDE_DELAY_MS) {
    clearWorkflowBubbleHideTimer();
    _workflowBubbleHideTimer = setTimeout(() => {
      hideWorkflowBubbleMenu();
    }, delayMs);
  }

  function positionWorkflowBubbleAboveButton(btn, bubble) {
    if (!btn || !bubble) return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth || 1440;
    const bubbleWidth = bubble.offsetWidth || 268;
    const halfWidth = bubbleWidth / 2;
    const rawCenterX = rect.left + rect.width / 2;
    const clampedCenterX = Math.max(
      halfWidth + 12,
      Math.min(vw - halfWidth - 12, rawCenterX)
    );
    const arrowOffsetPx = Math.max(
      18,
      Math.min(bubbleWidth - 18, bubbleWidth / 2 + (rawCenterX - clampedCenterX))
    );
    // Position flush with the trigger button's top edge (+2px overlap) so the internal 12px bottom
    // padding bridge connects continuously from the button directly into the bubble card with zero dead gap.
    const topY = Math.max(64, Math.round(rect.top) + WORKFLOW_BUBBLE_TRIGGER_OVERLAP_PX);

    bubble.style.left = `${Math.round(clampedCenterX)}px`;
    bubble.style.top = `${topY}px`;
    bubble.style.setProperty("--bubble-arrow-x", `${Math.round(arrowOffsetPx)}px`);
  }

  function showWorkflowBubbleMenuForButton(btn) {
    if (!isEligibleSys02OrSys03WorkflowButton(btn)) return;
    clearWorkflowBubbleHideTimer();
    const bubble = document.getElementById("gb-workflow-bubble-menu");
    if (!bubble) return;

    const slot = (btn.getAttribute("data-workflow-slot") || "").trim();
    const workflowTitle =
      (btn.getAttribute("data-workflow-title") || "").trim() ||
      ALLOWED_WORKFLOW_SLOTS[slot];
    const menuKey = resolveWorkflowTriggerMenuKey(btn);

    _activeWorkflowTriggerBtn = btn;
    _workflowBubbleState.activeMenuKey = menuKey;
    setActiveWorkflowTriggerHighlight(btn);

    bubble.setAttribute("data-active-slot", slot);
    bubble.setAttribute("data-active-title", workflowTitle);
    bubble.setAttribute("data-active-menu-key", menuKey);

    const titleEl = document.getElementById("gb-workflow-bubble-title");
    if (titleEl) {
      titleEl.textContent = workflowTitle;
    }

    const viewBtnEl = document.getElementById("gb-workflow-bubble-view-btn");
    const sheetBtnEl = document.getElementById("gb-workflow-bubble-spreadsheet-btn");
    const calendarBtnEl = document.getElementById("gb-workflow-bubble-calendar-btn");
    const copyBtnEl = document.getElementById("gb-workflow-bubble-copy-btn");
    if (slot === "live_audit") {
      if (viewBtnEl) viewBtnEl.hidden = true;
      if (sheetBtnEl) sheetBtnEl.hidden = true;
      if (calendarBtnEl) {
        calendarBtnEl.innerHTML = "<span>📅 View Calendar Appointments</span>";
        calendarBtnEl.hidden = false;
      }
      if (copyBtnEl) copyBtnEl.hidden = true;
    } else if (slot === "sys05") {
      if (viewBtnEl) {
        viewBtnEl.hidden = false;
        viewBtnEl.innerHTML = "<span>🔍 View VAPI Workflow (Read-Only Canvas)</span>";
      }
      if (sheetBtnEl) {
        sheetBtnEl.hidden = false;
        sheetBtnEl.innerHTML = "<span>📊 View Appointment.xlsx (Live Sync)</span>";
      }
      if (calendarBtnEl) {
        calendarBtnEl.innerHTML = "<span>📅 View Calendar Appointments</span>";
        calendarBtnEl.hidden = false;
      }
      if (copyBtnEl) {
        copyBtnEl.hidden = false;
        copyBtnEl.innerHTML = "<span>📋 Copy JSON (Paste to n8n Canvas)</span>";
      }
    } else {
      if (viewBtnEl) {
        viewBtnEl.hidden = false;
        viewBtnEl.innerHTML = "<span>🔍 View Workflow</span>";
      }
      if (sheetBtnEl) {
        sheetBtnEl.hidden = false;
        sheetBtnEl.innerHTML = "<span>📊 View Live Spreadsheet</span>";
      }
      if (calendarBtnEl) {
        calendarBtnEl.hidden = true;
      }
      if (copyBtnEl) {
        copyBtnEl.hidden = false;
        copyBtnEl.innerHTML = "<span>📋 Copy JSON (Paste to n8n Canvas)</span>";
      }
    }

    bubble.hidden = false;
    bubble.classList.add("is-visible");
    positionWorkflowBubbleAboveButton(btn, bubble);
  }

  function showWorkflowCopyToast(message, isError = false) {
    const toast = document.getElementById("gb-workflow-copy-toast");
    if (!toast) return;
    if (_workflowToastHideTimer) {
      clearTimeout(_workflowToastHideTimer);
      _workflowToastHideTimer = null;
    }
    toast.textContent = message;
    if (isError) {
      toast.style.background = "rgba(127, 29, 29, 0.96)";
      toast.style.borderColor = "rgba(248, 113, 113, 0.65)";
      toast.style.color = "#fef2f2";
    } else {
      toast.style.background = "rgba(6, 78, 59, 0.96)";
      toast.style.borderColor = "rgba(52, 211, 153, 0.65)";
      toast.style.color = "#ecfdf5";
    }
    toast.hidden = false;
    toast.classList.add("is-visible");
    _workflowToastHideTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
      toast.hidden = true;
    }, 4500);
  }

  async function copyTextToClipboardWithFallback(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_err) {
        // Fallback to textarea copy below
      }
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function resolveSys05BubbleUrl(keys, fallbackPath) {
    const urls =
      _sys05VapiConfigCache && _sys05VapiConfigCache.bubble_menu_urls
        ? _sys05VapiConfigCache.bubble_menu_urls
        : null;
    const keyList = Array.isArray(keys) ? keys : [keys];
    for (let i = 0; i < keyList.length; i += 1) {
      const candidate =
        urls && typeof urls[keyList[i]] === "string" ? urls[keyList[i]].trim() : "";
      if (candidate) {
        if (/^https?:\/\//i.test(candidate)) return candidate;
        return `${WORKFLOW_BACKEND_BASE_URL}${candidate.startsWith("/") ? "" : "/"}${candidate}`;
      }
    }
    return `${WORKFLOW_BACKEND_BASE_URL}${fallbackPath}`;
  }

  function appendThemeQueryParam(rawUrl, theme, forceReload) {
    const currentTheme = theme === "light" ? "light" : "dark";
    let nextUrl = String(rawUrl || "").replace(/([?&])theme=[^&]*/i, `$1theme=${currentTheme}`);
    if (!/[?&]theme=/i.test(nextUrl)) {
      nextUrl += `${nextUrl.includes("?") ? "&" : "?"}theme=${encodeURIComponent(currentTheme)}`;
    }
    if (forceReload) {
      nextUrl += `${nextUrl.includes("?") ? "&" : "?"}_t=${Date.now()}`;
    }
    return nextUrl;
  }

  function openExternalUrlInNewTab(url) {
    const safeUrl = String(url || "").trim();
    if (!safeUrl) return;
    const anchor = document.createElement("a");
    anchor.href = safeUrl;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }

  function resolveDualTrackVapiConfigLocal(rawConfig, track) {
    const data = rawConfig && typeof rawConfig === "object" ? rawConfig : {};
    const normalizedTrack = String(track || "").trim().toLowerCase() === "live_audit" ? "live_audit" : "sys05";
    const assistantName =
      data.assistant_name && String(data.assistant_name).trim()
        ? String(data.assistant_name).trim()
        : "Riley";

    if (normalizedTrack === "live_audit") {
      const liveAudit = data.live_audit && typeof data.live_audit === "object" ? data.live_audit : {};
      const publicKey = String(liveAudit.public_key || data.public_key || "").trim();
      const assistantId = String(liveAudit.assistant_id || data.assistant_id || "").trim();
      const hostEmail = String(liveAudit.calendar_host_email || "glennardtasico@gmail.com").trim();
      const calendarViewerPath = String(
        liveAudit.calendar_viewer_url || "/api/v1/portfolio/live-audit/calendar/viewer"
      ).trim();
      const configured =
        typeof liveAudit.configured === "boolean"
          ? liveAudit.configured
          : Boolean(data.configured && publicKey && assistantId);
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
        public_key: publicKey,
        assistant_id: assistantId,
        assistant_name: assistantName,
        calendar_host_email: hostEmail,
        booking_automation_active: bookingActive,
        calendar_connected: calendarConnected,
        calendar_viewer_url: calendarViewerPath,
        privacy_protected: privacyProtected,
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
      assistant_name: assistantName,
      calendar_host_email: String(data.calendar_host_email || "glennard.tasico.va@gmail.com").trim(),
      booking_automation_active: Boolean(data.booking_automation_active),
      calendar_connected: sys05CalendarConnected,
      calendar_viewer_url: String(
        bubbleUrls.calendar_viewer || "/api/v1/portfolio/calendar/viewer"
      ).trim(),
      workflow_viewer_url: String(
        bubbleUrls.workflow_viewer || "/api/v1/automations/workflow-viewer?slot=sys05"
      ).trim(),
      spreadsheet_viewer_url: String(
        bubbleUrls.spreadsheet_viewer || "/api/v1/automations/spreadsheet-viewer?slot=sys05"
      ).trim(),
      workflow_json_url: String(
        bubbleUrls.workflow_json || "/api/v1/automations/public-workflow?slot=sys05&raw=1"
      ).trim(),
      privacy_protected: false,
    };
  }

  function resolveAbsoluteBackendUrl(rawPath, fallbackPath) {
    const candidate = String(rawPath || fallbackPath || "").trim();
    if (!candidate) return `${WORKFLOW_BACKEND_BASE_URL}${fallbackPath || ""}`;
    if (/^https?:\/\//i.test(candidate)) return candidate;
    return `${WORKFLOW_BACKEND_BASE_URL}${candidate.startsWith("/") ? "" : "/"}${candidate}`;
  }

  function buildSys05WorkflowViewerUrl(themeOverride, forceReload) {
    const activeTheme = themeOverride || getActivePortfolioTheme();
    const baseUrl = resolveSys05BubbleUrl(
      "workflow_viewer",
      "/api/v1/automations/workflow-viewer?slot=sys05"
    );
    return appendThemeQueryParam(baseUrl, activeTheme, Boolean(forceReload));
  }

  function buildSys05SpreadsheetViewerUrl(themeOverride, forceReload) {
    const activeTheme = themeOverride || getActivePortfolioTheme();
    const baseUrl = resolveSys05BubbleUrl(
      "spreadsheet_viewer",
      "/api/v1/automations/spreadsheet-viewer?slot=sys05"
    );
    return appendThemeQueryParam(baseUrl, activeTheme, Boolean(forceReload));
  }

  function buildSys05CalendarViewerUrl(themeOverride, forceReload) {
    const activeTheme = themeOverride || getActivePortfolioTheme();
    const baseUrl = resolveSys05BubbleUrl(
      ["calendar_viewer", "calendar_appointments_viewer"],
      "/api/v1/portfolio/calendar/viewer"
    );
    return appendThemeQueryParam(baseUrl, activeTheme, Boolean(forceReload));
  }

  function buildLiveAuditCalendarViewerUrl(themeOverride, forceReload) {
    const activeTheme = themeOverride || getActivePortfolioTheme();
    const liveCfg = resolveDualTrackVapiConfigLocal(_sys05VapiConfigCache, "live_audit");
    const baseUrl = resolveAbsoluteBackendUrl(
      liveCfg.calendar_viewer_url,
      "/api/v1/portfolio/live-audit/calendar/viewer"
    );
    return appendThemeQueryParam(baseUrl, activeTheme, Boolean(forceReload));
  }

  function buildInPageViewerDescriptor(kind, themeOverride, forceReload) {
    const activeTheme = themeOverride || getActivePortfolioTheme();
    const cleanKind = String(kind || "sys05_calendar").trim().toLowerCase();

    if (cleanKind === "live_audit_calendar") {
      const liveCfg = resolveDualTrackVapiConfigLocal(_sys05VapiConfigCache, "live_audit");
      const iframeUrl = buildLiveAuditCalendarViewerUrl(activeTheme, forceReload);
      const endpointPath = iframeUrl.replace(WORKFLOW_BACKEND_BASE_URL, "");
      return {
        kind: "live_audit_calendar",
        eyebrow: "FREE 15-MIN AUDIT • PRIVACY-PROTECTED LIVE CALENDAR",
        title: "📅 Live Client Audit Calendar Appointments",
        subtitle: `Real Client Schedule (${liveCfg.calendar_host_email}) • Client Name & Email Hidden for Privacy`,
        badgeLabel: "Privacy-Masked Real Schedule",
        endpointPath,
        iframeUrl,
      };
    }

    const demoCfg = resolveDualTrackVapiConfigLocal(_sys05VapiConfigCache, "sys05");
    if (cleanKind === "sys05_workflow") {
      const iframeUrl = buildSys05WorkflowViewerUrl(activeTheme, forceReload);
      const endpointPath = iframeUrl.replace(WORKFLOW_BACKEND_BASE_URL, "");
      return {
        kind: "sys05_workflow",
        eyebrow: "SYS-05 DEMO SANDBOX • READ-ONLY VAPI WORKFLOW CANVAS",
        title: "🔍 SYS-05 VAPI Booking Workflow (Read-Only Canvas)",
        subtitle: `Live Demo Sandbox (${demoCfg.calendar_host_email}) • 100% Pure JSON Portable Workflow`,
        badgeLabel: "100% Read-Only Workflow Canvas",
        endpointPath,
        iframeUrl,
      };
    }

    const iframeUrl = buildSys05CalendarViewerUrl(activeTheme, forceReload);
    const endpointPath = iframeUrl.replace(WORKFLOW_BACKEND_BASE_URL, "");
    return {
      kind: "sys05_calendar",
      eyebrow: "SYS-05 DEMO SANDBOX • LIVE MULTI-TIMEZONE CALENDAR",
      title: "📅 SYS-05 Demo Calendar Appointments",
      subtitle: `Live Demo Sandbox (${demoCfg.calendar_host_email}) • Separate from Real Client Audits`,
      badgeLabel: "Live Demo Sandbox Calendar",
      endpointPath,
      iframeUrl,
    };
  }

  function openInPageGlennBotViewerModal(kind) {
    const modal = document.getElementById("gb-inpage-viewer-modal");
    const iframe = document.getElementById("gb-inpage-viewer-iframe");
    if (!modal || !iframe) return;

    const eyebrowEl = document.getElementById("gb-inpage-viewer-eyebrow");
    const titleEl = document.getElementById("gb-inpage-viewer-modal-title");
    const subtitleEl = document.getElementById("gb-inpage-viewer-subtitle");
    const badgeEl = document.getElementById("gb-inpage-viewer-badge");
    const endpointEl = document.getElementById("gb-inpage-viewer-endpoint-label");

    const descriptor = buildInPageViewerDescriptor(kind, getActivePortfolioTheme(), false);
    modal.setAttribute("data-viewer-kind", descriptor.kind);

    if (eyebrowEl) eyebrowEl.textContent = descriptor.eyebrow;
    if (titleEl) titleEl.textContent = descriptor.title;
    if (subtitleEl) {
      subtitleEl.textContent = descriptor.subtitle;
      subtitleEl.hidden = !descriptor.subtitle;
    }
    if (badgeEl) badgeEl.textContent = descriptor.badgeLabel;
    if (endpointEl) endpointEl.textContent = descriptor.endpointPath;

    iframe.setAttribute("title", descriptor.title);
    iframe.setAttribute("src", descriptor.iframeUrl);
    modal.hidden = false;
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeInPageGlennBotViewerModal() {
    const modal = document.getElementById("gb-inpage-viewer-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.hidden = true;
    const vapiModal = document.getElementById("gb-sys05-vapi-modal");
    const sheetModal = document.getElementById("gb-spreadsheet-viewer-modal");
    const projectModal = document.getElementById("project-inspector-modal");
    const hasUnderlyingModalOpen =
      (vapiModal && !vapiModal.hidden) ||
      (sheetModal && !sheetModal.hidden) ||
      (projectModal && !projectModal.hidden);
    if (!hasUnderlyingModalOpen) {
      document.body.style.overflow = "";
    }
  }

  function reloadInPageGlennBotViewerIframe() {
    const modal = document.getElementById("gb-inpage-viewer-modal");
    const iframe = document.getElementById("gb-inpage-viewer-iframe");
    if (!modal || !iframe) return;
    const kind = modal.getAttribute("data-viewer-kind") || "sys05_calendar";
    const descriptor = buildInPageViewerDescriptor(kind, getActivePortfolioTheme(), true);
    const endpointEl = document.getElementById("gb-inpage-viewer-endpoint-label");
    if (endpointEl) {
      endpointEl.textContent = descriptor.endpointPath.replace(/[?&]_t=\d+/i, "");
    }
    iframe.setAttribute("src", descriptor.iframeUrl);
  }

  function openLiveAuditCalendarViewerModal() {
    return openInPageGlennBotViewerModal("live_audit_calendar");
  }

  function openSys05CalendarViewerModal() {
    return openInPageGlennBotViewerModal("sys05_calendar");
  }

  function openSys05WorkflowViewerModal() {
    return openInPageGlennBotViewerModal("sys05_workflow");
  }

  function openSys05CalendarViewerPopup() {
    return openSys05CalendarViewerModal();
  }

  function syncSys05ExternalViewerLinks(themeOverride) {
    const activeTheme = themeOverride || getActivePortfolioTheme();
    const workflowUrl = buildSys05WorkflowViewerUrl(activeTheme);
    const spreadsheetUrl = buildSys05SpreadsheetViewerUrl(activeTheme);
    const sys05CalendarUrl = buildSys05CalendarViewerUrl(activeTheme);
    const liveAuditCalendarUrl = buildLiveAuditCalendarViewerUrl(activeTheme);
    const vapiModal = document.getElementById("gb-sys05-vapi-modal");
    const isLiveAuditTrack =
      vapiModal && vapiModal.getAttribute("data-vapi-track") === "live_audit";

    document.querySelectorAll("a[data-sys05-viewer-kind]").forEach((linkEl) => {
      const kind = linkEl.getAttribute("data-sys05-viewer-kind");
      const targetUrl =
        kind === "workflow"
          ? workflowUrl
          : kind === "calendar"
          ? isLiveAuditTrack
            ? liveAuditCalendarUrl
            : sys05CalendarUrl
          : isLiveAuditTrack && linkEl.id === "gb-sys05-view-booking-btn"
          ? liveAuditCalendarUrl
          : spreadsheetUrl;
      linkEl.setAttribute("href", targetUrl);
    });
  }

  function openGlennBotWorkflowViewerPopup(slot) {
    const cleanSlot = String(slot || "").trim();
    if (!cleanSlot || !ALLOWED_WORKFLOW_SLOTS[cleanSlot]) return;
    if (cleanSlot === "sys05") {
      openSys05WorkflowViewerModal();
      return;
    }
    const viewerUrl =
      "https://glennbot.2.29.196.54.sslip.io/api/automations/workflow-viewer?slot=" + cleanSlot;
    window.open(
      viewerUrl,
      "GlennBotReadOnlyWorkflowCanvas",
      "width=1280,height=820,resizable=yes,scrollbars=yes"
    );
  }

  async function copyGlennBotPublicWorkflowJson(slot, workflowTitle) {
    const cleanSlot = String(slot || "").trim();
    if (!cleanSlot || !ALLOWED_WORKFLOW_SLOTS[cleanSlot]) return false;
    const resolvedTitle =
      String(workflowTitle || "").trim() || ALLOWED_WORKFLOW_SLOTS[cleanSlot];
    const copyBtn = document.getElementById("gb-workflow-bubble-copy-btn");
    const originalHtml = copyBtn ? copyBtn.innerHTML : "";
    if (copyBtn) {
      copyBtn.disabled = true;
      copyBtn.innerHTML = "<span>⏳ Copying n8n Workflow JSON...</span>";
    }
    try {
      const fetchUrl =
        cleanSlot === "sys05"
          ? resolveSys05BubbleUrl(
              ["workflow_json", "copy_workflow_json"],
              "/api/v1/automations/public-workflow?slot=sys05&raw=1"
            )
          : "https://glennbot.2.29.196.54.sslip.io/api/automations/public-workflow?slot=" +
            cleanSlot;
      const resp = await fetch(fetchUrl);
      const data = await resp.json();
      const workflowObj =
        data && data.workflow_json ? data.workflow_json : data;
      const jsonString = JSON.stringify(workflowObj, null, 2);
      await copyTextToClipboardWithFallback(jsonString);
      const toastMsg =
        cleanSlot === "sys05"
          ? "✅ Copied SYS-05 VAPI Booking Workflow JSON! Paste (Ctrl+V) in n8n Canvas."
          : `✅ Copied '${resolvedTitle}' JSON! Open your n8n Canvas and press Ctrl+V.`;
      showWorkflowCopyToast(toastMsg, false);
      hideWorkflowBubbleMenu();
      return true;
    } catch (err) {
      showWorkflowCopyToast(
        `⚠️ Could not fetch workflow JSON (${err.message || "Network error"}).`,
        true
      );
      return false;
    } finally {
      if (copyBtn) {
        copyBtn.disabled = false;
        copyBtn.innerHTML =
          originalHtml || "<span>📋 Copy JSON (Paste to n8n Canvas)</span>";
      }
    }
  }

  function resolveSpreadsheetSlotForWorkflowSlot(slot) {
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
    if (cleanSlot === "sys05") {
      return "sys05";
    }
    return "";
  }

  function buildSpreadsheetViewerIframeUrl(spreadsheetSlot, forceReload) {
    if (spreadsheetSlot === "sys05") {
      return buildSys05SpreadsheetViewerUrl(getActivePortfolioTheme(), Boolean(forceReload));
    }
    const currentTheme = getActivePortfolioTheme();
    const base = `${WORKFLOW_BACKEND_BASE_URL}/api/automations/spreadsheet-viewer?slot=${encodeURIComponent(
      spreadsheetSlot
    )}&theme=${encodeURIComponent(currentTheme)}`;
    return forceReload ? `${base}&_t=${Date.now()}` : base;
  }

  function openGlennBotSpreadsheetViewerModal(workflowSlot) {
    const spreadsheetSlot = resolveSpreadsheetSlotForWorkflowSlot(workflowSlot);
    if (!spreadsheetSlot) return;

    const modal = document.getElementById("gb-spreadsheet-viewer-modal");
    const iframe = document.getElementById("gb-spreadsheet-viewer-iframe");
    const eyebrowEl = document.getElementById("gb-spreadsheet-viewer-eyebrow");
    const titleEl = document.getElementById("gb-spreadsheet-viewer-modal-title");
    const subtitleEl = document.getElementById("gb-spreadsheet-viewer-subtitle");
    const endpointEl = document.getElementById("gb-spreadsheet-viewer-endpoint-label");
    if (!modal || !iframe) return;

    const currentTheme = getActivePortfolioTheme();
    const demoCfg = resolveDualTrackVapiConfigLocal(_sys05VapiConfigCache, "sys05");
    const sysLabel =
      spreadsheetSlot === "sys05"
        ? "SYS-05 DEMO SANDBOX"
        : spreadsheetSlot === "sys04"
        ? "SYS-04"
        : spreadsheetSlot === "sys03"
        ? "SYS-03"
        : "SYS-02";
    const sheetTitle =
      spreadsheetSlot === "sys05"
        ? "📊 SYS-05 Live Booking Log (Appointment.xlsx)"
        : spreadsheetSlot === "sys04"
        ? "📊 SYS-04 Paid Customer List (Paid Customer.xlsx)"
        : spreadsheetSlot === "sys03"
        ? "📊 SYS-03 Read-Only Spreadsheet (Compose.xlsx)"
        : "📊 SYS-02 Read-Only Spreadsheet (Script.xlsx & Conversations.xlsx)";

    modal.setAttribute("data-spreadsheet-slot", spreadsheetSlot);
    if (eyebrowEl) {
      eyebrowEl.textContent = `${sysLabel} • READ-ONLY SPREADSHEET VIEWER • LIVE GOOGLE DRIVE SYNC`;
    }
    if (titleEl) {
      titleEl.textContent = sheetTitle;
    }
    if (subtitleEl) {
      if (spreadsheetSlot === "sys05") {
        subtitleEl.textContent = `Live Demo Sandbox (${demoCfg.calendar_host_email}) • Demo bookings stay separate from real client audits`;
        subtitleEl.hidden = false;
      } else {
        subtitleEl.textContent = "";
        subtitleEl.hidden = true;
      }
    }
    if (endpointEl) {
      endpointEl.textContent =
        spreadsheetSlot === "sys05"
          ? `/api/v1/automations/spreadsheet-viewer?slot=sys05&theme=${currentTheme}`
          : `/api/automations/spreadsheet-viewer?slot=${spreadsheetSlot}&theme=${currentTheme}`;
    }

    iframe.setAttribute("src", buildSpreadsheetViewerIframeUrl(spreadsheetSlot, false));
    modal.hidden = false;
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeGlennBotSpreadsheetViewerModal() {
    const modal = document.getElementById("gb-spreadsheet-viewer-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.hidden = true;
    const vapiModal = document.getElementById("gb-sys05-vapi-modal");
    const inPageModal = document.getElementById("gb-inpage-viewer-modal");
    const projectModal = document.getElementById("project-inspector-modal");
    const hasUnderlyingModalOpen =
      (vapiModal && !vapiModal.hidden) ||
      (inPageModal && !inPageModal.hidden) ||
      (projectModal && !projectModal.hidden);
    if (!hasUnderlyingModalOpen) {
      document.body.style.overflow = "";
    }
  }

  function reloadGlennBotSpreadsheetViewerIframe() {
    const modal = document.getElementById("gb-spreadsheet-viewer-modal");
    const iframe = document.getElementById("gb-spreadsheet-viewer-iframe");
    if (!modal || !iframe) return;
    const spreadsheetSlot = modal.getAttribute("data-spreadsheet-slot") || "sys02";
    const currentTheme = getActivePortfolioTheme();
    const endpointEl = document.getElementById("gb-spreadsheet-viewer-endpoint-label");
    if (endpointEl) {
      endpointEl.textContent =
        spreadsheetSlot === "sys05"
          ? `/api/v1/automations/spreadsheet-viewer?slot=sys05&theme=${currentTheme}`
          : `/api/automations/spreadsheet-viewer?slot=${spreadsheetSlot}&theme=${currentTheme}`;
    }
    iframe.setAttribute("src", buildSpreadsheetViewerIframeUrl(spreadsheetSlot, true));
  }

  window.openInPageGlennBotViewerModal = openInPageGlennBotViewerModal;
  window.closeInPageGlennBotViewerModal = closeInPageGlennBotViewerModal;
  window.reloadInPageGlennBotViewerIframe = reloadInPageGlennBotViewerIframe;
  window.openLiveAuditCalendarViewerModal = openLiveAuditCalendarViewerModal;
  window.openSys05CalendarViewerModal = openSys05CalendarViewerModal;
  window.openSys05WorkflowViewerModal = openSys05WorkflowViewerModal;
  window.openSys05CalendarViewerPopup = openSys05CalendarViewerPopup;
  window.syncSys05ExternalViewerLinks = syncSys05ExternalViewerLinks;

  function handleWorkflowBubbleViewClick() {
    const bubble = document.getElementById("gb-workflow-bubble-menu");
    if (!bubble) return;
    const slot = (bubble.getAttribute("data-active-slot") || "").trim();
    hideWorkflowBubbleMenu();
    openGlennBotWorkflowViewerPopup(slot);
  }

  function handleWorkflowBubbleSpreadsheetClick() {
    const bubble = document.getElementById("gb-workflow-bubble-menu");
    if (!bubble) return;
    const slot = (bubble.getAttribute("data-active-slot") || "").trim();
    hideWorkflowBubbleMenu();
    openGlennBotSpreadsheetViewerModal(slot);
  }

  function handleWorkflowBubbleCalendarClick() {
    const bubble = document.getElementById("gb-workflow-bubble-menu");
    if (!bubble) return;
    const slot = (bubble.getAttribute("data-active-slot") || "").trim();
    hideWorkflowBubbleMenu();
    if (slot === "live_audit") {
      openLiveAuditCalendarViewerModal();
    } else if (slot === "sys05") {
      openSys05CalendarViewerModal();
    }
  }

  function handleWorkflowBubbleCopyClick() {
    const bubble = document.getElementById("gb-workflow-bubble-menu");
    if (!bubble) return;
    const slot = (bubble.getAttribute("data-active-slot") || "").trim();
    const title = (bubble.getAttribute("data-active-title") || "").trim();
    copyGlennBotPublicWorkflowJson(slot, title);
  }

  function initSys02Sys03WorkflowBubbleMenu() {
    const bubble = document.getElementById("gb-workflow-bubble-menu");
    if (!bubble) return;

    // Keep bubble open and lock activeMenuKey while cursor is inside the bubble card OR its invisible hover bridge
    bubble.addEventListener("mouseenter", () => {
      _workflowBubbleState.isPointerInsideBubble = true;
      clearWorkflowBubbleHideTimer();
    });
    bubble.addEventListener("mouseleave", (e) => {
      _workflowBubbleState.isPointerInsideBubble = false;
      const related = e.relatedTarget;
      if (
        related &&
        _activeWorkflowTriggerBtn &&
        (_activeWorkflowTriggerBtn === related ||
          _activeWorkflowTriggerBtn.contains(related))
      ) {
        clearWorkflowBubbleHideTimer();
        return;
      }
      scheduleHideWorkflowBubbleMenu(WORKFLOW_BUBBLE_HIDE_DELAY_MS);
    });

    // Desktop Hover via event delegation for SYS-02, SYS-03 & SYS-04 buttons (including Case Study modals)
    document.addEventListener("mouseover", (e) => {
      const btn =
        e.target && e.target.closest ? e.target.closest("button[data-workflow-slot]") : null;
      if (!btn || !isEligibleSys02OrSys03WorkflowButton(btn)) return;

      const candidateKey = resolveWorkflowTriggerMenuKey(btn);
      // Never allow a sibling button (e.g. top-row "Send a DM" / "Post a Comment") to steal hover
      // while the pointer is inside the currently open popover or its invisible hover bridge.
      if (
        _workflowBubbleState.isPointerInsideBubble &&
        _workflowBubbleState.activeMenuKey &&
        candidateKey !== _workflowBubbleState.activeMenuKey
      ) {
        return;
      }

      if (
        _workflowBubbleState.activeMenuKey &&
        candidateKey === _workflowBubbleState.activeMenuKey &&
        !bubble.hidden
      ) {
        clearWorkflowBubbleHideTimer();
        return;
      }

      showWorkflowBubbleMenuForButton(btn);
    });

    document.addEventListener("mouseout", (e) => {
      const btn =
        e.target && e.target.closest ? e.target.closest("button[data-workflow-slot]") : null;
      if (!btn || !isEligibleSys02OrSys03WorkflowButton(btn)) return;
      if (_activeWorkflowTriggerBtn && btn !== _activeWorkflowTriggerBtn) {
        return;
      }
      const related = e.relatedTarget;
      if (related && (btn.contains(related) || bubble.contains(related))) {
        clearWorkflowBubbleHideTimer();
        return;
      }
      scheduleHideWorkflowBubbleMenu(WORKFLOW_BUBBLE_HIDE_DELAY_MS);
    });

    // Mobile Long-Press (~450ms via touchstart/touchend)
    let touchPressTimer = null;
    let touchTargetBtn = null;
    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener(
      "touchstart",
      (e) => {
        const clickedInsideBubble =
          e.target && e.target.closest ? e.target.closest("#gb-workflow-bubble-menu") : null;
        if (clickedInsideBubble) {
          clearWorkflowBubbleHideTimer();
          return;
        }
        const btn =
          e.target && e.target.closest ? e.target.closest("button[data-workflow-slot]") : null;
        if (!btn || !isEligibleSys02OrSys03WorkflowButton(btn)) {
          hideWorkflowBubbleMenu();
          return;
        }
        if (!e.touches || e.touches.length !== 1) return;
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        touchTargetBtn = btn;

        if (touchPressTimer) clearTimeout(touchPressTimer);
        touchPressTimer = setTimeout(() => {
          touchPressTimer = null;
          if (touchTargetBtn) {
            touchTargetBtn.setAttribute("data-suppress-workflow-click", "1");
            showWorkflowBubbleMenuForButton(touchTargetBtn);
          }
        }, WORKFLOW_LONG_PRESS_MS);
      },
      { passive: true }
    );

    document.addEventListener(
      "touchmove",
      (e) => {
        if (!touchPressTimer || !e.touches || e.touches.length !== 1) return;
        const touch = e.touches[0];
        if (
          Math.abs(touch.clientX - touchStartX) > 10 ||
          Math.abs(touch.clientY - touchStartY) > 10
        ) {
          clearTimeout(touchPressTimer);
          touchPressTimer = null;
        }
      },
      { passive: true }
    );

    function clearTouchLongPress() {
      if (touchPressTimer) {
        clearTimeout(touchPressTimer);
        touchPressTimer = null;
      }
    }

    document.addEventListener("touchend", clearTouchLongPress, { passive: true });
    document.addEventListener("touchcancel", clearTouchLongPress, { passive: true });

    // Capture click phase: if a mobile long-press just opened the bubble menu, suppress the button's click action;
    // otherwise on a normal click, hide the bubble menu and let the button launch its interactive widget normally.
    document.addEventListener(
      "click",
      (e) => {
        const clickedInsideBubble =
          e.target && e.target.closest ? e.target.closest("#gb-workflow-bubble-menu") : null;
        if (clickedInsideBubble) return;

        const btn =
          e.target && e.target.closest ? e.target.closest("button[data-workflow-slot]") : null;
        if (btn && btn.getAttribute("data-suppress-workflow-click") === "1") {
          btn.removeAttribute("data-suppress-workflow-click");
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        hideWorkflowBubbleMenu();
      },
      true
    );

    window.addEventListener(
      "scroll",
      () => {
        if (_activeWorkflowTriggerBtn && !bubble.hidden) {
          positionWorkflowBubbleAboveButton(_activeWorkflowTriggerBtn, bubble);
        }
      },
      { passive: true }
    );
  }

  window.showWorkflowBubbleMenuForButton = showWorkflowBubbleMenuForButton;
  window.hideWorkflowBubbleMenu = hideWorkflowBubbleMenu;
  window.handleWorkflowBubbleViewClick = handleWorkflowBubbleViewClick;
  window.handleWorkflowBubbleSpreadsheetClick = handleWorkflowBubbleSpreadsheetClick;
  window.handleWorkflowBubbleCalendarClick = handleWorkflowBubbleCalendarClick;
  window.handleWorkflowBubbleCopyClick = handleWorkflowBubbleCopyClick;
  window.openGlennBotWorkflowViewerPopup = openGlennBotWorkflowViewerPopup;
  window.openGlennBotSpreadsheetViewerModal = openGlennBotSpreadsheetViewerModal;
  window.closeGlennBotSpreadsheetViewerModal = closeGlennBotSpreadsheetViewerModal;
  window.reloadGlennBotSpreadsheetViewerIframe = reloadGlennBotSpreadsheetViewerIframe;
  window.copyGlennBotPublicWorkflowJson = copyGlennBotPublicWorkflowJson;
  window.showWorkflowCopyToast = showWorkflowCopyToast;

  function initClientAcquisitionSections() {
    // 1. Service CTA buttons -> smooth scroll to #contact & pre-select Project Type
    const projectTypeSelect = document.getElementById("contact-project-type");
    const contactNameInput = document.getElementById("contact-name");
    const contactSection = document.getElementById("contact");
    const auditForm = document.getElementById("workflow-audit-form");
    const confirmationPanel = document.getElementById("contact-confirmation-panel");
    const errorBox = document.getElementById("contact-form-error");

    const serviceButtons = document.querySelectorAll("[data-service-package]");
    serviceButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pkg = btn.getAttribute("data-service-package");
        if (projectTypeSelect && pkg) {
          const matchingOption = Array.from(projectTypeSelect.options).find(
            (opt) => opt.value === pkg
          );
          if (matchingOption) {
            projectTypeSelect.value = pkg;
          }
          projectTypeSelect.classList.remove("is-highlighted");
          void projectTypeSelect.offsetWidth;
          projectTypeSelect.classList.add("is-highlighted");
          window.setTimeout(() => {
            projectTypeSelect.classList.remove("is-highlighted");
          }, 1600);
        }
        if (auditForm && confirmationPanel) {
          confirmationPanel.hidden = true;
          auditForm.hidden = false;
        }
        if (contactSection && typeof contactSection.scrollIntoView === "function") {
          contactSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        window.setTimeout(() => {
          if (contactNameInput && typeof contactNameInput.focus === "function") {
            try {
              contactNameInput.focus({ preventScroll: true });
            } catch (_) {
              contactNameInput.focus();
            }
          }
        }, 320);
      });
    });

    // 2. Interactive FAQ Accordion
    const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));
    faqTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const isExpanded = trigger.getAttribute("aria-expanded") === "true";
        const targetId = trigger.getAttribute("aria-controls");
        const targetPanel = targetId ? document.getElementById(targetId) : null;
        const parentItem = trigger.closest(".faq-item");

        // Collapse other open FAQ items for a clean reading flow
        faqTriggers.forEach((otherTrigger) => {
          if (otherTrigger === trigger) return;
          otherTrigger.setAttribute("aria-expanded", "false");
          const otherId = otherTrigger.getAttribute("aria-controls");
          const otherPanel = otherId ? document.getElementById(otherId) : null;
          if (otherPanel) otherPanel.hidden = true;
          const otherItem = otherTrigger.closest(".faq-item");
          if (otherItem) otherItem.classList.remove("is-open");
        });

        const nextExpanded = !isExpanded;
        trigger.setAttribute("aria-expanded", nextExpanded ? "true" : "false");
        if (targetPanel) targetPanel.hidden = !nextExpanded;
        if (parentItem) parentItem.classList.toggle("is-open", nextExpanded);
      });
    });

    // 3. Free Workflow Audit Form Validation & One-Click Dispatch
    if (!auditForm || !confirmationPanel) return;

    const emailInput = document.getElementById("contact-email");
    const messageInput = document.getElementById("contact-message");
    const summaryName = document.getElementById("summary-contact-name");
    const summaryEmail = document.getElementById("summary-contact-email");
    const summaryType = document.getElementById("summary-contact-project-type");
    const summaryMessage = document.getElementById("summary-contact-message");
    const whatsappBtn = document.getElementById("contact-dispatch-whatsapp");
    const emailDispatchBtn = document.getElementById("contact-dispatch-email");
    const copyBtn = document.getElementById("contact-dispatch-copy");
    const copyLabel = document.getElementById("contact-dispatch-copy-label");
    const editBtn = document.getElementById("contact-edit-brief-btn");

    let latestFormattedBrief = "";
    let latestAuditPayload = null;
    let copyResetTimer = null;

    function buildFormattedBrief(data) {
      return [
        "Hi Glennard! I'd like to request a Free Automation Blueprint.",
        "",
        `Name: ${data.fullName}`,
        `Work Email: ${data.workEmail}`,
        `Project Type: ${data.projectType}`,
        `Manual Process to Automate: ${data.message}`,
      ].join("\n");
    }

    function showFormError(msg, focusEl) {
      if (errorBox) {
        errorBox.textContent = msg;
        errorBox.hidden = false;
      }
      if (focusEl && typeof focusEl.focus === "function") {
        focusEl.focus();
      }
    }

    function clearFormError() {
      if (errorBox) {
        errorBox.textContent = "";
        errorBox.hidden = true;
      }
    }

    auditForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearFormError();

      const fullName = String(contactNameInput ? contactNameInput.value : "").trim();
      const workEmail = String(emailInput ? emailInput.value : "").trim();
      const projectType = String(projectTypeSelect ? projectTypeSelect.value : "").trim();
      const message = String(messageInput ? messageInput.value : "").trim();

      if (!fullName) {
        showFormError("Please enter your full name.", contactNameInput);
        return;
      }
      if (!workEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(workEmail)) {
        showFormError("Please enter a valid work email address.", emailInput);
        return;
      }
      if (!projectType) {
        showFormError("Please select a project type.", projectTypeSelect);
        return;
      }
      if (message.length < 8) {
        showFormError(
          "Please briefly describe the manual process you want to automate (at least 8 characters).",
          messageInput
        );
        return;
      }

      const payload = { fullName, workEmail, projectType, message };
      latestAuditPayload = payload;
      latestFormattedBrief = buildFormattedBrief(payload);

      if (summaryName) summaryName.textContent = fullName;
      if (summaryEmail) summaryEmail.textContent = workEmail;
      if (summaryType) summaryType.textContent = projectType;
      if (summaryMessage) summaryMessage.textContent = message;

      if (whatsappBtn) {
        whatsappBtn.setAttribute(
          "href",
          `https://wa.me/639952601753?text=${encodeURIComponent(latestFormattedBrief)}`
        );
      }

      if (copyLabel) copyLabel.textContent = "Copy Brief to Clipboard";
      if (copyBtn) copyBtn.classList.remove("is-copied");

      auditForm.hidden = true;
      confirmationPanel.hidden = false;
    });

    if (emailDispatchBtn) {
      emailDispatchBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const projectType = String(latestAuditPayload?.projectType || "Workflow Automation").trim();
        const senderName = String(latestAuditPayload?.fullName || "").trim();
        const prefill = {
          subject: `Automation Inquiry — ${projectType}`,
          body: latestFormattedBrief || "",
          senderName,
          projectType,
        };
        if (typeof window.openPortfolioEmailModal === "function") {
          window.openPortfolioEmailModal(prefill);
        }
      });
    }

    if (editBtn) {
      editBtn.addEventListener("click", () => {
        confirmationPanel.hidden = true;
        auditForm.hidden = false;
        if (contactNameInput) contactNameInput.focus();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (!latestFormattedBrief) return;
        let copied = false;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            await navigator.clipboard.writeText(latestFormattedBrief);
            copied = true;
          }
        } catch (_) {
          copied = false;
        }
        if (!copied) {
          try {
            const ta = document.createElement("textarea");
            ta.value = latestFormattedBrief;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            copied = document.execCommand("copy");
            document.body.removeChild(ta);
          } catch (_) {
            copied = false;
          }
        }
        if (copyLabel) {
          copyLabel.textContent = copied ? "Copied!" : "Unable to copy — select summary above";
        }
        copyBtn.classList.toggle("is-copied", copied);
        if (copyResetTimer) window.clearTimeout(copyResetTimer);
        copyResetTimer = window.setTimeout(() => {
          if (copyLabel) copyLabel.textContent = "Copy Brief to Clipboard";
          copyBtn.classList.remove("is-copied");
        }, 2200);
      });
    }
  }

  function initPortfolioEmailComposerModal() {
    const SESSION_STORAGE_KEY = "gb_portfolio_visitor_email_session_v1";
    const DEFAULT_EMAIL_ORIGIN = "https://glennbot.2.29.196.54.sslip.io";
    const RECIPIENT_EMAIL = "glennardtasico@gmail.com";

    const cleanBase = String(GLENNBOT_BASE_URL || "").trim().replace(/\/+$/, "");
    const isLegacyRenderDefault =
      cleanBase === "https://glennbotautomations-3wq8.onrender.com";
    const resolvedOriginCandidate =
      cleanBase && !isLegacyRenderDefault ? cleanBase : DEFAULT_EMAIL_ORIGIN;

    let primaryOrigin = DEFAULT_EMAIL_ORIGIN;
    try {
      primaryOrigin = new URL(resolvedOriginCandidate).origin;
    } catch (_) {
      primaryOrigin = DEFAULT_EMAIL_ORIGIN;
    }

    const allowedOrigins = new Set([DEFAULT_EMAIL_ORIGIN, primaryOrigin]);
    if (cleanBase) {
      try {
        allowedOrigins.add(new URL(cleanBase).origin);
      } catch (_) {
        // ignore invalid base url
      }
    }

    const GLENNBOT_EMAIL_API = `${primaryOrigin}/api/public/portfolio-email`;
    window.GLENNBOT_EMAIL_API = GLENNBOT_EMAIL_API;

    const modal = document.getElementById("gb-portfolio-email-modal");
    const dialog = document.getElementById("gb-portfolio-email-dialog");
    const closeBtn = document.getElementById("gb-pe-close-btn");

    const stateAuth = document.getElementById("gb-portfolio-email-state-auth");
    const prefillBanner = document.getElementById("gb-pe-prefill-banner");
    const authErrorBox = document.getElementById("gb-pe-auth-error");
    const googleBtn = document.getElementById("gb-pe-signin-google");
    const microsoftBtn = document.getElementById("gb-pe-signin-microsoft");
    const copyEmailBtn = document.getElementById("gb-pe-copy-email-btn");
    const copyEmailLabel = document.getElementById("gb-pe-copy-email-label");

    const stateCompose = document.getElementById("gb-portfolio-email-state-compose");
    const providerBadge = document.getElementById("gb-pe-provider-badge");
    const userEmailLabel = document.getElementById("gb-pe-user-email");
    const disconnectBtn = document.getElementById("gb-pe-disconnect-btn");
    const composeForm = document.getElementById("gb-pe-compose-form");
    const subjectInput = document.getElementById("gb-pe-subject-input");
    const bodyInput = document.getElementById("gb-pe-body-input");
    const copySelfCheckbox = document.getElementById("gb-pe-copy-self");
    const sendErrorBox = document.getElementById("gb-pe-send-error");
    const sendBtn = document.getElementById("gb-pe-send-btn");
    const sendSpinner = document.getElementById("gb-pe-send-spinner");
    const sendBtnLabel = document.getElementById("gb-pe-send-btn-label");

    const stateSuccess = document.getElementById("gb-pe-state-success");
    const successMessageEl = document.getElementById("gb-pe-success-message");
    const sendAnotherBtn = document.getElementById("gb-pe-send-another-btn");
    const closeSuccessBtn = document.getElementById("gb-pe-close-success-btn");

    const hasPortfolioEmailModalDom = Boolean(
      !window.__UPWORK_MODE__ && modal && stateAuth && stateCompose && composeForm
    );

    let currentSession = null;
    let activeMeta = { senderName: "", projectType: "" };
    let copyTimer = null;
    let lastTriggerEl = null;
    let isSending = false;

    function loadStoredSession() {
      try {
        const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || !parsed.session_token) {
          window.localStorage.removeItem(SESSION_STORAGE_KEY);
          return null;
        }
        if (parsed.expires_at) {
          const expMs = Date.parse(parsed.expires_at);
          if (!Number.isNaN(expMs) && expMs <= Date.now()) {
            window.localStorage.removeItem(SESSION_STORAGE_KEY);
            return null;
          }
        }
        return parsed;
      } catch (_) {
        return null;
      }
    }

    function notifySessionChanged(sessionObj) {
      try {
        window.dispatchEvent(
          new CustomEvent("gb:portfolio-email-session-changed", {
            detail: { session: sessionObj || null },
          })
        );
      } catch (_) {
        // ignore event dispatch errors
      }
    }

    function saveStoredSession(sessionObj) {
      currentSession = sessionObj;
      try {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionObj));
      } catch (_) {
        // ignore storage quota errors
      }
      notifySessionChanged(sessionObj);
    }

    function clearStoredSession() {
      currentSession = null;
      try {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      } catch (_) {
        // ignore storage errors
      }
      notifySessionChanged(null);
    }

    function showAuthError(msg) {
      if (!authErrorBox) return;
      if (msg) {
        authErrorBox.textContent = msg;
        authErrorBox.hidden = false;
      } else {
        authErrorBox.textContent = "";
        authErrorBox.hidden = true;
      }
    }

    function showSendError(msg) {
      if (!sendErrorBox) return;
      if (msg) {
        sendErrorBox.textContent = msg;
        sendErrorBox.hidden = false;
      } else {
        sendErrorBox.textContent = "";
        sendErrorBox.hidden = true;
      }
    }

    function setSendingState(sending) {
      isSending = Boolean(sending);
      if (sendBtn) sendBtn.disabled = isSending;
      if (sendSpinner) sendSpinner.hidden = !isSending;
      if (sendBtnLabel) sendBtnLabel.textContent = isSending ? "Sending..." : "Send Email";
    }

    function updatePrefillBannerVisibility() {
      if (!prefillBanner) return;
      const hasPrefill = Boolean(
        (subjectInput && subjectInput.value.trim()) || (bodyInput && bodyInput.value.trim())
      );
      prefillBanner.hidden = !hasPrefill;
    }

    function renderAuthState(errorMsg = "") {
      if (!stateAuth || !stateCompose || !composeForm) return;
      stateAuth.hidden = false;
      stateCompose.hidden = true;
      if (stateSuccess) stateSuccess.hidden = true;
      composeForm.hidden = false;
      showSendError("");
      showAuthError(errorMsg);
      updatePrefillBannerVisibility();
    }

    function renderComposeState(sessionObj) {
      if (!stateAuth || !stateCompose || !composeForm) return;
      if (!sessionObj || !sessionObj.session_token) {
        renderAuthState();
        return;
      }
      const isMicrosoft =
        String(sessionObj.provider || "").trim().toLowerCase() === "microsoft";
      if (providerBadge) {
        providerBadge.textContent = isMicrosoft ? "Outlook" : "Gmail";
        providerBadge.classList.toggle("is-microsoft", isMicrosoft);
        providerBadge.classList.toggle("is-gmail", !isMicrosoft);
      }
      if (userEmailLabel) {
        userEmailLabel.textContent =
          sessionObj.email_address || sessionObj.display_name || "Signed-in Visitor";
      }

      stateAuth.hidden = true;
      stateCompose.hidden = false;
      composeForm.hidden = false;
      if (stateSuccess) stateSuccess.hidden = true;
      showAuthError("");
      showSendError("");
      setSendingState(false);
    }

    async function verifySessionSilently(sessionObj) {
      if (!sessionObj || !sessionObj.session_token) return;
      try {
        const res = await fetch(`${GLENNBOT_EMAIL_API}/status`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ session_token: sessionObj.session_token }),
        });

        if (res.status === 401 || res.status === 403) {
          clearStoredSession();
          renderAuthState("Your previous browser session expired. Please sign in again.");
          return;
        }

        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (
            data &&
            (data.valid === false || data.authenticated === false || data.expired === true)
          ) {
            clearStoredSession();
            renderAuthState("Your previous browser session expired. Please sign in again.");
            return;
          }
          if (data && typeof data === "object") {
            const refreshed = {
              session_token: sessionObj.session_token,
              provider: data.provider || sessionObj.provider || "gmail",
              email_address: data.email_address || sessionObj.email_address || "",
              display_name: data.display_name || sessionObj.display_name || "",
              expires_at: data.expires_at || sessionObj.expires_at || "",
            };
            saveStoredSession(refreshed);
            if (modal && stateCompose && !modal.hidden && !stateCompose.hidden) {
              renderComposeState(refreshed);
            }
          }
        }
      } catch (_) {
        // Keep browser-cached session active on transient network hiccups
      }
    }

    function openOAuthPopup(provider, options = {}) {
      showAuthError("");
      const normalizedProvider = provider === "microsoft" ? "microsoft" : "gmail";
      const callbackOrigin = window.location.origin;
      const oauthUrl = `${GLENNBOT_EMAIL_API}/oauth/redirect?provider=${encodeURIComponent(
        normalizedProvider
      )}&callback_origin=${encodeURIComponent(callbackOrigin)}`;

      const width = 560;
      const height = 680;
      const dualLeft = window.screenLeft !== undefined ? window.screenLeft : window.screenX || 0;
      const dualTop = window.screenTop !== undefined ? window.screenTop : window.screenY || 0;
      const viewportW = window.innerWidth || document.documentElement.clientWidth || screen.width;
      const viewportH = window.innerHeight || document.documentElement.clientHeight || screen.height;
      const left = Math.max(0, Math.round(dualLeft + (viewportW - width) / 2));
      const top = Math.max(0, Math.round(dualTop + (viewportH - height) / 2));

      const features = `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=yes,status=no,resizable=yes,scrollbars=yes`;
      const popup = window.open(oauthUrl, `GlennBotPortfolioEmailOAuth_${normalizedProvider}`, features);
      if (!popup) {
        const blockedMsg =
          "Your browser blocked the sign-in popup. Please allow popups for this site and try again.";
        if (options && typeof options.onPopupBlocked === "function") {
          options.onPopupBlocked(blockedMsg);
        } else {
          showAuthError(blockedMsg);
        }
        return false;
      }
      try {
        popup.focus();
      } catch (_) {
        // ignore cross-origin focus restrictions
      }
      return true;
    }

    function disconnectSession() {
      const activeSession = currentSession || loadStoredSession();
      const tokenToRevoke = activeSession ? activeSession.session_token : "";
      clearStoredSession();
      renderAuthState();
      if (tokenToRevoke) {
        fetch(`${GLENNBOT_EMAIL_API}/disconnect`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ session_token: tokenToRevoke }),
        }).catch(() => {
          // Local session is already cleared
        });
      }
    }

    window.__gbVisitorEmailSession = {
      storageKey: SESSION_STORAGE_KEY,
      apiBase: GLENNBOT_EMAIL_API,
      load: loadStoredSession,
      save: saveStoredSession,
      clear: clearStoredSession,
      openOAuthPopup,
      disconnect: disconnectSession,
      verifyStatus: verifySessionSilently,
    };

    function openPortfolioEmailModal(prefill) {
      if (window.__UPWORK_MODE__ === true) return;
      if (!hasPortfolioEmailModalDom || !modal || !stateAuth || !stateCompose || !composeForm) {
        return;
      }
      lastTriggerEl = document.activeElement;
      showAuthError("");
      showSendError("");
      setSendingState(false);

      if (prefill && typeof prefill === "object") {
        if (typeof prefill.subject === "string" && subjectInput) {
          subjectInput.value = prefill.subject;
        }
        if (typeof prefill.body === "string" && bodyInput) {
          bodyInput.value = prefill.body;
        }
        activeMeta = {
          senderName: String(prefill.senderName || "").trim(),
          projectType: String(prefill.projectType || "").trim(),
        };
      } else {
        activeMeta = { senderName: "", projectType: "" };
      }

      const cached = loadStoredSession();
      if (cached) {
        currentSession = cached;
        renderComposeState(cached);
        verifySessionSilently(cached);
      } else {
        currentSession = null;
        renderAuthState();
      }

      modal.hidden = false;
      document.body.classList.add("modal-open");

      window.setTimeout(() => {
        if (!stateCompose.hidden && subjectInput && !subjectInput.value.trim()) {
          subjectInput.focus();
        } else if (!stateCompose.hidden && bodyInput && !bodyInput.value.trim()) {
          bodyInput.focus();
        } else if (closeBtn) {
          closeBtn.focus();
        }
      }, 30);
    }

    function closePortfolioEmailModal() {
      if (!modal) return;
      modal.hidden = true;
      document.body.classList.remove("modal-open");
      if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
        try {
          lastTriggerEl.focus();
        } catch (_) {
          // ignore
        }
      }
    }

    window.openPortfolioEmailModal = openPortfolioEmailModal;
    window.closePortfolioEmailModal = closePortfolioEmailModal;

    // OAuth Popup postMessage listener (always active so SYS-03 Option B works in all modes)
    window.addEventListener("message", (event) => {
      if (!allowedOrigins.has(event.origin)) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type !== "GLENNBOT_PORTFOLIO_EMAIL_OAUTH_DONE") return;

      const status = String(data.status || "").trim().toLowerCase();
      if (status === "success" && data.session_token) {
        const nextSession = {
          session_token: String(data.session_token),
          provider:
            String(data.provider || "").trim().toLowerCase() === "microsoft"
              ? "microsoft"
              : "gmail",
          email_address: String(data.email_address || "").trim(),
          display_name: String(data.display_name || "").trim(),
          expires_at: data.expires_at ? String(data.expires_at) : "",
        };
        saveStoredSession(nextSession);
        renderComposeState(nextSession);
        if (modal && !modal.hidden) {
          if (subjectInput && !subjectInput.value.trim()) {
            subjectInput.focus();
          } else if (bodyInput) {
            bodyInput.focus();
          }
        }
      } else {
        const errMsg = String(
          data.error || data.message || "Sign-in was cancelled or failed. Please try again."
        ).trim();
        renderAuthState(errMsg);
        const sys03Modal = document.getElementById("gb-sys03-batch-email-modal");
        if (sys03Modal && !sys03Modal.hidden) {
          setSys03BatchBanner(errMsg, "error");
        }
      }
    });

    if (!hasPortfolioEmailModalDom) return;

    // Wire Hero & Section 06 Direct Contact triggers
    const directTriggers = document.querySelectorAll("[data-portfolio-email-trigger]");
    directTriggers.forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        e.preventDefault();
        openPortfolioEmailModal();
      });
    });

    // Close controls
    if (closeBtn) {
      closeBtn.addEventListener("click", closePortfolioEmailModal);
    }
    if (closeSuccessBtn) {
      closeSuccessBtn.addEventListener("click", closePortfolioEmailModal);
    }
    if (dialog) {
      dialog.addEventListener("click", (e) => e.stopPropagation());
    }
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closePortfolioEmailModal();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closePortfolioEmailModal();
      }
    });

    // OAuth provider sign-in buttons
    if (googleBtn) {
      googleBtn.addEventListener("click", () => openOAuthPopup("gmail"));
    }
    if (microsoftBtn) {
      microsoftBtn.addEventListener("click", () => openOAuthPopup("microsoft"));
    }

    // Copy direct email button in State A
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener("click", async () => {
        let copied = false;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            await navigator.clipboard.writeText(RECIPIENT_EMAIL);
            copied = true;
          }
        } catch (_) {
          copied = false;
        }
        if (!copied) {
          try {
            const ta = document.createElement("textarea");
            ta.value = RECIPIENT_EMAIL;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            copied = document.execCommand("copy");
            document.body.removeChild(ta);
          } catch (_) {
            copied = false;
          }
        }
        if (copyEmailLabel) {
          copyEmailLabel.textContent = copied ? "Copied!" : RECIPIENT_EMAIL;
        }
        copyEmailBtn.classList.toggle("is-copied", copied);
        if (copyTimer) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          if (copyEmailLabel) copyEmailLabel.textContent = `Copy ${RECIPIENT_EMAIL}`;
          copyEmailBtn.classList.remove("is-copied");
        }, 2200);
      });
    }

    // Disconnect button
    if (disconnectBtn) {
      disconnectBtn.addEventListener("click", () => {
        disconnectSession();
      });
    }

    // Send Another Message button
    if (sendAnotherBtn) {
      sendAnotherBtn.addEventListener("click", () => {
        if (subjectInput) subjectInput.value = "";
        if (bodyInput) bodyInput.value = "";
        if (copySelfCheckbox) copySelfCheckbox.checked = false;
        activeMeta = { senderName: "", projectType: "" };
        showSendError("");
        if (stateSuccess) stateSuccess.hidden = true;
        composeForm.hidden = false;
        if (subjectInput) subjectInput.focus();
      });
    }

    // Composer Form Submit -> POST /send
    composeForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSending) return;
      showSendError("");

      const session = currentSession || loadStoredSession();
      if (!session || !session.session_token) {
        clearStoredSession();
        renderAuthState("Please sign in with Google or Microsoft before sending.");
        return;
      }

      const subject = String(subjectInput ? subjectInput.value : "").trim();
      const body = String(bodyInput ? bodyInput.value : "").trim();
      const sendCopyToSelf = Boolean(copySelfCheckbox && copySelfCheckbox.checked);

      if (!subject) {
        showSendError("Please enter a subject for your email.");
        if (subjectInput) subjectInput.focus();
        return;
      }
      if (!body) {
        showSendError("Please enter your message before sending.");
        if (bodyInput) bodyInput.focus();
        return;
      }

      const senderName =
        activeMeta.senderName ||
        String(session.display_name || "").trim() ||
        String(session.email_address || "").split("@")[0] ||
        "";

      const requestPayload = {
        session_token: session.session_token,
        subject,
        body,
        sender_name: senderName,
        project_type: activeMeta.projectType || "",
        send_copy_to_self: sendCopyToSelf,
      };

      setSendingState(true);
      try {
        const res = await fetch(`${GLENNBOT_EMAIL_API}/send`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(requestPayload),
        });

        const data = await res.json().catch(() => ({}));

        if (res.status === 401 || res.status === 403) {
          clearStoredSession();
          setSendingState(false);
          renderAuthState(
            "Your email session expired. Please sign in again—your draft is still saved below."
          );
          return;
        }

        if (!res.ok || data.success === false || data.status === "error") {
          const detail =
            data.detail ||
            data.error ||
            data.message ||
            "Unable to send email right now. Please try again in a moment.";
          showSendError(String(detail));
          setSendingState(false);
          return;
        }

        const fromEmail =
          String(data.from_email || session.email_address || "").trim();
        if (successMessageEl) {
          successMessageEl.textContent = fromEmail
            ? `Email sent to ${RECIPIENT_EMAIL} from ${fromEmail}!`
            : `Email sent to ${RECIPIENT_EMAIL}!`;
        }
        setSendingState(false);
        composeForm.hidden = true;
        if (stateSuccess) stateSuccess.hidden = false;
      } catch (_) {
        showSendError(
          "Network error while connecting to the email service. Please check your connection and try again."
        );
        setSendingState(false);
      }
    });
  }

  function initFooterApiHealthStatus() {
    const badge = document.getElementById("footer-api-status-badge");
    const label = document.getElementById("footer-api-status-text");
    if (!badge || !label) return;

    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeoutId = controller
      ? window.setTimeout(() => controller.abort(), 5000)
      : null;

    fetch("/health", {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: controller ? controller.signal : undefined,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Health HTTP error"))))
      .then((data) => {
        if (data && data.status === "ok") {
          badge.classList.remove("is-checking");
          badge.classList.add("is-online");
          label.textContent = "API Status: Online";
        } else {
          badge.classList.remove("is-online");
          badge.classList.add("is-checking");
          label.textContent = "API Status: Checking";
        }
      })
      .catch(() => {
        badge.classList.remove("is-online");
        badge.classList.add("is-checking");
        label.textContent = "API Status: Checking";
      })
      .finally(() => {
        if (timeoutId !== null) window.clearTimeout(timeoutId);
      });
  }

  // =========================================================================
  // SYS-02: LIVE AI VOICE RECEPTIONIST MODAL CONTROLLER (voice.received)
  // =========================================================================
  function initSys02VoiceAgentModal() {
    const modal = document.getElementById("gb-sys02-voice-modal");
    if (!modal) return;

    const closeBtn = document.getElementById("gb-voice-close-btn");
    const resetBtn = document.getElementById("gb-voice-reset-btn");
    const orchBadge = document.getElementById("gb-voice-orchestrator-badge");
    const orchLabel = document.getElementById("gb-voice-orchestrator-label");
    const callerNameInput = document.getElementById("gb-voice-caller-name");
    const voiceSelect = document.getElementById("gb-voice-select");
    const langLabel = document.getElementById("gb-voice-lang-label");
    const engineBadge = document.getElementById("gb-voice-engine-badge");
    const engineLabel = document.getElementById("gb-voice-engine-label");
    const quotaBanner = document.getElementById("gb-voice-quota-banner");
    const quotaText = document.getElementById("gb-voice-quota-text");
    const pausedNotice = document.getElementById("gb-voice-paused-notice");
    const pausedText = document.getElementById("gb-voice-paused-text");
    const errorBanner = document.getElementById("gb-voice-error-banner");
    const stageEl = document.getElementById("gb-voice-stage");
    const micBtn = document.getElementById("gb-voice-mic-btn");
    const stateLabel = document.getElementById("gb-voice-state-label");
    const stateSublabel = document.getElementById("gb-voice-state-sublabel");
    const audioControls = document.getElementById("gb-voice-audio-controls");
    const replayBtn = document.getElementById("gb-voice-replay-btn");
    const stopAudioBtn = document.getElementById("gb-voice-stop-audio-btn");
    const audioModeTag = document.getElementById("gb-voice-audio-mode-tag");
    const textForm = document.getElementById("gb-voice-text-form");
    const textInput = document.getElementById("gb-voice-text-input");
    const textSendBtn = document.getElementById("gb-voice-text-send-btn");
    const threadEl = document.getElementById("gb-voice-transcript-thread");

    const VOICE_DEFAULT_LIST = ["Kore", "Puck", "Charon", "Fenrir", "Zephyr"];
    const VOICE_MAX_HISTORY_TURNS = 6;

    function createVoiceSessionId() {
      return `voice_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    }

    let voiceSessionId = createVoiceSessionId();
    let voiceHistory = [];
    let currentState = "idle"; // idle | listening | thinking | speaking
    let mediaRecorder = null;
    let mediaStream = null;
    let recordedChunks = [];
    let recordTimerInterval = null;
    let recordStartTs = 0;
    let activeAudioEl = null;
    let lastAudioDataUrl = null;
    let lastReplyText = "";
    let lastSpeechLang = "en-US";
    let lastTtsMode = "none"; // audio | browser_fallback | none
    let cachedSpeechVoices = [];

    function refreshSpeechVoicesCache() {
      if (
        typeof window.speechSynthesis !== "undefined" &&
        window.speechSynthesis &&
        typeof window.speechSynthesis.getVoices === "function"
      ) {
        try {
          const list = window.speechSynthesis.getVoices();
          if (Array.isArray(list) && list.length > 0) {
            cachedSpeechVoices = list;
          }
        } catch (_e) {}
      }
      return cachedSpeechVoices;
    }

    refreshSpeechVoicesCache();
    if (
      typeof window.speechSynthesis !== "undefined" &&
      window.speechSynthesis &&
      typeof window.speechSynthesis.addEventListener === "function"
    ) {
      try {
        window.speechSynthesis.addEventListener("voiceschanged", refreshSpeechVoicesCache);
      } catch (_e) {}
    }

    function selectBestSpeechSynthesisVoiceLocal(speechLang) {
      const voices = refreshSpeechVoicesCache();
      if (!Array.isArray(voices) || voices.length === 0) return null;
      const target = String(speechLang || "en-US").trim().toLowerCase() || "en-us";
      const base = target.split("-")[0];

      if (base === "fil" || base === "tl") {
        const exactFil = voices.find((v) => {
          const l = String(v.lang || "").trim().toLowerCase();
          return l === target || l === "fil-ph" || l === "tl-ph";
        });
        if (exactFil) return exactFil;

        const prefixFil = voices.find((v) => {
          const l = String(v.lang || "").trim().toLowerCase();
          return l.startsWith("fil") || l.startsWith("tl");
        });
        if (prefixFil) return prefixFil;

        const nameFil = voices.find((v) => {
          const n = String(v.name || "").trim().toLowerCase();
          return n.includes("filipino") || n.includes("tagalog");
        });
        if (nameFil) return nameFil;

        return null;
      }

      const exactMatch = voices.find((v) => String(v.lang || "").trim().toLowerCase() === target);
      if (exactMatch) return exactMatch;

      const baseMatch = voices.find((v) => {
        const l = String(v.lang || "").trim().toLowerCase();
        return l === base || l.startsWith(`${base}-`);
      });
      return baseMatch || null;
    }

    function formatDetectedLanguageBadgeLocal(detectedLanguage, speechLang) {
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
          rawLang &&
          (lowerLang.includes("taglish") ||
            lowerLang.includes("tagalog") ||
            lowerLang.includes("filipino"))
            ? rawLang
            : "Tagalog / Taglish";
        return label.includes(`(${code})`) ? label : `${label} (${code})`;
      }

      const KNOWN_LANG_MAP = {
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
      if (rawLang) return rawLang;

      const baseCode = lowerCode.split("-")[0];
      const mapped = KNOWN_LANG_MAP[lowerCode] || KNOWN_LANG_MAP[baseCode] || "Detected";
      return `${mapped} (${rawCode})`;
    }

    function updateVoiceTelemetryUi(payload, isInitialStatus = false) {
      const data = payload && typeof payload === "object" ? payload : {};
      const speechLang = String(data.speech_lang || "").trim();
      const effectiveSpeechLang = speechLang || lastSpeechLang || "en-US";
      const detectedLanguage = String(data.detected_language || "").trim();
      const hasAudio = Boolean(data.audio_base64 && String(data.audio_base64).trim());
      const ttsProvider = String(data.tts_provider || "").trim().toLowerCase();
      const ttsQuotaExhausted = Boolean(data.tts_quota_exhausted);
      const ttsStatusMessage = String(data.tts_status_message || "").trim();

      if (speechLang) {
        lastSpeechLang = speechLang;
      }

      if (langLabel && (detectedLanguage || speechLang || !isInitialStatus)) {
        langLabel.textContent = formatDetectedLanguageBadgeLocal(
          detectedLanguage,
          speechLang || (!isInitialStatus ? effectiveSpeechLang : "")
        );
      }

      if (engineBadge && engineLabel) {
        engineBadge.classList.remove("is-emerald", "is-amber");
        if (ttsQuotaExhausted) {
          engineBadge.classList.add("is-amber");
          engineLabel.textContent = `⚠️ Browser Voice (${effectiveSpeechLang})`;
        } else if (hasAudio || (!isInitialStatus && ttsProvider && ttsProvider !== "browser_fallback")) {
          engineBadge.classList.add("is-emerald");
          engineLabel.textContent = "✨ Gemini Neural Voice";
        } else if (ttsProvider === "browser_fallback" || (!isInitialStatus && !hasAudio)) {
          engineBadge.classList.add("is-amber");
          engineLabel.textContent = `🔊 Browser Voice (${effectiveSpeechLang})`;
        } else {
          engineBadge.classList.add("is-emerald");
          engineLabel.textContent = "✨ Gemini Neural Voice";
        }
      }

      if (quotaBanner && quotaText) {
        if (ttsQuotaExhausted) {
          const fallbackMsg = `Gemini Free-Tier TTS Quota Reached — Switched to Browser Voice (${effectiveSpeechLang})`;
          const cleanDisplayMsg = (ttsStatusMessage || fallbackMsg).replace(/^⚠️\s*/u, "").trim();
          quotaText.textContent = cleanDisplayMsg || fallbackMsg;
          quotaBanner.hidden = false;
        } else {
          quotaBanner.hidden = true;
        }
      }
    }

    function setOrchestratorBadge(rawOrchestrator) {
      if (!orchBadge || !orchLabel) return;
      const key = String(rawOrchestrator || "none").trim().toLowerCase();
      orchBadge.classList.remove("is-checking", "is-emerald", "is-cyan", "is-amber");
      if (key === "automations_modal") {
        orchBadge.classList.add("is-emerald");
        orchLabel.textContent = "Automations Modal";
      } else if (key === "n8n") {
        orchBadge.classList.add("is-cyan");
        orchLabel.textContent = "n8n";
      } else if (key === "checking") {
        orchBadge.classList.add("is-checking");
        orchLabel.textContent = "Checking…";
      } else {
        orchBadge.classList.add("is-amber");
        orchLabel.textContent = "Workflow Paused";
      }
    }

    function setPausedNotice(visible, message) {
      if (!pausedNotice) return;
      if (visible) {
        if (pausedText && message) {
          pausedText.textContent = message;
        }
        pausedNotice.hidden = false;
      } else {
        pausedNotice.hidden = true;
      }
    }

    function setErrorBanner(message) {
      if (!errorBanner) return;
      if (message) {
        errorBanner.textContent = message;
        errorBanner.hidden = false;
      } else {
        errorBanner.textContent = "";
        errorBanner.hidden = true;
      }
    }

    function setVoiceState(nextState, customSublabel) {
      currentState = nextState;
      if (stageEl) {
        stageEl.setAttribute("data-voice-state", nextState);
      }
      const isBusy = nextState === "thinking";
      if (micBtn) {
        micBtn.disabled = isBusy;
        micBtn.setAttribute("aria-pressed", nextState === "listening" ? "true" : "false");
        micBtn.setAttribute(
          "aria-label",
          nextState === "listening"
            ? "Stop recording and send to AI Voice Agent"
            : "Click to Speak with AI Voice Agent"
        );
      }
      if (textSendBtn) {
        textSendBtn.disabled = isBusy;
      }
      if (stateLabel) {
        if (nextState === "listening") {
          stateLabel.textContent = "Listening… Click to Send";
        } else if (nextState === "thinking") {
          stateLabel.textContent = "Thinking…";
        } else if (nextState === "speaking") {
          stateLabel.textContent = "AI Receptionist Speaking…";
        } else {
          stateLabel.textContent = "Idle • Click to Speak";
        }
      }
      if (stateSublabel) {
        if (typeof customSublabel === "string" && customSublabel) {
          stateSublabel.textContent = customSublabel;
        } else if (nextState === "listening") {
          stateSublabel.textContent = "Recording microphone audio… tap mic again when done.";
        } else if (nextState === "thinking") {
          stateSublabel.textContent = "Running voice.received workflow (Gemini + Script.xlsx pgvector RAG)…";
        } else if (nextState === "speaking") {
          stateSublabel.textContent = "Playing AI voice response. Tap Stop or Replay anytime.";
        } else {
          stateSublabel.textContent = "Tap the microphone, ask a question, then tap again to send.";
        }
      }
    }

    function stopRecordingOnly() {
      if (recordTimerInterval) {
        window.clearInterval(recordTimerInterval);
        recordTimerInterval = null;
      }
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        try {
          mediaRecorder.onstop = null;
          mediaRecorder.stop();
        } catch (_e) {}
      }
      mediaRecorder = null;
      if (mediaStream) {
        try {
          mediaStream.getTracks().forEach((t) => t.stop());
        } catch (_e) {}
      }
      mediaStream = null;
      recordedChunks = [];
    }

    function stopAudioPlayback() {
      if (activeAudioEl) {
        try {
          activeAudioEl.pause();
          activeAudioEl.currentTime = 0;
        } catch (_e) {}
        activeAudioEl = null;
      }
      if (typeof window.speechSynthesis !== "undefined" && window.speechSynthesis) {
        try {
          window.speechSynthesis.cancel();
        } catch (_e) {}
      }
      if (currentState === "speaking") {
        setVoiceState("idle");
      }
    }

    function buildSafeAudioDataUrlLocal(audioBase64, audioMimeType) {
      const cleanB64 = String(audioBase64 || "").replace(/\s+/g, "");
      if (!cleanB64 || !/^[A-Za-z0-9+/=]+$/.test(cleanB64)) return null;
      const cleanMime = String(audioMimeType || "audio/wav").trim();
      const safeMime = /^audio\/[a-z0-9.+-]+$/i.test(cleanMime) ? cleanMime : "audio/wav";
      return `data:${safeMime};base64,${cleanB64}`;
    }

    function playAssistantAudio(audioDataUrl, replyText, speechLang) {
      stopAudioPlayback();
      lastAudioDataUrl = audioDataUrl || null;
      lastReplyText = String(replyText || "").trim();
      const resolvedLang = String(speechLang || lastSpeechLang || "en-US").trim() || "en-US";
      lastSpeechLang = resolvedLang;

      if (audioDataUrl) {
        lastTtsMode = "audio";
        if (audioControls) audioControls.hidden = false;
        if (audioModeTag) audioModeTag.textContent = "✨ Gemini Neural Voice";
        try {
          const audio = new Audio(audioDataUrl);
          activeAudioEl = audio;
          setVoiceState("speaking");
          audio.onended = () => {
            if (activeAudioEl === audio) activeAudioEl = null;
            if (currentState === "speaking") setVoiceState("idle");
          };
          audio.onerror = () => {
            if (activeAudioEl === audio) activeAudioEl = null;
            if (currentState === "speaking") setVoiceState("idle");
          };
          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(() => {
              if (currentState === "speaking") {
                setVoiceState("idle", "Autoplay blocked — click ▶ Replay Audio to listen.");
              }
            });
          }
        } catch (_e) {
          setVoiceState("idle");
        }
        return;
      }

      if (lastReplyText && typeof window.speechSynthesis !== "undefined" && window.speechSynthesis) {
        lastTtsMode = "browser_fallback";
        if (audioControls) audioControls.hidden = false;
        if (audioModeTag) audioModeTag.textContent = `Browser Voice (${resolvedLang})`;
        try {
          const utter = new SpeechSynthesisUtterance(lastReplyText);
          utter.lang = resolvedLang;
          utter.rate = 1.0;
          const matchedVoice = selectBestSpeechSynthesisVoiceLocal(resolvedLang);
          if (matchedVoice) {
            try {
              utter.voice = matchedVoice;
            } catch (_voiceErr) {}
          }
          utter.onstart = () => setVoiceState("speaking");
          utter.onend = () => {
            if (currentState === "speaking") setVoiceState("idle");
          };
          utter.onerror = () => {
            if (currentState === "speaking") setVoiceState("idle");
          };
          setVoiceState("speaking");
          window.speechSynthesis.speak(utter);
        } catch (_e) {
          setVoiceState("idle");
        }
      } else {
        lastTtsMode = "none";
        if (audioControls) audioControls.hidden = true;
        setVoiceState("idle");
      }
    }

    function clearEmptyStateIfPresent() {
      const emptyEl = document.getElementById("gb-voice-empty-state");
      if (emptyEl) emptyEl.remove();
    }

    function renderEmptyState() {
      if (!threadEl) return;
      threadEl.innerHTML = "";
      const wrap = document.createElement("div");
      wrap.className = "gb-voice-empty-state";
      wrap.id = "gb-voice-empty-state";

      const p = document.createElement("p");
      p.textContent = "Start speaking or type a message to test GlennBot's live AI Voice Receptionist.";
      wrap.appendChild(p);

      const chips = document.createElement("div");
      chips.className = "gb-voice-quick-prompts";
      [
        {
          label: '"What automation services does Glennard build?"',
          prompt: "Hi! What AI automation services does Glennard build?",
        },
        {
          label: '"I\'d like to book a discovery call"',
          prompt: "I'd like to book a discovery call for an n8n workflow.",
        },
      ].forEach((item) => {
        const chipBtn = document.createElement("button");
        chipBtn.type = "button";
        chipBtn.className = "gb-voice-quick-chip";
        chipBtn.setAttribute("data-voice-prompt", item.prompt);
        chipBtn.textContent = item.label;
        chips.appendChild(chipBtn);
      });
      wrap.appendChild(chips);
      threadEl.appendChild(wrap);
    }

    function appendTranscriptBubble({ role, senderLabel, text, ragSources = [], wantsBooking = false }) {
      if (!threadEl) return;
      clearEmptyStateIfPresent();

      const row = document.createElement("div");
      row.className = `gb-voice-bubble-row ${role === "caller" ? "is-caller" : "is-ai"}`;

      const sender = document.createElement("span");
      sender.className = "gb-voice-bubble-sender";
      sender.textContent = senderLabel;
      row.appendChild(sender);

      const bubble = document.createElement("div");
      bubble.className = "gb-voice-bubble";
      bubble.textContent = text;
      row.appendChild(bubble);

      if (role === "ai") {
        const chipList = document.createElement("div");
        chipList.className = "gb-voice-rag-chips";
        const sourcesToShow =
          Array.isArray(ragSources) && ragSources.length > 0
            ? ragSources.slice(0, 3)
            : ["Script.xlsx • pgvector RAG"];

        sourcesToShow.forEach((srcText) => {
          const chip = document.createElement("span");
          chip.className = "gb-voice-rag-chip";
          chip.textContent = srcText.includes("Script.xlsx")
            ? `⚡ ${srcText}`
            : `⚡ Script.xlsx (pgvector): ${srcText}`;
          chipList.appendChild(chip);
        });
        row.appendChild(chipList);

        if (wantsBooking) {
          const bookBtn = document.createElement("button");
          bookBtn.type = "button";
          bookBtn.className = "gb-voice-booking-cta";
          bookBtn.textContent = "📅 Book Discovery Call Now";
          bookBtn.addEventListener("click", () => {
            stopAudioPlayback();
            closeSys02VoiceAgentModal();
            if (typeof window.openGlennBotLivePopup === "function") {
              window.openGlennBotLivePopup("calendar");
            }
          });
          row.appendChild(bookBtn);
        }
      }

      threadEl.appendChild(row);
      threadEl.scrollTop = threadEl.scrollHeight;
      const bodyEl = modal.querySelector(".gb-voice-body");
      if (bodyEl) {
        requestAnimationFrame(() => {
          threadEl.scrollTop = threadEl.scrollHeight;
          bodyEl.scrollTop = bodyEl.scrollHeight;
        });
      }
    }

    async function fetchVoiceStatus() {
      setOrchestratorBadge("checking");
      try {
        const res = await fetch("/api/demo/voice-status", {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        const activeOrch = String(data.active_orchestrator || "none").trim().toLowerCase();
        setOrchestratorBadge(activeOrch);

        if (voiceSelect && Array.isArray(data.available_voices) && data.available_voices.length > 0) {
          const prevVal = voiceSelect.value || "Kore";
          const allowed = data.available_voices
            .map((v) => String(v || "").trim())
            .filter(Boolean);
          if (allowed.length > 0) {
            voiceSelect.innerHTML = "";
            allowed.forEach((vName) => {
              const opt = document.createElement("option");
              opt.value = vName;
              opt.textContent = vName;
              if (vName === prevVal) opt.selected = true;
              voiceSelect.appendChild(opt);
            });
            if (!allowed.includes(prevVal)) {
              voiceSelect.value = allowed[0];
            }
          }
        }

        if (activeOrch === "none") {
          setPausedNotice(
            true,
            data.message ||
              "The Voice Call (voice.received) automation workflow is currently paused in GlennBot Automations / n8n."
          );
        } else {
          setPausedNotice(false);
        }

        updateVoiceTelemetryUi(data, true);
      } catch (_err) {
        setOrchestratorBadge("none");
      }
    }

    async function submitVoiceTurn({ audioBase64 = "", audioMimeType = "", transcript = "" }) {
      const cleanTranscript = String(transcript || "").trim();
      const cleanAudio = String(audioBase64 || "").trim();
      if (!cleanTranscript && !cleanAudio) return;

      stopAudioPlayback();
      setErrorBanner("");
      setPausedNotice(false);
      setVoiceState("thinking");

      const callerName =
        (callerNameInput && callerNameInput.value ? callerNameInput.value.trim() : "") ||
        "Portfolio Visitor";
      const selectedVoice =
        (voiceSelect && voiceSelect.value ? voiceSelect.value.trim() : "") ||
        VOICE_DEFAULT_LIST[0];

      const requestPayload = {
        session_id: voiceSessionId,
        caller_name: callerName,
        voice_name: selectedVoice,
        history: voiceHistory.slice(-(VOICE_MAX_HISTORY_TURNS * 2)),
        enable_tts: true,
      };
      if (cleanAudio) {
        requestPayload.audio_base64 = cleanAudio;
        requestPayload.audio_mime_type = audioMimeType || "audio/webm";
      }
      if (cleanTranscript) {
        requestPayload.transcript = cleanTranscript;
      }

      try {
        const res = await fetch("/api/demo/voice-turn", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(requestPayload),
        });
        const data = await res.json().catch(() => ({}));

        const errCode = String(data.error || data.code || "").trim().toLowerCase();
        if (res.status === 503 || errCode === "workflow_inactive") {
          setOrchestratorBadge("none");
          setPausedNotice(
            true,
            String(data.message || data.detail || "").trim() ||
              "The Voice Call (voice.received) automation workflow is currently paused in GlennBot Automations / n8n."
          );
          setVoiceState("idle");
          return;
        }

        if (!res.ok) {
          setErrorBanner(
            String(data.message || data.detail || data.error || "").trim() ||
              `Voice turn failed (HTTP ${res.status}).`
          );
          setVoiceState("idle");
          return;
        }

        const returnedOrch = String(data.orchestrator || data.active_orchestrator || "").trim().toLowerCase();
        if (returnedOrch === "automations_modal" || returnedOrch === "n8n") {
          setOrchestratorBadge(returnedOrch);
        }

        const callerSpokeText =
          String(data.caller_transcript || data.user_transcript || data.transcript || cleanTranscript || "").trim() ||
          "(Voice audio message)";
        const aiReplyText =
          String(data.reply_text || data.response_text || data.reply || data.text || "").trim() ||
          "Thanks for calling GlennBot Automations! How can I help you today?";

        const rawSources =
          data.rag_sources || data.script_matches || data.sources || data.kb_matches || [];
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
              .slice(0, 3)
          : [];

        const wantsBooking = Boolean(data.wants_booking);

        appendTranscriptBubble({
          role: "caller",
          senderLabel: callerName,
          text: callerSpokeText,
        });
        appendTranscriptBubble({
          role: "ai",
          senderLabel: `AI Receptionist (${selectedVoice})`,
          text: aiReplyText,
          ragSources,
          wantsBooking,
        });

        voiceHistory.push({ role: "user", text: callerSpokeText });
        voiceHistory.push({ role: "assistant", text: aiReplyText });
        if (voiceHistory.length > VOICE_MAX_HISTORY_TURNS * 2) {
          voiceHistory = voiceHistory.slice(-(VOICE_MAX_HISTORY_TURNS * 2));
        }

        const safeAudioUrl = data.audio_base64
          ? buildSafeAudioDataUrlLocal(data.audio_base64, data.audio_mime_type || "audio/wav")
          : null;
        const turnSpeechLang = String(data.speech_lang || "en-US").trim() || "en-US";
        updateVoiceTelemetryUi(data, false);
        playAssistantAudio(safeAudioUrl, aiReplyText, turnSpeechLang);
      } catch (_err) {
        setErrorBanner("Network error while contacting the AI Voice Receptionist. Please try again.");
        setVoiceState("idle");
      }
    }

    async function toggleMicRecording() {
      if (currentState === "thinking") return;

      if (currentState === "listening" && mediaRecorder) {
        if (recordTimerInterval) {
          window.clearInterval(recordTimerInterval);
          recordTimerInterval = null;
        }
        try {
          mediaRecorder.stop();
        } catch (_e) {
          stopRecordingOnly();
          setVoiceState("idle");
        }
        return;
      }

      stopAudioPlayback();
      setErrorBanner("");

      if (
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function" ||
        typeof window.MediaRecorder === "undefined"
      ) {
        setErrorBanner(
          "Microphone recording is unavailable in this browser. Use the text box below ('Or type what you'd say…') to talk with the AI Voice Agent."
        );
        if (textInput) textInput.focus();
        return;
      }

      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (_permErr) {
        setErrorBanner(
          "Microphone permission was blocked or no mic was detected. You can type your message in the fallback box below instead."
        );
        if (textInput) textInput.focus();
        return;
      }

      let preferredMime = "";
      const mimeCandidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      for (const candidate of mimeCandidates) {
        if (typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(candidate)) {
          preferredMime = candidate;
          break;
        }
      }

      recordedChunks = [];
      try {
        mediaRecorder = preferredMime
          ? new MediaRecorder(mediaStream, { mimeType: preferredMime })
          : new MediaRecorder(mediaStream);
      } catch (_recErr) {
        mediaRecorder = new MediaRecorder(mediaStream);
      }

      const activeMime = (mediaRecorder.mimeType || preferredMime || "audio/webm").split(";")[0];

      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunks.push(ev.data);
        }
      };

      mediaRecorder.onstop = () => {
        const chunksCopy = recordedChunks.slice();
        if (mediaStream) {
          try {
            mediaStream.getTracks().forEach((t) => t.stop());
          } catch (_e) {}
          mediaStream = null;
        }
        mediaRecorder = null;
        recordedChunks = [];

        const blob = new Blob(chunksCopy, { type: activeMime || "audio/webm" });
        if (!blob.size) {
          setVoiceState("idle", "No audio detected — try speaking again or type below.");
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = String(reader.result || "");
          const commaIdx = dataUrl.indexOf(",");
          const base64Body = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
          submitVoiceTurn({
            audioBase64: base64Body,
            audioMimeType: activeMime || "audio/webm",
          });
        };
        reader.onerror = () => {
          setErrorBanner("Could not encode recorded audio. Please try again or type your message below.");
          setVoiceState("idle");
        };
        reader.readAsDataURL(blob);
      };

      recordStartTs = Date.now();
      mediaRecorder.start();
      setVoiceState("listening", "Recording 00:00 — tap mic again to send.");
      recordTimerInterval = window.setInterval(() => {
        const sec = Math.max(0, Math.floor((Date.now() - recordStartTs) / 1000));
        const mm = String(Math.floor(sec / 60)).padStart(2, "0");
        const ss = String(sec % 60).padStart(2, "0");
        if (stateSublabel && currentState === "listening") {
          stateSublabel.textContent = `Recording ${mm}:${ss} — tap mic again to send.`;
        }
        if (sec >= 45 && mediaRecorder && mediaRecorder.state === "recording") {
          toggleMicRecording();
        }
      }, 500);
    }

    function resetVoiceCall() {
      stopRecordingOnly();
      stopAudioPlayback();
      voiceSessionId = createVoiceSessionId();
      voiceHistory = [];
      lastAudioDataUrl = null;
      lastReplyText = "";
      lastSpeechLang = "en-US";
      lastTtsMode = "none";
      if (audioControls) audioControls.hidden = true;
      if (langLabel) langLabel.textContent = "Auto-Detect Language";
      setErrorBanner("");
      setPausedNotice(false);
      setVoiceState("idle");
      renderEmptyState();
      fetchVoiceStatus();
    }

    function openSys02VoiceAgentModal() {
      modal.hidden = false;
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
      setErrorBanner("");
      fetchVoiceStatus();
    }

    function closeSys02VoiceAgentModal() {
      stopRecordingOnly();
      stopAudioPlayback();
      modal.classList.remove("is-open");
      modal.hidden = true;
      document.body.style.overflow = "";
    }

    if (micBtn) {
      micBtn.addEventListener("click", () => {
        toggleMicRecording();
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        if (lastTtsMode === "audio" && lastAudioDataUrl) {
          playAssistantAudio(lastAudioDataUrl, lastReplyText, lastSpeechLang);
        } else if (lastReplyText) {
          playAssistantAudio(null, lastReplyText, lastSpeechLang);
        }
      });
    }

    if (stopAudioBtn) {
      stopAudioBtn.addEventListener("click", () => {
        stopAudioPlayback();
      });
    }

    if (textForm) {
      textForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (currentState === "thinking") return;
        const typed = textInput ? textInput.value.trim() : "";
        if (!typed) {
          if (textInput) textInput.focus();
          return;
        }
        if (textInput) textInput.value = "";
        submitVoiceTurn({ transcript: typed });
      });
    }

    if (threadEl) {
      threadEl.addEventListener("click", (e) => {
        const chip = e.target && e.target.closest ? e.target.closest(".gb-voice-quick-chip") : null;
        if (!chip || currentState === "thinking") return;
        const promptText = chip.getAttribute("data-voice-prompt") || "";
        if (promptText) {
          submitVoiceTurn({ transcript: promptText });
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetVoiceCall);
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", closeSys02VoiceAgentModal);
    }

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeSys02VoiceAgentModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closeSys02VoiceAgentModal();
      }
    });

    window.openSys02VoiceAgentModal = openSys02VoiceAgentModal;
    window.closeSys02VoiceAgentModal = closeSys02VoiceAgentModal;
  }

  // =========================================================================
  // DUAL-TRACK VAPI AI VOICE RECEPTIONIST MODAL (SYS-05 DEMO vs LIVE AUDIT)
  // =========================================================================
  function initSys05VapiVoiceModal() {
    const VAPI_CONFIG_URL = "https://glennbot.2.29.196.54.sslip.io/api/v1/portfolio/vapi/config";
    const VAPI_SDK_ESM_URL = "https://esm.sh/@vapi-ai/web@2.5.2?bundle";

    const modal = document.getElementById("gb-sys05-vapi-modal");
    if (!modal) return;

    const closeBtn = document.getElementById("gb-sys05-vapi-close-btn");
    const modalEyebrow = document.getElementById("gb-sys05-vapi-eyebrow");
    const modalTitle = document.getElementById("gb-sys05-vapi-title");
    const quickTipsText = document.getElementById("gb-sys05-quick-tips-text");
    const postCallTitle = document.getElementById("gb-sys05-postcall-title");
    const postCallDesc = document.getElementById("gb-sys05-postcall-desc");
    const viewBookingLabel = document.getElementById("gb-sys05-view-booking-label");
    const modalFooter = document.getElementById("gb-sys05-modal-footer");
    const footerWorkflowLink = document.getElementById("gb-sys05-footer-workflow-link");
    const footerSpreadsheetLink = document.getElementById("gb-sys05-footer-spreadsheet-link");
    const footerCalendarLink = document.getElementById("gb-sys05-footer-calendar-link");
    const footerCopyBtn = document.getElementById("gb-sys05-footer-copy-btn");
    const demoHostEmailEl = document.getElementById("gb-sys05-demo-host-email");

    const cardStatusPill = document.getElementById("gb-sys05-live-status-pill");
    const cardStatusText = document.getElementById("gb-sys05-live-status-text");
    const modalStatusPill = document.getElementById("gb-sys05-modal-status-badge");
    const modalStatusText = document.getElementById("gb-sys05-modal-status-text");
    const callStateLabel = document.getElementById("gb-sys05-call-state-label");
    const callTimerEl = document.getElementById("gb-sys05-call-timer");
    const volumeBarsEl = document.getElementById("gb-sys05-volume-bars");
    const startCallBtn = document.getElementById("gb-sys05-start-call-btn");
    const startCallLabel = document.getElementById("gb-sys05-start-call-label");
    const muteBtn = document.getElementById("gb-sys05-mute-btn");
    const muteLabel = document.getElementById("gb-sys05-mute-label");
    const endCallBtn = document.getElementById("gb-sys05-end-call-btn");
    const errorBanner = document.getElementById("gb-sys05-error-banner");
    const postCallCta = document.getElementById("gb-sys05-postcall-cta");
    const transcriptList = document.getElementById("gb-sys05-transcript-list");

    let activeVapiTrack = "sys05";
    let hasResolvedInitialConfig = false;
    let vapiClient = null;
    let callActive = false;
    let callConnecting = false;
    let isMuted = false;
    let elapsedSeconds = 0;
    let timerInterval = null;
    let transcriptEntries = [];

    function setElementVisible(el, visible) {
      if (!el) return;
      el.hidden = !visible;
      el.style.display = visible ? "" : "none";
      el.setAttribute("aria-hidden", visible ? "false" : "true");
    }

    function escapeHtmlInline(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    function formatMMSS(sec) {
      const safe = Math.max(0, Math.floor(sec || 0));
      const m = String(Math.floor(safe / 60)).padStart(2, "0");
      const s = String(safe % 60).padStart(2, "0");
      return `${m}:${s}`;
    }

    function applyStatusPill(el, textEl, variant, label) {
      if (!el || !textEl) return;
      el.classList.remove("is-emerald", "is-amber", "is-neutral");
      el.classList.add(variant);
      textEl.textContent = label;
    }

    function resolveStatusVariant(trackCfg) {
      const configured = Boolean(trackCfg && trackCfg.configured === true);
      const bookingActive = Boolean(trackCfg && trackCfg.booking_automation_active === true);
      const calendarConnected = Boolean(trackCfg && trackCfg.calendar_connected !== false);
      if (configured && bookingActive && calendarConnected) {
        return { variant: "is-emerald", label: "LIVE VOICE BOOKING" };
      }
      if (configured && (!bookingActive || !calendarConnected)) {
        return { variant: "is-amber", label: "VOICE Q&A ONLY (BOOKING PAUSED)" };
      }
      return { variant: "is-neutral", label: "VOICE DEMO STANDBY" };
    }

    function applyTrackPresentation(track, rawCfg) {
      activeVapiTrack = track === "live_audit" ? "live_audit" : "sys05";
      modal.setAttribute("data-vapi-track", activeVapiTrack);

      const sys05Cfg = resolveDualTrackVapiConfigLocal(rawCfg, "sys05");
      const activeCfg = resolveDualTrackVapiConfigLocal(rawCfg, activeVapiTrack);
      const assistantName = activeCfg.assistant_name || "Riley";

      if (demoHostEmailEl && sys05Cfg.calendar_host_email) {
        demoHostEmailEl.textContent = sys05Cfg.calendar_host_email;
      }

      if (rawCfg || hasResolvedInitialConfig) {
        const cardPillState = resolveStatusVariant(sys05Cfg);
        const modalPillState = resolveStatusVariant(activeCfg);
        applyStatusPill(cardStatusPill, cardStatusText, cardPillState.variant, cardPillState.label);
        applyStatusPill(modalStatusPill, modalStatusText, modalPillState.variant, modalPillState.label);
      }

      if (activeVapiTrack === "live_audit") {
        if (modalEyebrow) {
          modalEyebrow.textContent = "FREE 15-MIN AUDIT • REAL CLIENT BOOKING • PRIVACY PROTECTED";
        }
        if (modalTitle) {
          modalTitle.textContent = `📞 Book a Free 15-Min Audit — AI Receptionist (${assistantName})`;
        }
        if (quickTipsText) {
          quickTipsText.innerHTML = `Use earphones on mobile to prevent echo &middot; Ask to book a real <strong>Google Meet</strong> or <strong>Zoom</strong> audit on <strong>${escapeHtmlInline(
            activeCfg.calendar_host_email
          )}</strong> in <strong>ANY timezone</strong> (client names &amp; emails stay masked publicly).`;
        }
        if (postCallTitle) {
          postCallTitle.textContent = "Call ended — view the live client schedule!";
        }
        if (postCallDesc) {
          postCallDesc.textContent = `Confirmed audit slots sync directly to ${activeCfg.calendar_host_email} with client name & email masked for privacy.`;
        }
        if (viewBookingLabel) {
          viewBookingLabel.textContent = "View Calendar Appointments →";
        }
        setElementVisible(footerWorkflowLink, false);
        setElementVisible(footerSpreadsheetLink, false);
        setElementVisible(footerCopyBtn, false);
        setElementVisible(footerCalendarLink, true);
        if (modalFooter) modalFooter.classList.add("is-single-action");
      } else {
        if (modalEyebrow) {
          modalEyebrow.textContent = "SYS-05 DEMO SANDBOX • VAPI REAL-TIME VOICE AI • PURE JSON BOOKING";
        }
        if (modalTitle) {
          modalTitle.textContent = `📞 AI Voice Receptionist (${assistantName}) — Live Demo Sandbox`;
        }
        if (quickTipsText) {
          quickTipsText.innerHTML = `<strong>Live Demo Sandbox (${escapeHtmlInline(
            activeCfg.calendar_host_email
          )})</strong> &middot; Separate from real client audits &middot; Use earphones on mobile &middot; Ask to book a <strong>Google Meet</strong> or <strong>Zoom</strong> demo in <strong>ANY timezone</strong>.`;
        }
        if (postCallTitle) {
          postCallTitle.textContent = "Call ended — check your live demo booking log!";
        }
        if (postCallDesc) {
          postCallDesc.textContent = `Every confirmed demo appointment on ${activeCfg.calendar_host_email} syncs automatically to Appointment.xlsx with Google Meet / Zoom links.`;
        }
        if (viewBookingLabel) {
          viewBookingLabel.textContent = "View Your Booking in Appointment.xlsx →";
        }
        setElementVisible(footerWorkflowLink, true);
        setElementVisible(footerSpreadsheetLink, true);
        setElementVisible(footerCopyBtn, true);
        setElementVisible(footerCalendarLink, true);
        if (modalFooter) modalFooter.classList.remove("is-single-action");
      }

      if (startCallLabel && !callActive && !callConnecting) {
        startCallLabel.textContent =
          activeVapiTrack === "live_audit"
            ? `Book 15-Min Audit with ${assistantName}`
            : `Call AI Receptionist (${assistantName})`;
      }
      if (!transcriptEntries.length) {
        renderTranscripts();
      }
      syncSys05ExternalViewerLinks();
    }

    function applySys05ConfigToUI(cfg) {
      applyTrackPresentation(activeVapiTrack, cfg);
    }

    function setErrorBanner(message) {
      if (!errorBanner) return;
      if (!message) {
        errorBanner.textContent = "";
        errorBanner.hidden = true;
      } else {
        errorBanner.textContent = message;
        errorBanner.hidden = false;
      }
    }

    function updateVolumeBars(level) {
      if (!volumeBarsEl) return;
      const bars = volumeBarsEl.querySelectorAll("span");
      const active = callActive && Number(level) > 0.01;
      volumeBarsEl.setAttribute("data-active", active ? "true" : "false");
      const clamped = Math.max(0, Math.min(1, Number(level) || 0));
      bars.forEach((bar, idx) => {
        const wave = Math.sin((idx + 1) * 0.72 + Date.now() / 160) * 0.35 + 0.65;
        const heightPx = callActive
          ? Math.max(8, Math.round(8 + clamped * 32 * wave))
          : 10;
        bar.style.height = `${heightPx}px`;
      });
    }

    function startTimer() {
      stopTimer();
      elapsedSeconds = 0;
      if (callTimerEl) callTimerEl.textContent = "00:00";
      timerInterval = window.setInterval(() => {
        elapsedSeconds += 1;
        if (callTimerEl) callTimerEl.textContent = formatMMSS(elapsedSeconds);
      }, 1000);
    }

    function stopTimer() {
      if (timerInterval) {
        window.clearInterval(timerInterval);
        timerInterval = null;
      }
    }

    function syncControlButtons() {
      const activeCfg = resolveDualTrackVapiConfigLocal(_sys05VapiConfigCache, activeVapiTrack);
      const assistantName = activeCfg.assistant_name || "Riley";

      if (startCallBtn) {
        startCallBtn.hidden = callActive;
        startCallBtn.disabled = callConnecting;
      }
      if (startCallLabel && !callActive) {
        startCallLabel.textContent = callConnecting
          ? "Connecting Microphone & VAPI…"
          : activeVapiTrack === "live_audit"
          ? `Book 15-Min Audit with ${assistantName}`
          : `Call AI Receptionist (${assistantName})`;
      }
      if (muteBtn) {
        muteBtn.hidden = !callActive;
        muteBtn.disabled = !callActive;
        muteBtn.classList.toggle("is-muted", isMuted);
      }
      if (muteLabel) {
        muteLabel.textContent = isMuted ? "Unmute Mic" : "Mute Mic";
      }
      if (endCallBtn) {
        endCallBtn.hidden = !callActive;
        endCallBtn.disabled = !callActive;
      }
    }

    function renderTranscripts() {
      if (!transcriptList) return;
      const activeCfg = resolveDualTrackVapiConfigLocal(_sys05VapiConfigCache, activeVapiTrack);
      const assistantName = escapeHtmlInline(activeCfg.assistant_name || "Riley");
      const hostEmail = escapeHtmlInline(activeCfg.calendar_host_email);

      if (!transcriptEntries.length) {
        if (activeVapiTrack === "live_audit") {
          transcriptList.innerHTML = `
            <div id="gb-sys05-transcript-empty" class="gb-sys05-transcript-empty">
              <p>
                Click <strong>Book 15-Min Audit with ${assistantName}</strong> above to speak live with Glennard&rsquo;s VAPI Voice Receptionist. ${assistantName} checks live multi-timezone availability on <strong>${hostEmail}</strong>, verifies your email letter-by-letter, and books your real Google Meet or Zoom audit invite automatically.
              </p>
            </div>`;
        } else {
          transcriptList.innerHTML = `
            <div id="gb-sys05-transcript-empty" class="gb-sys05-transcript-empty">
              <p>
                Click <strong>Call AI Receptionist (${assistantName})</strong> above to speak live with the VAPI Voice Receptionist. ${assistantName} checks live multi-timezone calendar availability on the demo sandbox (<strong>${hostEmail}</strong>), verifies your email letter-by-letter, and books your Google Meet or Zoom demo invite into <strong>Appointment.xlsx</strong>.
              </p>
            </div>`;
        }
        return;
      }

      transcriptList.innerHTML = transcriptEntries
        .map((entry) => {
          const isUser = entry.role === "user";
          const roleLabel = isUser ? "You" : `${assistantName} (AI Receptionist)`;
          const safeText = escapeHtmlInline(entry.text || "");
          return `
            <div class="gb-sys05-msg ${isUser ? "is-user" : "is-assistant"}">
              <span class="gb-sys05-msg-role">${roleLabel}</span>
              <span>${safeText}</span>
            </div>`;
        })
        .join("");
      transcriptList.scrollTop = transcriptList.scrollHeight;
    }

    function pushTranscriptMessage(msg) {
      if (!msg || msg.type !== "transcript") return;
      const text = String(msg.transcript || "").trim();
      if (!text) return;
      const role = String(msg.role || "").toLowerCase() === "user" ? "user" : "assistant";
      const isFinal = String(msg.transcriptType || "final").toLowerCase() === "final";

      const last = transcriptEntries[transcriptEntries.length - 1];
      if (last && last.role === role && !last.isFinal) {
        last.text = text;
        last.isFinal = isFinal;
      } else {
        transcriptEntries.push({ role, text, isFinal });
      }
      renderTranscripts();
    }

    async function refreshSys05VapiConfig() {
      try {
        const resp = await fetch(VAPI_CONFIG_URL, {
          method: "GET",
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const data = await resp.json();
        _sys05VapiConfigCache = data;
        hasResolvedInitialConfig = true;
        applySys05ConfigToUI(data);
        return data;
      } catch (_err) {
        hasResolvedInitialConfig = true;
        applySys05ConfigToUI(null);
        return null;
      }
    }

    async function loadVapiConstructor() {
      if (window.__VAPI_SDK_CONSTRUCTOR__) {
        return window.__VAPI_SDK_CONSTRUCTOR__;
      }
      const mod = await import(VAPI_SDK_ESM_URL);
      const VapiCtor = (mod && (mod.default || mod.Vapi)) || mod;
      if (typeof VapiCtor !== "function") {
        throw new Error("Unable to initialize @vapi-ai/web SDK constructor.");
      }
      window.__VAPI_SDK_CONSTRUCTOR__ = VapiCtor;
      return VapiCtor;
    }

    async function startVapiCall() {
      if (callActive || callConnecting) return;
      setErrorBanner("");
      if (postCallCta) postCallCta.hidden = true;
      callConnecting = true;
      if (callStateLabel) callStateLabel.textContent = "Connecting…";
      syncControlButtons();

      try {
        const rawCfg = _sys05VapiConfigCache || (await refreshSys05VapiConfig());
        const trackCfg = resolveDualTrackVapiConfigLocal(rawCfg, activeVapiTrack);
        if (!trackCfg || !trackCfg.configured || !trackCfg.public_key || !trackCfg.assistant_id) {
          throw new Error(
            "VAPI live voice configuration is currently unavailable on GlennBot. Please try again in a moment."
          );
        }

        const VapiCtor = await loadVapiConstructor();
        const client = new VapiCtor(trackCfg.public_key);
        vapiClient = client;

        client.on("call-start", () => {
          callConnecting = false;
          callActive = true;
          isMuted = false;
          transcriptEntries = [];
          renderTranscripts();
          startTimer();
          if (callStateLabel) callStateLabel.textContent = "Live Call Active";
          updateVolumeBars(0.25);
          syncControlButtons();
        });

        client.on("speech-start", () => {
          if (callStateLabel && callActive) {
            callStateLabel.textContent = `${trackCfg.assistant_name || "Riley"} is Speaking…`;
          }
        });

        client.on("speech-end", () => {
          if (callStateLabel && callActive) {
            callStateLabel.textContent = "Listening to You…";
          }
        });

        client.on("volume-level", (level) => {
          updateVolumeBars(level);
        });

        client.on("message", (msg) => {
          pushTranscriptMessage(msg);
        });

        client.on("call-end", () => {
          callConnecting = false;
          callActive = false;
          isMuted = false;
          stopTimer();
          updateVolumeBars(0);
          if (callStateLabel) callStateLabel.textContent = "Call Ended";
          if (postCallCta) postCallCta.hidden = false;
          syncControlButtons();
        });

        client.on("error", (err) => {
          const msg =
            (err && (err.message || err.errorMsg || err.error)) ||
            "Voice connection interrupted. Please check microphone permissions and retry.";
          setErrorBanner(`⚠️ ${msg}`);
          callConnecting = false;
          callActive = false;
          stopTimer();
          updateVolumeBars(0);
          if (callStateLabel) callStateLabel.textContent = "Call Disconnected";
          syncControlButtons();
        });

        await client.start(trackCfg.assistant_id);
      } catch (err) {
        callConnecting = false;
        callActive = false;
        stopTimer();
        updateVolumeBars(0);
        if (callStateLabel) callStateLabel.textContent = "Ready to Call";
        setErrorBanner(
          `⚠️ ${err && err.message ? err.message : "Could not start VAPI call."}`
        );
        syncControlButtons();
      }
    }

    function toggleMuteMic() {
      if (!vapiClient || !callActive) return;
      isMuted = !isMuted;
      try {
        if (typeof vapiClient.setMuted === "function") {
          vapiClient.setMuted(isMuted);
        }
      } catch (_e) {
        // Ignore SDK mute toggle errors
      }
      syncControlButtons();
    }

    function endVapiCall() {
      if (vapiClient) {
        try {
          if (typeof vapiClient.stop === "function") {
            vapiClient.stop();
          }
        } catch (_e) {
          // Ignore stop errors
        }
      }
      callConnecting = false;
      callActive = false;
      isMuted = false;
      stopTimer();
      updateVolumeBars(0);
      if (callStateLabel) callStateLabel.textContent = "Call Ended";
      if (postCallCta) postCallCta.hidden = false;
      syncControlButtons();
    }

    function openSys05VapiModal(_triggerEl, trackOverride) {
      const requestedTrack = trackOverride === "live_audit" ? "live_audit" : "sys05";
      if ((callActive || callConnecting) && requestedTrack !== activeVapiTrack) {
        endVapiCall();
      }
      transcriptEntries = [];
      if (postCallCta) postCallCta.hidden = true;
      setErrorBanner("");
      applyTrackPresentation(requestedTrack, _sys05VapiConfigCache);
      modal.hidden = false;
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
      refreshSys05VapiConfig();
      syncControlButtons();
    }

    function openLiveAuditVapiModal(triggerEl) {
      return openSys05VapiModal(triggerEl, "live_audit");
    }

    function handleSys05PostCallCtaClick() {
      if (activeVapiTrack === "live_audit") {
        openLiveAuditCalendarViewerModal();
      } else {
        openGlennBotSpreadsheetViewerModal("sys05");
      }
    }

    function handleVapiModalCalendarLinkClick() {
      if (activeVapiTrack === "live_audit") {
        openLiveAuditCalendarViewerModal();
      } else {
        openSys05CalendarViewerModal();
      }
    }

    function closeSys05VapiModal() {
      if (callActive || callConnecting) {
        endVapiCall();
      }
      modal.classList.remove("is-open");
      modal.hidden = true;
      document.body.style.overflow = "";
    }

    if (startCallBtn) {
      startCallBtn.addEventListener("click", () => {
        startVapiCall();
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        toggleMuteMic();
      });
    }

    if (endCallBtn) {
      endCallBtn.addEventListener("click", () => {
        endVapiCall();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", closeSys05VapiModal);
    }

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeSys05VapiModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const inPageModal = document.getElementById("gb-inpage-viewer-modal");
      if (inPageModal && !inPageModal.hidden) {
        closeInPageGlennBotViewerModal();
        return;
      }
      const sheetModal = document.getElementById("gb-spreadsheet-viewer-modal");
      if (sheetModal && !sheetModal.hidden) {
        closeGlennBotSpreadsheetViewerModal();
        return;
      }
      if (!modal.hidden) {
        closeSys05VapiModal();
      }
    });

    // Sync initial external viewer links with active theme and fetch live dual-track VAPI config
    applyTrackPresentation("sys05", _sys05VapiConfigCache);
    refreshSys05VapiConfig();

    window.openSys05VapiModal = openSys05VapiModal;
    window.openLiveAuditVapiModal = openLiveAuditVapiModal;
    window.closeSys05VapiModal = closeSys05VapiModal;
    window.refreshSys05VapiConfig = refreshSys05VapiConfig;
    window.handleSys05PostCallCtaClick = handleSys05PostCallCtaClick;
    window.handleVapiModalCalendarLinkClick = handleVapiModalCalendarLinkClick;
  }

  function initAll() {
    initThemeToggle();
    initRoleTypingEffect();
    initScrollReveal();
    initCircuitCanvas();
    initFeaturedProjectsInspector();
    initEqualizeProjectWebCards();
    initWebcardBannerMagnifier();
    initSys02Sys03WorkflowBubbleMenu();
    initSys02VoiceAgentModal();
    initSys05VapiVoiceModal();
    initClientAcquisitionSections();
    initPortfolioEmailComposerModal();
    initSys03SenderAccountSelector();
    initFooterApiHealthStatus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();


