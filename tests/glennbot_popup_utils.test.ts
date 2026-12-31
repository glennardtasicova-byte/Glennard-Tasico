import test from "node:test";
import assert from "node:assert/strict";

if (!process.env.GLENNBOT_BASE_URL) {
  process.env.GLENNBOT_BASE_URL = "https://glennbotautomations-3wq8.onrender.com";
}

import {
  getGlennBotBaseUrl,
  getGlennBotApiBaseUrl,
  SYS01_EXPANDED_VIEWS,
  SYS01_PROJECT_SPEC,
  SYS02_PROJECT_SPEC,
  SYS02_SAVVY_FINDS_COMMENT_DEMO,
  SYS02_DM_SHOWCASE_CONFIG,
  SYS02_EMAIL_CHATBOT_CONFIG,
  buildCommentSplitWorkspaceConfig,
  buildDmSplitWorkspaceConfig,
  buildGlennBotExpandedUrl,
  buildGlennBotMailtoUrl,
  buildGmailComposeUrl,
  buildInstantPopoutStyleTag,
  buildPortfolioLiveDmPayload,
  buildSavvyFindsRoleReversalWebhookPayload,
  buildShowcaseCommentLoadingCardHtml,
  computeCenteredPopupFeatures,
  computeMaximizedDirectMessengerFeatures,
  computeRightDockedPopupFeatures,
  deduplicateDmThreadMessages,
  enforceEmailSentFolderUrl,
  filterPortfolioCommentsList,
  filterPortfolioEmailAccounts,
  filterPortfolioSocialAccounts,
  formatInlineMarkdown,
  generateLiveDmSessionIds,
  resolveCalendarProxyIntercept,
  resolveDirectSocialDmTargetUrl,
  resolveSys02ChannelPreset,
  CLIENT_CONTACTS_CACHE_KEY,
  CLIENT_CUSTOM_MESSAGE_CACHE_KEY,
  SYS03_IMPORT_CONTACTS_CONFIG,
  SYS03_CUSTOM_MESSAGE_ATTRIBUTES,
  SYS03_PROJECT_SPEC,
  buildSampleApolloCsvContent,
  parseApolloCsvToClientContacts,
  mergeClientContactsCache,
  extractNormalizedContactFields,
  resolveCustomMessageAttributes,
  buildSys03BatchRowKey,
  isValidSys03Sheet2Row,
  buildComposeSheet2RowPayload,
  SYS04_PAYPAL_BACKEND_BASE_URL,
  SYS04_PAYPAL_ALLOWED_ORIGINS,
  isAllowedSys04PayPalOrigin,
  SYS04_PAYPAL_BACKEND_CONFIG,
  GLENNBOT_THEME_CHANGE_MESSAGE_TYPE,
  normalizePortfolioTheme,
  buildGlennBotThemeChangeMessage,
  buildSys04PayPalCheckoutWidgetUrl,
  formatSys04PayPalCompletionSummary,
  GLENNBOT_WORKFLOW_BACKEND_BASE_URL,
  WORKFLOW_BUBBLE_MENU_MAPPING,
  resolveSpreadsheetSlotForWorkflowSlot,
  buildSpreadsheetViewerUrl,
  buildWorkflowViewerUrl,
  buildPublicWorkflowJsonUrl,
  buildWorkflowCopySuccessToastMessage,
  WORKFLOW_BUBBLE_BRIDGE_PADDING_PX,
  WORKFLOW_BUBBLE_TRIGGER_OVERLAP_PX,
  WORKFLOW_BUBBLE_HIDE_DELAY_MS,
  computeWorkflowBubblePosition,
  shouldSwitchWorkflowBubbleOnHover,
  CLIENT_CONTACT_LINKS,
  validateWorkflowAuditForm,
  formatWorkflowAuditBrief,
  buildWhatsAppAuditUrl,
  PORTFOLIO_EMAIL_SESSION_KEY,
  PORTFOLIO_EMAIL_DEFAULT_ORIGIN,
  PORTFOLIO_EMAIL_RECIPIENT,
  PORTFOLIO_EMAIL_OAUTH_DONE_TYPE,
  resolvePortfolioEmailApiConfig,
  buildPortfolioEmailOAuthUrl,
  isAllowedPortfolioEmailOrigin,
  parsePortfolioEmailOAuthMessage,
  isPortfolioEmailSessionExpired,
  buildPortfolioEmailAuditPrefill,
  buildPortfolioEmailSendPayload,
  formatPortfolioEmailSentMessage,
  SYS03_DEMO_SENDER_EMAIL,
  formatSys03VisitorProviderLabel,
  formatSys03BatchSenderStatusChip,
  canStartSys03BatchSend,
  buildSys03BatchStepBPayload,
  formatSys03BatchCompletionBanner,
  VOICE_AGENT_AVAILABLE_VOICES,
  VOICE_WORKFLOW_VIEWER_URL,
  VOICE_MAX_HISTORY_TURNS,
  formatVoiceOrchestratorBadge,
  appendVoiceHistoryTurn,
  buildVoiceTurnPayload,
  buildSafeAudioDataUrl,
  parseVoiceTurnResponse,
  selectBestSpeechSynthesisVoice,
  formatVoiceDetectedLanguageBadge,
  resolveVoiceEngineStatus,
  SYS05_VAPI_CONFIG_URL,
  SYS05_VAPI_SDK_ESM_URL,
  SYS05_DEFAULT_HOST_EMAIL,
  LIVE_AUDIT_DEFAULT_HOST_EMAIL,
  LIVE_AUDIT_DEFAULT_CALENDAR_VIEWER_PATH,
  SYS05_DEFAULT_BUBBLE_URLS,
  SYS05_PROJECT_SPEC,
  resolveDualTrackVapiConfig,
  resolveSys05LiveStatusPill,
  buildSys05ViewerUrl,
  buildDualTrackViewerModalDescriptor,
  formatCallDurationMMSS,
  upsertVapiTranscriptEntry,
  resolveVapiVoicePhaseState,
} from "../static/js/glennbot_popup_utils.mjs";

const TEST_BASE_URL = getGlennBotBaseUrl();

test("SYS-01 defines the 3 auto-authenticated /glennbot-popout Expanded View URLs and upstream URLs", () => {
  assert.equal(
    SYS01_EXPANDED_VIEWS.scheduler.baseUrl,
    "/glennbot-popout?popout_mode=workspace_view&tab=scheduler"
  );
  assert.equal(
    SYS01_EXPANDED_VIEWS.queue.baseUrl,
    "/glennbot-popout?popout_mode=workspace_view&tab=queue"
  );
  assert.equal(
    SYS01_EXPANDED_VIEWS.calendar.baseUrl,
    "/glennbot-popout?popout_mode=workspace_view&tab=calendar"
  );
  assert.equal(
    SYS01_EXPANDED_VIEWS.scheduler.upstreamUrl,
    `${TEST_BASE_URL}/?popout_mode=workspace_view&tab=scheduler`
  );
});

test("buildGlennBotExpandedUrl formats /glennbot-popout workspace_view URLs with and without timestamp", () => {
  assert.equal(
    buildGlennBotExpandedUrl("scheduler", "workspace_view"),
    "/glennbot-popout?popout_mode=workspace_view&tab=scheduler"
  );
  assert.equal(
    buildGlennBotExpandedUrl("queue", "workspace_view", 1700000000000),
    "/glennbot-popout?popout_mode=workspace_view&tab=queue&_ts=1700000000000"
  );
  assert.equal(
    buildGlennBotExpandedUrl("calendar", "workspace_view", 1700000000000),
    "/glennbot-popout?popout_mode=workspace_view&tab=calendar&_ts=1700000000000"
  );
});

test("computeCenteredPopupFeatures centers popup window within available screen bounds", () => {
  const res = computeCenteredPopupFeatures(1240, 860, 1920, 1080);
  assert.equal(res.w, 1240);
  assert.equal(res.h, 860);
  assert.equal(res.left, 340);
  assert.equal(res.top, 110);
  assert.ok(res.features.includes("width=1240,height=860,left=340,top=110"));
});

test("buildInstantPopoutStyleTag hides homepage chrome, hides Composio calendar UI, hides bottom reply composer, and toggles #view-scheduler", () => {
  const queueCss = buildInstantPopoutStyleTag("queue");
  assert.ok(queueCss.includes('<style id="gb-portfolio-cal-lock">'));
  assert.ok(queueCss.includes('<style id="gb-instant-popout-css">'));
  assert.ok(queueCss.includes("#main-dashboard-header"));
  assert.ok(queueCss.includes("#left-nav-sidebar"));
  assert.ok(queueCss.includes("#cal-subtab-composio"));
  assert.ok(queueCss.includes("#calendar-composio-toolbar"));
  assert.ok(queueCss.includes("#schedule-meeting-modal"));
  assert.ok(queueCss.includes("#view-scheduler > div:first-child > div:nth-child(2)"));
  assert.ok(queueCss.includes("#connect-accounts-modal"));
  assert.ok(queueCss.includes("#comment-detail-panel > div > div.bg-slate-900\\/90.rounded-xl.p-3"));
  assert.ok(queueCss.includes("#reply-target-label"));
  assert.ok(queueCss.includes("#comment-reply-input"));
  assert.ok(queueCss.includes("#btn-send-reply"));
  assert.ok(queueCss.includes('button[onclick*="insertQuickReply("]'));
  assert.ok(queueCss.includes("#gb-popout-window-bar"));
  assert.ok(queueCss.includes("#view-scheduler:not(.gb-tab-ready)"));
  assert.ok(queueCss.includes("#view-queue"));

  const schedCss = buildInstantPopoutStyleTag("scheduler");
  assert.ok(!schedCss.includes("#view-scheduler:not(.gb-tab-ready)"));
  assert.ok(schedCss.includes("#view-scheduler {"));

  const commentThreadCss = buildInstantPopoutStyleTag("comments", "comment_thread");
  assert.ok(commentThreadCss.includes("#gb-popout-window-bar button"));
  assert.ok(commentThreadCss.includes("#gb-popout-window-bar a"));
  assert.ok(commentThreadCss.includes("#gb-btn-open-actual-fb-post"));
  assert.ok(commentThreadCss.includes("#gb-btn-manual-sync-now"));
});

test("filterPortfolioSocialAccounts keeps only the 4 whitelisted portfolio accounts and normalizes names", () => {
  const upstreamMock = {
    facebook: [
      { id: "fb_other", name: "Sket Dance", avatar: "", db_id: "facebook_fb_other" },
      { id: "6af0b109818eb5c88d1e87a6", name: "GlennBot Automations", avatar: "fb.png", db_id: "facebook_6af0b109818eb5c88d1e87a6" },
    ],
    instagram: [
      { id: "ig_other", name: "Glennard Roa Tasico", username: "glenntasico" },
      { id: "6ad9e9b2e5d470e468e58d87", name: "GlennBot Automations", username: "glennard.tasico.va", avatar: "ig.png" },
    ],
    tiktok: [
      { id: "6ad9e897085e3e64e595fe65", name: "glennbot.automation", username: "glennbot.automation", avatar: "tt.png" },
    ],
    youtube: [
      { id: "yt_other", name: "Mold Group", username: "moldgroup-k9p" },
      { id: "6af17412c05e9c3bed5f068f", name: "Glennard Tasico", username: "glennardtasico", avatar: "yt.png" },
    ],
    whatsapp: [{ id: "wa_1", name: "WA" }],
    telegram: [{ id: "tg_1", name: "TG" }],
  };

  const filtered = filterPortfolioSocialAccounts(upstreamMock);
  assert.equal(filtered.total_connected, 4);
  assert.equal(filtered.facebook.length, 1);
  assert.equal(filtered.facebook[0].name, "GlennBot Automations");
  assert.equal(filtered.facebook[0].id, "6af0b109818eb5c88d1e87a6");
  assert.equal(filtered.youtube.length, 1);
  assert.equal(filtered.youtube[0].name, "glennardtasico");
  assert.equal(filtered.youtube[0].username, "glennardtasico");
  assert.equal(filtered.tiktok.length, 1);
  assert.equal(filtered.tiktok[0].name, "@glennbot.automation");
  assert.equal(filtered.tiktok[0].username, "glennbot.automation");
  assert.equal(filtered.instagram.length, 1);
  assert.equal(filtered.instagram[0].name, "@glennard.tasico.va");
  assert.equal(filtered.instagram[0].username, "glennard.tasico.va");
  assert.deepEqual(filtered.whatsapp, []);
  assert.deepEqual(filtered.telegram, []);
});

test("resolveCalendarProxyIntercept blocks calendar/meeting endpoints in Portfolio Demo Mode", () => {
  const accountsRes = resolveCalendarProxyIntercept("GET", "calendar/accounts");
  assert.equal(accountsRes?.statusCode, 200);
  assert.deepEqual(accountsRes?.body, { status: "success", accounts: [] });

  const eventsRes = resolveCalendarProxyIntercept("GET", "calendar/events");
  assert.equal(eventsRes?.statusCode, 200);
  assert.deepEqual(eventsRes?.body, { status: "success", events: [], accounts: [] });

  const v1EventsRes = resolveCalendarProxyIntercept("GET", "v1/calendar/events");
  assert.equal(v1EventsRes?.statusCode, 200);
  assert.deepEqual(v1EventsRes?.body, { status: "success", events: [], accounts: [] });

  const postScheduleRes = resolveCalendarProxyIntercept("POST", "v1/calendar/schedule");
  assert.equal(postScheduleRes?.statusCode, 403);
  assert.deepEqual(postScheduleRes?.body, {
    status: "error",
    message: "Calendars & Meetings are restricted in Portfolio Demo Mode.",
  });

  const oauthStartRes = resolveCalendarProxyIntercept("POST", "oauth/calendar/start");
  assert.equal(oauthStartRes?.statusCode, 403);
  assert.deepEqual(oauthStartRes?.body, {
    status: "error",
    message: "Calendars & Meetings are restricted in Portfolio Demo Mode.",
  });

  assert.equal(resolveCalendarProxyIntercept("GET", "social/accounts"), null);
});

test("SYS01_PROJECT_SPEC and formatInlineMarkdown match production GlennBot Automations architecture", () => {
  assert.equal(
    SYS01_PROJECT_SPEC.endpoint,
    "POST /api/ai/ask • POST /api/schedule • GET /api/scheduled"
  );
  assert.equal(
    SYS01_PROJECT_SPEC.tagline,
    "Context-Aware Gemini 3.5 Flash Caption Engine + Zero-RAM Zernio Media Cloud & APScheduler Queue"
  );
  assert.equal(
    SYS01_EXPANDED_VIEWS.calendar.title,
    "Social Media Content Calendar — Expanded View"
  );
  assert.equal(
    SYS01_EXPANDED_VIEWS.calendar.subtitle,
    "Visual Monthly Schedule of Queued & Published Omnichannel Social Posts"
  );
  assert.deepEqual(SYS01_PROJECT_SPEC.stackPills, [
    "FastAPI",
    "Gemini 3.5 Flash",
    "Zernio API",
    "PostgreSQL + pgvector",
    "GDrive Vault & Zernio Media",
    "APScheduler",
  ]);
  assert.equal(
    SYS01_PROJECT_SPEC.sourceFile,
    "routers/ai_routes.py • routers/scheduler_routes.py (GlennBot Automations)"
  );
  assert.equal(
    SYS01_PROJECT_SPEC.pipelineNodes[0].label,
    "STEP 01 • 📝 CREATE POST"
  );
  assert.equal(
    SYS01_PROJECT_SPEC.pipelineNodes[0].title,
    "Gemini 3.5 Flash Viral Title, Caption & Hashtag Generator (/api/ai/ask)"
  );
  assert.equal(
    SYS01_PROJECT_SPEC.pipelineNodes[1].label,
    "STEP 02 • ⏳ QUEUE"
  );
  assert.equal(
    SYS01_PROJECT_SPEC.pipelineNodes[1].title,
    "Zero-RAM Stream to Zernio Media Cloud + APScheduler & PostgreSQL Queue (/api/schedule)"
  );
  assert.equal(
    SYS01_PROJECT_SPEC.pipelineNodes[2].label,
    "STEP 03 • 📅 CALENDAR"
  );
  assert.equal(
    SYS01_PROJECT_SPEC.pipelineNodes[2].title,
    "Visual Omnichannel Schedule Across FB, IG, TikTok & YouTube (/api/scheduled)"
  );
  assert.deepEqual(SYS01_PROJECT_SPEC.workflowOptions, [
    "📝 Create Post — AI Caption + Multi-Platform Schedule (FB, IG, TikTok, YouTube)",
    "⏳ Queue — Inspect APScheduler & Zernio Presigned Media Pipeline",
    "📅 Calendar — Sync Published & Queued Posts Across 4 Connected Accounts",
  ]);
  assert.deepEqual(SYS01_PROJECT_SPEC.footerButtons, [
    "📝 Create Post",
    "⏳ Queue",
    "📅 Calendar",
  ]);

  const formatted = formatInlineMarkdown(
    "**Create Post & AI Generation (`POST /api/ai/ask`)** — calls **Google Gemini 3.5 Flash** (`gemini-3.5-flash`)"
  );
  assert.equal(
    formatted,
    "<strong>Create Post &amp; AI Generation (<code>POST /api/ai/ask</code>)</strong> — calls <strong>Google Gemini 3.5 Flash</strong> (<code>gemini-3.5-flash</code>)"
  );
});

test("SYS-02 GlennBot Automations FB & IG comment thread whitelisting, Previous Post caption replacement, and 2-Column Split Workspace", () => {
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.popupUrl,
    "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_dc6a96869a&comment_id=122118104811500702_1150007564513023"
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.upstreamUrl,
    `${TEST_BASE_URL}/?popout_mode=comment_thread&record_id=post_ext_dc6a96869a&comment_id=122118104811500702_1150007564513023`
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.permalink,
    "https://www.facebook.com/61595021080265/posts/122118104811500702/"
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.popupWindowName,
    "GlennBotCommentThread_FB"
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.igPopupUrl,
    "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_b10078462e&comment_id=18198560143393683"
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.igUpstreamUrl,
    `${TEST_BASE_URL}/?popout_mode=comment_thread&record_id=post_ext_b10078462e&comment_id=18198560143393683`
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.igPermalink,
    "https://www.instagram.com/p/DfkfvyEvx3b/"
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.igPopupWindowName,
    "GlennBotCommentThread_IG"
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.ttPopupUrl,
    "/glennbot-popout?popout_mode=comment_thread&record_id=post_ext_19fdfb7f26&comment_id=7706797468532458260"
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.ttUpstreamUrl,
    `${TEST_BASE_URL}/?popout_mode=comment_thread&record_id=post_ext_19fdfb7f26&comment_id=7706797468532458260`
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.ttPermalink,
    "https://www.tiktok.com/@glennbot.automation/photo/7706791793546906901"
  );
  assert.equal(
    SYS02_SAVVY_FINDS_COMMENT_DEMO.ttPopupWindowName,
    "GlennBotCommentThread_TT"
  );
  assert.deepEqual(SYS02_SAVVY_FINDS_COMMENT_DEMO.footerButtons, [
    "💬 Post a Comment",
    "✉️ Send a DM",
    "📧 Send an Email",
  ]);

  const fbSplit = buildCommentSplitWorkspaceConfig("facebook", 1710000000000);
  assert.equal(
    fbSplit.upstreamIframeUrl,
    `${TEST_BASE_URL}/?popout_mode=comment_thread&record_id=post_ext_dc6a96869a&comment_id=122118104811500702_1150007564513023&_ts=1710000000000`
  );
  assert.equal(
    fbSplit.actualPostUrl,
    "https://www.facebook.com/61595021080265/posts/122118104811500702/"
  );
  assert.equal(fbSplit.badge_label, "GlennBot Automations — Facebook Page");
  assert.equal(fbSplit.primary_btn_label, "Open / Focus Actual Facebook Post Window");

  const igSplit = buildCommentSplitWorkspaceConfig("instagram", 1710000000000);
  assert.equal(
    igSplit.upstreamIframeUrl,
    `${TEST_BASE_URL}/?popout_mode=comment_thread&record_id=post_ext_b10078462e&comment_id=18198560143393683&_ts=1710000000000`
  );
  assert.equal(igSplit.actualPostUrl, "https://www.instagram.com/p/DfkfvyEvx3b/");
  assert.equal(igSplit.badge_label, "GlennBot Automations — Instagram");
  assert.equal(igSplit.primary_btn_label, "Open / Focus Actual Instagram Post Window");

  const ttSplit = buildCommentSplitWorkspaceConfig("tiktok", 1710000000000);
  assert.equal(
    ttSplit.upstreamIframeUrl,
    `${TEST_BASE_URL}/?popout_mode=comment_thread&record_id=post_ext_19fdfb7f26&comment_id=7706797468532458260&_ts=1710000000000`
  );
  assert.equal(
    ttSplit.actualPostUrl,
    "https://www.tiktok.com/@glennbot.automation/photo/7706791793546906901"
  );
  assert.equal(ttSplit.badge_label, "GlennBot Automations — TikTok (@glennbot.automation)");
  assert.equal(ttSplit.primary_btn_label, "Open / Focus Actual TikTok Post Window");

  const dockedFb = computeRightDockedPopupFeatures(1920, 1080, 0, 0, "facebook");
  assert.equal(dockedFb.popupWidth, 806);
  assert.equal(dockedFb.popupHeight, 929);
  assert.equal(dockedFb.popupLeft, 1920 - 806 - 20);
  assert.equal(dockedFb.popupTop, Math.round((1080 - 929) / 2));
  assert.ok(dockedFb.features.includes("width=806,height=929,left=1094,top=76"));

  // Instagram requires >= 736px viewport width (760px-820px outer window) so Instagram Web renders its 2-column side-by-side comment box while keeping >= 57% of the screen (~1,092px on 1920px) uncovered on the left for the Live GlennBot Dashboard
  const dockedIg1920 = computeRightDockedPopupFeatures(1920, 1080, 0, 0, "instagram");
  assert.equal(dockedIg1920.popupWidth, 820);
  assert.equal(dockedIg1920.popupHeight, 994);
  assert.equal(dockedIg1920.popupLeft, 1920 - 820 - 8);
  assert.ok(dockedIg1920.popupWidth >= 760 && dockedIg1920.popupWidth <= 820);

  for (const availW of [1280, 1366, 1440, 1536]) {
    const igLaptop = computeRightDockedPopupFeatures(availW, 860, 0, 0, "instagram");
    assert.ok(
      igLaptop.popupWidth >= 760 && igLaptop.popupWidth <= 800,
      `Expected Instagram popupWidth between 760 and 800 on ${availW}px screen, got ${igLaptop.popupWidth}`
    );
  }

  const filtered = filterPortfolioCommentsList([
    { record_id: "post_other", account_name: "Unlisted Page", can_reply: false },
    {
      record_id: "post_ext_b158973506",
      comment_id: "1175872974773981_1794243091445",
      account_name: "Unlisted Legacy Page",
      message: "may gusto ako itanong pwede ba?",
    },
    {
      record_id: "post_ext_legacy",
      comment_id: "122118104811500702_1150007564513023",
      external_post_id: "61595021080265_122118104811500702",
      post_permalink: "https://www.facebook.com/61595021080265/posts/122118104811500702/",
      post_caption: "Previous Post",
      account_name: "GlennBot Automations",
      can_reply: false,
      replies: [
        { id: "1175872974773981_1794243091445", message: "may gusto ako itanong pwede ba?" },
        {
          id: "122118104811500702_ghost",
          message:
            "@Glenn Tasico Thank you so much for the kind words! I really appreciate your support, and I'm thrilled to hear you're enjoying GlennBot Automations. Let me know if you ever need anything!",
        },
        { id: "122118104811500702_1024646813991583", message: "Loud and clear!" },
      ],
    },
    {
      record_id: "post_ext_b10078462e",
      comment_id: "18198560143393683",
      external_post_id: "17956773894039696",
      post_caption: "Previous Post",
      account_name: "@glennard.tasico.va",
      can_reply: false,
    },
    {
      record_id: "post_ext_19fdfb7f26",
      comment_id: "7706797468532458260",
      external_post_id: "7706791793546906901",
      post_caption: "Previous Post",
      account_name: "@glennbot.automation",
      can_reply: false,
    },
    { record_id: "post_gb_other", account_name: "GlennBot Automations", can_reply: true },
  ]);
  assert.equal(filtered.length, 4);
  assert.equal(filtered[0].record_id, "post_ext_dc6a96869a");
  assert.equal(filtered[0].platform, "facebook");
  assert.equal(filtered[0].post_type, "text");
  assert.equal(filtered[0].post_permalink, "https://www.facebook.com/61595021080265/posts/122118104811500702/");
  assert.ok(filtered[0].post_caption.startsWith("Hello future clients!"));
  assert.equal(filtered[0].can_reply, true);
  assert.equal(filtered[0].replies.length, 1);
  assert.equal(filtered[0].replies[0].id, "122118104811500702_1024646813991583");

  assert.equal(filtered[1].record_id, "post_ext_b10078462e");
  assert.equal(filtered[1].platform, "instagram");
  assert.equal(filtered[1].account_name, "GlennBot Automations");
  assert.equal(filtered[1].post_type, "image");
  assert.equal(filtered[1].post_permalink, "https://www.instagram.com/p/DfkfvyEvx3b/");
  assert.ok(filtered[1].post_caption.startsWith("Hello future clients!"));

  assert.equal(filtered[2].record_id, "post_ext_19fdfb7f26");
  assert.equal(filtered[2].platform, "tiktok");
  assert.equal(filtered[2].account_name, "@glennbot.automation");
  assert.equal(filtered[2].post_type, "image");
  assert.equal(filtered[2].post_permalink, "https://www.tiktok.com/@glennbot.automation/photo/7706791793546906901");
  assert.ok(filtered[2].post_caption.startsWith("Hello future clients!"));

  const emptyWhenAllTargetDeleted = filterPortfolioCommentsList([
    { record_id: "post_other", account_name: "Unlisted Page", can_reply: false },
    {
      record_id: "post_ext_b158973506",
      comment_id: "1175872974773981_1794243091445",
      account_name: "Unlisted Legacy Page",
      message: "may gusto ako itanong pwede ba?",
    },
  ]);
  assert.deepEqual(emptyWhenAllTargetDeleted, []);

  const payload = buildSavvyFindsRoleReversalWebhookPayload("What are Glennard's AI automation skills?", 1710000000123);
  assert.equal(payload.event, "comment.received");
  assert.equal(payload.accountId, "6ada535d4c608095288e2104");
  assert.equal(payload.comment.id, "122118104811500702_1710000000123");
  assert.equal(payload.comment.parentId, "122118104811500702_1150007564513023");
  assert.equal(payload.comment.author.name, "GlennBot Automations");
  assert.equal(payload.comment.author.id, "61595021080265");
  assert.equal(payload.comment.isOwnAccount, false);
  assert.equal(payload.comment.isOwner, false);

  for (const [plat, label, recId] of [
    ["facebook", "Facebook", "post_ext_dc6a96869a"],
    ["instagram", "Instagram", "post_ext_b10078462e"],
    ["tiktok", "TikTok", "post_ext_19fdfb7f26"],
  ]) {
    const loadingHtml = buildShowcaseCommentLoadingCardHtml(plat);
    assert.ok(loadingHtml.includes(`data-record-id="${recId}"`));
    assert.ok(loadingHtml.includes(`data-loading-state="1"`));
    assert.ok(loadingHtml.includes(`Comments on This Post (Loading...)`));
    assert.ok(loadingHtml.includes(`Loading live comments from ${label}...`));
    assert.ok(loadingHtml.includes(`fa-circle-notch fa-spin`));
    assert.ok(!loadingHtml.includes("No comments on this post yet."));
  }
});

test("SYS-02 Send a DM Idea B (Interactive In-Portfolio Facebook Messenger Client Window + Isolated fb_live_ Session + Real-Time Sync)", () => {
  const sessionIds = generateLiveDmSessionIds("abc1234", 1712345678901);
  assert.ok(sessionIds.sessionConvId.startsWith("fb_live_abc1234_"));
  assert.equal(sessionIds.accountId, "6af0b109818eb5c88d1e87a6");
  assert.equal(sessionIds.sessionConvKey, `6af0b109818eb5c88d1e87a6_${sessionIds.sessionConvId}`);
  assert.ok(!sessionIds.sessionConvId.includes("28783346117962442"));

  const dmCfg = buildDmSplitWorkspaceConfig("facebook", sessionIds.sessionConvId);
  assert.equal(dmCfg.platform, "facebook");
  assert.equal(dmCfg.page_header, "GlennBot Automations");
  assert.equal(
    dmCfg.page_subtitle,
    "Facebook Messenger • 24h Meta Window + Gemini 3.5 Flash Active"
  );
  assert.equal(dmCfg.default_visitor_name, "Portfolio Client");
  assert.equal(dmCfg.visitor_name_placeholder, "Your Name (e.g. Alex)");
  assert.equal(dmCfg.new_blank_chat_label, "🔄 New Blank Chat");
  assert.equal(
    dmCfg.typing_indicator_text,
    "GlennBot Automations is typing via Gemini 3.5 Flash..."
  );
  assert.equal(dmCfg.composer_placeholder, "Write a message to GlennBot Automations...");
  assert.equal(dmCfg.poll_interval_ms, 2500);
  assert.deepEqual(dmCfg.quick_starter_hints, [
    "Hi GlennBot! What automation services do you offer?",
    "How can your Python & AI workflows help my business save time?",
    "Magkano ang rate mo at paano mag-inquire?",
  ]);
  assert.equal(
    dmCfg.upstreamIframeUrl,
    `${TEST_BASE_URL}/?popout_mode=message_thread&platform=facebook&account_id=6af0b109818eb5c88d1e87a6&account_name=GlennBot+Automations&conv_key=${sessionIds.sessionConvKey}&conv_id=${sessionIds.sessionConvId}`
  );
  assert.equal(
    dmCfg.iframeUrl,
    `/glennbot-popout?popout_mode=message_thread&platform=facebook&account_id=6af0b109818eb5c88d1e87a6&account_name=GlennBot+Automations&conv_key=${sessionIds.sessionConvKey}&conv_id=${sessionIds.sessionConvId}`
  );
  assert.equal(
    dmCfg.upstreamThreadPollUrl,
    `${TEST_BASE_URL}/api/messages/${sessionIds.sessionConvId}/thread?account_id=6af0b109818eb5c88d1e87a6&force=false`
  );
  assert.equal(
    dmCfg.threadPollUrl,
    `/api/messages/${sessionIds.sessionConvId}/thread?account_id=6af0b109818eb5c88d1e87a6&force=false`
  );

  const dmPostPayload = buildPortfolioLiveDmPayload(
    sessionIds.sessionConvId,
    "Hi GlennBot! What automation services do you offer?",
    "Alex"
  );
  assert.deepEqual(dmPostPayload, {
    conversation_id: sessionIds.sessionConvId,
    account_id: "6af0b109818eb5c88d1e87a6",
    account_name: "GlennBot Automations",
    platform: "facebook",
    participant_name: "Alex",
    message: "Hi GlennBot! What automation services do you offer?",
  });

  const defaultVisitorPayload = buildPortfolioLiveDmPayload(
    sessionIds.sessionConvId,
    "Magkano ang rate mo at paano mag-inquire?",
    ""
  );
  assert.equal(defaultVisitorPayload.participant_name, "Portfolio Client");

  const msgStyleTag = buildInstantPopoutStyleTag("messages", "message_thread");
  assert.ok(msgStyleTag.includes("#messages-top-filter-bar"));
  assert.ok(msgStyleTag.includes("#messages-left-column"));
  assert.ok(msgStyleTag.includes("#message-detail-panel"));
  assert.ok(msgStyleTag.includes("#view-messages"));

  assert.equal(
    SYS02_DM_SHOWCASE_CONFIG.whatsappUrl,
    "https://wa.me/639952601753"
  );
  assert.equal(SYS02_DM_SHOWCASE_CONFIG.whatsappPhone, "+63 995 260 1753");
  assert.equal(
    SYS02_DM_SHOWCASE_CONFIG.whatsappAccountId,
    "6b2217a2f209312492278d5b"
  );
  assert.equal(
    SYS02_DM_SHOWCASE_CONFIG.whatsappAccountName,
    "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test"
  );
  assert.deepEqual(SYS02_DM_SHOWCASE_CONFIG.chooserOptions, [
    "facebook",
    "instagram",
    "whatsapp",
    "mock_chat",
  ]);
  assert.equal(
    resolveDirectSocialDmTargetUrl("facebook"),
    "https://www.facebook.com/messages/t/1340688402467466"
  );
  assert.equal(
    resolveDirectSocialDmTargetUrl("instagram"),
    "https://www.instagram.com/direct/t/18131808028702166/"
  );
  assert.equal(
    resolveDirectSocialDmTargetUrl("whatsapp"),
    "https://wa.me/639952601753"
  );

  assert.equal(
    SYS02_DM_SHOWCASE_CONFIG.facebook.direct_messenger_url,
    "https://www.facebook.com/messages/t/1340688402467466"
  );
  assert.equal(
    SYS02_DM_SHOWCASE_CONFIG.facebook.direct_instagram_url,
    "https://www.instagram.com/direct/t/18131808028702166/"
  );
  assert.equal(
    SYS02_DM_SHOWCASE_CONFIG.facebook.direct_whatsapp_url,
    "https://wa.me/639952601753"
  );
  assert.equal(SYS02_DM_SHOWCASE_CONFIG.facebook.chooser_options.length, 4);
  assert.deepEqual(SYS02_DM_SHOWCASE_CONFIG.facebook.chooser_options[0], {
    id: "gb-choose-fb-dm-btn",
    title: "Facebook (GlennBot Automations)",
    badge: "Direct Facebook Page Messenger",
    action: "openMaximizedDirectSocialDm('facebook')",
    url: "https://www.facebook.com/messages/t/1340688402467466",
  });
  assert.deepEqual(SYS02_DM_SHOWCASE_CONFIG.facebook.chooser_options[1], {
    id: "gb-choose-ig-dm-btn",
    title: "Instagram (@glennard.tasico.va)",
    badge: "Direct Instagram DM",
    action: "openMaximizedDirectSocialDm('instagram')",
    url: "https://www.instagram.com/direct/t/18131808028702166/",
  });
  assert.deepEqual(SYS02_DM_SHOWCASE_CONFIG.facebook.chooser_options[2], {
    id: "gb-choose-wa-dm-btn",
    title: "WhatsApp",
    subtitle: "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test",
    badge: "Open Chat ↗",
    action: "openWhatsAppInteractiveDmPopup()",
    url: "https://wa.me/639952601753",
  });
  assert.deepEqual(SYS02_DM_SHOWCASE_CONFIG.facebook.chooser_options[3], {
    id: "gb-choose-mock-chat-dm-btn",
    title: "Mock Chat Test",
    badge: "Interactive Split-Screen Sandbox",
    action: "openDmSplitWorkspace('facebook')",
  });

  const maxFb = computeMaximizedDirectMessengerFeatures(1920, 1080, "facebook");
  assert.equal(
    maxFb.targetUrl,
    "https://www.facebook.com/messages/t/1340688402467466"
  );
  assert.equal(maxFb.windowName, "GlennBotDirectFacebookMessengerFullView");
  assert.equal(
    maxFb.features,
    "width=1920,height=1080,left=0,top=0,screenX=0,screenY=0,resizable=yes,scrollbars=yes,status=yes,toolbar=no,menubar=no,location=yes"
  );

  const maxIg = computeMaximizedDirectMessengerFeatures(1920, 1080, "instagram");
  assert.equal(
    maxIg.targetUrl,
    "https://www.instagram.com/direct/t/18131808028702166/"
  );
  assert.equal(maxIg.windowName, "GlennBotDirectInstagramDmFullView");
  assert.equal(
    maxIg.features,
    "width=1920,height=1080,left=0,top=0,screenX=0,screenY=0,resizable=yes,scrollbars=yes,status=yes,toolbar=no,menubar=no,location=yes"
  );

  const maxWa = computeMaximizedDirectMessengerFeatures(1920, 1080, "whatsapp");
  assert.equal(maxWa.targetUrl, "https://wa.me/639952601753");
  assert.equal(maxWa.windowName, "GlennBotDirectWhatsAppDmFullView");
  assert.equal(
    maxWa.features,
    "width=1920,height=1080,left=0,top=0,screenX=0,screenY=0,resizable=yes,scrollbars=yes,status=yes,toolbar=no,menubar=no,location=yes"
  );

  const waSessionIds = generateLiveDmSessionIds(
    "wa98765",
    1712345678901,
    "6b2217a2f209312492278d5b",
    "whatsapp"
  );
  assert.ok(waSessionIds.sessionConvId.startsWith("wa_live_dm_wa98765_"));
  assert.equal(waSessionIds.accountId, "6b2217a2f209312492278d5b");
  const waSplitCfg = buildDmSplitWorkspaceConfig(
    "whatsapp",
    waSessionIds.sessionConvId
  );
  assert.equal(waSplitCfg.platform, "whatsapp");
  assert.equal(
    waSplitCfg.page_header,
    "GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test"
  );
  assert.equal(waSplitCfg.account_id, "6b2217a2f209312492278d5b");

  const waShortPrefixCfg = buildDmSplitWorkspaceConfig(
    "whatsapp",
    "wa_live_custom123"
  );
  assert.equal(waShortPrefixCfg.sessionConvId, "wa_live_custom123");

  const dupedThread = [
    { id: "u1", is_own: false, sender_name: "Alex", message: "Hi GlennBot!" },
    { id: "u1_dup", is_own: false, sender_name: "Alex", message: "Hi GlennBot!" },
    {
      id: "ai_fb",
      is_own: true,
      sender_name: "GlennBot Automations",
      message:
        "Hi Alex! Thanks for messaging GlennBot Automations via Facebook. I'm GlennBot (powered by Gemini 3.5 Flash & synced with Conversations.xlsx Sheet2 + Script.xlsx). How can I help you with AI automations, webhooks, or custom web apps today?",
    },
    {
      id: "ai_real",
      is_own: true,
      sender_name: "GlennBot Automations",
      message: "Hello Alex! I offer FastAPI, Gemini AI, and n8n workflow automations.",
    },
  ];
  const dedupedThread = deduplicateDmThreadMessages(dupedThread);
  assert.equal(dedupedThread.length, 2);
  assert.equal(dedupedThread[0].is_own, false);
  assert.equal(dedupedThread[1].is_own, true);
  assert.equal(
    dedupedThread[1].message,
    "Hello Alex! I offer FastAPI, Gemini AI, and n8n workflow automations."
  );
});

test("SYS-02 AI Email Chatbot Popup Modal (#gb-email-direct-modal) config, prompt chips, and Gmail/Mailto URL builders", () => {
  assert.equal(SYS02_EMAIL_CHATBOT_CONFIG.modalId, "gb-email-direct-modal");
  assert.equal(SYS02_EMAIL_CHATBOT_CONFIG.targetEmail, "glennard.tasico.va@gmail.com");
  assert.equal(
    SYS02_EMAIL_CHATBOT_CONFIG.headerBadge,
    "LIVE AI EMAIL AUTO-RESPONDER • GEMINI + GOOGLE DRIVE EXCEL SYNC"
  );
  assert.equal(SYS02_EMAIL_CHATBOT_CONFIG.title, "📧 Test My Live AI Email Chatbot");
  assert.equal(SYS02_EMAIL_CHATBOT_CONFIG.promptChips.length, 3);
  assert.deepEqual(SYS02_EMAIL_CHATBOT_CONFIG.promptChips[0], {
    label: "🤖 Ask about AI & n8n Automations",
    subject: "Inquiry: AI & n8n Automation Workflows",
    body: "Hi Glennard! Can you build custom webhooks, n8n workflows, and AI chatbots for my business?",
  });
  assert.deepEqual(SYS02_EMAIL_CHATBOT_CONFIG.promptChips[1], {
    label: "💼 Ask about VA Rates & Availability",
    subject: "Inquiry: Virtual Assistant Services & Availability",
    body: "Hi Glennard! What Virtual Assistant services do you offer and what is your current availability?",
  });
  assert.deepEqual(SYS02_EMAIL_CHATBOT_CONFIG.promptChips[2], {
    label: "🌐 Ask about Web Apps & Dashboards",
    subject: "Inquiry: Custom Web App & CRM Dashboard",
    body: "Hi Glennard! Tell me more about your GlennBot Automations dashboard and custom web app projects.",
  });

  const gmailUrl = buildGmailComposeUrl(
    "Inquiry: Virtual Assistant Services & Availability",
    "Hi Glennard! What Virtual Assistant services do you offer and what is your current availability?"
  );
  assert.equal(
    gmailUrl,
    "https://mail.google.com/mail/?view=cm&fs=1&to=glennard.tasico.va%40gmail.com&su=Inquiry%3A%20Virtual%20Assistant%20Services%20%26%20Availability&body=Hi%20Glennard!%20What%20Virtual%20Assistant%20services%20do%20you%20offer%20and%20what%20is%20your%20current%20availability%3F"
  );

  const mailtoUrl = buildGlennBotMailtoUrl(
    "Inquiry: Custom Web App & CRM Dashboard",
    "Hi Glennard! Tell me more about your GlennBot Automations dashboard and custom web app projects."
  );
  assert.equal(
    mailtoUrl,
    "mailto:glennard.tasico.va@gmail.com?subject=Inquiry%3A%20Custom%20Web%20App%20%26%20CRM%20Dashboard&body=Hi%20Glennard!%20Tell%20me%20more%20about%20your%20GlennBot%20Automations%20dashboard%20and%20custom%20web%20app%20projects."
  );
});

test("SYS-02 Email Hub Dashboard Portfolio Demo Mode locks account to glennard.tasico.va@gmail.com, enforces folder=sent, and hides non-Gmail/non-Sent/OAuth/Compose/Sync/Reply controls", () => {
  for (const emailCss of [
    buildInstantPopoutStyleTag("email"),
    buildInstantPopoutStyleTag("email", "email_view"),
  ]) {
    assert.ok(emailCss.includes("#email-plat-card-microsoft"));
    assert.ok(emailCss.includes("#email-plat-card-imap"));
    assert.ok(emailCss.includes("#btn-show-all-email-platforms"));
    assert.ok(emailCss.includes('#email-top-platform-filter option:not([value="gmail"])'));
    assert.ok(emailCss.includes("#email-folder-btn-inbox"));
    assert.ok(emailCss.includes("#email-folder-btn-drafts"));
    assert.ok(emailCss.includes("#email-folder-btn-spam"));
    assert.ok(emailCss.includes("#email-folder-btn-trash"));
    assert.ok(emailCss.includes("#btn-email-compose-top"));
    assert.ok(emailCss.includes('button[onclick*="openComposeEmailModal"]'));
    assert.ok(emailCss.includes("#compose-email-modal"));
    assert.ok(emailCss.includes("#btn-email-sync"));
    assert.ok(emailCss.includes("#btn-sync-email-sent"));
    assert.ok(emailCss.includes("#email-reader-pane > div:has(#email-quick-reply-input)"));
    assert.ok(emailCss.includes("#expanded-email-modal-content > div:has(#expanded-email-reply-input)"));
    assert.ok(emailCss.includes("#norm-mode-btn-reply"));
    assert.ok(emailCss.includes("#exp-mode-btn-reply"));
    assert.ok(emailCss.includes("#email-quick-reply-input"));
    assert.ok(emailCss.includes("#expanded-email-reply-input"));
    assert.ok(emailCss.includes("#btn-send-email-reply"));
    assert.ok(emailCss.includes("#btn-send-expanded-email-reply"));
    assert.ok(emailCss.includes("button[onclick*=\"openConnectAccountsModal('gmail')\"]"));
    assert.ok(emailCss.includes('button[onclick*="startEmailOAuthPopup("]'));
    assert.ok(emailCss.includes('button[onclick*="disconnectEmailAccount("]'));
  }

  const filteredAccounts = filterPortfolioEmailAccounts({
    accounts: [
      { id: "ms_1", email_address: "other@outlook.com", platform: "microsoft" },
      { id: "gm_live_99", email_address: "GLENNARD.TASICO.VA@GMAIL.COM", platform: "gmail" },
      { id: "imap_2", email_address: "admin@customdomain.com", platform: "imap" },
    ],
  });
  assert.equal(filteredAccounts.accounts.length, 1);
  assert.equal(filteredAccounts.accounts[0].email_address, "glennard.tasico.va@gmail.com");
  assert.equal(filteredAccounts.accounts[0].platform, "gmail");
  assert.equal(filteredAccounts.active_account_id, "gm_live_99");

  const fallbackAccounts = filterPortfolioEmailAccounts({
    accounts: [{ id: "other_1", email_address: "someone@yahoo.com", platform: "imap" }],
  });
  assert.equal(fallbackAccounts.accounts.length, 1);
  assert.equal(fallbackAccounts.accounts[0].email_address, "glennard.tasico.va@gmail.com");
  assert.equal(fallbackAccounts.active_account_id, "gmail_glennard_tasico_va");

  const rewrittenInboxUrl = enforceEmailSentFolderUrl(
    "/api/email/messages?account_id=gmail_glennard_tasico_va&folder=inbox&page=1"
  );
  assert.equal(
    rewrittenInboxUrl,
    "/api/email/messages?folder=sent&page=1"
  );
});

test("SYS-02 Omnichannel AI Auto-Responder & Gemini Voice Q&A architecture spec, 4 live channel presets, and dispatched_via routing", () => {
  assert.equal(
    SYS02_PROJECT_SPEC.title,
    "Omnichannel AI Auto-Responder & Gemini Voice Q&A"
  );
  assert.equal(
    SYS02_PROJECT_SPEC.endpoint,
    "POST /api/v1/voice/turn • POST /api/v1/ai/ask • /api/v1/messages/send • /api/v1/comments/reply • /api/email/messages"
  );
  assert.deepEqual(SYS02_PROJECT_SPEC.stackPills, [
    "FastAPI",
    "PostgreSQL + pgvector",
    "Gemini AI (STT/TTS)",
    "n8n / Automations Modal",
    "Composio Gmail",
    "Meta Graph API",
    "GDrive Excel Sync",
  ]);
  assert.ok(!SYS02_PROJECT_SPEC.stackPills.some((p) => p.toLowerCase().includes("textbee")));
  assert.equal(
    SYS02_PROJECT_SPEC.sourceFile,
    "routers/voice_routes.py • routers/ai_routes.py • routers/webhooks_routes.py • routers/automations_routes.py • routers/email_accounts_routes.py"
  );
  assert.equal(SYS02_PROJECT_SPEC.pipelineNodes[0].label, "4 INBOUND CHANNELS");
  assert.ok(SYS02_PROJECT_SPEC.pipelineNodes[0].title.includes("Live AI Voice Calls"));
  assert.equal(SYS02_PROJECT_SPEC.pipelineNodes[1].label, "PGVECTOR RAG & GEMINI AI");
  assert.ok(SYS02_PROJECT_SPEC.pipelineNodes[1].title.includes("pgvector HNSW Hybrid RAG"));
  assert.equal(SYS02_PROJECT_SPEC.pipelineNodes[2].label, "DUAL ORCHESTRATOR");
  assert.ok(SYS02_PROJECT_SPEC.pipelineNodes[2].title.includes("GlennBot Automations Modal"));
  assert.deepEqual(SYS02_PROJECT_SPEC.metrics, [
    { value: "24/7 Live", label: "Automations Modal + n8n" },
    { value: "4 Live Channels", label: "DM • Email • Comments • Voice" },
    { value: "100% Pure JSON", label: "pgvector RAG • Gemini STT/TTS" },
  ]);
  assert.equal(SYS02_PROJECT_SPEC.channelOptions.length, 4);
  assert.equal(SYS02_PROJECT_SPEC.workflows.length, 4);
  assert.equal(SYS02_PROJECT_SPEC.footerButtons.length, 4);

  const commentPreset = resolveSys02ChannelPreset(
    "💬 Post a Comment (13-Node FB & IG Comment Workflow — comment.received)"
  );
  assert.equal(commentPreset.sender, "@client_lead_ph (Facebook / Instagram Post Comment)");
  assert.ok(commentPreset.dispatched_via.includes("/api/v1/comments/reply"));

  const dmPreset = resolveSys02ChannelPreset(
    "✉️ Send a DM (13-Node FB & IG DM Workflow — message.received)"
  );
  assert.equal(dmPreset.event, "message.received");
  assert.ok(dmPreset.dispatched_via.includes("/api/v1/messages/send"));

  const emailPreset = resolveSys02ChannelPreset(
    "📧 Send an Email (13-Node Composio Gmail Workflow — email.received)"
  );
  assert.equal(emailPreset.sender, "client@enterprise-ops.io -> glennard.tasico.va@gmail.com");
  assert.ok(emailPreset.dispatched_via.includes("GMAIL_SEND_EMAIL"));

  const voicePreset = resolveSys02ChannelPreset(
    "🎙️ Talk to AI Voice Agent (11-Node Live Voice Receptionist — voice.received)"
  );
  assert.equal(voicePreset.channelKey, "voice_call");
  assert.equal(voicePreset.event, "voice.received");
  assert.ok(voicePreset.n8n_workflow.includes("Portfolio_SYS02_Auto_Reply_Voice_Call_Workflow.json"));
  assert.ok(voicePreset.dispatched_via.includes("/api/v1/voice/turn"));
});

test("SYS-01, SYS-02, SYS-03, and SYS-04 showcase webcards include full-width .webcard-banner .webp hero banners without cropping (dark and light mode)", async () => {
  const fs = await import("node:fs");
  assert.ok(fs.existsSync("static/images/sys-01-banner.webp"), "sys-01-banner.webp must exist");
  assert.ok(fs.existsSync("static/images/sys-02-banner.webp"), "sys-02-banner.webp must exist");
  assert.ok(fs.existsSync("static/images/sys-03-banner.webp"), "sys-03-banner.webp must exist");
  assert.ok(fs.existsSync("static/images/sys-04-banner.webp"), "sys-04-banner.webp must exist");
  assert.ok(fs.existsSync("static/images/sys-01-banner-light.webp"), "sys-01-banner-light.webp must exist");
  assert.ok(fs.existsSync("static/images/sys-02-banner-light.webp"), "sys-02-banner-light.webp must exist");
  assert.ok(fs.existsSync("static/images/sys-03-banner-light.webp"), "sys-03-banner-light.webp must exist");
  assert.ok(fs.existsSync("static/images/sys-04-banner-light.webp"), "sys-04-banner-light.webp must exist");
  assert.ok(fs.statSync("static/images/sys-01-banner.webp").size > 10000);
  assert.ok(fs.statSync("static/images/sys-02-banner.webp").size > 10000);
  assert.ok(fs.statSync("static/images/sys-03-banner.webp").size > 10000);
  assert.ok(fs.statSync("static/images/sys-04-banner.webp").size > 10000);
  assert.ok(fs.statSync("static/images/sys-01-banner-light.webp").size > 10000);
  assert.ok(fs.statSync("static/images/sys-02-banner-light.webp").size > 10000);
  assert.ok(fs.statSync("static/images/sys-03-banner-light.webp").size > 10000);
  assert.ok(fs.statSync("static/images/sys-04-banner-light.webp").size > 10000);

  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  assert.ok(indexHtml.includes('<div class="webcard-banner">'));
  assert.ok(indexHtml.includes('src="/static/images/sys-01-banner.webp"'));
  assert.ok(indexHtml.includes('src="/static/images/sys-01-banner-light.webp"'));
  assert.ok(indexHtml.includes('alt="SYS-01 Social &amp; AI Publishing Architecture Banner"'));
  assert.ok(indexHtml.includes('src="/static/images/sys-02-banner.webp'));
  assert.ok(indexHtml.includes('src="/static/images/sys-02-banner-light.webp'));
  assert.ok(indexHtml.includes('alt="SYS-02 Omnichannel AI Auto-Responder &amp; Gemini Voice Q&amp;A Banner"'));
  assert.ok(indexHtml.includes('src="/static/images/sys-03-banner.webp'));
  assert.ok(indexHtml.includes('src="/static/images/sys-03-banner-light.webp'));
  assert.ok(indexHtml.includes('alt="SYS-03 CRM &amp; Batch Emailing Architecture Banner"'));
  assert.ok(indexHtml.includes('src="/static/images/sys-04-banner.webp'));
  assert.ok(indexHtml.includes('src="/static/images/sys-04-banner-light.webp'));
  assert.ok(indexHtml.includes('alt="SYS-04 PayPal Payment, Receipt &amp; Customer Sync Architecture Banner"'));
  assert.ok(indexHtml.includes('data-banner-slot="sys-03"'));
  assert.ok(indexHtml.includes('data-banner-slot="sys-04"'));
  assert.ok(indexHtml.includes('<span class="project-impact-pill">85% Faster Publishing</span>'));
  assert.ok(indexHtml.includes('<span class="project-impact-pill">4 Live AI Channels</span>'));
  assert.ok(indexHtml.includes('<span class="project-impact-pill">1-Click Batch Outreach</span>'));
  assert.ok(indexHtml.includes('<span class="project-impact-pill">Instant Receipt + Sheet Sync</span>'));
  assert.ok(indexHtml.includes('<span class="project-category-tag">Payments &amp; Fulfillment</span>'));
  assert.ok(indexHtml.includes("PayPal Payment, Receipt &amp; Customer Sync Engine"));
  assert.ok(!indexHtml.includes("&lt; 2.5s AI Response"));
  assert.ok(!indexHtml.includes("Cloud Spreadsheet &amp; Supplier Capacity Sync Engine"));

  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  assert.ok(mainJs.includes('PROJECTS_DATA["paypal-payment-sync"] = PROJECTS_DATA["sheets-capacity-sync"];'));
  assert.ok(mainJs.includes('title: "PayPal Payment, Receipt & Customer Sync Engine"'));
  assert.ok(mainJs.includes('demoEndpoint: "/api/demo/paypal-sync"'));
  assert.ok(mainJs.includes('sourceFile: "glennbot_automations/routers/automations_routes.py"'));
  assert.ok(mainJs.includes('name: "customer_name"'));
  assert.ok(mainJs.includes('name: "payment_mode"'));
  assert.ok(mainJs.includes('name: "amount_usd"'));

  const mainPy = fs.readFileSync("main.py", "utf8");
  assert.ok(mainPy.includes('@app.post("/api/demo/paypal-sync")'));
  assert.ok(mainPy.includes("GlennBot PayPal Fulfillment & n8n Paid Customer Sync v3.0"));
  assert.ok(mainPy.includes('"workbook": "Paid Customer.xlsx"'));

  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  assert.ok(styleCss.includes(".webcard-banner {"));
  assert.ok(styleCss.includes(".webcard-banner-placeholder {"));
  assert.ok(styleCss.includes("aspect-ratio: 1024 / 434;"));
  assert.ok(styleCss.includes('[data-theme="light"] .webcard-banner img.webcard-banner-light'));
  assert.ok(styleCss.includes(".webcard-banner img {"));
  assert.ok(styleCss.includes("border-bottom: 1px solid rgba(56, 189, 248, 0.2);"));
});

test("SYS-03 Import Contacts Client Sandbox parses 20-column Apollo CSV (Col A, B, E, F, T) and merges exclusively for gb_portfolio_client_contacts_v1", async () => {
  assert.equal(CLIENT_CONTACTS_CACHE_KEY, "gb_portfolio_client_contacts_v1");
  assert.equal(
    SYS03_IMPORT_CONTACTS_CONFIG.popupUrl,
    "/glennbot-popout?popout_mode=workspace_view&tab=contacts&client_cache_only=1"
  );
  assert.equal(
    SYS03_IMPORT_CONTACTS_CONFIG.contactsViewBadgeText,
    "🔒 Saved in Your Browser Cache Only (Client Demo)"
  );

  const sampleCsv = buildSampleApolloCsvContent();
  const parsed = parseApolloCsvToClientContacts(sampleCsv, "2026-11-17T00:00:00.000Z");
  assert.equal(parsed.length, 5);
  assert.equal(parsed[0].first_name, "Sophia");
  assert.equal(parsed[0].last_name, "Reyes");
  assert.equal(parsed[0].company, "Nexus Logistics PH");
  assert.equal(parsed[0].email, "sophia.reyes@nexuslogistics.example.com");
  assert.equal(parsed[0].phone, "+63 917 555 0142");
  assert.equal(parsed[0].ephemeral_client_cache, true);

  const merged = mergeClientContactsCache(parsed.slice(0, 2), [
    parsed[1],
    parsed[2],
  ]);
  assert.equal(merged.length, 3);

  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  assert.ok(
    indexHtml.includes('onclick="event.stopPropagation(); openSys03ImportContactsModal(this);"'),
    "Project 03 Import Contacts button must call openSys03ImportContactsModal(this)"
  );
  assert.ok(
    indexHtml.includes('id="gb-sys03-import-contacts-modal"'),
    "Import Contacts modal must exist in templates/index.html"
  );
  assert.ok(
    indexHtml.includes("Import Contacts — Client Sandbox"),
    "Modal title must be Import Contacts — Client Sandbox"
  );

  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  assert.ok(mainJs.includes("window.openSys03ImportContactsModal = openSys03ImportContactsModal;"));
  assert.ok(mainJs.includes('const CLIENT_CONTACTS_CACHE_KEY = "gb_portfolio_client_contacts_v1";'));
  assert.ok(mainJs.includes("let _sys03PendingGoogleOAuth = {"));
  assert.ok(mainJs.includes("async function finalizeSys03GoogleContactsSync("));
  assert.ok(mainJs.includes("function mergeSys03CachedContacts("));
  assert.ok(mainJs.includes("function openSys03CachedContactsPopupWindow("));
  assert.ok(mainJs.includes("Syncing your Google Contacts into your browser cache (0% server retention)..."));
  assert.ok(mainJs.includes("GLENNBOT_GOOGLE_CONTACTS_IMPORT_DONE"));
  assert.ok(indexHtml.includes('id="sys03-import-contacts-status"'));

  const mainPy = fs.readFileSync("main.py", "utf8");
  assert.ok(mainPy.includes("async def _fetch_upstream_google_contacts()"));
  assert.ok(mainPy.includes("async def _purge_upstream_google_contacts("));
  assert.ok(mainPy.includes("/api/contacts/bulk-delete"));
  assert.ok(mainPy.includes("window.addEventListener('storage'"));

  const popupUtilsMjs = fs.readFileSync("static/js/glennbot_popup_utils.mjs", "utf8");
  assert.ok(!mainPy.includes("glennbotautomations.onrender.com"));
  assert.ok(!indexHtml.includes("glennbotautomations.onrender.com"));
  assert.ok(!popupUtilsMjs.includes("glennbotautomations.onrender.com"));
  assert.ok(!mainJs.includes("glennbotautomations.onrender.com"));
  assert.equal(getGlennBotApiBaseUrl(), `${TEST_BASE_URL}/api/v1`);
});

test("SYS-03 Create Custom Message, [[Attributes]] Parser, and Send Batch Email Live CRM Dispatch Queue", async () => {
  assert.equal(CLIENT_CUSTOM_MESSAGE_CACHE_KEY, "gb_portfolio_client_custom_message_v1");
  assert.deepEqual(SYS03_CUSTOM_MESSAGE_ATTRIBUTES, [
    "[[First Name]]",
    "[[Middle Name]]",
    "[[Last Name]]",
    "[[Company Name]]",
    "[[Email Address]]",
    "[[Contact Number]]",
  ]);

  // 1. Test combined name splitting (3+ words -> firstName, middleName, lastName)
  const threeWordContact = extractNormalizedContactFields({
    name: "Maria Clara De La Cruz",
    company: "Acme Corp PH",
    email: "maria.cruz@acmecorp.ph",
    phone: "+63 917 888 9999",
  });
  assert.equal(threeWordContact.firstName, "Maria");
  assert.equal(threeWordContact.middleName, "Clara De La");
  assert.equal(threeWordContact.lastName, "Cruz");
  assert.equal(threeWordContact.companyName, "Acme Corp PH");
  assert.equal(threeWordContact.emailAddress, "maria.cruz@acmecorp.ph");
  assert.equal(threeWordContact.contactNumber, "+63 917 888 9999");

  // 2. Test explicit properties take priority
  const explicitContact = extractNormalizedContactFields({
    first_name: "Sophia",
    middle_name: "Anne",
    last_name: "Reyes",
    company_name: "Nexus Logistics PH",
    email_address: "sophia.reyes@nexuslogistics.example.com",
    contact_number: "+63 917 555 0142",
  });
  assert.equal(explicitContact.firstName, "Sophia");
  assert.equal(explicitContact.middleName, "Anne");
  assert.equal(explicitContact.lastName, "Reyes");
  assert.equal(explicitContact.companyName, "Nexus Logistics PH");

  // 3. Test resolveCustomMessageAttributes case-insensitivity and spacing tolerance
  const template =
    "Hi [[First Name]] [[ middle name ]] [[LAST NAME]], I saw [[Company Name]] and wanted to reach out at [[Email Address]] or [[Contact Number]].";
  const resolved = resolveCustomMessageAttributes(template, explicitContact);
  assert.equal(
    resolved,
    "Hi Sophia Anne Reyes, I saw Nexus Logistics PH and wanted to reach out at sophia.reyes@nexuslogistics.example.com or +63 917 555 0142."
  );

  // 4. Test batchRowKey and Compose.xlsx Sheet2 payload builder
  const rowKey = buildSys03BatchRowKey("sess99", 0, "Sophia.Reyes@NexusLogistics.example.com");
  assert.equal(rowKey, "portfolio_row_sess99_0_sophia.reyes@nexuslogistics.example.com");

  const sheet2Row = buildComposeSheet2RowPayload(
    explicitContact,
    "Waiting",
    template,
    rowKey
  );
  assert.deepEqual(sheet2Row, {
    workbook_id: "Compose.xlsx",
    sheet_name: "Sheet2",
    match_column: "I",
    match_value: rowKey,
    batchRowKey: rowKey,
    row: {
      A: "Waiting",
      B: "Sophia",
      C: "Anne",
      D: "Reyes",
      E: "Nexus Logistics PH",
      F: "sophia.reyes@nexuslogistics.example.com",
      G: "+63 917 555 0142",
      H: resolved,
      I: rowKey,
    },
  });
  assert.equal(isValidSys03Sheet2Row(sheet2Row.row), true);
  assert.equal(isValidSys03Sheet2Row({ A: "Waiting", B: "", F: "", H: "Hi there" }), false);
  assert.equal(
    isValidSys03Sheet2Row({
      A: "Waiting",
      B: "Sophia",
      F: "sophia@example.com",
      H: "{'id': 'raw_non_crm_payload'}",
    }),
    false
  );
  assert.equal(
    isValidSys03Sheet2Row({
      A: "Waiting",
      B: "Sophia",
      F: "sophia@example.com",
      H: '{"id": "raw_non_crm_payload"}',
    }),
    false
  );

  // 5. Verify HTML and Backend Route wiring + _SYS03_COMPOSE_SHEET_LOCK
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  assert.ok(indexHtml.includes('id="project3CreateCustomMsgBtn"'));
  assert.ok(indexHtml.includes('id="project3SendBatchEmailBtn"'));
  assert.ok(indexHtml.includes('id="gb-sys03-prereq-guard-modal"'));
  assert.ok(indexHtml.includes('id="gb-sys03-custom-message-modal"'));
  assert.ok(indexHtml.includes("Create Custom Message — Dynamic CRM Outreach Composer"));
  assert.ok(indexHtml.includes('id="gb-sys03-batch-email-modal"'));
  assert.ok(indexHtml.includes("Send Batch Email — Live CRM Dispatch Queue"));

  const mainPy = fs.readFileSync("main.py", "utf8");
  assert.ok(mainPy.includes("_SYS03_COMPOSE_SHEET_LOCK = asyncio.Lock()"));
  assert.ok(mainPy.includes("async with _SYS03_COMPOSE_SHEET_LOCK:"));
  assert.ok(mainPy.includes("def _is_valid_sys03_sheet2_crm_row(row_dict: dict) -> bool:"));
  assert.ok(!mainPy.includes("_await_or_background"));
  assert.ok(!mainPy.includes("timeout_sec=0.8"));
  assert.ok(mainPy.includes('@app.post("/api/glennbot/sys03/save-custom-message")'));
  assert.ok(mainPy.includes('@app.post("/api/glennbot/sys03/batch-progress")'));
  assert.ok(mainPy.includes('@app.post("/api/glennbot/sys03/batch-step")'));
  assert.ok(mainPy.includes('"Compose.xlsx"'));
});

test("SYS-03 Import Contacts modal stays open on import, auto-renders inline cached contacts preview, and hides Link WA/TG, Import Contacts, Export CSV, and + Create Contact inside #view-contacts", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  const mainPy = fs.readFileSync("main.py", "utf8");

  // 1. Verify inline cached contacts preview section in templates/index.html
  assert.ok(indexHtml.includes('id="gb-sys03-inline-cached-preview-wrap"'));
  assert.ok(indexHtml.includes('id="gb-sys03-inline-cached-preview-count"'));
  assert.ok(indexHtml.includes('id="gb-sys03-inline-cached-preview-tbody"'));
  assert.ok(
    indexHtml.includes("View Cached Contacts — Live Imported Preview")
  );

  // 2. Verify openSys03CachedContactsPopupWindow and finalizeSys03GoogleContactsSync do NOT auto-close #gb-sys03-import-contacts-modal
  const openPopupFnSlice = mainJs.slice(
    mainJs.indexOf("function openSys03CachedContactsPopupWindow()"),
    mainJs.indexOf("window.openSys03CachedContactsPopupWindow =")
  );
  assert.ok(!openPopupFnSlice.includes("closeSys03ImportContactsModal()"));
  assert.ok(openPopupFnSlice.includes("updateSys03CachedContactsCountBadge()"));

  const finalizeGoogleSlice = mainJs.slice(
    mainJs.indexOf("async function finalizeSys03GoogleContactsSync("),
    mainJs.indexOf("window.finalizeSys03GoogleContactsSync =")
  );
  assert.ok(!finalizeGoogleSlice.includes("closeSys03ImportContactsModal()"));
  assert.ok(finalizeGoogleSlice.includes("openSys03CachedContactsPopupWindow()"));

  assert.ok(
    mainJs.includes("function renderSys03InlineCachedContactsPreview(")
  );

  // 3. Verify buildInstantPopoutStyleTag and main.py hide the 4 toolbar buttons inside #view-contacts
  const popoutCss = buildInstantPopoutStyleTag("workspace_view", "contacts");
  const requiredContactsToolbarSelectors = [
    "#view-contacts button[onclick*=\"openConnectAccountsModal('whatsapp')\"]",
    '#view-contacts button[title="Connect WhatsApp or Telegram"]',
    "#crm-import-contacts-dropdown-wrap",
    "#btn-import-contacts-menu",
    "#crm-import-contacts-submenu",
    '#view-contacts button[onclick*="exportCrmContactsToCsv"]',
    '#view-contacts button[title="Export CRM Contacts to Excel CSV"]',
    '#view-contacts button[onclick*="openCrmContactModal"]',
  ];
  for (const sel of requiredContactsToolbarSelectors) {
    assert.ok(
      popoutCss.includes(sel),
      `Expected buildInstantPopoutStyleTag to include ${sel}`
    );
    const pyEscapedSel = sel.replace(/"/g, '\\"');
    assert.ok(
      mainPy.includes(sel) || mainPy.includes(pyEscapedSel),
      `Expected main.py contacts_demo_lock_css to include ${sel}`
    );
  }
  assert.ok(
    mainPy.includes(
      "_pre_transform_popout_html_shell = _apply_instant_popout_dom_transforms"
    )
  );
});

test("SYS-03 Case Study Modal (Tab 01 Case Study & Architecture, Tab 02 Backend Source Code, and Tab 03 Interactive API Widget) reflects Import Contacts, Create Custom Message, and Send Batch Email", async () => {
  const fs = await import("node:fs");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  const mainPy = fs.readFileSync("main.py", "utf8");

  // 1. Verify SYS03_PROJECT_SPEC header & Tab 01 Case Study & Architecture
  assert.equal(SYS03_PROJECT_SPEC.sysId, "SYS-03");
  assert.equal(SYS03_PROJECT_SPEC.category, "CRM & Batch Emailing");
  assert.equal(
    SYS03_PROJECT_SPEC.endpoint,
    "POST /api/v1/spreadsheets/append-row • POST /api/email/send"
  );
  assert.equal(
    SYS03_PROJECT_SPEC.title,
    "CRM Contact Hub & Automated Batch Email Outreach"
  );
  assert.equal(
    SYS03_PROJECT_SPEC.tagline,
    "Privacy-First Lead Importing (Google Contacts & Apollo CSV), Dynamic [[Attribute]] Message Composer & Live Batch Email Dispatch Synced to Compose.xlsx"
  );
  assert.deepEqual(SYS03_PROJECT_SPEC.pipelineNodes, [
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
  ]);
  assert.equal(SYS03_PROJECT_SPEC.architectureSteps.length, 4);
  assert.deepEqual(SYS03_PROJECT_SPEC.metrics, [
    { value: "0% Server Retention", label: "Browser-Cache Contact Privacy" },
    { value: "6 [[Attributes]]", label: "Dynamic CRM Merge Tokens" },
    { value: "Waiting → Sending → Done", label: "Live Compose.xlsx (Sheet2) Sync" },
  ]);

  // 2. Verify Tab 02 Backend Source Code (FastAPI)
  assert.equal(
    SYS03_PROJECT_SPEC.sourceFile,
    "glennbot_automations/routers/sys03_crm_batch_outreach.py (Import Contacts + Custom Message + Batch Email)"
  );
  assert.ok(
    SYS03_PROJECT_SPEC.sourceCode.includes(
      "GLENNBOT AUTOMATIONS — SYS-03: CRM CONTACT HUB & BATCH EMAIL OUTREACH ENGINE"
    )
  );
  assert.ok(
    SYS03_PROJECT_SPEC.sourceCode.includes(
      '@router.post("/api/contacts/import/google")'
    )
  );
  assert.ok(
    SYS03_PROJECT_SPEC.sourceCode.includes(
      '@router.post("/api/glennbot/sys03/save-custom-message")'
    )
  );
  assert.ok(
    SYS03_PROJECT_SPEC.sourceCode.includes(
      '@router.post("/api/glennbot/sys03/batch-step")'
    )
  );

  // 3. Verify Tab 03 Interactive API Widget fields & presets
  assert.equal(SYS03_PROJECT_SPEC.widgetFields.length, 3);
  assert.equal(SYS03_PROJECT_SPEC.widgetFields[0].name, "stage");
  assert.equal(SYS03_PROJECT_SPEC.widgetFields[0].options.length, 3);

  // 4. Verify static/js/main.js and main.py contain the updated SYS-03 definition & endpoints
  assert.ok(
    mainJs.includes(
      'endpoint: "POST /api/v1/spreadsheets/append-row • POST /api/email/send"'
    )
  );
  assert.ok(
    mainJs.includes(
      'sourceFile:\n          "glennbot_automations/routers/sys03_crm_batch_outreach.py (Import Contacts + Custom Message + Batch Email)"'
    )
  );
  assert.ok(
    mainJs.includes(
      'PROJECTS_DATA["crm-batch-outreach"] = PROJECTS_DATA["calendar-orchestrator"];'
    )
  );
  assert.ok(mainPy.includes('@app.post("/api/demo/calendar-schedule")'));
  assert.ok(mainPy.includes('@app.post("/api/demo/crm-batch-outreach")'));
  assert.ok(
    mainPy.includes(
      '"engine": "GlennBot CRM Contact Hub & Automated Batch Email Outreach Engine"'
    )
  );
});

test("SYS-04 Test Payment modal removes Option A and renders full-width centered Live Embedded PayPal Widget with ?theme=light|dark sync and GLENNBOT_THEME_CHANGE postMessage", async () => {
  assert.equal(SYS04_PAYPAL_BACKEND_BASE_URL, "https://app.glennardtasico.com");
  assert.equal(SYS04_PAYPAL_BACKEND_CONFIG.modalId, "gb-sys04-paypal-modal");
  assert.equal(SYS04_PAYPAL_BACKEND_CONFIG.modalTitle, "Test Payment Using PayPal");
  assert.equal(
    SYS04_PAYPAL_BACKEND_CONFIG.checkoutWidgetUrl,
    "https://app.glennardtasico.com/api/paypal/checkout-widget"
  );
  assert.equal(
    SYS04_PAYPAL_BACKEND_CONFIG.postMessageEventType,
    "GLENNBOT_PAYPAL_PAYMENT_COMPLETED"
  );
  assert.equal(
    SYS04_PAYPAL_BACKEND_CONFIG.senderReceiptEmail,
    "glennard.tasico.va@gmail.com"
  );

  assert.equal(
    buildSys04PayPalCheckoutWidgetUrl("dark"),
    "https://app.glennardtasico.com/api/paypal/checkout-widget?theme=dark"
  );
  assert.equal(
    buildSys04PayPalCheckoutWidgetUrl("light"),
    "https://app.glennardtasico.com/api/paypal/checkout-widget?theme=light"
  );
  assert.equal(normalizePortfolioTheme("light"), "light");
  assert.equal(normalizePortfolioTheme("dark"), "dark");
  assert.equal(GLENNBOT_THEME_CHANGE_MESSAGE_TYPE, "GLENNBOT_THEME_CHANGE");
  assert.deepEqual(buildGlennBotThemeChangeMessage("light"), {
    type: "GLENNBOT_THEME_CHANGE",
    theme: "light",
  });

  const summary = formatSys04PayPalCompletionSummary({
    order_id: "ORDER-12345",
    capture_id: "CAP-98765",
    customer_name: "Juan Dela Cruz",
    customer_email: "juan@example.com",
  });
  assert.equal(summary.orderId, "ORDER-12345");
  assert.equal(summary.captureId, "CAP-98765");
  assert.equal(summary.customerEmail, "juan@example.com");
  assert.equal(summary.emailSent, true);
  assert.equal(summary.senderReceiptEmail, "glennard.tasico.va@gmail.com");

  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  const envExample = fs.readFileSync(".env.example", "utf8");

  // Verify SYS-04 Try Me button & centered embedded widget modal in templates/index.html
  assert.ok(indexHtml.includes('id="project4TestPaymentBtn"'));
  assert.ok(
    indexHtml.includes('onclick="event.stopPropagation(); openSys04PayPalModal(this);"')
  );
  assert.ok(indexHtml.includes("Test Payment"));
  assert.ok(indexHtml.includes('id="gb-sys04-paypal-modal"'));
  assert.ok(indexHtml.includes("Test Payment Using PayPal"));
  assert.ok(indexHtml.includes("gb-sys04-paypal-dialog"));
  assert.ok(indexHtml.includes("gb-sys04-widget-shell"));
  assert.ok(
    indexHtml.includes(
      'data-src="https://app.glennardtasico.com/api/paypal/checkout-widget"'
    )
  );

  // Verify Option A (Direct Backend REST API Checkout) is completely removed
  assert.ok(!indexHtml.includes("Option A"));
  assert.ok(!indexHtml.includes("Direct Backend REST API Checkout"));
  assert.ok(!indexHtml.includes('id="gb-sys04-direct-pay-btn"'));
  assert.ok(!indexHtml.includes('id="gb-sys04-create-order-btn"'));
  assert.ok(!indexHtml.includes('id="gb-sys04-capture-order-btn"'));
  assert.ok(!mainJs.includes("runSys04DirectPayPalCheckout"));
  assert.ok(!mainJs.includes("createSys04PayPalOrderOnly"));
  assert.ok(!mainJs.includes("captureSys04PayPalOrderById"));

  // Verify theme sync & postMessage listener in static/js/main.js
  assert.ok(mainJs.includes("https://app.glennardtasico.com"));
  assert.ok(mainJs.includes("/api/paypal/checkout-widget"));
  assert.ok(mainJs.includes("?theme=${encodeURIComponent(currentTheme)}"));
  assert.ok(mainJs.includes("GLENNBOT_PAYPAL_PAYMENT_COMPLETED"));
  assert.ok(mainJs.includes("GLENNBOT_THEME_CHANGE"));
  assert.ok(mainJs.includes("window.openSys04PayPalModal = openSys04PayPalModal;"));

  // Verify no PayPal secrets or API keys stored in repository
  assert.ok(!envExample.includes("PAYPAL_CLIENT_SECRET"));
  assert.ok(!indexHtml.includes("PAYPAL_CLIENT_SECRET"));
  assert.ok(!mainJs.includes("PAYPAL_CLIENT_SECRET"));
});

test("SYS-02 and SYS-03 ONLY include the floating Hover / Mobile Long-Press Workflow Bubble Menu (View Workflow + View Spreadsheet Read-Only Modal + Copy JSON) with GLENNBOT_THEME_CHANGE sync, while SYS-01 and SYS-04 do not", async () => {
  assert.equal(
    GLENNBOT_WORKFLOW_BACKEND_BASE_URL,
    "https://app.glennardtasico.com"
  );
  assert.equal(
    WORKFLOW_BUBBLE_MENU_MAPPING.post.workflowTitle,
    "Auto Reply to Post (GlennBot Automations)"
  );
  assert.equal(
    WORKFLOW_BUBBLE_MENU_MAPPING.dm.workflowTitle,
    "Auto Reply to DM (GlennBot Automations)"
  );
  assert.equal(
    WORKFLOW_BUBBLE_MENU_MAPPING.email.workflowTitle,
    "Auto Reply to Email (GlennBot Automations)"
  );
  assert.equal(
    WORKFLOW_BUBBLE_MENU_MAPPING.sys03.workflowTitle,
    "Portfolio SYS-03 — Custom Message & Batch Email Automation (Compose.xlsx)"
  );
  assert.equal(
    WORKFLOW_BUBBLE_MENU_MAPPING.sys04.workflowTitle,
    "Portfolio SYS-04 — PayPal Paid Customer Logger (Paid Customer.xlsx)"
  );

  // Spreadsheet slot mapping & theme-aware URL builder
  assert.equal(resolveSpreadsheetSlotForWorkflowSlot("post"), "sys02");
  assert.equal(resolveSpreadsheetSlotForWorkflowSlot("dm"), "sys02");
  assert.equal(resolveSpreadsheetSlotForWorkflowSlot("email"), "sys02");
  assert.equal(resolveSpreadsheetSlotForWorkflowSlot("sys03"), "sys03");
  assert.equal(resolveSpreadsheetSlotForWorkflowSlot("sys04"), "sys04");
  assert.equal(resolveSpreadsheetSlotForWorkflowSlot("sys01"), "");

  assert.equal(
    buildSpreadsheetViewerUrl("post", "dark"),
    "https://app.glennardtasico.com/api/automations/spreadsheet-viewer?slot=sys02&theme=dark"
  );
  assert.equal(
    buildSpreadsheetViewerUrl("dm", "light"),
    "https://app.glennardtasico.com/api/automations/spreadsheet-viewer?slot=sys02&theme=light"
  );
  assert.equal(
    buildSpreadsheetViewerUrl("sys03", "dark"),
    "https://app.glennardtasico.com/api/automations/spreadsheet-viewer?slot=sys03&theme=dark"
  );
  assert.equal(
    buildSpreadsheetViewerUrl("sys03", "light"),
    "https://app.glennardtasico.com/api/automations/spreadsheet-viewer?slot=sys03&theme=light"
  );
  assert.equal(
    buildSpreadsheetViewerUrl("sys04", "dark"),
    "https://app.glennardtasico.com/api/automations/spreadsheet-viewer?slot=sys04&theme=dark"
  );
  assert.equal(
    buildSpreadsheetViewerUrl("sys04", "light"),
    "https://app.glennardtasico.com/api/automations/spreadsheet-viewer?slot=sys04&theme=light"
  );

  assert.equal(
    buildWorkflowViewerUrl("post"),
    "https://app.glennardtasico.com/api/automations/workflow-viewer?slot=post"
  );
  assert.equal(
    buildWorkflowViewerUrl("sys04"),
    "https://app.glennardtasico.com/api/automations/workflow-viewer?slot=sys04"
  );
  assert.equal(
    buildPublicWorkflowJsonUrl("sys03"),
    "https://app.glennardtasico.com/api/automations/public-workflow?slot=sys03"
  );
  assert.equal(
    buildPublicWorkflowJsonUrl("sys04"),
    "https://app.glennardtasico.com/api/automations/public-workflow?slot=sys04"
  );
  assert.equal(
    buildWorkflowCopySuccessToastMessage("Auto Reply to Post (GlennBot Automations)"),
    "✅ Copied 'Auto Reply to Post (GlennBot Automations)' JSON! Open your n8n Canvas and press Ctrl+V."
  );

  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // Verify Bubble Menu DOM and all 3 options in templates/index.html
  assert.ok(indexHtml.includes('id="gb-workflow-bubble-menu"'));
  assert.ok(indexHtml.includes("🔍 View Workflow"));
  assert.ok(indexHtml.includes('id="gb-workflow-bubble-spreadsheet-btn"'));
  assert.ok(indexHtml.includes("View Live Spreadsheet"));
  assert.ok(indexHtml.includes("📋 Copy JSON (Paste to n8n Canvas)"));
  assert.ok(indexHtml.includes('id="gb-workflow-copy-toast"'));

  // Verify large Read-Only Spreadsheet Viewer modal & iframe in templates/index.html
  assert.ok(indexHtml.includes('id="gb-spreadsheet-viewer-modal"'));
  assert.ok(indexHtml.includes('id="gb-spreadsheet-viewer-iframe"'));
  assert.ok(indexHtml.includes("gb-spreadsheet-viewer-dialog"));

  // Verify SYS-02, SYS-03, and SYS-04 buttons have data-workflow-slot
  assert.ok(indexHtml.includes('data-workflow-slot="post"'));
  assert.ok(indexHtml.includes('data-workflow-slot="dm"'));
  assert.ok(indexHtml.includes('data-workflow-slot="email"'));
  assert.ok(indexHtml.includes('data-workflow-slot="sys03"'));
  assert.ok(indexHtml.includes('data-workflow-slot="sys04"'));

  // Extract SYS-01 and SYS-04 card markup from templates/index.html
  const sys01CardSlice = indexHtml.slice(
    indexHtml.indexOf('data-project-id="social-scheduler"'),
    indexHtml.indexOf('data-project-id="omnichannel-inbox"')
  );
  const sys04CardSlice = indexHtml.slice(
    indexHtml.indexOf('data-project-id="sheets-capacity-sync"'),
    indexHtml.indexOf('id="project-inspector-modal"')
  );
  // SYS-01 strictly has NO workflow bubble menu
  assert.ok(!sys01CardSlice.includes("data-workflow-slot"));

  // Verify SYS-04 buttons have workflow bubble menu attributes and View Paid Customer List button
  assert.ok(sys04CardSlice.includes('id="project4TestPaymentBtn"'));
  assert.ok(sys04CardSlice.includes('id="project4ViewPaidCustomersBtn"'));
  assert.ok(sys04CardSlice.includes("openGlennBotSpreadsheetViewerModal('sys04')"));
  assert.ok(sys04CardSlice.includes("📊 View Paid Customer List"));
  assert.equal(
    (sys04CardSlice.match(/data-workflow-slot="sys04"/g) || []).length,
    2
  );
  assert.equal(
    (
      sys04CardSlice.match(
        /data-workflow-title="Portfolio SYS-04 — PayPal Paid Customer Logger \(Paid Customer\.xlsx\)"/g
      ) || []
    ).length,
    2
  );

  // Verify main.js implementation for View Workflow popup, View Spreadsheet modal iframe (SYS-02, SYS-03, SYS-04), Theme Sync postMessage & Copy JSON toast
  assert.ok(
    mainJs.includes(
      'sys04: "Portfolio SYS-04 — PayPal Paid Customer Logger (Paid Customer.xlsx)"'
    )
  );
  assert.ok(mainJs.includes('if (pid === "social-scheduler")'));
  assert.ok(!mainJs.includes('pid === "social-scheduler" || pid === "sheets-capacity-sync"'));
  assert.ok(
    mainJs.includes(
      '"https://app.glennardtasico.com/api/automations/workflow-viewer?slot="'
    )
  );
  assert.ok(mainJs.includes("/api/automations/spreadsheet-viewer?slot="));
  assert.ok(mainJs.includes("openGlennBotSpreadsheetViewerModal"));
  assert.ok(mainJs.includes("📊 SYS-04 Paid Customer List (Paid Customer.xlsx)"));
  assert.ok(mainJs.includes("broadcastThemeChangeToGlennBotIframes"));
  assert.ok(mainJs.includes('type: "GLENNBOT_THEME_CHANGE"'));
  assert.ok(mainJs.includes('"GlennBotReadOnlyWorkflowCanvas"'));
  assert.ok(mainJs.includes('"width=1280,height=820,resizable=yes,scrollbars=yes"'));
  assert.ok(
    mainJs.includes(
      '"https://app.glennardtasico.com/api/automations/public-workflow?slot="'
    )
  );
  assert.ok(mainJs.includes("JSON.stringify(workflowObj, null, 2)"));
  assert.ok(
    mainJs.includes(
      "JSON! Open your n8n Canvas and press Ctrl+V."
    )
  );
});

test("Client-acquisition sections (03. Services, 04. Process, 05. FAQ, 06. Contact), navbar Hire Me CTA, and Free Workflow Audit pure helpers", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // 1. Pure validation logic
  assert.equal(validateWorkflowAuditForm({ fullName: "", workEmail: "a@b.co", projectType: "Quick Workflow Automation", message: "Automate invoices" }).valid, false);
  assert.equal(validateWorkflowAuditForm({ fullName: "Alex", workEmail: "not-an-email", projectType: "Quick Workflow Automation", message: "Automate invoices" }).valid, false);
  assert.equal(validateWorkflowAuditForm({ fullName: "Alex", workEmail: "alex@acme.com", projectType: "Quick Workflow Automation", message: "short" }).valid, false);

  const validResult = validateWorkflowAuditForm({
    fullName: "Alex Morgan",
    workEmail: "alex@acme.com",
    projectType: "Custom AI & Web Dashboard",
    message: "Automate daily PayPal receipts into Google Sheets",
  });
  assert.equal(validResult.valid, true);
  assert.equal(validResult.data.fullName, "Alex Morgan");

  // 2. Brief formatting & WhatsApp pre-filled dispatch URL
  const brief = formatWorkflowAuditBrief(validResult.data);
  assert.ok(brief.includes("Name: Alex Morgan"));
  assert.ok(brief.includes("Work Email: alex@acme.com"));
  assert.ok(brief.includes("Project Type: Custom AI & Web Dashboard"));
  assert.ok(brief.includes("Manual Process to Automate: Automate daily PayPal receipts into Google Sheets"));

  const waUrl = buildWhatsAppAuditUrl(validResult.data);
  assert.ok(waUrl.startsWith("https://wa.me/639952601753?text="));
  assert.ok(decodeURIComponent(waUrl.split("?text=")[1]).includes("Alex Morgan"));

  // 3. Navbar Services link & Hire Me CTA
  assert.ok(indexHtml.includes('<a href="#services" class="nav-link">Services</a>'));
  assert.ok(indexHtml.includes('<a href="#contact" class="btn-nav-hire">Hire Me</a>'));

  // 4. Section ordering: 02 -> 03 -> 04 (Contact) -> footer (Process & FAQ removed)
  const idx02 = indexHtml.indexOf("02. Featured Systems");
  const idx03 = indexHtml.indexOf('id="services"');
  const idx04 = indexHtml.indexOf('id="contact"');
  const idxFooter = indexHtml.indexOf('<footer class="site-footer">');
  assert.ok(idx02 > 0 && idx03 > idx02 && idx04 > idx03 && idxFooter > idx04);
  assert.ok(!indexHtml.includes('id="process"'));
  assert.ok(!indexHtml.includes('id="faq"'));

  // 5. Service package buttons match select options
  assert.ok(indexHtml.includes('data-service-package="Quick Workflow Automation"'));
  assert.ok(indexHtml.includes('data-service-package="Custom AI & Web Dashboard"'));
  assert.ok(indexHtml.includes('data-service-package="Dedicated Automation Partner"'));

  // 6. Compact single-line trust bar replaces FAQ & Process sections
  assert.ok(indexHtml.includes('id="services-trust-bar"'));
  assert.ok(indexHtml.includes("100% ownership of your code, workflows &amp; data"));
  assert.ok(indexHtml.includes("US, UK &amp; AU timezone friendly"));
  assert.ok(indexHtml.includes("Walkthrough video &amp; documentation included"));

  // 7. All 6 exact social & direct contact links in Section 04 (Contact)
  const contactSection = indexHtml.slice(idx04, idxFooter);
  for (const url of Object.values(CLIENT_CONTACT_LINKS)) {
    assert.ok(contactSection.includes(`href="${url}"`), `Expected Section 04 to include ${url}`);
  }
  assert.ok(mainJs.includes("function initClientAcquisitionSections()"));
});

test("01. Core Tech Stack updates, client-focused top navbar, and subtle footer API health badge", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // 1. Cache-busting versions incremented
  assert.ok(indexHtml.includes('/static/css/style.css?v=98'));
  assert.ok(indexHtml.includes('/static/js/main.js?v=114'));

  // 2. Top header/navbar has NO Health Check link and retains client-focused navigation
  const headerStart = indexHtml.indexOf('<header class="site-header">');
  const headerEnd = indexHtml.indexOf("</header>", headerStart);
  assert.ok(headerStart > 0 && headerEnd > headerStart);
  const headerHtml = indexHtml.slice(headerStart, headerEnd);
  assert.ok(!headerHtml.includes('href="/health"'), "Top header must not contain /health link");
  assert.ok(!headerHtml.includes("Health Check"), "Top header must not contain Health Check text");
  assert.ok(headerHtml.includes('href="#about-cv"'));
  assert.ok(headerHtml.includes('href="#interactive-widgets"'));
  assert.ok(headerHtml.includes('href="#services"'));
  assert.ok(headerHtml.includes('href="#contact"'));

  // 3. 01. Core Tech Stack card updates
  const stackStart = indexHtml.indexOf('<div class="stack-cards-grid">');
  const stackEnd = indexHtml.indexOf("02. Featured Systems", stackStart);
  assert.ok(stackStart > 0 && stackEnd > stackStart);
  const stackHtml = indexHtml.slice(stackStart, stackEnd);

  const backendStart = stackHtml.indexOf('<h4 class="stack-card-title">Backend &amp; Database</h4>');
  const frontendStart = stackHtml.indexOf('<h4 class="stack-card-title">Frontend</h4>');
  const aiStart = stackHtml.indexOf('<h4 class="stack-card-title">AI &amp; Automation</h4>');
  const integrationsStart = stackHtml.indexOf('<h4 class="stack-card-title">Integrations &amp; Cloud</h4>');
  assert.ok(backendStart > 0 && frontendStart > backendStart && aiStart > frontendStart && integrationsStart > aiStart);

  const backendCard = stackHtml.slice(backendStart, frontendStart);
  const frontendCard = stackHtml.slice(frontendStart, aiStart);
  const aiCard = stackHtml.slice(aiStart, integrationsStart);
  const integrationsCard = stackHtml.slice(integrationsStart);

  assert.ok(backendCard.includes("openpyxl (2-Way Excel Engine)"));
  assert.ok(frontendCard.includes("Jinja2 Templates"));
  assert.ok(aiCard.includes("VAPI Voice AI"));
  assert.ok(integrationsCard.includes("Composio (Gmail OAuth / Calendar / Meet / Zoom)"));
  assert.ok(integrationsCard.includes("PayPal REST API v2"));

  // 4. Footer API status badge + non-blocking /health check
  const footerStart = indexHtml.indexOf('<footer class="site-footer">');
  const footerEnd = indexHtml.indexOf("</footer>", footerStart);
  assert.ok(footerStart > 0 && footerEnd > footerStart);
  const footerHtml = indexHtml.slice(footerStart, footerEnd);
  assert.ok(footerHtml.includes('id="footer-api-status-badge"'));
  assert.ok(footerHtml.includes('href="/health"'));
  assert.ok(footerHtml.includes('target="_blank"'));
  assert.ok(footerHtml.includes('rel="noopener noreferrer"'));
  assert.ok(footerHtml.includes('id="footer-api-status-text">API Status: Online<'));

  assert.ok(styleCss.includes(".footer-status-badge"));
  assert.ok(styleCss.includes(".footer-status-badge.is-checking"));
  assert.ok(mainJs.includes("function initFooterApiHealthStatus()"));
  assert.ok(mainJs.includes("initFooterApiHealthStatus();"));
  assert.ok(mainJs.includes('fetch("/health"'));
});

test("Section 02 transitions cleanly from SYS-05 directly to Section 03 (redundant SaaS Architecture Backbone strip removed)", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");

  const idxSys05 = indexHtml.indexOf('data-project-id="vapi-voice-booking"');
  const idxSec02End = indexHtml.indexOf("</section>", idxSys05);
  const idxServices = indexHtml.indexOf('id="services"');

  assert.ok(idxSys05 > 0 && idxSec02End > idxSys05 && idxServices > idxSec02End);
  assert.ok(!indexHtml.includes('id="saas-backbone-strip"'));
  assert.ok(!indexHtml.includes("PRODUCTION ENGINE BEHIND SYS-01 – SYS-05"));
  assert.ok(!indexHtml.includes("Built on the GlennBot Automations SaaS Architecture"));
  assert.ok(styleCss.includes(".services-trust-bar"));
});

test("Favicon PNG, 1200x630 OpenGraph/Twitter JPEG banner, and SYS-02 WhatsApp AI Demo Line clarification", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const cvHtml = fs.readFileSync("templates/cv.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // 1. Static image assets exist with valid PNG & JPEG magic headers
  const faviconBuf = fs.readFileSync("static/images/favicon.png");
  assert.equal(faviconBuf[0], 0x89);
  assert.equal(faviconBuf[1], 0x50);
  assert.equal(faviconBuf[2], 0x4e);
  assert.equal(faviconBuf[3], 0x47);

  const ogBuf = fs.readFileSync("static/images/og-cover.jpg");
  assert.equal(ogBuf[0], 0xff);
  assert.equal(ogBuf[1], 0xd8);
  assert.equal(ogBuf[2], 0xff);

  // 2. Favicon and OpenGraph/Twitter tags in both templates/index.html and templates/cv.html
  for (const html of [indexHtml, cvHtml]) {
    assert.ok(html.includes('<link rel="icon" type="image/png" href="/static/images/favicon.png?v=1" />'));
    assert.ok(html.includes('<link rel="shortcut icon" type="image/png" href="/static/images/favicon.png?v=1" />'));
    assert.ok(html.includes('<link rel="apple-touch-icon" href="/static/images/favicon.png?v=1" />'));
    assert.ok(html.includes('<meta property="og:image" content="https://glennardtasico.com/static/images/og-cover.jpg?v=1" />'));
    assert.ok(html.includes('<meta property="og:image:type" content="image/jpeg" />'));
    assert.ok(html.includes('<meta property="og:image:width" content="1200" />'));
    assert.ok(html.includes('<meta property="og:image:height" content="630" />'));
    assert.ok(html.includes('<meta property="og:image:alt" content="GlennBot Automations — Eliminate Manual Work, Scale With Automation" />'));
    assert.ok(html.includes('<meta name="twitter:image" content="https://glennardtasico.com/static/images/og-cover.jpg?v=1" />'));
  }

  // 3. SYS-02 WhatsApp AI Demo Line label & helper note (without altering personal +63 995 260 1753 links)
  assert.ok(indexHtml.includes("GlennBot Automations (+63 995 260 1753) &bull; Automated Chatbot Test"));
  assert.ok(indexHtml.includes('id="gb-wa-demo-notice"'));
  assert.ok(indexHtml.includes("automated AI test chatbot"));
  assert.ok(indexHtml.includes("+63 995 260 1753"));
  assert.ok(mainJs.includes("GlennBot Automations (+63 995 260 1753) • Automated Chatbot Test"));
  assert.ok(!mainJs.includes("+63 917 549 7760"));
  assert.ok(!indexHtml.includes("+63 917 549 7760"));

  // Personal WhatsApp links in Hero & Section 06 remain untouched
  const personalWaMatches = indexHtml.match(/https:\/\/wa\.me\/639952601753/g) || [];
  assert.ok(personalWaMatches.length >= 2);

  // 4. Section 03 copy & trust bar strictly aligned (no Stripe, Slack, or Loom in templates/index.html)
  assert.ok(!/\b(stripe|slack|loom)\b/i.test(indexHtml), "templates/index.html must not mention Stripe, Slack, or Loom");
  assert.ok(indexHtml.includes("PayPal auto-receipts &amp; sheet logging"));
  assert.ok(indexHtml.includes("Direct WhatsApp, Email &amp; Upwork communication"));
  assert.ok(indexHtml.includes("100% ownership of your code, workflows &amp; data"));
  assert.ok(indexHtml.includes("US, UK &amp; AU timezone friendly"));
  assert.ok(indexHtml.includes("Walkthrough video &amp; documentation included"));
});

test("Interactive Send Direct Email modal (#gb-portfolio-email-modal) replaces mailto: links with isolated Google/Microsoft OAuth & browser-only session", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // 1. Pure API config & OAuth URL builders
  assert.equal(PORTFOLIO_EMAIL_SESSION_KEY, "gb_portfolio_visitor_email_session_v1");
  assert.equal(PORTFOLIO_EMAIL_DEFAULT_ORIGIN, "https://app.glennardtasico.com");
  assert.equal(PORTFOLIO_EMAIL_RECIPIENT, "glennardtasico@gmail.com");

  const defaultCfg = resolvePortfolioEmailApiConfig("");
  assert.equal(defaultCfg.apiBase, "https://app.glennardtasico.com/api/public/portfolio-email");
  assert.ok(isAllowedPortfolioEmailOrigin("https://app.glennardtasico.com", defaultCfg.allowedOrigins));
  assert.equal(isAllowedPortfolioEmailOrigin("https://evil.example.com", defaultCfg.allowedOrigins), false);

  const legacyCfg = resolvePortfolioEmailApiConfig("https://glennbotautomations-3wq8.onrender.com");
  assert.equal(legacyCfg.apiBase, "https://app.glennardtasico.com/api/public/portfolio-email");

  const gmailUrl = buildPortfolioEmailOAuthUrl("gmail", "https://glennardtasico.com");
  assert.equal(
    gmailUrl,
    "https://app.glennardtasico.com/api/public/portfolio-email/oauth/redirect?provider=gmail&callback_origin=https%3A%2F%2Fglennardtasico.com"
  );
  const msUrl = buildPortfolioEmailOAuthUrl("microsoft", "https://glennardtasico.com");
  assert.equal(
    msUrl,
    "https://app.glennardtasico.com/api/public/portfolio-email/oauth/redirect?provider=microsoft&callback_origin=https%3A%2F%2Fglennardtasico.com"
  );

  // 2. OAuth postMessage origin validation & session parsing
  const ignoredEvil = parsePortfolioEmailOAuthMessage(
    "https://attacker.test",
    { type: PORTFOLIO_EMAIL_OAUTH_DONE_TYPE, status: "success", session_token: "tok_bad" },
    defaultCfg.allowedOrigins
  );
  assert.equal(ignoredEvil.matched, false);

  const parsedOk = parsePortfolioEmailOAuthMessage(
    "https://app.glennardtasico.com",
    {
      type: PORTFOLIO_EMAIL_OAUTH_DONE_TYPE,
      status: "success",
      session_token: "sess_abc123",
      provider: "microsoft",
      email_address: "client@outlook.com",
      display_name: "Client User",
      expires_at: "2099-01-01T00:00:00Z",
    },
    defaultCfg.allowedOrigins
  );
  assert.equal(parsedOk.matched, true);
  assert.equal(parsedOk.status, "success");
  assert.equal(parsedOk.session?.provider, "microsoft");
  assert.equal(parsedOk.session?.email_address, "client@outlook.com");
  assert.equal(isPortfolioEmailSessionExpired(parsedOk.session, Date.parse("2026-12-04T00:00:00Z")), false);
  assert.equal(
    isPortfolioEmailSessionExpired({ session_token: "old", expires_at: "2020-01-01T00:00:00Z" }, Date.parse("2026-12-04T00:00:00Z")),
    true
  );

  // 3. Audit form prefill & send payload validation
  const prefill = buildPortfolioEmailAuditPrefill({
    fullName: "Maria Santos",
    workEmail: "maria@acme.io",
    projectType: "Quick Workflow Automation",
    message: "Automate PayPal receipts into our Google Sheet daily.",
  });
  assert.equal(prefill.subject, "Automation Inquiry — Quick Workflow Automation");
  assert.ok(prefill.body.includes("Name: Maria Santos"));
  assert.ok(prefill.body.includes("Work Email: maria@acme.io"));
  assert.ok(prefill.body.includes("Project Type: Quick Workflow Automation"));
  assert.ok(prefill.body.includes("Automate PayPal receipts into our Google Sheet daily."));

  const sendPayloadRes = buildPortfolioEmailSendPayload({
    sessionToken: "sess_abc123",
    subject: prefill.subject,
    body: prefill.body,
    senderName: prefill.senderName,
    projectType: prefill.projectType,
    sendCopyToSelf: true,
  });
  assert.equal(sendPayloadRes.valid, true);
  assert.deepEqual(sendPayloadRes.payload, {
    session_token: "sess_abc123",
    subject: "Automation Inquiry — Quick Workflow Automation",
    body: prefill.body,
    sender_name: "Maria Santos",
    project_type: "Quick Workflow Automation",
    send_copy_to_self: true,
  });
  assert.equal(
    formatPortfolioEmailSentMessage("maria@acme.io"),
    "Email sent to glennardtasico@gmail.com from maria@acme.io!"
  );

  // 4. All 3 Email triggers no longer use raw mailto: links
  const heroStart = indexHtml.indexOf('<div class="hero-social-links ');
  const heroEnd = indexHtml.indexOf("</div>", heroStart);
  const heroSocialHtml = indexHtml.slice(heroStart, heroEnd);
  assert.ok(!heroSocialHtml.includes("mailto:"));
  assert.ok(heroSocialHtml.includes('id="hero-email-btn"'));
  assert.ok(heroSocialHtml.includes('data-portfolio-email-trigger="hero"'));

  const contactStart = indexHtml.indexOf('id="contact"');
  const contactEnd = indexHtml.indexOf("</section>", contactStart);
  const contactHtml = indexHtml.slice(contactStart, contactEnd);
  assert.ok(!contactHtml.includes("mailto:"), "Section 06 must not contain raw mailto: links");
  assert.ok(contactHtml.includes('id="contact-dispatch-email"'));
  assert.ok(contactHtml.includes('id="contact-direct-email-btn"'));
  assert.ok(contactHtml.includes('data-portfolio-email-trigger="contact-direct"'));
  assert.ok(contactHtml.includes('<span class="direct-channel-detail">glennardtasico@gmail.com</span>'));

  // 5. Modal markup (#gb-portfolio-email-modal) includes State A, State B, and Confirmation state
  const modalStart = indexHtml.indexOf('id="gb-portfolio-email-modal"');
  assert.ok(modalStart > 0);
  const modalHtml = indexHtml.slice(modalStart, indexHtml.indexOf("<footer", modalStart));
  assert.ok(modalHtml.includes("Send Direct Email to glennardtasico@gmail.com"));
  assert.ok(modalHtml.includes("Browser-Only Session &bull; Private to You"));
  assert.ok(modalHtml.includes("Continue with Google (Gmail)"));
  assert.ok(modalHtml.includes("Continue with Microsoft (Outlook)"));
  assert.ok(modalHtml.includes("Copy glennardtasico@gmail.com"));
  assert.ok(modalHtml.includes('id="gb-pe-disconnect-btn"'));
  assert.ok(modalHtml.includes('value="glennardtasico@gmail.com"'));
  assert.ok(modalHtml.includes('id="gb-pe-copy-self"'));
  assert.ok(modalHtml.includes("Send a copy to my email"));
  assert.ok(modalHtml.includes('id="gb-pe-send-btn"'));

  // 6. Styles & JS endpoints/listeners present
  assert.ok(styleCss.includes(".gb-pe-dialog"));
  assert.ok(styleCss.includes(".gb-pe-oauth-grid"));
  assert.ok(styleCss.includes(".gb-pe-success-card"));
  assert.ok(styleCss.includes(".gb-pe-success-card[hidden]"));
  assert.ok(styleCss.includes(".gb-pe-form[hidden]"));
  assert.ok(styleCss.includes(".gb-pe-prefill-banner[hidden]"));
  assert.ok(styleCss.includes(".gb-pe-spinner[hidden]"));
  assert.ok(mainJs.includes("gb_portfolio_visitor_email_session_v1"));
  assert.ok(mainJs.includes("GLENNBOT_PORTFOLIO_EMAIL_OAUTH_DONE"));
  assert.ok(mainJs.includes("/api/public/portfolio-email"));
  assert.ok(mainJs.includes("/oauth/redirect?provider="));
  assert.ok(mainJs.includes("/status"));
  assert.ok(mainJs.includes("/disconnect"));
  assert.ok(mainJs.includes("/send"));
  assert.ok(mainJs.includes("window.openPortfolioEmailModal = openPortfolioEmailModal;"));
});

test("SYS-03 Batch Email modal supports dual sender options (GlennBot Demo Email vs Visitor Gmail/Outlook OAuth) with fail-closed 401 handling", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  const mainPy = fs.readFileSync("main.py", "utf8");

  // 1. Pure helpers for sender label, status chip, start guard, Step B payload, and completion banner
  assert.equal(SYS03_DEMO_SENDER_EMAIL, "glennard.tasico.va@gmail.com");
  assert.equal(formatSys03VisitorProviderLabel("microsoft"), "Outlook");
  assert.equal(formatSys03VisitorProviderLabel("gmail"), "Gmail");

  const outlookSession = {
    session_token: "tok_outlook_987",
    provider: "microsoft",
    email_address: "client@outlook.com",
  };
  assert.equal(
    formatSys03BatchSenderStatusChip(outlookSession),
    "Sending as: client@outlook.com (Outlook) • Browser-Only Session"
  );
  assert.equal(
    formatSys03BatchSenderStatusChip({
      session_token: "tok_gm",
      provider: "gmail",
      email_address: "client@gmail.com",
    }),
    "Sending as: client@gmail.com (Gmail) • Browser-Only Session"
  );

  // Start button guard: Option A works immediately without login; Option B requires valid session
  assert.equal(
    canStartSys03BatchSend({ contactsCount: 2, senderMode: "demo", visitorSession: null, inFlight: false }).allowed,
    true
  );
  assert.equal(
    canStartSys03BatchSend({ contactsCount: 2, senderMode: "visitor_oauth", visitorSession: null, inFlight: false }).allowed,
    false
  );
  assert.equal(
    canStartSys03BatchSend({ contactsCount: 2, senderMode: "visitor_oauth", visitorSession: outlookSession, inFlight: false }).allowed,
    true
  );
  assert.equal(
    canStartSys03BatchSend({ contactsCount: 2, senderMode: "demo", visitorSession: null, inFlight: true }).allowed,
    false
  );

  // Step B payload builder: Option A omits visitor_session_token; Option B includes it + sender_mode
  const demoStepB = buildSys03BatchStepBPayload({
    batchRowKey: "portfolio_row_s1_0_a@b.com",
    to: "a@b.com",
    subject: "Hello",
    body: "Body text",
    row: { A: "Done", B: "Alex", F: "a@b.com", H: "Body text", I: "portfolio_row_s1_0_a@b.com" },
    senderMode: "demo",
    visitorSessionToken: "",
  });
  assert.equal(demoStepB.actionMode, "send_and_mark_done");
  assert.equal("visitor_session_token" in demoStepB, false);
  assert.equal("sender_mode" in demoStepB, false);

  const visitorStepB = buildSys03BatchStepBPayload({
    batchRowKey: "portfolio_row_s1_0_a@b.com",
    to: "a@b.com",
    subject: "Hello",
    body: "Body text",
    row: { A: "Done", B: "Alex", F: "a@b.com", H: "Body text", I: "portfolio_row_s1_0_a@b.com" },
    senderMode: "visitor_oauth",
    visitorSessionToken: "tok_outlook_987",
  });
  assert.equal(visitorStepB.sender_mode, "visitor_oauth");
  assert.equal(visitorStepB.visitor_session_token, "tok_outlook_987");

  // Completion banners clearly indicate exact sender account used
  const demoBanner = formatSys03BatchCompletionBanner({ count: 3, senderMode: "demo", session: null });
  assert.ok(demoBanner.includes("dispatched from glennard.tasico.va@gmail.com"));
  const visitorBanner = formatSys03BatchCompletionBanner({
    count: 3,
    senderMode: "visitor_oauth",
    session: outlookSession,
  });
  assert.ok(visitorBanner.includes("from your connected Outlook account (client@outlook.com)"));

  // 2. HTML markup inside #gb-sys03-batch-email-modal
  const batchModalStart = indexHtml.indexOf('id="gb-sys03-batch-email-modal"');
  const batchModalEnd = indexHtml.indexOf("<footer", batchModalStart);
  assert.ok(batchModalStart > 0 && batchModalEnd > batchModalStart);
  const batchModalHtml = indexHtml.slice(batchModalStart, batchModalEnd);
  assert.ok(batchModalHtml.includes('id="gb-sys03-sender-panel"'));
  assert.ok(batchModalHtml.includes('id="gb-sys03-sender-demo"'));
  assert.ok(batchModalHtml.includes('id="gb-sys03-sender-visitor"'));
  assert.ok(batchModalHtml.includes("Use GlennBot Demo Email (glennard.tasico.va@gmail.com)"));
  assert.ok(batchModalHtml.includes("Send From My Own Email (Google Gmail / Microsoft Outlook)"));
  assert.ok(batchModalHtml.includes('id="gb-sys03-connect-google-btn"'));
  assert.ok(batchModalHtml.includes('id="gb-sys03-connect-microsoft-btn"'));
  assert.ok(batchModalHtml.includes('id="gb-sys03-visitor-status-chip-text"'));
  assert.ok(batchModalHtml.includes('id="gb-sys03-visitor-disconnect-btn"'));
  assert.ok(batchModalHtml.indexOf('id="gb-sys03-sender-panel"') < batchModalHtml.indexOf('id="gb-sys03-start-batch-send-btn"'));

  // 3. CSS & Frontend JS wiring
  assert.ok(styleCss.includes(".gb-sys03-sender-panel"));
  assert.ok(styleCss.includes(".gb-sys03-status-chip"));
  assert.ok(styleCss.includes(".gb-sys03-visitor-disconnected[hidden]"));
  assert.ok(styleCss.includes(".gb-sys03-visitor-connected[hidden]"));
  assert.ok(mainJs.includes("function initSys03SenderAccountSelector()"));
  assert.ok(mainJs.includes("initSys03SenderAccountSelector();"));
  assert.ok(mainJs.includes('stepBPayload.sender_mode = "visitor_oauth"'));
  assert.ok(mainJs.includes("stepBPayload.visitor_session_token = visitorSession.session_token"));
  assert.ok(mainJs.includes("clearSys03VisitorEmailSession();"));
  assert.ok(mainJs.includes("gb:portfolio-email-session-changed"));

  // 4. Backend /api/glennbot/sys03/batch-step forwards Option B fields via pure email.batch event and fails closed on 401
  assert.ok(mainPy.includes("def _resolve_glennbot_portfolio_email_api_base()"));
  assert.ok(mainPy.includes("async def _trigger_glennbot_email_batch_event("));
  assert.ok(mainPy.includes('"senderMode": effective_sender_mode'));
  assert.ok(mainPy.includes('"visitorSessionToken": token_to_send'));
  assert.ok(mainPy.includes('"visitor_session_token": token_to_send'));
  assert.ok(mainPy.includes('"code": "visitor_session_expired"'));
  assert.ok(mainPy.includes("status_code=401"));
});

test("Upwork-Safe Mode (/?mode=upwork and /upwork) omits off-platform contact info server-side while keeping / unchanged", async () => {
  const fs = await import("node:fs");
  const mainPy = fs.readFileSync("main.py", "utf8");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // 1. Backend routes & template context
  assert.ok(mainPy.includes("def _render_portfolio_index(request: Request, upwork_mode: bool = False):"));
  assert.ok(mainPy.includes('request.query_params.get("mode", "").strip().lower() == "upwork"'));
  assert.ok(mainPy.includes('@app.api_route("/upwork", methods=["GET", "HEAD"], response_class=HTMLResponse)'));
  assert.ok(mainPy.includes('"upwork_mode": bool(upwork_mode)'));

  // 2. Template exposes window.__UPWORK_MODE__ and contains Upwork-Only CTA Card & Upwork copy
  assert.ok(indexHtml.includes("window.__UPWORK_MODE__ = {{ 'true' if upwork_mode else 'false' }};"));
  assert.ok(indexHtml.includes("Hire Me on Upwork"));
  assert.ok(indexHtml.includes('id="upwork-only-cta-card"'));
  assert.ok(indexHtml.includes("Message or Invite Me on Upwork"));
  assert.ok(indexHtml.includes("Direct Upwork Messages &amp; scheduled calls"));
  assert.ok(indexHtml.includes("For hiring inquiries, please message me directly on"));

  // 3. CSS & JS guard
  assert.ok(styleCss.includes(".upwork-only-cta-card"));
  assert.ok(styleCss.includes(".btn-upwork-primary-cta"));
  assert.ok(mainJs.includes("if (window.__UPWORK_MODE__ === true) return;"));
});

test("SYS-01 upload reliability: 120s schedule proxy timeout, 504 on failed non-GET proxy calls, and Close Window upload guard", async () => {
  const fs = await import("node:fs");
  const mainPy = fs.readFileSync("main.py", "utf8");

  // 1. 120s timeout for /api/schedule and /api/schedule/*
  assert.ok(mainPy.includes('elif clean_path == "schedule" or clean_path.startswith("schedule/"):'));
  assert.ok(mainPy.includes("req_timeout = 120.0"));

  // 2. Non-GET proxy failures return HTTP 504 instead of fake 200 success
  assert.ok(mainPy.includes("except Exception as exc:"));
  assert.ok(mainPy.includes('if method_upper in ("POST", "PUT", "PATCH", "DELETE"):'));
  assert.ok(mainPy.includes('f"Upstream GlennBot request failed or timed out: {exc}"'));
  assert.ok(mainPy.includes("status_code=504"));

  // 3. Close Window button guard during active local uploads in /glennbot-popout
  assert.ok(mainPy.includes("function _installPopoutCloseUploadGuard()"));
  assert.ok(mainPy.includes("typeof window.hasActiveLocalUploads==='function'"));
  assert.ok(
    mainPy.includes(
      "Local media upload is still in progress \\\\u2014 please wait until the progress bar reaches 100% before closing this window."
    )
  );
  assert.ok(mainPy.includes("gb-upload-close-guard-toast"));
});

test("SYS-03 pure JSON-driven email.batch architecture removes hardcoded spreadsheet/email bypasses and enforces HTTP 409 on paused/deleted workflows", async () => {
  const fs = await import("node:fs");
  const mainPy = fs.readFileSync("main.py", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");

  // 1. Removed hardcoded SYS-03 direct bypass helpers
  assert.ok(!mainPy.includes("async def _sync_glennbot_compose_spreadsheet("));
  assert.ok(!mainPy.includes("async def _dispatch_glennbot_single_email("));
  assert.ok(!mainPy.includes("async def _dispatch_visitor_oauth_batch_email("));

  // Extract SYS-03 backend region from _trigger_glennbot_email_batch_event through end of glennbot_sys03_batch_step
  const sys03Start = mainPy.indexOf("async def _trigger_glennbot_email_batch_event(");
  const sys03End = mainPy.indexOf("async def glennbot_api_catchall_proxy(", sys03Start);
  assert.ok(sys03Start > 0 && sys03End > sys03Start, "SYS-03 backend block should exist before catchall proxy");
  const sys03Region = mainPy.slice(sys03Start, sys03End);

  // Zero direct calls to spreadsheet append or email send endpoints inside SYS-03 routes
  assert.ok(!sys03Region.includes("/spreadsheets/append-row"), "SYS-03 routes must not call /spreadsheets/append-row directly");
  assert.ok(!sys03Region.includes("/api/email/send"), "SYS-03 routes must not call /api/email/send directly");
  assert.ok(!sys03Region.includes("/batch-send"), "SYS-03 routes must not call /batch-send directly");

  // 2. Pure email.batch event dispatch to /api/automations/workflows/execute with 401/403 retry and strict 409 inactive handling
  assert.ok(sys03Region.includes('f"{GLENNBOT_BASE_URL}/api/automations/workflows/execute"'));
  assert.ok(sys03Region.includes('"event_type": "email.batch"'));
  assert.ok(sys03Region.includes('"live_execution": True'));
  assert.ok(sys03Region.includes('"is_test_run": False'));
  assert.ok(sys03Region.includes("force_refresh=True"));
  assert.ok(sys03Region.includes('if gb_status in ("paused", "inactive") or ('));
  assert.ok(sys03Region.includes("skipped_canvas_paused and not dispatched_to_n8n"));
  assert.ok(sys03Region.includes('"code": "automation_inactive"'));
  assert.ok(sys03Region.includes("status_code=409"));
  assert.ok(sys03Region.includes('"actionMode": "save_custom_message"'));
  assert.ok(sys03Region.includes('"actionMode": "queue_batch_waiting"'));
  assert.ok(sys03Region.includes('"batch_payloads": batch_payloads'));

  // 3. Frontend handles 409 / automation_inactive cleanly in saveSys03CustomMessage & startSys03BatchEmailSend
  const saveFnStart = mainJs.indexOf("async function saveSys03CustomMessage()");
  const saveFnEnd = mainJs.indexOf("window.saveSys03CustomMessage = saveSys03CustomMessage;", saveFnStart);
  assert.ok(saveFnStart > 0 && saveFnEnd > saveFnStart);
  const saveFnBody = mainJs.slice(saveFnStart, saveFnEnd);
  assert.ok(saveFnBody.includes('saveData.status === "inactive"'));
  assert.ok(saveFnBody.includes('saveData.status === "paused"'));
  assert.ok(saveFnBody.includes('saveData.code === "automation_inactive"'));

  const batchFnStart = mainJs.indexOf("async function startSys03BatchEmailSend()");
  const batchFnEnd = mainJs.indexOf("window.startSys03BatchEmailSend = startSys03BatchEmailSend;", batchFnStart);
  assert.ok(batchFnStart > 0 && batchFnEnd > batchFnStart);
  const batchFnBody = mainJs.slice(batchFnStart, batchFnEnd);
  assert.ok(batchFnBody.includes("const isAutomationInactive = (resp, data) =>"));
  assert.ok(batchFnBody.includes("isAutomationInactive(phase1Resp, phase1Data)"));
  assert.ok(batchFnBody.includes("isAutomationInactive(stepAResp, stepAData)"));
  assert.ok(batchFnBody.includes("isAutomationInactive(stepBResp, stepBData)"));
  assert.ok(batchFnBody.includes('queuedContacts[i].batch_status = "Waiting"'));

  // 4. Cache-buster bumped
  assert.ok(indexHtml.includes('/static/js/main.js?v=114'));
});

test("SYS-02 WhatsApp DM migrated completely to live connected GlennBot Automations (+63 995 260 1753 / wa.me/639952601753 / account_id 6b2217a2f209312492278d5b)", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  const utilsJs = fs.readFileSync("static/js/glennbot_popup_utils.mjs", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainPy = fs.readFileSync("main.py", "utf8");

  // Zero remaining references to old disconnected WhatsApp numbers or old wa.me link in frontend UI/CSS/JS
  for (const [label, src] of [
    ["templates/index.html", indexHtml],
    ["static/js/main.js", mainJs],
    ["static/css/style.css", styleCss],
  ]) {
    assert.ok(!src.includes("555 320 3003"), `${label} must not contain old 555 320 3003`);
    assert.ok(!src.includes("5553203003"), `${label} must not contain old 5553203003`);
    assert.ok(!src.includes("+63 917 549 7760"), `${label} must not contain old +63 917 549 7760`);
    assert.ok(!src.includes("639175497760"), `${label} must not contain old wa.me/639175497760`);
    assert.ok(!src.includes("6af6210fb722435238788b8f"), `${label} must not hardcode stale WhatsApp account_id`);
  }
  assert.ok(!utilsJs.includes("555 320 3003"));
  assert.ok(!utilsJs.includes("5553203003"));

  // New live WhatsApp details present across UI, JS, CSS, and backend
  assert.ok(indexHtml.includes('<span id="gb-wa-phone-display" class="gb-wa-phone-number">+63 995 260 1753</span>'));
  assert.ok(indexHtml.includes('<h3 id="gb-wa-direct-title" class="gb-wa-direct-name">GlennBot Automations</h3>'));
  assert.ok(indexHtml.includes("Open AI Demo in WhatsApp App / Web (+63 995 260 1753)"));
  assert.ok(mainJs.includes('accountId: "6b2217a2f209312492278d5b"'));
  assert.ok(mainJs.includes('whatsapp: "https://wa.me/639952601753"'));
  assert.ok(mainJs.includes('const phoneText = "+63 995 260 1753";'));
  assert.ok(mainJs.includes('account_id: cfg.accountId || (cfg.key === "whatsapp" ? "6b2217a2f209312492278d5b" : "")'));
  assert.ok(styleCss.includes("(GlennBot Automations • +63 995 260 1753)"));
  assert.ok(mainPy.includes('_WHATSAPP_LIVE_ACCOUNT_ID = "6b2217a2f209312492278d5b"'));
  assert.ok(mainPy.includes('_WHATSAPP_LIVE_ACCOUNT_NAME = "GlennBot Automations (+63 995 260 1753)"'));
  assert.ok(mainPy.includes('_WHATSAPP_LIVE_PHONE = "+63 995 260 1753"'));

  // Pure payload helper uses live 6b2217a2f209312492278d5b and remaps legacy disconnected IDs
  const waPayload = buildPortfolioLiveDmPayload(
    "wa_live_dm_test_1",
    "Hello WhatsApp AI",
    "Alex",
    "",
    "whatsapp"
  );
  assert.equal(waPayload.platform, "whatsapp");
  assert.equal(waPayload.account_id, "6b2217a2f209312492278d5b");
  assert.equal(waPayload.account_name, "GlennBot Automations (+63 995 260 1753)");

  const staleWaPayload = buildPortfolioLiveDmPayload(
    "wa_live_dm_test_2",
    "Hello WhatsApp AI",
    "Alex",
    "6af6210fb722435238788b8f",
    "whatsapp"
  );
  assert.equal(staleWaPayload.account_id, "6b2217a2f209312492278d5b");

  // Personal WhatsApp mobile contact (+63 995 260 1753 / wa.me/639952601753) remains untouched
  assert.ok(indexHtml.includes("https://wa.me/639952601753"));
  assert.ok(indexHtml.includes("+63 995 260 1753"));
});

test("Portfolio fully migrated off Supabase & Cloudinary to Self-Hosted PostgreSQL + pgvector (Hetzner Cloud), Hybrid RAG, and GDrive Vault & Zernio Media Cloud", async () => {
  const fs = await import("node:fs");
  const files: Array<[string, string]> = [
    ["templates/index.html", fs.readFileSync("templates/index.html", "utf8")],
    ["templates/cv.html", fs.readFileSync("templates/cv.html", "utf8")],
    ["main.py", fs.readFileSync("main.py", "utf8")],
    ["static/js/main.js", fs.readFileSync("static/js/main.js", "utf8")],
    ["static/js/glennbot_popup_utils.mjs", fs.readFileSync("static/js/glennbot_popup_utils.mjs", "utf8")],
    ["metadata.json", fs.readFileSync("metadata.json", "utf8")],
  ];

  // 1. Zero stray mentions of Supabase or Cloudinary anywhere in production codebase
  for (const [label, src] of files) {
    assert.ok(!/supabase/i.test(src), `${label} must not contain any mention of Supabase`);
    assert.ok(!/cloudinary/i.test(src), `${label} must not contain any mention of Cloudinary`);
  }

  const indexHtml = files[0][1];
  const cvHtml = files[1][1];
  const mainPy = files[2][1];

  // 2. All 3 new production stack pillars present in index.html & cv.html
  assert.ok(indexHtml.includes("Self-Hosted PostgreSQL + pgvector (HNSW Semantic Search)"));
  assert.ok(indexHtml.includes("Hybrid RAG (pgvector cosine + keyword)"));
  assert.ok(indexHtml.includes("Hybrid RAG retrieval (pgvector cosine embeddings + keyword scoring)"));
  assert.ok(indexHtml.includes("Google Drive API v3 (Media Vault)"));
  assert.ok(indexHtml.includes("Zernio Social APIs &amp; Media Cloud"));
  assert.ok(indexHtml.includes("Hetzner Cloud (Self-Hosted)"));

  assert.ok(cvHtml.includes("Self-Hosted PostgreSQL + pgvector (HNSW Semantic Search) on Hetzner Cloud"));
  assert.ok(cvHtml.includes("Hybrid RAG (pgvector cosine embeddings + keyword scoring)"));
  assert.ok(cvHtml.includes("Google Drive API v3 (Media Vault)"));
  assert.ok(cvHtml.includes("Zernio Media Cloud"));

  assert.ok(mainPy.includes("Self-Hosted PostgreSQL + pgvector (HNSW) on Hetzner Cloud"));
  assert.ok(mainPy.includes("Unified Google Drive API v3 (Media Vault) & Zernio Media Cloud Asset Manager"));

  // 3. Existing core technologies remain intact
  for (const tech of [
    "Python",
    "FastAPI",
    "SQLAlchemy",
    "APScheduler",
    "n8n",
    "Custom REST APIs",
    "Composio (Gmail OAuth / Calendar / Meet / Zoom)",
    "TextBee SMS Gateway",
    "PayPal REST API v2",
    "JavaScript (ES6+)",
    "HTML5",
    "Tailwind CSS",
    "Jinja2 Templates",
    "openpyxl (2-Way Excel Engine)",
  ]) {
    assert.ok(indexHtml.includes(tech), `templates/index.html must retain ${tech}`);
  }
});

test("SYS-02 AI Voice Receptionist: pure helpers, server-side proxy routes, HTML modal, and client wiring", async () => {
  // 1. Voice list & workflow viewer URL
  assert.deepEqual([...VOICE_AGENT_AVAILABLE_VOICES], ["Kore", "Puck", "Charon", "Fenrir", "Zephyr"]);
  assert.equal(
    VOICE_WORKFLOW_VIEWER_URL,
    "https://app.glennardtasico.com/api/automations/workflow-viewer?slot=voice"
  );
  assert.equal(VOICE_MAX_HISTORY_TURNS, 6);

  // 2. Orchestrator status badge formatting
  assert.deepEqual(formatVoiceOrchestratorBadge({ active_orchestrator: "automations_modal" }), {
    key: "automations_modal",
    label: "Automations Modal",
    isActive: true,
    tone: "emerald",
  });
  assert.deepEqual(formatVoiceOrchestratorBadge({ active_orchestrator: "n8n" }), {
    key: "n8n",
    label: "n8n",
    isActive: true,
    tone: "cyan",
  });
  assert.deepEqual(formatVoiceOrchestratorBadge({ active_orchestrator: "none" }), {
    key: "none",
    label: "Workflow Paused",
    isActive: false,
    tone: "amber",
  });

  // 3. History trimming to last 6 turns (12 entries) & payload builder defaults
  let hist: Array<{ role: string; text: string }> = [];
  for (let i = 1; i <= 8; i++) {
    hist = appendVoiceHistoryTurn(hist, `Caller turn ${i}`, `AI reply ${i}`);
  }
  assert.equal(hist.length, 12);
  assert.equal(hist[0].text, "Caller turn 3");
  assert.equal(hist[11].text, "AI reply 8");

  const turnPayload = buildVoiceTurnPayload({
    transcript: "Can I book a discovery call?",
    sessionId: "voice_sess_123",
    callerName: "",
    voiceName: "InvalidVoice",
    history: hist,
    enableTts: true,
  });
  assert.equal(turnPayload.caller_name, "Portfolio Visitor");
  assert.equal(turnPayload.voice_name, "Kore");
  assert.equal(turnPayload.session_id, "voice_sess_123");
  assert.equal(turnPayload.transcript, "Can I book a discovery call?");
  assert.equal(turnPayload.enable_tts, true);
  assert.equal(turnPayload.history.length, 12);

  // 4. Safe audio data URL validation
  assert.equal(buildSafeAudioDataUrl("UklGRiQAAABXQVZF", "audio/wav"), "data:audio/wav;base64,UklGRiQAAABXQVZF");
  assert.equal(buildSafeAudioDataUrl("not!valid@base64", "audio/wav"), null);
  assert.equal(buildSafeAudioDataUrl("UklGRg==", "text/html"), "data:audio/wav;base64,UklGRg==");

  // 5. Response parser: 200 with WAV + booking + RAG, 200 browser_fallback, and 503 workflow_inactive
  const parsedBooking = parseVoiceTurnResponse(200, {
    caller_transcript: "I'd like to book a call",
    reply_text: "I'd love to schedule your discovery call!",
    audio_base64: "UklGRiQAAABXQVZF",
    audio_mime_type: "audio/wav",
    wants_booking: true,
    rag_sources: ["Discovery Call Booking", "Rates & Packages"],
    active_orchestrator: "automations_modal",
  });
  assert.equal(parsedBooking.ok, true);
  assert.equal(parsedBooking.isWorkflowPaused, false);
  assert.equal(parsedBooking.wantsBooking, true);
  assert.equal(parsedBooking.ttsMode, "audio");
  assert.equal(parsedBooking.audioDataUrl, "data:audio/wav;base64,UklGRiQAAABXQVZF");
  assert.deepEqual(parsedBooking.ragSources, ["Discovery Call Booking", "Rates & Packages"]);

  const parsedFallback = parseVoiceTurnResponse(200, {
    reply_text: "Hello from browser fallback TTS",
    audio_base64: null,
    wants_booking: false,
  });
  assert.equal(parsedFallback.ok, true);
  assert.equal(parsedFallback.ttsMode, "browser_fallback");
  assert.equal(parsedFallback.audioDataUrl, null);

  const parsedPaused = parseVoiceTurnResponse(503, {
    error: "workflow_inactive",
    message: "Voice workflow is currently paused.",
  });
  assert.equal(parsedPaused.ok, false);
  assert.equal(parsedPaused.isWorkflowPaused, true);
  assert.equal(parsedPaused.errorMessage, "Voice workflow is currently paused.");

  // 6. Verify backend routes, HTML modal, and client JS wiring
  const fs = await import("node:fs");
  const mainPy = fs.readFileSync("main.py", "utf8");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  assert.ok(mainPy.includes('@app.get("/api/demo/voice-status")'));
  assert.ok(mainPy.includes('@app.post("/api/demo/voice-turn")'));
  assert.ok(mainPy.includes('call_glennbot_api("GET", "/voice/status"'));
  assert.ok(mainPy.includes('"/voice/turn"'));
  assert.ok(mainPy.includes("timeout=65.0"));
  assert.ok(mainPy.includes("if status_code == 503:"));

  assert.ok(indexHtml.includes('id="gb-project2-voice-agent-btn"'));
  assert.ok(indexHtml.includes('class="btn-sys01-popout btn-live-launcher btn-sys02-voice"'));
  assert.ok(indexHtml.includes("🎙️ Talk to AI Voice Agent"));
  assert.ok(indexHtml.includes('id="gb-sys02-voice-modal"'));
  assert.ok(
    indexHtml.includes("https://app.glennardtasico.com/api/automations/workflow-viewer?slot=voice")
  );
  assert.ok(indexHtml.includes('id="gb-voice-orchestrator-badge"'));
  assert.ok(indexHtml.includes('id="gb-voice-caller-name"'));
  assert.ok(indexHtml.includes('id="gb-voice-select"'));
  assert.ok(indexHtml.includes('id="gb-voice-mic-btn"'));
  assert.ok(indexHtml.includes('id="gb-voice-text-input"'));
  assert.ok(indexHtml.includes('id="gb-voice-paused-notice"'));
  assert.ok(indexHtml.includes('id="gb-voice-reset-btn"'));

  assert.ok(mainJs.includes("function initSys02VoiceAgentModal()"));
  assert.ok(mainJs.includes("window.openSys02VoiceAgentModal = openSys02VoiceAgentModal;"));
  assert.ok(mainJs.includes('"/api/demo/voice-status"'));
  assert.ok(mainJs.includes('"/api/demo/voice-turn"'));
  assert.ok(mainJs.includes("📅 Book Discovery Call Now"));
  assert.ok(mainJs.includes('openGlennBotLivePopup("calendar")'));
  assert.ok(mainJs.includes("window.speechSynthesis"));
});

test("SYS-02 4-channel showcase content: Webcard, Dark/Light banners, Case Study, 4 Portable Workflows, and API Specifications", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainPy = fs.readFileSync("main.py", "utf8");

  // 1. Webcard title & 4-channel copy
  assert.ok(indexHtml.includes("Omnichannel AI Auto-Responder &amp; Gemini Voice Q&amp;A"));
  assert.ok(indexHtml.includes("4 Live AI Channels"));
  assert.ok(indexHtml.includes("sys-02-banner.webp?v=86"));
  assert.ok(indexHtml.includes("sys-02-banner-light.webp?v=86"));

  // 2. All 4 read-only live workflow viewer links & exact JSON workflow filenames
  for (const slot of ["dm", "email", "post", "voice"]) {
    assert.ok(
      mainJs.includes(`https://app.glennardtasico.com/api/automations/workflow-viewer?slot=${slot}`),
      `Missing workflow viewer link for slot=${slot}`
    );
  }
  assert.ok(mainJs.includes("Portfolio_SYS02_Auto_Reply_DM_Workflow.json"));
  assert.ok(mainJs.includes("Portfolio_SYS02_Auto_Reply_Email_Workflow.json"));
  assert.ok(mainJs.includes("Portfolio_SYS02_Auto_Reply_Post_Workflow.json"));
  assert.ok(mainJs.includes("Portfolio_SYS02_Auto_Reply_Voice_Call_Workflow.json"));
  assert.ok(mainJs.includes("glennbot-automations-voice-call-ai-agent"));
  assert.ok(mainJs.includes("503 workflow_inactive"));

  // 3. API Endpoints & Technical Specifications table includes all voice & proxy endpoints
  for (const endpoint of [
    "/api/v1/voice/status",
    "/api/v1/voice/turn",
    "/api/v1/voice/transcribe",
    "/api/v1/voice/synthesize",
    "/api/demo/voice-status",
    "/api/demo/voice-turn",
  ]) {
    assert.ok(mainJs.includes(endpoint), `Missing API spec endpoint ${endpoint}`);
  }

  // 4. Case Study Highlights, Workflows grid, and Specs table rendered with Dark & Light theme CSS
  assert.ok(mainJs.includes("modal-highlights-section"));
  assert.ok(mainJs.includes("modal-workflows-section"));
  assert.ok(mainJs.includes("modal-specs-table"));
  assert.ok(styleCss.includes('[data-theme="light"] .modal-workflow-card'));
  assert.ok(styleCss.includes('[data-theme="light"] .modal-specs-table'));

  // 5. No stale /api/v1/automations/workflow-viewer on SYS-02 slots or 3 Live Channels in SYS-02
  for (const sys02Slot of ["post", "dm", "email", "voice"]) {
    assert.ok(!indexHtml.includes(`/api/v1/automations/workflow-viewer?slot=${sys02Slot}`));
    assert.ok(!mainJs.includes(`/api/v1/automations/workflow-viewer?slot=${sys02Slot}`));
  }
  assert.ok(!mainJs.includes("3 Live Channels"));

  // 6. Backend /api/demo/inbox-triage supports the 4th voice_call channel
  assert.ok(mainPy.includes('channel_key = "voice_call"'));
  assert.ok(mainPy.includes("Portfolio_SYS02_Auto_Reply_Voice_Call_Workflow.json"));
});

test("SYS-02 hover bubble menu uses continuous zero-gap hover bridge, active z-50 trigger elevation, and prevents sibling hover stealing", async () => {
  // 1. Pure geometry check: flush +2px overlap into trigger top with 12px internal bottom bridge
  const voiceRect = { left: 540, top: 700, width: 130, height: 44 };
  const pos = computeWorkflowBubblePosition(voiceRect, 268, 1440);
  assert.equal(pos.top, 700 + WORKFLOW_BUBBLE_TRIGGER_OVERLAP_PX);
  assert.equal(pos.bridgePaddingBottomPx, WORKFLOW_BUBBLE_BRIDGE_PADDING_PX);
  assert.equal(WORKFLOW_BUBBLE_BRIDGE_PADDING_PX, 12);
  assert.equal(WORKFLOW_BUBBLE_HIDE_DELAY_MS, 180);
  // Zero dead gap: outer wrapper bottom edge (pos.top) >= trigger top edge (voiceRect.top)
  assert.ok(pos.top >= voiceRect.top);
  assert.equal(pos.left, 605);
  assert.equal(pos.arrowOffsetPx, 134);

  // 2. Clamping near right viewport edge preserves arrow alignment inside bubble width
  const edgePos = computeWorkflowBubblePosition(
    { left: 1320, top: 680, width: 110, height: 44 },
    268,
    1440
  );
  assert.ok(edgePos.left <= 1440 - 134 - 12);
  assert.ok(edgePos.arrowOffsetPx >= 18 && edgePos.arrowOffsetPx <= 268 - 18);

  // 3. State guard: blocks sibling ("dm") from stealing hover while pointer is inside Voice bubble/bridge
  assert.equal(
    shouldSwitchWorkflowBubbleOnHover(
      { activeMenuKey: "voice:gb-project2-voice-agent-btn", isPointerInsideBubble: true },
      "dm:gb-project2-send-dm-btn"
    ),
    false
  );
  assert.equal(
    shouldSwitchWorkflowBubbleOnHover(
      { activeMenuKey: "email:gb-project2-send-email-btn", isPointerInsideBubble: true },
      "post:Auto Reply to Post (GlennBot Automations)"
    ),
    false
  );
  // Allows keeping active bubble open and allows switching cleanly once pointer leaves bubble
  assert.equal(
    shouldSwitchWorkflowBubbleOnHover(
      { activeMenuKey: "voice:gb-project2-voice-agent-btn", isPointerInsideBubble: true },
      "voice:gb-project2-voice-agent-btn"
    ),
    true
  );
  assert.equal(
    shouldSwitchWorkflowBubbleOnHover(
      { activeMenuKey: "voice:gb-project2-voice-agent-btn", isPointerInsideBubble: false },
      "email:gb-project2-send-email-btn"
    ),
    true
  );

  // 4. Verify DOM/CSS/JS hover-bridge & z-index layering contracts in templates/index.html & static/js/main.js
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  assert.ok(indexHtml.includes("button[data-workflow-slot] {"));
  assert.ok(indexHtml.includes("button[data-workflow-slot].is-workflow-bubble-active {"));
  assert.ok(indexHtml.includes("z-index: 50 !important;"));
  assert.ok(indexHtml.includes("padding: 0 0 12px 0;"));
  assert.ok(indexHtml.includes('<div class="gb-workflow-bubble-card">'));
  assert.ok(indexHtml.includes(".gb-workflow-bubble-card::after {"));
  assert.ok(indexHtml.includes('[data-theme="light"] .gb-workflow-bubble-card {'));
  assert.ok(indexHtml.includes('[data-theme="light"] .gb-workflow-bubble-card::after {'));
  assert.ok(mainJs.includes("isPointerInsideBubble"));
  assert.ok(mainJs.includes("activeMenuKey"));
  assert.ok(mainJs.includes("setActiveWorkflowTriggerHighlight"));
  assert.ok(mainJs.includes("WORKFLOW_BUBBLE_TRIGGER_OVERLAP_PX"));
  assert.ok(mainJs.includes("WORKFLOW_BUBBLE_HIDE_DELAY_MS = 180"));
});

test("SYS-02 AI Voice Modal auto-language SpeechSynthesis fallback, Detected Language badge, Free-Tier TTS quota warning, and proxy pass-through", async () => {
  // 1. Best browser voice matching for fil-PH (prioritizes fil/tl lang or Filipino/Tagalog name)
  const voicesWithFil = [
    { name: "Google US English", lang: "en-US" },
    { name: "Microsoft Angelo Online (Natural) - Filipino (Philippines)", lang: "fil-PH" },
    { name: "Google español", lang: "es-ES" },
  ];
  assert.equal(
    selectBestSpeechSynthesisVoice(voicesWithFil, "fil-PH")?.lang,
    "fil-PH"
  );

  const voicesWithTl = [
    { name: "Google US English", lang: "en-US" },
    { name: "Tagalog Voice", lang: "tl-PH" },
  ];
  assert.equal(
    selectBestSpeechSynthesisVoice(voicesWithTl, "fil-PH")?.lang,
    "tl-PH"
  );

  const voicesWithFilNameOnly = [
    { name: "Google US English", lang: "en-US" },
    { name: "Filipino Natural Voice", lang: "en-PH" },
  ];
  assert.equal(
    selectBestSpeechSynthesisVoice(voicesWithFilNameOnly, "fil-PH")?.name,
    "Filipino Natural Voice"
  );

  // Clean null fallback when OS has no Filipino voice installed
  assert.equal(
    selectBestSpeechSynthesisVoice([{ name: "Google US English", lang: "en-US" }], "fil-PH"),
    null
  );

  // Standard BCP-47 locale match
  assert.equal(
    selectBestSpeechSynthesisVoice(voicesWithFil, "en-US")?.lang,
    "en-US"
  );

  // 2. Detected Language badge formatting
  assert.equal(
    formatVoiceDetectedLanguageBadge("Tagalog / Taglish", "fil-PH"),
    "Tagalog / Taglish (fil-PH)"
  );
  assert.equal(
    formatVoiceDetectedLanguageBadge("", "fil-PH"),
    "Tagalog / Taglish (fil-PH)"
  );
  assert.equal(
    formatVoiceDetectedLanguageBadge("English", "en-US"),
    "English (en-US)"
  );
  assert.equal(formatVoiceDetectedLanguageBadge("", ""), "Auto-Detect Language");

  // 3. Engine status & quota warning resolver: Gemini Neural Audio vs Free-Tier Quota Exhausted
  const geminiPlayed = resolveVoiceEngineStatus({
    audio_base64: "UklGRiQAAABXQVZF",
    speech_lang: "en-US",
    detected_language: "English",
    tts_provider: "gemini",
    tts_quota_exhausted: false,
  });
  assert.equal(geminiPlayed.engineBadgeTone, "emerald");
  assert.equal(geminiPlayed.engineBadgeLabel, "✨ Gemini Neural Voice");
  assert.equal(geminiPlayed.showQuotaBanner, false);
  assert.equal(geminiPlayed.languageBadgeLabel, "English (en-US)");

  const quotaExhaustedTurn = resolveVoiceEngineStatus({
    audio_base64: null,
    speech_lang: "fil-PH",
    detected_language: "Tagalog / Taglish",
    tts_provider: "browser_fallback",
    tts_quota_exhausted: true,
    tts_fallback_reason: "quota_exhausted",
    tts_status_message:
      "⚠️ Gemini Free-Tier TTS Quota Reached — Switched to Browser Voice (fil-PH)",
  });
  assert.equal(quotaExhaustedTurn.engineBadgeTone, "amber");
  assert.equal(quotaExhaustedTurn.showQuotaBanner, true);
  assert.equal(
    quotaExhaustedTurn.quotaBannerText,
    "⚠️ Gemini Free-Tier TTS Quota Reached — Switched to Browser Voice (fil-PH)"
  );
  assert.equal(quotaExhaustedTurn.languageBadgeLabel, "Tagalog / Taglish (fil-PH)");

  // Initial /api/demo/voice-status with quota exhausted immediately surfaces amber banner
  const initialQuotaStatus = resolveVoiceEngineStatus(
    {
      active_orchestrator: "automations_modal",
      tts_quota_exhausted: true,
      tts_status_message:
        "⚠️ Gemini Free-Tier TTS Quota Reached — Switched to Browser Voice (en-US)",
    },
    { isInitialStatus: true }
  );
  assert.equal(initialQuotaStatus.engineBadgeTone, "amber");
  assert.equal(initialQuotaStatus.showQuotaBanner, true);

  // parseVoiceTurnResponse preserves all 6 new auto-language & quota fields
  const parsedTurn = parseVoiceTurnResponse(200, {
    caller_transcript: "Magkano po yung automation?",
    reply_text: "Depende po sa workflow scope!",
    audio_base64: null,
    speech_lang: "fil-PH",
    detected_language: "Tagalog / Taglish",
    tts_provider: "browser_fallback",
    tts_quota_exhausted: true,
    tts_fallback_reason: "quota_exhausted",
    tts_status_message:
      "⚠️ Gemini Free-Tier TTS Quota Reached — Switched to Browser Voice (fil-PH)",
  });
  assert.equal(parsedTurn.speechLang, "fil-PH");
  assert.equal(parsedTurn.detectedLanguage, "Tagalog / Taglish");
  assert.equal(parsedTurn.ttsProvider, "browser_fallback");
  assert.equal(parsedTurn.ttsQuotaExhausted, true);
  assert.equal(parsedTurn.ttsFallbackReason, "quota_exhausted");
  assert.ok(parsedTurn.ttsStatusMessage.includes("Gemini Free-Tier TTS Quota Reached"));

  // 4. Verify HTML, CSS, JS, and FastAPI proxy contracts
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  const mainPy = fs.readFileSync("main.py", "utf8");

  assert.ok(indexHtml.includes('id="gb-voice-telemetry-row"'));
  assert.ok(indexHtml.includes('id="gb-voice-lang-badge"'));
  assert.ok(indexHtml.includes('id="gb-voice-engine-badge"'));
  assert.ok(indexHtml.includes('id="gb-voice-quota-banner"'));
  assert.ok(styleCss.includes(".gb-voice-telemetry-row"));
  assert.ok(styleCss.includes(".gb-voice-quota-banner"));
  assert.ok(styleCss.includes('[data-theme="light"] .gb-voice-quota-banner'));
  assert.ok(styleCss.includes('[data-theme="light"] .gb-voice-meta-badge.is-emerald'));
  assert.ok(styleCss.includes('[data-theme="light"] .gb-voice-meta-badge.is-amber'));
  assert.ok(mainJs.includes("utter.lang = resolvedLang;"));
  assert.ok(mainJs.includes("selectBestSpeechSynthesisVoiceLocal"));
  assert.ok(mainJs.includes("updateVoiceTelemetryUi"));
  assert.ok(mainJs.includes("tts_quota_exhausted"));
  assert.ok(mainJs.includes("tts_status_message"));
  // Proxy routes pass through upstream dict untouched
  assert.ok(mainPy.includes("**upstream_data"));
  assert.ok(mainPy.includes("return JSONResponse(status_code=200, content=upstream_data)"));
});

test("SYS-05 VAPI AI Voice Receptionist & Live Appointment Booking: pure helpers, live status pill, hover bubble, theme sync, zero secrets, and UI contracts", async () => {
  // 1. Constants & spec verification
  assert.equal(
    SYS05_VAPI_CONFIG_URL,
    "https://app.glennardtasico.com/api/v1/portfolio/vapi/config"
  );
  assert.equal(SYS05_VAPI_SDK_ESM_URL, "https://esm.sh/@vapi-ai/web@2.5.2?bundle");
  assert.equal(SYS05_PROJECT_SPEC.sysId, "SYS-05");
  assert.equal(SYS05_PROJECT_SPEC.projectId, "vapi-voice-booking");
  assert.equal(SYS05_PROJECT_SPEC.highlights.length, 4);
  assert.ok(SYS05_DEFAULT_BUBBLE_URLS.workflow_viewer.includes("slot=sys05"));
  assert.ok(SYS05_DEFAULT_BUBBLE_URLS.spreadsheet_viewer.includes("slot=sys05"));
  assert.ok(SYS05_DEFAULT_BUBBLE_URLS.workflow_json.includes("slot=sys05&raw=1"));
  assert.equal(SYS05_DEFAULT_BUBBLE_URLS.calendar_viewer, "/api/v1/portfolio/calendar/viewer");

  // 2. Dynamic Live Status Pill resolution
  const activePill = resolveSys05LiveStatusPill({
    configured: true,
    booking_automation_active: true,
  });
  assert.equal(activePill.tone, "emerald");
  assert.equal(activePill.label, "LIVE VOICE BOOKING");

  const pausedPill = resolveSys05LiveStatusPill({
    configured: true,
    booking_automation_active: false,
  });
  assert.equal(pausedPill.tone, "amber");
  assert.equal(pausedPill.label, "VOICE Q&A ONLY (BOOKING PAUSED)");

  const standbyPill = resolveSys05LiveStatusPill({ configured: false });
  assert.equal(standbyPill.tone, "neutral");
  assert.equal(standbyPill.label, "VAPI VOICE READY");

  // 3. Viewer URL builder with theme sync
  assert.equal(
    buildSys05ViewerUrl(SYS05_DEFAULT_BUBBLE_URLS.workflow_viewer, "light"),
    "https://app.glennardtasico.com/api/v1/automations/workflow-viewer?slot=sys05&theme=light"
  );
  assert.equal(
    buildSys05ViewerUrl(SYS05_DEFAULT_BUBBLE_URLS.spreadsheet_viewer, "dark"),
    "https://app.glennardtasico.com/api/v1/automations/spreadsheet-viewer?slot=sys05&theme=dark"
  );
  assert.equal(
    buildSys05ViewerUrl(SYS05_DEFAULT_BUBBLE_URLS.calendar_viewer, "dark"),
    "https://app.glennardtasico.com/api/v1/portfolio/calendar/viewer?theme=dark"
  );
  assert.equal(
    buildSys05ViewerUrl(SYS05_DEFAULT_BUBBLE_URLS.calendar_viewer, "light"),
    "https://app.glennardtasico.com/api/v1/portfolio/calendar/viewer?theme=light"
  );

  // 4. Timer formatting & live transcript upsert
  assert.equal(formatCallDurationMMSS(0), "00:00");
  assert.equal(formatCallDurationMMSS(65), "01:05");
  assert.equal(formatCallDurationMMSS(600), "10:00");

  let thread = upsertVapiTranscriptEntry([], {
    type: "transcript",
    role: "user",
    transcript: "Can we book",
    transcriptType: "partial",
  });
  assert.equal(thread.length, 1);
  thread = upsertVapiTranscriptEntry(thread, {
    type: "transcript",
    role: "user",
    transcript: "Can we book a Google Meet tomorrow at 3 PM Manila?",
    transcriptType: "final",
  });
  assert.equal(thread.length, 1);
  assert.equal(thread[0].isFinal, true);
  thread = upsertVapiTranscriptEntry(thread, {
    type: "transcript",
    role: "assistant",
    transcript: "Sure! Let me check live calendar availability in Asia/Manila.",
    transcriptType: "final",
  });
  assert.equal(thread.length, 2);
  assert.equal(thread[1].role, "assistant");

  // 5. Verify assets, HTML, CSS, JS, Python, and ZERO secrets
  const fs = await import("node:fs");
  assert.ok(fs.existsSync("static/images/sys-05-banner.webp"));
  assert.ok(fs.existsSync("static/images/sys-05-banner-light.webp"));

  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");
  const mainPy = fs.readFileSync("main.py", "utf8");

  assert.ok(indexHtml.includes('data-project-id="vapi-voice-booking"'));
  assert.ok(indexHtml.includes('src="/static/images/sys-05-banner.webp?v=88"'));
  assert.ok(indexHtml.includes('src="/static/images/sys-05-banner-light.webp?v=88"'));
  assert.ok(indexHtml.includes('id="gb-sys05-live-status-pill"'));
  assert.ok(indexHtml.includes('id="gb-sys05-vapi-modal"'));
  assert.ok(!indexHtml.includes('id="gb-workflow-viewer-modal"'), "Unused #gb-workflow-viewer-modal must be removed");
  assert.ok(!indexHtml.includes('id="gb-workflow-viewer-iframe"'), "Unused #gb-workflow-viewer-iframe must be removed");
  assert.ok(indexHtml.includes('id="gb-spreadsheet-viewer-modal"'), "#gb-spreadsheet-viewer-modal must remain for SYS-02..05");
  assert.ok(indexHtml.includes('id="gb-inpage-viewer-modal"'), "#gb-inpage-viewer-modal must exist for SYS-05 & Live Audit in-page viewers");
  assert.ok(indexHtml.includes('id="gb-inpage-viewer-iframe"'));
  assert.ok(indexHtml.includes('id="gb-sys05-footer-workflow-link"'));
  assert.ok(indexHtml.includes('id="gb-sys05-footer-spreadsheet-link"'));
  assert.ok(indexHtml.includes('id="gb-sys05-footer-calendar-link"'));
  assert.ok(indexHtml.includes('id="project5CallVapiBtn"'));
  assert.ok(indexHtml.includes('id="project5ViewCalendarBtn"'));
  assert.ok(!indexHtml.includes('id="project5ViewAppointmentsBtn"'), "Standalone View Appointment.xlsx button must be removed from SYS-05 card");
  assert.ok(!indexHtml.includes('id="project5ViewWorkflowBtn"'), "Standalone View Workflow button must be removed from SYS-05 card");
  assert.ok(indexHtml.includes('id="gb-workflow-bubble-calendar-btn"'));
  assert.ok(indexHtml.includes('data-sys05-viewer-kind="workflow"'));
  assert.ok(indexHtml.includes('data-sys05-viewer-kind="spreadsheet"'));
  assert.ok(indexHtml.includes('data-sys05-viewer-kind="calendar"'));
  assert.ok(indexHtml.includes('onclick="event.stopPropagation(); openSys05CalendarViewerModal();"'));
  assert.ok(
    indexHtml.includes('onclick="event.preventDefault(); event.stopPropagation(); openSys05WorkflowViewerModal();"')
  );
  assert.ok(
    indexHtml.includes("onclick=\"event.preventDefault(); event.stopPropagation(); openGlennBotSpreadsheetViewerModal('sys05');\"")
  );
  assert.ok(
    indexHtml.includes('onclick="event.preventDefault(); event.stopPropagation(); handleVapiModalCalendarLinkClick();"')
  );
  assert.ok(indexHtml.includes('data-workflow-slot="sys05"'));
  assert.ok(indexHtml.includes("Use earphones on mobile to prevent echo"));

  assert.ok(styleCss.includes(".gb-sys05-status-pill.is-emerald"));
  assert.ok(styleCss.includes(".gb-sys05-status-pill.is-amber"));
  assert.ok(styleCss.includes('[data-theme="light"] .gb-sys05-vapi-status-strip'));
  assert.ok(styleCss.includes(".gb-sys05-volume-bars"));
  assert.ok(styleCss.includes("#gb-spreadsheet-viewer-modal {\n  z-index: 270;\n}"));
  assert.ok(styleCss.includes("#gb-inpage-viewer-modal {\n  z-index: 270;\n}"));

  assert.ok(mainJs.includes('"vapi-voice-booking": {'));
  assert.ok(mainJs.includes("https://esm.sh/@vapi-ai/web@2.5.2?bundle"));
  assert.ok(mainJs.includes("https://app.glennardtasico.com/api/v1/portfolio/vapi/config"));
  assert.ok(mainJs.includes("GLENNBOT_THEME_CHANGE"));
  assert.ok(!mainJs.includes("gb-workflow-viewer-iframe"), "Unused #gb-workflow-viewer-iframe references must be removed from main.js");
  assert.ok(!mainJs.includes("openSys05WorkflowViewerTab"), "SYS-05 workflow viewer must use in-page modal");
  assert.ok(!mainJs.includes("openSys05SpreadsheetViewerTab"), "SYS-05 spreadsheet viewer must use #gb-spreadsheet-viewer-modal");
  assert.ok(!mainJs.includes("openSys05CalendarViewerTab"), "SYS-05 calendar viewer must use in-page modal");
  assert.ok(mainJs.includes("function openSys05CalendarViewerModal()"));
  assert.ok(mainJs.includes("function openSys05WorkflowViewerModal()"));
  assert.ok(mainJs.includes("function openLiveAuditCalendarViewerModal()"));
  assert.ok(mainJs.includes("function buildSys05CalendarViewerUrl(themeOverride, forceReload)"));
  assert.ok(mainJs.includes("/api/v1/portfolio/calendar/viewer"));
  assert.ok(mainJs.includes("/api/v1/portfolio/live-audit/calendar/viewer"));
  assert.ok(mainJs.includes("function handleWorkflowBubbleCalendarClick()"));
  assert.ok(mainJs.includes("function syncSys05ExternalViewerLinks(themeOverride)"));
  assert.ok(mainJs.includes("✅ Copied SYS-05 VAPI Booking Workflow JSON! Paste (Ctrl+V) in n8n Canvas."));
  assert.ok(mainJs.includes("initSys05VapiVoiceModal();"));

  // Zero private VAPI secrets or hardcoded booking logic in Portfolio codebase
  for (const [name, content] of [
    ["templates/index.html", indexHtml],
    ["static/js/main.js", mainJs],
    ["main.py", mainPy],
  ]) {
    assert.ok(!/VAPI_PRIVATE_KEY/i.test(content), `${name} must never reference VAPI_PRIVATE_KEY`);
    assert.ok(
      !/VAPI_TOOL_WEBHOOK_SECRET/i.test(content),
      `${name} must never reference VAPI_TOOL_WEBHOOK_SECRET`
    );
  }
  assert.ok(mainPy.includes('@app.post("/api/demo/vapi-booking")'));
});

test("Portfolio content, conversion CTAs, accessibility (no nested button roles), CV sync, and SEO endpoints & JSON-LD", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const cvHtml = fs.readFileSync("templates/cv.html", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainPy = fs.readFileSync("main.py", "utf8");

  // 1. Differentiated SYS-02 vs SYS-05 titles
  assert.ok(indexHtml.includes("Omnichannel AI Auto-Responder &amp; Gemini Voice Q&amp;A"));
  assert.ok(indexHtml.includes("VAPI AI Voice Receptionist &amp; Live Appointment Booking"));
  assert.equal(SYS05_PROJECT_SPEC.title, "VAPI AI Voice Receptionist & Live Appointment Booking");

  // 2. About Me, Services, Contact CTA, Footer, CV HTML & PDF updates
  assert.ok(indexHtml.includes("VAPI Voice AI"));
  assert.ok(indexHtml.includes("Composio (Gmail OAuth / Calendar / Meet / Zoom)"));
  assert.ok(indexHtml.includes("Real-Time AI Voice Receptionists (VAPI)"));
  assert.ok(indexHtml.includes("Multi-Timezone Google Meet / Zoom Appointment Booking"));
  assert.ok(!indexHtml.includes("12 Live Modules"));
  assert.ok(!indexHtml.includes("12-Module Unified SaaS Workspace"));
  assert.ok(indexHtml.includes("Dedicated Automation Partner &amp; AI Systems Engineer"));
  assert.ok(!indexHtml.includes("Dedicated Automation Partner / Tech VA"));
  assert.ok(indexHtml.includes("AI Automation Specialist &amp; Full-Stack Web Developer Portfolio"));
  assert.ok(!indexHtml.includes("AI Automation Specialist &amp; Tech VA Portfolio"));
  assert.ok(indexHtml.includes("Book a Free 15-Min Audit with My AI Receptionist"));
  assert.ok(!indexHtml.includes('id="services-book-ai-receptionist-btn"'));
  assert.ok(indexHtml.includes('id="contact-book-ai-receptionist-btn"'));
  assert.ok(styleCss.includes(".btn-ai-receptionist-cta"));
  assert.ok(styleCss.includes(".services-trust-bar"));

  // CV HTML and PDF generator include VAPI Voice AI & SYS-05 booking highlight
  assert.ok(cvHtml.includes("VAPI Voice AI"));
  assert.ok(cvHtml.includes("Real-Time VAPI AI Voice Receptionist &amp; Multi-Timezone Appointment Booking"));
  assert.ok(cvHtml.includes("Appointment.xlsx"));
  assert.ok(mainPy.includes("Real-Time VAPI AI Voice Receptionist & Multi-Timezone Appointment Booking"));
  assert.ok(mainPy.includes("VAPI Voice AI, Gemini API + Hybrid RAG"));

  // 3. Zero role="button" on .project-showcase-card <article> wrappers (fixes nested interactive controls)
  const cardArticleMatches = [...indexHtml.matchAll(/<article[^>]*project-showcase-card[^>]*>/g)];
  assert.equal(cardArticleMatches.length, 5);
  for (const m of cardArticleMatches) {
    assert.ok(!/role\s*=\s*["']button["']/i.test(m[0]), `Card <article> must not have role="button": ${m[0]}`);
    assert.ok(/tabindex\s*=\s*["']0["']/i.test(m[0]), `Card <article> must retain tabindex="0": ${m[0]}`);
  }

  // 4. SEO Endpoints in main.py and Head Canonical + Schema.org JSON-LD in templates/index.html
  assert.ok(mainPy.includes('@app.api_route("/robots.txt"'));
  assert.ok(mainPy.includes('@app.api_route("/sitemap.xml"'));
  assert.ok(mainPy.includes('@app.api_route("/favicon.ico"'));
  assert.ok(indexHtml.includes('<link rel="canonical" href="https://glennardtasico.com'));
  assert.ok(indexHtml.includes("VAPI AI Voice Receptionists & live multi-timezone booking"));
  assert.ok(indexHtml.includes('<script type="application/ld+json">'));
  assert.ok(indexHtml.includes('"@type": "Person"'));
  assert.ok(indexHtml.includes('"@type": "ProfessionalService"'));
});

test("Dual-Track AI Receptionist split: SYS-05 Demo Sandbox vs CTA Real Client Audit (privacy-masked in-page modal, zero private leakage, live theme sync)", async () => {
  const sampleBackendConfig = {
    configured: true,
    public_key: "pub_demo_key",
    assistant_id: "asst_demo_123",
    assistant_name: "Riley",
    calendar_host_email: "glennard.tasico.va@gmail.com",
    booking_automation_active: true,
    bubble_menu_urls: {
      workflow_viewer: "/api/v1/automations/workflow-viewer?slot=sys05",
      workflow_json: "/api/v1/automations/public-workflow?slot=sys05&raw=1",
      spreadsheet_viewer: "/api/v1/automations/spreadsheet-viewer?slot=sys05",
      calendar_viewer: "/api/v1/portfolio/calendar/viewer",
    },
    live_audit: {
      configured: true,
      public_key: "pub_live_audit_key",
      assistant_id: "asst_live_audit_456",
      calendar_host_email: "glennardtasico@gmail.com",
      booking_automation_active: true,
      privacy_protected: true,
      calendar_viewer_url: "/api/v1/portfolio/live-audit/calendar/viewer",
    },
  };

  // 1. SYS-05 track resolves top-level sandbox fields
  const sys05Track = resolveDualTrackVapiConfig(sampleBackendConfig, "sys05");
  assert.equal(sys05Track.track, "sys05");
  assert.equal(sys05Track.public_key, "pub_demo_key");
  assert.equal(sys05Track.assistant_id, "asst_demo_123");
  assert.equal(sys05Track.calendar_host_email, SYS05_DEFAULT_HOST_EMAIL);
  assert.equal(sys05Track.isDemoSandbox, true);
  assert.equal(sys05Track.allowWorkflowActions, true);
  assert.equal(sys05Track.privacy_protected, false);

  // 2. Live Audit track resolves nested live_audit fields and falls back ONLY when assistant_id is empty
  const liveTrack = resolveDualTrackVapiConfig(sampleBackendConfig, "live_audit");
  assert.equal(liveTrack.track, "live_audit");
  assert.equal(liveTrack.public_key, "pub_live_audit_key");
  assert.equal(liveTrack.assistant_id, "asst_live_audit_456");
  assert.equal(liveTrack.calendar_host_email, LIVE_AUDIT_DEFAULT_HOST_EMAIL);
  assert.equal(liveTrack.calendar_viewer_url, LIVE_AUDIT_DEFAULT_CALENDAR_VIEWER_PATH);
  assert.equal(liveTrack.privacy_protected, true);
  assert.equal(liveTrack.isDemoSandbox, false);
  assert.equal(liveTrack.allowWorkflowActions, false);

  const liveTrackFallback = resolveDualTrackVapiConfig(
    {
      ...sampleBackendConfig,
      live_audit: { ...sampleBackendConfig.live_audit, assistant_id: "" },
    },
    "live_audit"
  );
  assert.equal(liveTrackFallback.assistant_id, "asst_demo_123");

  // 3. In-page viewer descriptors for Dark & Light mode
  const liveCalLight = buildDualTrackViewerModalDescriptor("live_audit_calendar", sampleBackendConfig, "light");
  assert.equal(
    liveCalLight.iframeUrl,
    "https://app.glennardtasico.com/api/v1/portfolio/live-audit/calendar/viewer?theme=light"
  );
  assert.ok(liveCalLight.subtitle.includes("glennardtasico@gmail.com"));
  assert.ok(liveCalLight.subtitle.includes("Client Name & Email Hidden for Privacy"));

  const sys05CalDark = buildDualTrackViewerModalDescriptor("sys05_calendar", sampleBackendConfig, "dark");
  assert.equal(
    sys05CalDark.iframeUrl,
    "https://app.glennardtasico.com/api/v1/portfolio/calendar/viewer?theme=dark"
  );
  assert.ok(sys05CalDark.subtitle.includes("glennard.tasico.va@gmail.com"));

  const sys05WfLight = buildDualTrackViewerModalDescriptor("sys05_workflow", sampleBackendConfig, "light");
  assert.equal(
    sys05WfLight.iframeUrl,
    "https://app.glennardtasico.com/api/v1/automations/workflow-viewer?slot=sys05&theme=light"
  );

  // 4. Verify CTA markup & zero leakage of private files / workflows
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  for (const [label, content] of [
    ["templates/index.html", indexHtml],
    ["static/js/main.js", mainJs],
  ]) {
    assert.ok(
      !/Appointment\s*v2\.xlsx/i.test(content),
      `${label} must NEVER reference Appointment v2.xlsx`
    );
  }

  // Duplicate Services CTA banner is removed; Contact CTA row is the single source for Live Audit voice/calendar actions
  assert.ok(!indexHtml.includes('id="services-ai-receptionist-cta"'));
  assert.ok(!indexHtml.includes('id="services-book-ai-receptionist-btn"'));
  assert.ok(!indexHtml.includes('id="services-view-live-audit-calendar-btn"'));

  // Contact CTA row contains ONLY call action + View Calendar Appointments
  const contactCtaStart = indexHtml.indexOf('class="contact-voice-cta-row"');
  const contactCtaEnd = indexHtml.indexOf("</form>", contactCtaStart);
  const contactCtaHtml = indexHtml.slice(contactCtaStart, contactCtaEnd);
  assert.ok(contactCtaHtml.includes('id="contact-book-ai-receptionist-btn"'));
  assert.ok(contactCtaHtml.includes('onclick="openLiveAuditVapiModal(this);"'));
  assert.ok(contactCtaHtml.includes('id="contact-view-live-audit-calendar-btn"'));
  assert.ok(contactCtaHtml.includes('onclick="openLiveAuditCalendarViewerModal();"'));
  assert.ok(!contactCtaHtml.includes("data-workflow-slot"));
  assert.ok(!contactCtaHtml.includes("Appointment.xlsx"));
  assert.ok(!contactCtaHtml.includes("View Workflow"));
  assert.ok(!contactCtaHtml.includes("Copy JSON"));

  // SYS-05 sandbox host email note and live postMessage theme sync to #gb-inpage-viewer-iframe
  assert.ok(indexHtml.includes('id="gb-sys05-demo-host-email"'));
  assert.ok(indexHtml.includes("Demo bookings stay separate from real client audits"));
  assert.ok(mainJs.includes('const inPageViewerIframe = document.getElementById("gb-inpage-viewer-iframe");'));
  assert.ok(mainJs.includes("inPageViewerIframe.contentWindow.postMessage(payload, targetOrigin);"));

  // 5. Status pill requires configured && booking_automation_active && calendar_connected (never requires Zoom)
  const googleOnlyLivePill = resolveSys05LiveStatusPill({
    configured: true,
    booking_automation_active: true,
    calendar_connected: true,
    calendar_providers: ["google_calendar"],
    public_key: "pub_demo_key",
    assistant_id: "asst_demo_123",
  });
  assert.equal(googleOnlyLivePill.tone, "emerald");
  assert.equal(googleOnlyLivePill.label, "LIVE VOICE BOOKING");

  const disconnectedCalPill = resolveSys05LiveStatusPill({
    configured: true,
    booking_automation_active: true,
    calendar_connected: false,
    public_key: "pub_demo_key",
    assistant_id: "asst_demo_123",
  });
  assert.equal(disconnectedCalPill.tone, "amber");
  assert.equal(disconnectedCalPill.label, "VOICE Q&A ONLY (BOOKING PAUSED)");

  // 6. CSS explicitly enforces display: none !important on [hidden] bubble buttons and live_audit demo footer buttons
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  assert.ok(indexHtml.includes(".gb-workflow-bubble-btn[hidden]"));
  assert.ok(styleCss.includes(".gb-workflow-bubble-btn[hidden]"));
  assert.ok(styleCss.includes(".gb-sys05-footer-link[hidden]"));
  assert.ok(styleCss.includes('#gb-sys05-vapi-modal[data-vapi-track="live_audit"] #gb-sys05-footer-workflow-link'));
  assert.ok(styleCss.includes('#gb-sys05-vapi-modal[data-vapi-track="live_audit"] #gb-sys05-footer-spreadsheet-link'));
  assert.ok(styleCss.includes('#gb-sys05-vapi-modal[data-vapi-track="live_audit"] #gb-sys05-footer-copy-btn'));
  assert.ok(mainJs.includes('cache: "no-store"'));
  assert.ok(mainJs.includes("const setBubbleBtnVisible = (el, visible) =>"));
  assert.ok(mainJs.includes('el.style.display = visible ? "" : "none";'));

  // 7. SYS-05 bubble labels match SYS-02..04 consistently and Case Study footer omits standalone workflow/spreadsheet buttons
  const bubbleFnStart = mainJs.indexOf("function showWorkflowBubbleMenuForButton(btn)");
  const bubbleFnEnd = mainJs.indexOf("function showWorkflowCopyToast", bubbleFnStart);
  const bubbleFnBody = mainJs.slice(bubbleFnStart, bubbleFnEnd);
  assert.ok(!bubbleFnBody.includes("View VAPI Workflow (Read-Only Canvas)"));
  assert.ok(!bubbleFnBody.includes("View Appointment.xlsx (Live Sync)"));
  assert.ok(bubbleFnBody.includes("<span>🔍 View Workflow</span>"));
  assert.ok(bubbleFnBody.includes("<span>📊 View Live Spreadsheet</span>"));
  assert.ok(bubbleFnBody.includes("<span>📅 View Calendar Appointments</span>"));
  assert.ok(bubbleFnBody.includes("<span>📋 Copy JSON (Paste to n8n Canvas)</span>"));

  const sys05CaseStart = mainJs.indexOf('projectId === "vapi-voice-booking"');
  const sys05CaseEnd = mainJs.indexOf("Preview Tool Payload", sys05CaseStart);
  const sys05CaseFooter = mainJs.slice(sys05CaseStart, sys05CaseEnd);
  assert.ok(sys05CaseFooter.includes("Call AI Receptionist (Riley)"));
  assert.ok(sys05CaseFooter.includes("View Calendar Appointments"));
  assert.ok(!sys05CaseFooter.includes("View Appointment.xlsx"));
  assert.ok(!sys05CaseFooter.includes("🔍 View Workflow"));

  // 8. SYS-05 Workflow, SYS-05 Calendar, and Live Audit Calendar use native 1280x820 window.open pop-ups
  const wfFnStart = mainJs.indexOf("function openGlennBotWorkflowViewerPopup(slot)");
  const wfFnEnd = mainJs.indexOf("async function copyGlennBotPublicWorkflowJson", wfFnStart);
  const wfFnBody = mainJs.slice(wfFnStart, wfFnEnd);
  assert.ok(!wfFnBody.includes("openSys05WorkflowViewerModal()"));
  assert.ok(wfFnBody.includes("buildSys05WorkflowViewerUrl(getActivePortfolioTheme())"));
  assert.ok(wfFnBody.includes('"GlennBotReadOnlyWorkflowCanvas"'));
  assert.ok(wfFnBody.includes('"width=1280,height=820,resizable=yes,scrollbars=yes"'));

  const calBlockStart = mainJs.indexOf("function openLiveAuditCalendarViewerModal()");
  const calBlockEnd = mainJs.indexOf("function syncSys05ExternalViewerLinks", calBlockStart);
  const calBlockBody = mainJs.slice(calBlockStart, calBlockEnd);
  assert.ok(!calBlockBody.includes("openInPageGlennBotViewerModal("));
  assert.ok(calBlockBody.includes("buildLiveAuditCalendarViewerUrl(getActivePortfolioTheme())"));
  assert.ok(calBlockBody.includes('"GlennBotLiveAuditCalendarPopup"'));
  assert.ok(calBlockBody.includes("buildSys05CalendarViewerUrl(getActivePortfolioTheme())"));
  assert.ok(calBlockBody.includes('"GlennBotSys05CalendarPopup"'));
  assert.ok(calBlockBody.includes('return openGlennBotWorkflowViewerPopup("sys05");'));
  assert.ok(calBlockBody.includes('"width=1280,height=820,resizable=yes,scrollbars=yes"'));
});

test("Portfolio CTA, navigation, section copy, and Project Inspector modal use 'Test My Live Projects' / 'Live Projects' consistently without stale Automation Widgets labels", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // Updated visible labels
  assert.ok(indexHtml.includes('<a href="#interactive-widgets" class="nav-link">Live Projects</a>'));
  assert.ok(indexHtml.includes('<a href="#interactive-widgets" class="btn-outline btn-header-secondary">Test My Live Projects &rarr;</a>'));
  assert.ok(indexHtml.includes('<span>Test My Live Projects</span>'));
  assert.ok(indexHtml.includes("test the Live Project API."));
  assert.ok(indexHtml.includes("<span>03. Live Project API</span>"));
  assert.ok(mainJs.includes("<span>⚡ Test Live Project API &rarr;</span>"));

  // Ensure stale generic widget CTA labels are completely gone
  assert.ok(!indexHtml.includes("Test Live Automation Widgets"));
  assert.ok(!indexHtml.includes("Test Automation Widgets"));
  assert.ok(!indexHtml.includes("Try Live Widgets"));
  assert.ok(!indexHtml.includes(">Interactive Widgets<"));
  assert.ok(!indexHtml.includes("Interactive API Widget"));
  assert.ok(!indexHtml.includes("Every live widget above"));
  assert.ok(!mainJs.includes("Launch Interactive Widget"));
});

test("Streamlined landing page removes 4 redundant blocks, keeps sequential 01 -> 02 -> 03 -> 04 numbering, trust bar, sharpened hero quote, clean placeholders, and Interactive Live Demo labels", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // 1. All 4 redundant blocks removed
  assert.ok(!indexHtml.includes('id="saas-backbone-strip"'));
  assert.ok(!indexHtml.includes('id="services-ai-receptionist-cta"'));
  assert.ok(!indexHtml.includes('id="process"'));
  assert.ok(!indexHtml.includes('id="faq"'));
  assert.ok(!mainJs.includes(".faq-trigger"));

  // 2. Sequential section numbering: 01 -> 02 -> 03 -> 04 (no 05 or 06)
  const idx01 = indexHtml.indexOf("01. Technical Stack &amp; Capabilities");
  const idx02 = indexHtml.indexOf("02. Featured Systems &amp; Live API Showcases");
  const idx03 = indexHtml.indexOf("03. Services &amp; Engagement Options");
  const idx04 = indexHtml.indexOf("04. Let's Automate Your Workflow");
  assert.ok(idx01 > 0 && idx02 > idx01 && idx03 > idx02 && idx04 > idx03);
  assert.ok(!indexHtml.includes("04. Process &amp; Delivery"));
  assert.ok(!indexHtml.includes("05. Frequently Asked Questions"));
  assert.ok(!indexHtml.includes("06. Let's Automate Your Workflow"));

  // 3. Compact trust bar directly below Services cards
  const servicesTrustIdx = indexHtml.indexOf('id="services-trust-bar"');
  assert.ok(servicesTrustIdx > idx03 && servicesTrustIdx < idx04);
  assert.ok(indexHtml.includes("100% ownership of your code, workflows &amp; data"));
  assert.ok(indexHtml.includes("US, UK &amp; AU timezone friendly"));
  assert.ok(indexHtml.includes("Walkthrough video &amp; documentation included"));

  // 4. Anti-AI-slop copy polish: Hero quote, Contact placeholders, Interactive Live Demo labels
  assert.ok(indexHtml.includes("11+ years in Industrial Engineering &amp; Kaizen&mdash;now building Python, n8n, and AI Voice systems that eliminate repetitive operations work."));
  assert.ok(!indexHtml.includes("turn manual workflows into seamless digital experiences"));
  assert.ok(indexHtml.includes('placeholder="Your full name"'));
  assert.ok(indexHtml.includes('placeholder="you@company.com"'));
  assert.ok(!indexHtml.includes('placeholder="e.g., Alex Morgan"'));
  assert.ok(!indexHtml.includes('placeholder="e.g., alex@company.com"'));
  assert.ok(!indexHtml.includes("Try Me! Click Below Options"));
  const liveDemoMatches = [...indexHtml.matchAll(/<strong class="tryme-callout-text">Interactive Live Demo<\/strong>/g)];
  assert.equal(liveDemoMatches.length, 5);
});

test("Custom domain migration replaces all legacy Hetzner sslip.io URLs with app.glennardtasico.com & glennardtasico.com while keeping dual-origin PayPal postMessage transition allowlist", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const cvHtml = fs.readFileSync("templates/cv.html", "utf8");
  const mainPy = fs.readFileSync("main.py", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // 1. Zero remaining .2.29.196.54.sslip.io URLs in templates or backend
  for (const [label, src] of [
    ["templates/index.html", indexHtml],
    ["templates/cv.html", cvHtml],
    ["main.py", mainPy],
  ]) {
    assert.ok(
      !src.includes("2.29.196.54.sslip.io"),
      `${label} must have zero remaining legacy sslip.io URLs`
    );
  }

  // 2. main.js contains legacy sslip.io ONLY inside SYS04_PAYPAL_ALLOWED_ORIGINS for PayPal postMessage transition
  const mainJsSslipMatches = mainJs.match(/2\.29\.196\.54\.sslip\.io/g) || [];
  assert.equal(mainJsSslipMatches.length, 1);
  assert.ok(mainJs.includes("const SYS04_PAYPAL_ALLOWED_ORIGINS = new Set(["));
  assert.ok(mainJs.includes("if (!event || !SYS04_PAYPAL_ALLOWED_ORIGINS.has(event.origin)) return;"));

  // 3. Pure PayPal origin validator accepts both new custom domain and legacy sslip.io transition origin
  assert.deepEqual([...SYS04_PAYPAL_ALLOWED_ORIGINS], [
    "https://app.glennardtasico.com",
    "https://glennbot.2.29.196.54.sslip.io",
  ]);
  assert.equal(isAllowedSys04PayPalOrigin("https://app.glennardtasico.com"), true);
  assert.equal(isAllowedSys04PayPalOrigin("https://glennbot.2.29.196.54.sslip.io"), true);
  assert.equal(isAllowedSys04PayPalOrigin("https://evil.example.com"), false);
  assert.equal(isAllowedSys04PayPalOrigin(""), false);

  // 4. Backend default env fallback & canonical URLs updated
  assert.ok(mainPy.includes('or "https://app.glennardtasico.com"'));
  assert.ok(mainPy.includes('CANONICAL_SITE_URL = "https://glennardtasico.com"'));
  assert.ok(indexHtml.includes("GLENNBOT_BASE_URL: \"{{ glennbot_base_url or 'https://app.glennardtasico.com' }}\""));
  assert.ok(indexHtml.includes("GLENNBOT_API_BASE_URL: \"{{ glennbot_api_base_url or 'https://app.glennardtasico.com/api/v1' }}\""));
  assert.ok(indexHtml.includes('<script src="/static/js/main.js?v=114"></script>'));
});

test("SYS-05 & Live Audit VAPI voice modal removes Live Call Transcript panel and uses minimal voice status + GPU-throttled audio indicator", async () => {
  const fs = await import("node:fs");
  const indexHtml = fs.readFileSync("templates/index.html", "utf8");
  const styleCss = fs.readFileSync("static/css/style.css", "utf8");
  const mainJs = fs.readFileSync("static/js/main.js", "utf8");

  // 1. Pure phase state helper covers Ready / Connecting / Listening / Speaking / Muted / Call Ended / Disconnected
  assert.equal(resolveVapiVoicePhaseState("idle", "Riley", "sys05").label, "Ready");
  assert.equal(resolveVapiVoicePhaseState("connecting", "Riley", "sys05").label, "Connecting");
  assert.equal(resolveVapiVoicePhaseState("listening", "Riley", "sys05").label, "Listening");
  assert.equal(resolveVapiVoicePhaseState("speaking", "Riley", "sys05").label, "Speaking");
  assert.equal(resolveVapiVoicePhaseState("muted", "Riley", "live_audit").label, "Muted");
  assert.equal(resolveVapiVoicePhaseState("ended", "Riley", "live_audit").label, "Call Ended");
  assert.equal(resolveVapiVoicePhaseState("error", "Riley", "live_audit").label, "Disconnected");
  assert.equal(resolveVapiVoicePhaseState("speaking", "Riley", "sys05").activeBars, true);
  assert.equal(resolveVapiVoicePhaseState("muted", "Riley", "sys05").activeBars, false);
  assert.ok(
    resolveVapiVoicePhaseState("idle", "Riley", "live_audit").sublabel.includes(
      LIVE_AUDIT_DEFAULT_HOST_EMAIL
    )
  );

  // 2. Live Call Transcript DOM, CSS, and runtime handlers are completely removed from SYS-05 / Live Audit modal
  const sys05ModalStart = indexHtml.indexOf('id="gb-sys05-vapi-modal"');
  const sys05ModalEnd = indexHtml.indexOf('id="gb-dm-split-workspace-modal"', sys05ModalStart);
  assert.ok(sys05ModalStart > 0 && sys05ModalEnd > sys05ModalStart);
  const sys05ModalSlice = indexHtml.slice(sys05ModalStart, sys05ModalEnd);
  assert.ok(sys05ModalSlice.includes('id="gb-sys05-voice-status-panel"'));
  assert.ok(
    !sys05ModalSlice.includes("Live Call Transcript"),
    "#gb-sys05-vapi-modal must not include Live Call Transcript"
  );

  for (const forbidden of [
    "gb-sys05-transcript-panel",
    "gb-sys05-transcript-list",
    "gb-sys05-transcript-empty",
    "gb-sys05-transcript-header",
    "renderTranscripts",
    "pushTranscriptMessage",
  ]) {
    assert.ok(!indexHtml.includes(forbidden), `templates/index.html must not include ${forbidden}`);
    assert.ok(!styleCss.includes(forbidden), `static/css/style.css must not include ${forbidden}`);
    assert.ok(!mainJs.includes(forbidden), `static/js/main.js must not include ${forbidden}`);
  }

  // Extract initSys05VapiVoiceModal body to verify no VAPI transcript message listener remains
  const vapiInitStart = mainJs.indexOf("function initSys05VapiVoiceModal()");
  const vapiInitEnd = mainJs.indexOf("window.openSys05VapiModal =", vapiInitStart);
  assert.ok(vapiInitStart > 0 && vapiInitEnd > vapiInitStart);
  const vapiInitBody = mainJs.slice(vapiInitStart, vapiInitEnd);

  assert.ok(
    !vapiInitBody.includes('client.on("message"'),
    "VAPI client must not attach transcript message handler"
  );
  assert.ok(
    !vapiInitBody.includes("bar.style.height"),
    "Volume indicator must not mutate bar.style.height (layout reflow)"
  );

  // 3. Minimal voice status indicator & GPU-composited rAF-throttled audio bars are wired
  assert.ok(indexHtml.includes('id="gb-sys05-voice-status-panel"'));
  assert.ok(indexHtml.includes('id="gb-sys05-voice-phase-label"'));
  assert.ok(indexHtml.includes('id="gb-sys05-voice-phase-sublabel"'));
  assert.ok(indexHtml.includes('id="gb-sys05-volume-bars"'));
  assert.ok(styleCss.includes(".gb-sys05-voice-status-panel"));
  assert.ok(styleCss.includes("will-change: transform;"));
  assert.ok(vapiInitBody.includes("function setVoicePhase("));
  assert.ok(vapiInitBody.includes("function paintVolumeBarsFrame("));
  assert.ok(vapiInitBody.includes("window.requestAnimationFrame(paintVolumeBarsFrame)"));
  assert.ok(vapiInitBody.includes("scaleY("));

  // 4. All core @vapi-ai/web controls, timer, mute, end-call, and dual-track calendar viewer remain intact
  assert.ok(indexHtml.includes('id="gb-sys05-start-call-btn"'));
  assert.ok(indexHtml.includes('id="gb-sys05-mute-btn"'));
  assert.ok(indexHtml.includes('id="gb-sys05-end-call-btn"'));
  assert.ok(indexHtml.includes('id="gb-sys05-call-timer"'));
  assert.ok(indexHtml.includes('id="gb-sys05-footer-calendar-link"'));
  assert.ok(indexHtml.includes('id="contact-book-ai-receptionist-btn"'));
  assert.ok(indexHtml.includes("openLiveAuditVapiModal(this)"));
  assert.ok(vapiInitBody.includes('client.on("call-start"'));
  assert.ok(vapiInitBody.includes('client.on("speech-start"'));
  assert.ok(vapiInitBody.includes('client.on("speech-end"'));
  assert.ok(vapiInitBody.includes('client.on("volume-level"'));
  assert.ok(vapiInitBody.includes('client.on("call-end"'));
  assert.ok(vapiInitBody.includes("async function startVapiCall()"));
  assert.ok(vapiInitBody.includes("function toggleMuteMic()"));
  assert.ok(vapiInitBody.includes("function endVapiCall("));
});






