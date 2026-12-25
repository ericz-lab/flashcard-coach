// Flashcard Coach client application — Bun HTML bundler, zero external dependencies.
// Relative URLs only: ai-space serves the app under its own origin.

const MESSAGES = {
  en: {
    title: "Flashcard Coach",
    menu_label: "Toggle decks menu",
    language: "Language",
    theme_system: "Theme: system",
    theme_light: "Theme: light",
    theme_dark: "Theme: dark",
    themeNext: "click to change",
    tab_study: "Study",
    tab_cards: "Cards",
    tab_generate: "AI Generate",
    tab_coach: "AI Coach",
    decks: "Decks",
    all_decks: "All Decks",
    new_deck: "+ New Deck",
    import_deck: "Import JSON / TSV",
    cards_count: "{count} cards",
    due_badge: "{count} due",
    edit: "Edit",
    del: "Delete",
    cancel: "Cancel",
    save: "Save",
    close: "Close",
    // Analytics
    stat_due: "Due today",
    stat_reviewed: "Reviewed today",
    stat_goal: "Goal",
    stat_streak: "Streak",
    stat_days: "{n}d",
    stat_mastery: "Mastery",
    mastery_new: "New",
    mastery_learning: "Learning",
    mastery_mastered: "Mastered",
    edit_goal_prompt: "Set daily review goal (1–500 cards):",
    goal_saved: "Daily goal updated to {goal}",
    // Study stage
    study_cram: "Cram all",
    study_due_only: "Due only",
    study_quiz_this: "AI Quiz",
    card_front_label: "Question",
    card_back_label: "Answer",
    card_click_flip: "Click card or press Space to reveal answer",
    card_show_hint: "Hint",
    card_hide_hint: "Hide hint",
    card_no_hint: "No hint saved on this card.",
    card_explanation: "Explanation",
    card_source: "Source excerpt",
    card_show_answer: "Show Answer",
    card_mnemonic_btn: "AI Mnemonic",
    card_mnemonic_loading: "Crafting mnemonic…",
    rate_1: "Again",
    rate_2: "Hard",
    rate_3: "Good",
    rate_4: "Easy",
    shortcut_flip: "Flip",
    shortcut_rate: "Rate",
    shortcut_hint: "Hint",
    status_new: "New",
    status_due: "Due",
    status_learning: "Learning",
    status_mastered: "Mastered",
    complete_title: "Session Complete!",
    complete_sub_done: "All due cards in this selection are caught up. Great work!",
    complete_sub_empty: "No due cards right now. Review all cards in cram mode or add fresh cards.",
    complete_reviewed: "Reviewed",
    complete_accuracy: "Accuracy",
    complete_streak: "Day Streak",
    complete_cram_btn: "Review All (Cram)",
    complete_coach_btn: "Try AI Quiz Coach",
    complete_gen_btn: "Generate Cards with AI",
    empty_deck_title: "This deck has no cards yet",
    empty_deck_sub: "Create a flashcard manually, import a deck, or generate cards from your notes with AI.",
    // Cards manager
    search_placeholder: "Search front, back, hints, tags…",
    filter_all: "All",
    filter_due: "Due",
    filter_new: "New",
    filter_learning: "Learning",
    filter_mastered: "Mastered",
    add_card: "+ Add Card",
    export_json: "Export JSON",
    export_tsv: "Anki TSV",
    no_cards_match: "No cards match your current filter.",
    interval_info: "Interval: {interval} · Ease: {ease}",
    // Modals
    modal_new_deck: "Create Deck",
    modal_edit_deck: "Edit Deck",
    deck_name_label: "Deck name",
    deck_name_placeholder: "e.g. Organic Chemistry · Ch. 4",
    deck_desc_label: "Description (optional)",
    deck_desc_placeholder: "What this deck covers…",
    deck_color_label: "Color tag",
    confirm_delete_deck: "Delete deck \"{name}\" and all its cards?",
    deck_created: "Deck created",
    deck_updated: "Deck updated",
    deck_deleted: "Deck deleted",
    modal_new_card: "Add Flashcard",
    modal_edit_card: "Edit Flashcard",
    card_deck_label: "Deck",
    card_front_field: "Front (Question / Prompt)",
    card_back_field: "Back (Answer)",
    card_hint_field: "Hint (optional)",
    card_explanation_field: "Explanation (optional)",
    card_tags_field: "Tags (comma-separated)",
    card_source_field: "Source excerpt (optional)",
    confirm_delete_card: "Delete this flashcard permanently?",
    card_saved: "Card saved",
    card_deleted: "Card deleted",
    modal_import_title: "Import Flashcards (JSON or Anki TSV)",
    import_target_label: "Import destination",
    import_new_deck_opt: "+ Create a new deck",
    import_new_deck_name: "New deck name (optional)",
    import_file_btn: "Choose .json / .tsv / .txt file",
    import_paste_label: "Or paste JSON / tab-separated lines (Front<TAB>Back)",
    import_run_btn: "Import Cards",
    import_success: "Imported {count} cards into \"{deck}\"",
    // AI Generate
    gen_heading: "Turn Notes & Files into Flashcards",
    gen_sub: "Paste lecture notes, articles, or attach .txt / .md / .csv files. AI extracts atomic flashcards in the same language as your material.",
    gen_notes_label: "Study notes or excerpt",
    gen_notes_placeholder: "Paste notes, definitions, book passages, or markdown outlines here…",
    gen_attach_btn: "Attach Files",
    gen_file_hint: "Supports .txt, .md, .csv · max 512 KB per file · drag & drop supported",
    gen_file_too_large: "Skipped \"{name}\": exceeds 512 KB limit.",
    gen_file_bad_type: "Skipped \"{name}\": only .txt, .md, and .csv files are supported.",
    gen_count_label: "Target card count",
    gen_count_n: "{n} cards",
    gen_diff_label: "Difficulty",
    diff_foundational: "Foundational",
    diff_standard: "Standard",
    diff_advanced: "Advanced",
    gen_target_label: "Save into deck",
    gen_new_deck_opt: "+ New deck (AI suggested)",
    gen_btn: "Generate Flashcards",
    gen_loading: "Extracting flashcards…",
    gen_preview_title: "Preview & Edit ({selected} / {total} selected)",
    gen_suggested_name: "New deck name",
    gen_select_all: "Select all",
    gen_deselect_all: "Clear",
    gen_save_btn: "Save {count} Selected Cards",
    gen_saved_toast: "Saved {count} cards into \"{deck}\"",
    gen_need_input: "Paste some study notes or attach at least one file first.",
    // AI Coach
    coach_heading: "AI Situational Quiz & Study Coach",
    coach_sub: "Test real understanding—not just rote recall. AI builds a realistic scenario from your card, grades your explanation, and highlights missed nuances.",
    coach_active_card: "Quizzing on card",
    coach_new_question: "New Situational Question",
    coach_generating: "Preparing scenario…",
    coach_peek_btn: "Peek original card",
    coach_hide_peek: "Hide original card",
    coach_scenario_label: "Scenario",
    coach_answer_label: "Your answer",
    coach_answer_placeholder: "Explain how you would apply this concept… (Enter to submit, Shift+Enter for new line)",
    coach_submit_btn: "Grade My Answer",
    coach_grading: "Grading understanding…",
    coach_score_label: "Score",
    coach_strengths: "What you nailed",
    coach_missed: "Key points missed",
    coach_model_answer: "Reference model answer",
    coach_apply_sm2: "Record SM-2 Review (recommended highlighted)",
    coach_sm2_recorded: "Review recorded! Next review in {interval}",
    coach_mnemonic_title: "AI Memory Hook & Intuition",
    coach_mnemonic_hook: "Mnemonic",
    coach_mnemonic_analogy: "Analogy",
    coach_mnemonic_deep: "Deep Intuition",
    coach_empty_prompt: "Pick a deck on the left and start a situational quiz to practice applying your cards.",
    // Errors
    err_ai_unconfigured_title: "AI model service unavailable",
    err_ai_unconfigured_body: "SPACE_API_URL or SPACE_APP_TOKEN is not configured in this environment. Local decks, SM-2 reviews, and import/export continue to work offline.",
    err_ai_failed_title: "AI request failed",
    err_generic: "Action failed: {error}",
  },
  zh: {
    title: "AI 闪卡教练",
    menu_label: "打开或关闭牌组菜单",
    language: "语言",
    theme_system: "主题:跟随系统",
    theme_light: "主题:浅色",
    theme_dark: "主题:深色",
    themeNext: "点击切换",
    tab_study: "复习",
    tab_cards: "卡片管理",
    tab_generate: "AI 制卡",
    tab_coach: "AI 教练",
    decks: "牌组",
    all_decks: "全部牌组",
    new_deck: "+ 新建牌组",
    import_deck: "导入 JSON / TSV",
    cards_count: "{count} 张卡片",
    due_badge: "{count} 待复习",
    edit: "编辑",
    del: "删除",
    cancel: "取消",
    save: "保存",
    close: "关闭",
    // Analytics
    stat_due: "今日待复习",
    stat_reviewed: "今日已复习",
    stat_goal: "目标",
    stat_streak: "连续学习",
    stat_days: "{n} 天",
    stat_mastery: "掌握度",
    mastery_new: "新卡",
    mastery_learning: "学习中",
    mastery_mastered: "已掌握",
    edit_goal_prompt: "设置每日复习目标（1–500 张）：",
    goal_saved: "每日目标已更新为 {goal} 张",
    // Study stage
    study_cram: "全量刷卡",
    study_due_only: "仅待复习",
    study_quiz_this: "AI 测验",
    card_front_label: "问题",
    card_back_label: "答案",
    card_click_flip: "点击卡片或按 Space 键翻面查看答案",
    card_show_hint: "提示",
    card_hide_hint: "隐藏提示",
    card_no_hint: "这张卡片暂未设置提示。",
    card_explanation: "解析",
    card_source: "原文摘录",
    card_show_answer: "查看答案",
    card_mnemonic_btn: "AI 助记",
    card_mnemonic_loading: "正在生成助记…",
    rate_1: "重来",
    rate_2: "困难",
    rate_3: "良好",
    rate_4: "简单",
    shortcut_flip: "翻面",
    shortcut_rate: "评分",
    shortcut_hint: "提示",
    status_new: "新卡",
    status_due: "待复习",
    status_learning: "学习中",
    status_mastered: "已掌握",
    complete_title: "本轮复习完成！",
    complete_sub_done: "当前范围的待复习卡片已全部完成，继续保持！",
    complete_sub_empty: "目前没有到期卡片。你可以开启全量刷卡，或用 AI 生成新卡片。",
    complete_reviewed: "本轮复习",
    complete_accuracy: "正确率",
    complete_streak: "连续天数",
    complete_cram_btn: "全量刷卡复习",
    complete_coach_btn: "进入 AI 情境测验",
    complete_gen_btn: "用 AI 生成新闪卡",
    empty_deck_title: "该牌组还没有卡片",
    empty_deck_sub: "可以手动添加卡片、导入 JSON/TSV，或粘贴笔记让 AI 一键生成。",
    // Cards manager
    search_placeholder: "搜索正面、背面、提示或标签…",
    filter_all: "全部",
    filter_due: "待复习",
    filter_new: "新卡",
    filter_learning: "学习中",
    filter_mastered: "已掌握",
    add_card: "+ 新增卡片",
    export_json: "导出 JSON",
    export_tsv: "Anki TSV",
    no_cards_match: "没有符合当前筛选条件的卡片。",
    interval_info: "间隔：{interval} · 难度系数：{ease}",
    // Modals
    modal_new_deck: "新建牌组",
    modal_edit_deck: "编辑牌组",
    deck_name_label: "牌组名称",
    deck_name_placeholder: "例如：数据结构与算法 · 图论",
    deck_desc_label: "简介（选填）",
    deck_desc_placeholder: "简述该牌组的主题内容…",
    deck_color_label: "颜色标记",
    confirm_delete_deck: "确认删除牌组「{name}」及其全部卡片吗？",
    deck_created: "牌组已创建",
    deck_updated: "牌组已更新",
    deck_deleted: "牌组已删除",
    modal_new_card: "新增闪卡",
    modal_edit_card: "编辑闪卡",
    card_deck_label: "所属牌组",
    card_front_field: "正面（问题 / 概念）",
    card_back_field: "背面（答案）",
    card_hint_field: "提示（选填）",
    card_explanation_field: "详细解析（选填）",
    card_tags_field: "标签（用逗号分隔）",
    card_source_field: "原文摘录（选填）",
    confirm_delete_card: "确认永久删除这张闪卡吗？",
    card_saved: "卡片已保存",
    card_deleted: "卡片已删除",
    modal_import_title: "导入闪卡（JSON 或 Anki TSV）",
    import_target_label: "导入目标",
    import_new_deck_opt: "+ 创建新牌组",
    import_new_deck_name: "新牌组名称（选填）",
    import_file_btn: "选择 .json / .tsv / .txt 文件",
    import_paste_label: "或粘贴 JSON / Tab 分隔文本（正面<TAB>背面）",
    import_run_btn: "开始导入",
    import_success: "成功导入 {count} 张卡片至「{deck}」",
    // AI Generate
    gen_heading: "从笔记与文件一键生成闪卡",
    gen_sub: "粘贴课堂笔记、文章片段，或上传 .txt / .md / .csv 文件。AI 将使用与原文相同的语言提炼高质量闪卡。",
    gen_notes_label: "学习笔记或文本内容",
    gen_notes_placeholder: "粘贴笔记、概念定义、书籍摘录或 Markdown 大纲…",
    gen_attach_btn: "添加文件",
    gen_file_hint: "支持 .txt、.md、.csv · 单文件上限 512 KB · 支持拖拽上传",
    gen_file_too_large: "已跳过「{name}」：超过 512 KB 大小限制。",
    gen_file_bad_type: "已跳过「{name}」：仅支持 .txt、.md、.csv 文件。",
    gen_count_label: "目标卡片数",
    gen_count_n: "{n} 张卡片",
    gen_diff_label: "难度等级",
    diff_foundational: "基础入门",
    diff_standard: "标准巩固",
    diff_advanced: "进阶深度",
    gen_target_label: "保存到牌组",
    gen_new_deck_opt: "+ 新建牌组（AI 自动命名）",
    gen_btn: "AI 生成闪卡",
    gen_loading: "正在提炼闪卡…",
    gen_preview_title: "预览与微调（已选 {selected} / {total} 张）",
    gen_suggested_name: "新牌组名称",
    gen_select_all: "全选",
    gen_deselect_all: "清空",
    gen_save_btn: "保存已选的 {count} 张卡片",
    gen_saved_toast: "已将 {count} 张卡片保存至「{deck}」",
    gen_need_input: "请先粘贴学习笔记或至少添加一个文本文件。",
    // AI Coach
    coach_heading: "AI 情境测验与学习教练",
    coach_sub: "超越死记硬背：AI 根据当前闪卡设计真实应用场景题，为你的作答评分、指出遗漏要点，并提供难忘助记。",
    coach_active_card: "当前测验卡片",
    coach_new_question: "换一道情境题",
    coach_generating: "正在出题…",
    coach_peek_btn: "偷看原卡片",
    coach_hide_peek: "收起原卡片",
    coach_scenario_label: "情境设定",
    coach_answer_label: "你的回答",
    coach_answer_placeholder: "用自己的话分析并作答…（Enter 发送，Shift+Enter 换行）",
    coach_submit_btn: "提交并评分",
    coach_grading: "AI 正在批改…",
    coach_score_label: "理解得分",
    coach_strengths: "掌握亮点",
    coach_missed: "遗漏要点",
    coach_model_answer: "参考范例回答",
    coach_apply_sm2: "同步记录 SM-2 复习（已高亮推荐评分）",
    coach_sm2_recorded: "已记录复习！下次复习间隔：{interval}",
    coach_mnemonic_title: "AI 助记与直觉解析",
    coach_mnemonic_hook: "记忆口诀 / 锚点",
    coach_mnemonic_analogy: "生活类比",
    coach_mnemonic_deep: "底层直觉",
    coach_empty_prompt: "请在左侧选择牌组并开始一道情境题，检验真实应用能力。",
    // Errors
    err_ai_unconfigured_title: "AI 模型服务暂不可用",
    err_ai_unconfigured_body: "当前环境未配置 SPACE_API_URL 或 SPACE_APP_TOKEN。本地牌组管理、SM-2 间隔复习与导入导出仍可完全离线使用。",
    err_ai_failed_title: "AI 请求失败",
    err_generic: "操作失败：{error}",
  },
} as const;

type Lang = keyof typeof MESSAGES;
type Key = keyof (typeof MESSAGES)["en"];
type Theme = "system" | "light" | "dark";
type TabMode = "study" | "cards" | "generate" | "coach";
type CardFilter = "all" | "due" | "new" | "learning" | "mastered";

interface DeckSummary {
  id: string;
  name: string;
  description: string;
  color: string;
  totalCards: number;
  dueCards: number;
  newCards: number;
  learningCards: number;
  masteredCards: number;
}

interface RatingPreview {
  intervalDays: number;
  dueAt: string;
  labelEn: string;
  labelZh: string;
}

interface CardRecord {
  id: string;
  deckId: string;
  front: string;
  back: string;
  hint: string;
  explanation: string;
  tags: string[];
  sourceExcerpt: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  dueAt: string;
  lastReviewedAt: string | null;
  mastery: "new" | "learning" | "mastered";
  isDue: boolean;
  previews: Record<"1" | "2" | "3" | "4", RatingPreview>;
}

interface StudyStats {
  dueToday: number;
  reviewedToday: number;
  dailyGoal: number;
  streakDays: number;
  totalDecks: number;
  totalCards: number;
  accuracyToday: number | null;
  mastery: { new: number; learning: number; mastered: number };
}

interface AttachedFile {
  id: string;
  name: string;
  size: number;
  content: string;
}

interface DraftGeneratedCard {
  selected: boolean;
  front: string;
  back: string;
  hint: string;
  explanation: string;
  tags: string[];
  sourceExcerpt: string;
}

interface QuizState {
  card: CardRecord | null;
  scenario: string;
  question: string;
  rubricPoints: string[];
  answerDraft: string;
  peekCard: boolean;
  loadingQuiz: boolean;
  loadingGrade: boolean;
  loadingMnemonic: boolean;
  grade: {
    score: number;
    verdict: string;
    feedback: string;
    strengths: string[];
    missedPoints: string[];
    modelAnswer: string;
    suggestedRating: 1 | 2 | 3 | 4;
  } | null;
  sm2Recorded: boolean;
  mnemonic: { mnemonic: string; analogy: string; deepExplanation: string } | null;
  error: { code?: string; message: string } | null;
}

const MAX_FILE_BYTES = 512 * 1024;
const ALLOWED_EXT = /\.(txt|md|csv)$/i;
const DECK_COLORS = ["indigo", "emerald", "amber", "rose", "sky", "violet"] as const;

const root = document.documentElement;
const savePref = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore storage errors in private browsing
  }
};

let lang: Lang = root.lang.startsWith("zh") ? "zh" : "en";
let theme: Theme = (root.dataset.theme as Theme | undefined) ?? "system";
const initialQuery = new URLSearchParams(location.search);
if (initialQuery.get("lang")) savePref("flashcard-coach.lang", lang);

function t(key: Key, vars: Record<string, string | number> = {}): string {
  return MESSAGES[lang][key].replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function localDateYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatIntervalShort(days: number): string {
  if (days <= 0) return lang === "zh" ? "新卡" : "New";
  if (days < 1) {
    const h = Math.max(1, Math.round(days * 24));
    return lang === "zh" ? `${h}小时` : `${h}h`;
  }
  const d = Math.round(days);
  return lang === "zh" ? `${d}天` : `${d}d`;
}

const THEME_ICONS: Record<Theme, string> = {
  system: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  light:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  dark: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
};

// ================= APPLICATION STATE =================
const state = {
  tab: (["study", "cards", "generate", "coach"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "study") as TabMode,
  decks: [] as DeckSummary[],
  selectedDeckId: initialQuery.get("deck") || ("all" as string),
  stats: {
    dueToday: 0,
    reviewedToday: 0,
    dailyGoal: 20,
    streakDays: 0,
    totalDecks: 0,
    totalCards: 0,
    accuracyToday: null,
    mastery: { new: 0, learning: 0, mastered: 0 },
  } as StudyStats,
  // Study state
  studyQueue: [] as CardRecord[],
  studyIndex: 0,
  studyCram: false,
  studyFlipped: false,
  studyShowHint: false,
  studyCardStartedAt: Date.now(),
  studySessionReviewed: 0,
  studySessionPassed: 0,
  studyMnemonic: null as { cardId: string; mnemonic: string; analogy: string; deepExplanation: string } | null,
  studyMnemonicLoading: false,
  studyError: null as { code?: string; message: string } | null,
  // Cards manager state
  cards: [] as CardRecord[],
  cardsSearch: "",
  cardsFilter: "all" as CardFilter,
  // AI Generator state
  genNotes: "",
  genFiles: [] as AttachedFile[],
  genCount: 10,
  genDifficulty: "standard" as "foundational" | "standard" | "advanced",
  genTargetDeckId: "__new__",
  genLoading: false,
  genSaving: false,
  genError: null as { code?: string; message: string } | null,
  genSuggestedDeckName: "",
  genSuggestedDescription: "",
  genPreviewCards: [] as DraftGeneratedCard[],
  // AI Coach state
  coach: {
    card: null,
    scenario: "",
    question: "",
    rubricPoints: [],
    answerDraft: "",
    peekCard: false,
    loadingQuiz: false,
    loadingGrade: false,
    loadingMnemonic: false,
    grade: null,
    sm2Recorded: false,
    mnemonic: null,
    error: null,
  } as QuizState,
  // Modal state
  modalOpen: false,
};

// ================= API CLIENT =================
async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  const data = (await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }))) as T & {
    ok?: boolean;
    error?: string;
    code?: string;
  };
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Request failed (${res.status})`) as Error & { code?: string };
    err.code = data.code;
    throw err;
  }
  return data;
}

function showToast(msg: string): void {
  const host = document.getElementById("toastHost")!;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function renderAiErrorBanner(err: { code?: string; message: string } | null): string {
  if (!err) return "";
  const isUnconfigured = err.code === "AI_UNCONFIGURED";
  const title = isUnconfigured ? t("err_ai_unconfigured_title") : t("err_ai_failed_title");
  const body = isUnconfigured ? t("err_ai_unconfigured_body") : err.message;
  return `
    <div class="banner banner-error" role="alert">
      <div>
        <strong>${esc(title)}</strong>
        <div>${esc(body)}</div>
      </div>
    </div>
  `;
}

// ================= DATA LOADING =================
async function refreshDecksAndStats(): Promise<void> {
  const data = await apiFetch<{ ok: true; decks: DeckSummary[]; stats: StudyStats }>(
    `api/decks?date=${encodeURIComponent(localDateYmd())}`,
  );
  state.decks = data.decks;
  state.stats = data.stats;
  if (state.selectedDeckId !== "all" && !state.decks.some((d) => d.id === state.selectedDeckId)) {
    state.selectedDeckId = state.decks[0]?.id ?? "all";
  }
}

async function refreshStudyQueue(resetSession = false): Promise<void> {
  const params = new URLSearchParams();
  if (state.selectedDeckId !== "all") params.set("deckId", state.selectedDeckId);
  if (state.studyCram) params.set("cram", "1");
  const data = await apiFetch<{ ok: true; cards: CardRecord[] }>(`api/study/queue?${params.toString()}`);
  state.studyQueue = data.cards;
  state.studyIndex = 0;
  state.studyFlipped = false;
  state.studyShowHint = false;
  state.studyCardStartedAt = Date.now();
  state.studyMnemonic = null;
  state.studyError = null;
  if (resetSession) {
    state.studySessionReviewed = 0;
    state.studySessionPassed = 0;
  }
}

async function refreshCardsList(): Promise<void> {
  const params = new URLSearchParams();
  if (state.selectedDeckId !== "all") params.set("deckId", state.selectedDeckId);
  if (state.cardsSearch.trim()) params.set("q", state.cardsSearch.trim());
  if (state.cardsFilter !== "all") params.set("filter", state.cardsFilter);
  const data = await apiFetch<{ ok: true; cards: CardRecord[] }>(`api/cards?${params.toString()}`);
  state.cards = data.cards;
}

async function reloadAll(resetStudySession = false): Promise<void> {
  await refreshDecksAndStats();
  if (state.tab === "study") {
    await refreshStudyQueue(resetStudySession);
  } else if (state.tab === "cards") {
    await refreshCardsList();
  }
  renderAll();
}

// ================= CHROME & PREFS =================
function paintChrome(): void {
  root.lang = lang === "zh" ? "zh-CN" : "en";
  document.title = t("title");
  for (const el of document.querySelectorAll<HTMLElement>("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n as Key);
  }
  const menuBtn = document.getElementById("menuBtn")!;
  menuBtn.setAttribute("aria-label", t("menu_label"));

  const langsEl = document.getElementById("langs")!;
  langsEl.setAttribute("aria-label", t("language"));
  for (const b of langsEl.querySelectorAll<HTMLElement>("[data-lang]")) {
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
  }

  const themeBtn = document.getElementById("theme") as HTMLButtonElement;
  themeBtn.title = `${t(`theme_${theme}`)} (${t("themeNext")})`;
  themeBtn.setAttribute("aria-label", themeBtn.title);
  themeBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${THEME_ICONS[theme]}</svg>`;

  const tabsEl = document.getElementById("modeTabs")!;
  for (const btn of tabsEl.querySelectorAll<HTMLButtonElement>("[data-tab]")) {
    btn.setAttribute("aria-selected", String(btn.dataset.tab === state.tab));
  }
}

// ================= RENDER SIDEBAR & STATS =================
function renderSidebar(): void {
  const host = document.getElementById("deckList")!;
  const totalDue = state.decks.reduce((acc, d) => acc + d.dueCards, 0);
  const totalCards = state.decks.reduce((acc, d) => acc + d.totalCards, 0);

  const allItem = `
    <div class="deck-item ${state.selectedDeckId === "all" ? "active" : ""}" data-select-deck="all" role="button" tabindex="0">
      <div class="deck-item-top">
        <span class="deck-dot dot-indigo"></span>
        <span class="deck-name">${esc(t("all_decks"))}</span>
        <span class="due-pill ${totalDue === 0 ? "zero" : ""}">${totalDue}</span>
      </div>
      <div class="deck-meta-row">
        <span>${esc(t("cards_count", { count: totalCards }))}</span>
      </div>
    </div>
  `;

  const deckItems = state.decks
    .map((deck) => {
      const mPct = deck.totalCards > 0 ? Math.round((deck.masteredCards / deck.totalCards) * 100) : 0;
      const lPct = deck.totalCards > 0 ? Math.round((deck.learningCards / deck.totalCards) * 100) : 0;
      return `
        <div class="deck-item ${state.selectedDeckId === deck.id ? "active" : ""}" data-select-deck="${esc(deck.id)}" role="button" tabindex="0">
          <div class="deck-item-top">
            <span class="deck-dot dot-${esc(deck.color)}"></span>
            <span class="deck-name" title="${esc(deck.name)}">${esc(deck.name)}</span>
            <span class="due-pill ${deck.dueCards === 0 ? "zero" : ""}">${deck.dueCards}</span>
          </div>
          <div class="deck-mini-bar" aria-hidden="true">
            <div class="seg-mastered" style="width:${mPct}%"></div>
            <div class="seg-learning" style="width:${lPct}%"></div>
          </div>
          <div class="deck-meta-row">
            <span>${esc(t("cards_count", { count: deck.totalCards }))}</span>
            <span class="deck-actions-inline">
              <button type="button" class="mini-act-btn" data-edit-deck="${esc(deck.id)}" title="${esc(t("edit"))}">${esc(t("edit"))}</button>
              <button type="button" class="mini-act-btn danger" data-delete-deck="${esc(deck.id)}" title="${esc(t("del"))}">${esc(t("del"))}</button>
            </span>
          </div>
        </div>
      `;
    })
    .join("");

  host.innerHTML = allItem + deckItems;
}

function renderStatsStrip(): void {
  const s = state.stats;
  const pct = Math.min(100, Math.round((s.reviewedToday / Math.max(1, s.dailyGoal)) * 100));
  const total = Math.max(1, s.totalCards);
  const mPct = Math.round((s.mastery.mastered / total) * 100);
  const lPct = Math.round((s.mastery.learning / total) * 100);
  const nPct = Math.max(0, 100 - mPct - lPct);

  document.getElementById("statsStrip")!.innerHTML = `
    <div class="stat-cell">
      <div>
        <span class="stat-label">${esc(t("stat_due"))}</span>
        <span class="stat-value ${s.dueToday > 0 ? "accent" : "good"}">${s.dueToday}</span>
      </div>
    </div>
    <div class="stat-cell goal-wrap">
      <div>
        <span class="stat-label">${esc(t("stat_reviewed"))}</span>
        <span class="stat-value">${s.reviewedToday} / ${s.dailyGoal}</span>
      </div>
      <div class="goal-bar-track" aria-hidden="true">
        <div class="goal-bar-fill ${pct >= 100 ? "done" : ""}" style="width:${pct}%"></div>
      </div>
      <button type="button" class="goal-edit-btn" id="editGoalBtn" title="${esc(t("stat_goal"))}">${esc(t("stat_goal"))}</button>
    </div>
    <div class="stat-cell">
      <div>
        <span class="stat-label">${esc(t("stat_streak"))}</span>
        <span class="stat-value warm">${esc(t("stat_days", { n: s.streakDays }))}</span>
      </div>
    </div>
    <div class="mastery-cell">
      <div class="mastery-bar" aria-label="${esc(t("stat_mastery"))}">
        <div class="m-mastered" style="width:${mPct}%"></div>
        <div class="m-learning" style="width:${lPct}%"></div>
        <div class="m-new" style="width:${nPct}%"></div>
      </div>
      <div class="mastery-legend">
        <span><i class="legend-dot" style="background:var(--accent)"></i>${esc(t("mastery_mastered"))} ${s.mastery.mastered}</span>
        <span><i class="legend-dot" style="background:var(--warn)"></i>${esc(t("mastery_learning"))} ${s.mastery.learning}</span>
        <span><i class="legend-dot" style="background:var(--border-strong)"></i>${esc(t("mastery_new"))} ${s.mastery.new}</span>
      </div>
    </div>
  `;
}

// ================= TAB 1: STUDY STAGE =================
function getActiveDeckName(): string {
  if (state.selectedDeckId === "all") return t("all_decks");
  return state.decks.find((d) => d.id === state.selectedDeckId)?.name ?? t("all_decks");
}

function renderStudyTab(): string {
  const deckName = getActiveDeckName();
  const activeDeck = state.decks.find((d) => d.id === state.selectedDeckId);
  const hasAnyCardsInScope = state.selectedDeckId === "all" ? state.stats.totalCards > 0 : (activeDeck?.totalCards ?? 0) > 0;

  if (!hasAnyCardsInScope) {
    return `
      <div class="stage-inner">
        <div class="complete-card">
          <div class="complete-badge">✦</div>
          <h2>${esc(t("empty_deck_title"))}</h2>
          <p style="margin:0;color:var(--muted);max-width:460px;">${esc(t("empty_deck_sub"))}</p>
          <div class="flip-bar">
            <button type="button" class="btn btn-primary" data-action="open-new-card">${esc(t("add_card"))}</button>
            <button type="button" class="btn" data-go-tab="generate">${esc(t("complete_gen_btn"))}</button>
            <button type="button" class="btn btn-ghost" data-action="open-import">${esc(t("import_deck"))}</button>
          </div>
        </div>
      </div>
    `;
  }

  const card = state.studyQueue[state.studyIndex];
  const totalInQueue = state.studyQueue.length;

  if (!card) {
    const accuracy =
      state.studySessionReviewed > 0
        ? `${Math.round((state.studySessionPassed / state.studySessionReviewed) * 100)}%`
        : state.stats.accuracyToday !== null
          ? `${state.stats.accuracyToday}%`
          : "—";
    const completedMsg = state.studySessionReviewed > 0 ? t("complete_sub_done") : t("complete_sub_empty");

    return `
      <div class="stage-inner">
        <div class="study-header">
          <div class="study-title-group">
            <h2 class="study-title">${esc(deckName)}</h2>
          </div>
        </div>
        <div class="complete-card">
          <div class="complete-badge">✓</div>
          <h2>${esc(t("complete_title"))}</h2>
          <p style="margin:0;color:var(--muted);max-width:460px;">${esc(completedMsg)}</p>
          <div class="complete-metrics">
            <div class="complete-metric">
              <strong>${state.studySessionReviewed || state.stats.reviewedToday}</strong>
              <span>${esc(t("complete_reviewed"))}</span>
            </div>
            <div class="complete-metric">
              <strong>${accuracy}</strong>
              <span>${esc(t("complete_accuracy"))}</span>
            </div>
            <div class="complete-metric">
              <strong>${esc(t("stat_days", { n: state.stats.streakDays }))}</strong>
              <span>${esc(t("complete_streak"))}</span>
            </div>
          </div>
          <div class="flip-bar">
            <button type="button" class="btn btn-primary" data-action="start-cram">${esc(t("complete_cram_btn"))}</button>
            <button type="button" class="btn" data-go-tab="coach">${esc(t("complete_coach_btn"))}</button>
            <button type="button" class="btn btn-ghost" data-go-tab="generate">${esc(t("complete_gen_btn"))}</button>
          </div>
        </div>
      </div>
    `;
  }

  const progressPct = Math.round(((state.studyIndex + (state.studyFlipped ? 0.5 : 0)) / Math.max(1, totalInQueue)) * 100);
  const statusPillClass =
    card.mastery === "new" ? "pill-new" : card.mastery === "mastered" ? "pill-mastered" : card.isDue ? "pill-due" : "pill-learning";
  const statusLabel =
    card.mastery === "new"
      ? t("status_new")
      : card.mastery === "mastered"
        ? t("status_mastered")
        : card.isDue
          ? t("status_due")
          : t("status_learning");

  const mnemonicHtml =
    state.studyMnemonic && state.studyMnemonic.cardId === card.id
      ? `
        <div class="mnemonic-panel">
          <div class="card-explain-title">${esc(t("coach_mnemonic_title"))}</div>
          ${state.studyMnemonic.mnemonic ? `<div><strong>${esc(t("coach_mnemonic_hook"))}:</strong> ${esc(state.studyMnemonic.mnemonic)}</div>` : ""}
          ${state.studyMnemonic.analogy ? `<div><strong>${esc(t("coach_mnemonic_analogy"))}:</strong> ${esc(state.studyMnemonic.analogy)}</div>` : ""}
          ${state.studyMnemonic.deepExplanation ? `<div style="color:var(--text-2)">${esc(state.studyMnemonic.deepExplanation)}</div>` : ""}
        </div>
      `
      : "";

  const previewLabel = (r: "1" | "2" | "3" | "4") => (lang === "zh" ? card.previews[r].labelZh : card.previews[r].labelEn);

  return `
    <div class="stage-inner">
      <div class="study-header">
        <div class="study-title-group">
          <h2 class="study-title">${esc(deckName)}</h2>
          <span class="pill">${state.studyIndex + 1} / ${totalInQueue}</span>
          <span class="pill ${statusPillClass}">${esc(statusLabel)}</span>
        </div>
        <div class="flip-bar" style="gap:0.45rem;">
          <button type="button" class="btn btn-sm ${state.studyCram ? "btn-primary" : "btn-ghost"}" data-action="toggle-cram">
            ${esc(state.studyCram ? t("study_due_only") : t("study_cram"))}
          </button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="quiz-card" data-card-id="${esc(card.id)}">
            ✦ ${esc(t("study_quiz_this"))}
          </button>
        </div>
      </div>

      <div class="study-progress-track" aria-hidden="true">
        <div class="study-progress-fill" style="width:${progressPct}%"></div>
      </div>

      ${renderAiErrorBanner(state.studyError)}

      <div class="flashcard-scene">
        <div class="flashcard-3d ${state.studyFlipped ? "is-flipped" : ""}">
          <!-- FRONT FACE -->
          <div class="card-face card-face-front" data-action="flip-card">
            <div class="face-top">
              <span class="face-label">${esc(t("card_front_label"))}</span>
              <div class="face-tags">
                ${card.tags.map((tg) => `<span class="tag-chip">#${esc(tg)}</span>`).join("")}
              </div>
            </div>

            <div class="card-main-text">${esc(card.front)}</div>

            ${
              state.studyShowHint
                ? `<div class="card-hint-box"><strong>${esc(t("card_show_hint"))}:</strong> ${esc(card.hint || t("card_no_hint"))}</div>`
                : ""
            }

            <div class="face-foot">
              <span>${esc(t("card_click_flip"))}</span>
              <span class="kbd">Space</span>
            </div>
          </div>

          <!-- BACK FACE -->
          <div class="card-face card-face-back">
            <div class="face-top">
              <span class="face-label">${esc(t("card_back_label"))}</span>
              <div class="flip-bar" style="gap:0.4rem;">
                <button type="button" class="btn btn-sm btn-ghost" data-action="study-mnemonic" ${state.studyMnemonicLoading ? "disabled" : ""}>
                  ${state.studyMnemonicLoading ? `<span class="spinner"></span> ${esc(t("card_mnemonic_loading"))}` : `✦ ${esc(t("card_mnemonic_btn"))}`}
                </button>
                <button type="button" class="btn btn-sm btn-ghost" data-action="quiz-card" data-card-id="${esc(card.id)}">
                  ${esc(t("study_quiz_this"))}
                </button>
              </div>
            </div>

            <div style="color:var(--muted);font-size:0.86rem;white-space:pre-line;">${esc(card.front)}</div>
            <div class="card-answer-text">${esc(card.back)}</div>

            ${
              card.explanation
                ? `<div class="card-explain-box"><div class="card-explain-title">${esc(t("card_explanation"))}</div>${esc(card.explanation)}</div>`
                : ""
            }
            ${card.sourceExcerpt ? `<blockquote class="card-source-quote">${esc(card.sourceExcerpt)}</blockquote>` : ""}
            ${mnemonicHtml}

            <div class="face-foot">
              <span>${esc(t("interval_info", { interval: formatIntervalShort(card.intervalDays), ease: card.easeFactor.toFixed(2) }))}</span>
              <button type="button" class="mini-act-btn" data-action="flip-card">↺</button>
            </div>
          </div>
        </div>
      </div>

      <div class="study-controls">
        ${
          !state.studyFlipped
            ? `
              <div class="flip-bar">
                <button type="button" class="btn btn-ghost" data-action="toggle-hint">
                  ${esc(state.studyShowHint ? t("card_hide_hint") : t("card_show_hint"))} <span class="kbd">H</span>
                </button>
                <button type="button" class="btn btn-primary btn-lg" data-action="flip-card">
                  ${esc(t("card_show_answer"))} <span class="kbd" style="background:rgba(255,255,255,0.2);border-color:transparent;color:inherit;">Space</span>
                </button>
              </div>
            `
            : `
              <div class="rating-grid">
                <button type="button" class="rate-btn rate-1" data-rate="1">
                  <span class="rate-head"><span class="kbd">1</span> ${esc(t("rate_1"))}</span>
                  <span class="rate-interval">${esc(previewLabel("1"))}</span>
                </button>
                <button type="button" class="rate-btn rate-2" data-rate="2">
                  <span class="rate-head"><span class="kbd">2</span> ${esc(t("rate_2"))}</span>
                  <span class="rate-interval">${esc(previewLabel("2"))}</span>
                </button>
                <button type="button" class="rate-btn rate-3" data-rate="3">
                  <span class="rate-head"><span class="kbd">3</span> ${esc(t("rate_3"))}</span>
                  <span class="rate-interval">${esc(previewLabel("3"))}</span>
                </button>
                <button type="button" class="rate-btn rate-4" data-rate="4">
                  <span class="rate-head"><span class="kbd">4</span> ${esc(t("rate_4"))}</span>
                  <span class="rate-interval">${esc(previewLabel("4"))}</span>
                </button>
              </div>
            `
        }
        <div class="shortcut-bar">
          <span><span class="kbd">Space</span> ${esc(t("shortcut_flip"))}</span>
          <span><span class="kbd">1</span>–<span class="kbd">4</span> ${esc(t("shortcut_rate"))}</span>
          <span><span class="kbd">H</span> ${esc(t("shortcut_hint"))}</span>
        </div>
      </div>
    </div>
  `;
}

// ================= TAB 2: CARDS MANAGER =================
function renderCardsTab(): string {
  const activeDeck = state.decks.find((d) => d.id === state.selectedDeckId);
  const filters: CardFilter[] = ["all", "due", "new", "learning", "mastered"];

  const exportButtons = activeDeck
    ? `
      <a class="btn btn-sm btn-ghost" href="api/decks/${encodeURIComponent(activeDeck.id)}/export?format=json" download>${esc(t("export_json"))}</a>
      <a class="btn btn-sm btn-ghost" href="api/decks/${encodeURIComponent(activeDeck.id)}/export?format=tsv" download>${esc(t("export_tsv"))}</a>
    `
    : "";

  const listHtml =
    state.cards.length === 0
      ? `<div class="panel-card empty-state"><p style="margin:0;">${esc(t("no_cards_match"))}</p></div>`
      : `
        <div class="cards-grid">
          ${state.cards
            .map((c) => {
              const badgeClass =
                c.mastery === "new" ? "pill-new" : c.mastery === "mastered" ? "pill-mastered" : c.isDue ? "pill-due" : "pill-learning";
              const badgeText =
                c.mastery === "new"
                  ? t("status_new")
                  : c.mastery === "mastered"
                    ? t("status_mastered")
                    : c.isDue
                      ? t("status_due")
                      : t("status_learning");
              return `
                <article class="card-tile">
                  <div class="face-top">
                    <span class="pill ${badgeClass}">${esc(badgeText)}</span>
                    <div class="face-tags">${c.tags.slice(0, 3).map((tg) => `<span class="tag-chip">#${esc(tg)}</span>`).join("")}</div>
                  </div>
                  <div class="card-tile-front">${esc(c.front)}</div>
                  <div class="card-tile-back">${esc(c.back)}</div>
                  <div class="card-tile-foot">
                    <span>${esc(formatIntervalShort(c.intervalDays))} · EF ${c.easeFactor.toFixed(2)}</span>
                    <span class="deck-actions-inline" style="opacity:1;">
                      <button type="button" class="mini-act-btn" data-action="quiz-card" data-card-id="${esc(c.id)}">✦ ${esc(t("study_quiz_this"))}</button>
                      <button type="button" class="mini-act-btn" data-edit-card="${esc(c.id)}">${esc(t("edit"))}</button>
                      <button type="button" class="mini-act-btn danger" data-delete-card="${esc(c.id)}">${esc(t("del"))}</button>
                    </span>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      `;

  return `
    <div class="stage-inner wide">
      <div class="panel-card" style="display:flex;flex-direction:column;gap:0.85rem;">
        <div class="toolbar">
          <div class="study-title-group">
            <h2 class="study-title">${esc(getActiveDeckName())}</h2>
            <span class="pill">${esc(t("cards_count", { count: state.cards.length }))}</span>
          </div>
          <div class="flip-bar" style="gap:0.45rem;">
            <button type="button" class="btn btn-sm btn-primary" data-action="open-new-card">${esc(t("add_card"))}</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="open-import">${esc(t("import_deck"))}</button>
            ${exportButtons}
          </div>
        </div>

        <div class="toolbar">
          <input type="search" class="search-input" id="cardsSearchInput" value="${esc(state.cardsSearch)}" placeholder="${esc(t("search_placeholder"))}" aria-label="${esc(t("search_placeholder"))}" />
          <div class="filter-pills">
            ${filters
              .map(
                (f) =>
                  `<button type="button" class="filter-pill ${state.cardsFilter === f ? "active" : ""}" data-card-filter="${f}">${esc(t(`filter_${f}` as Key))}</button>`,
              )
              .join("")}
          </div>
        </div>
      </div>

      ${listHtml}
    </div>
  `;
}

// ================= TAB 3: AI GENERATOR =================
function renderGenerateTab(): string {
  const selectedCount = state.genPreviewCards.filter((c) => c.selected).length;
  const deckOptions = [
    `<option value="__new__" ${state.genTargetDeckId === "__new__" ? "selected" : ""}>${esc(t("gen_new_deck_opt"))}</option>`,
    ...state.decks.map(
      (d) => `<option value="${esc(d.id)}" ${state.genTargetDeckId === d.id ? "selected" : ""}>${esc(d.name)}</option>`,
    ),
  ].join("");

  const previewHtml =
    state.genPreviewCards.length > 0
      ? `
        <div class="panel-card" style="display:flex;flex-direction:column;gap:0.9rem;">
          <div class="toolbar">
            <h3 style="margin:0;font-family:var(--font-serif);font-size:1.05rem;">${esc(t("gen_preview_title", { selected: selectedCount, total: state.genPreviewCards.length }))}</h3>
            <div class="flip-bar" style="gap:0.45rem;">
              <button type="button" class="btn btn-sm btn-ghost" data-action="gen-select-all">${esc(t("gen_select_all"))}</button>
              <button type="button" class="btn btn-sm btn-ghost" data-action="gen-deselect-all">${esc(t("gen_deselect_all"))}</button>
            </div>
          </div>

          ${
            state.genTargetDeckId === "__new__"
              ? `
                <div class="field-group">
                  <label class="field-label" for="genDeckNameInput">${esc(t("gen_suggested_name"))}</label>
                  <input type="text" class="input" id="genDeckNameInput" value="${esc(state.genSuggestedDeckName)}" placeholder="${esc(t("deck_name_placeholder"))}" />
                </div>
              `
              : ""
          }

          <div style="display:flex;flex-direction:column;gap:0.65rem;">
            ${state.genPreviewCards
              .map(
                (card, idx) => `
                  <div class="preview-card-item">
                    <input type="checkbox" data-gen-toggle="${idx}" ${card.selected ? "checked" : ""} aria-label="Select card ${idx + 1}" style="margin-top:0.35rem;" />
                    <div class="preview-card-fields">
                      <div class="field-group">
                        <label class="field-label">${esc(t("card_front_label"))}</label>
                        <textarea class="textarea" style="min-height:74px;" data-gen-front="${idx}">${esc(card.front)}</textarea>
                      </div>
                      <div class="field-group">
                        <label class="field-label">${esc(t("card_back_label"))}</label>
                        <textarea class="textarea" style="min-height:74px;" data-gen-back="${idx}">${esc(card.back)}</textarea>
                      </div>
                    </div>
                  </div>
                `,
              )
              .join("")}
          </div>

          <div class="toolbar" style="justify-content:flex-end;">
            <button type="button" class="btn btn-primary btn-lg" data-action="gen-save" ${selectedCount === 0 || state.genSaving ? "disabled" : ""}>
              ${state.genSaving ? `<span class="spinner"></span>` : ""} ${esc(t("gen_save_btn", { count: selectedCount }))}
            </button>
          </div>
        </div>
      `
      : "";

  return `
    <div class="stage-inner">
      <div class="panel-card" style="display:flex;flex-direction:column;gap:1rem;">
        <div>
          <h2 class="study-title">${esc(t("gen_heading"))}</h2>
          <p style="margin:0.25rem 0 0;font-size:0.88rem;color:var(--muted);">${esc(t("gen_sub"))}</p>
        </div>

        ${renderAiErrorBanner(state.genError)}

        <div class="field-group">
          <label class="field-label" for="genNotesInput">${esc(t("gen_notes_label"))}</label>
          <textarea class="textarea" id="genNotesInput" placeholder="${esc(t("gen_notes_placeholder"))}">${esc(state.genNotes)}</textarea>
        </div>

        <div class="file-dropzone" id="genDropzone">
          <div class="file-row">
            <div>
              <button type="button" class="btn btn-sm" id="genAttachBtn">📎 ${esc(t("gen_attach_btn"))}</button>
              <input type="file" id="genFileInput" accept=".txt,.md,.csv,text/plain,text/markdown,text/csv" multiple hidden />
            </div>
            <span class="file-hint">${esc(t("gen_file_hint"))}</span>
          </div>
          ${
            state.genFiles.length > 0
              ? `
                <div class="file-pills">
                  ${state.genFiles
                    .map(
                      (f) => `
                        <span class="file-pill">
                          <span>${esc(f.name)}</span>
                          <span class="file-size">${esc(formatBytes(f.size))}</span>
                          <button type="button" class="file-pill-remove" data-remove-file="${esc(f.id)}" aria-label="${esc(t("del"))} ${esc(f.name)}">×</button>
                        </span>
                      `,
                    )
                    .join("")}
                </div>
              `
              : ""
          }
        </div>

        <div class="gen-controls-grid">
          <div class="field-group">
            <label class="field-label" for="genCountSelect">${esc(t("gen_count_label"))}</label>
            <select class="select" id="genCountSelect">
              ${[5, 10, 15].map((n) => `<option value="${n}" ${state.genCount === n ? "selected" : ""}>${esc(t("gen_count_n", { n }))}</option>`).join("")}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="genDiffSelect">${esc(t("gen_diff_label"))}</label>
            <select class="select" id="genDiffSelect">
              <option value="foundational" ${state.genDifficulty === "foundational" ? "selected" : ""}>${esc(t("diff_foundational"))}</option>
              <option value="standard" ${state.genDifficulty === "standard" ? "selected" : ""}>${esc(t("diff_standard"))}</option>
              <option value="advanced" ${state.genDifficulty === "advanced" ? "selected" : ""}>${esc(t("diff_advanced"))}</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="genTargetSelect">${esc(t("gen_target_label"))}</label>
            <select class="select" id="genTargetSelect">${deckOptions}</select>
          </div>
        </div>

        <div class="toolbar" style="justify-content:flex-end;">
          <button type="button" class="btn btn-primary btn-lg" data-action="run-generate" ${state.genLoading ? "disabled" : ""}>
            ${state.genLoading ? `<span class="spinner"></span> ${esc(t("gen_loading"))}` : `✦ ${esc(t("gen_btn"))}`}
          </button>
        </div>
      </div>

      ${previewHtml}
    </div>
  `;
}

// ================= TAB 4: AI COACH & SITUATIONAL QUIZ =================
function renderCoachTab(): string {
  const c = state.coach;
  const hasQuiz = Boolean(c.card && c.question);

  const scoreClass = c.grade ? (c.grade.score >= 80 ? "score-high" : c.grade.score >= 55 ? "score-mid" : "score-low") : "";

  const gradeHtml = c.grade && c.card
    ? `
      <div class="panel-card" style="display:flex;flex-direction:column;gap:0.95rem;">
        <div class="score-header">
          <div class="score-ring ${scoreClass}">${c.grade.score}</div>
          <div style="flex:1;">
            <div style="font-size:0.75rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.06em;">${esc(t("coach_score_label"))}</div>
            <div style="font-family:var(--font-serif);font-size:1.12rem;font-weight:700;">${esc(c.grade.verdict)}</div>
            <p style="margin:0.3rem 0 0;font-size:0.9rem;color:var(--text-2);">${esc(c.grade.feedback)}</p>
          </div>
        </div>

        ${
          c.grade.strengths.length > 0 || c.grade.missedPoints.length > 0
            ? `
              <div class="coach-lists">
                <div class="coach-list-box">
                  <div class="card-explain-title" style="color:var(--good);">${esc(t("coach_strengths"))}</div>
                  <ul>${c.grade.strengths.map((s) => `<li>${esc(s)}</li>`).join("") || "<li>—</li>"}</ul>
                </div>
                <div class="coach-list-box">
                  <div class="card-explain-title" style="color:var(--danger);">${esc(t("coach_missed"))}</div>
                  <ul>${c.grade.missedPoints.map((s) => `<li>${esc(s)}</li>`).join("") || "<li>—</li>"}</ul>
                </div>
              </div>
            `
            : ""
        }

        ${
          c.grade.modelAnswer
            ? `<div class="card-explain-box"><div class="card-explain-title">${esc(t("coach_model_answer"))}</div>${esc(c.grade.modelAnswer)}</div>`
            : ""
        }

        ${
          !c.sm2Recorded
            ? `
              <div style="display:flex;flex-direction:column;gap:0.55rem;">
                <div class="field-label">${esc(t("coach_apply_sm2"))}</div>
                <div class="rating-grid">
                  ${([1, 2, 3, 4] as const)
                    .map((r) => {
                      const key = String(r) as "1" | "2" | "3" | "4";
                      const preview = lang === "zh" ? c.card!.previews[key].labelZh : c.card!.previews[key].labelEn;
                      const isSug = c.grade!.suggestedRating === r;
                      return `
                        <button type="button" class="rate-btn rate-${r} ${isSug ? "suggested" : ""}" data-coach-rate="${r}">
                          <span class="rate-head">${esc(t(`rate_${r}` as Key))}</span>
                          <span class="rate-interval">${esc(preview)}</span>
                        </button>
                      `;
                    })
                    .join("")}
                </div>
              </div>
            `
            : ""
        }
      </div>
    `
    : "";

  const mnemonicHtml = c.mnemonic
    ? `
      <div class="mnemonic-panel">
        <div class="card-explain-title">${esc(t("coach_mnemonic_title"))}</div>
        ${c.mnemonic.mnemonic ? `<div><strong>${esc(t("coach_mnemonic_hook"))}:</strong> ${esc(c.mnemonic.mnemonic)}</div>` : ""}
        ${c.mnemonic.analogy ? `<div><strong>${esc(t("coach_mnemonic_analogy"))}:</strong> ${esc(c.mnemonic.analogy)}</div>` : ""}
        ${c.mnemonic.deepExplanation ? `<div style="color:var(--text-2)"><strong>${esc(t("coach_mnemonic_deep"))}:</strong> ${esc(c.mnemonic.deepExplanation)}</div>` : ""}
      </div>
    `
    : "";

  return `
    <div class="stage-inner">
      <div class="panel-card" style="display:flex;flex-direction:column;gap:0.9rem;">
        <div class="toolbar">
          <div>
            <h2 class="study-title">${esc(t("coach_heading"))}</h2>
            <p style="margin:0.2rem 0 0;font-size:0.86rem;color:var(--muted);">${esc(t("coach_sub"))}</p>
          </div>
          <div class="flip-bar" style="gap:0.45rem;">
            <button type="button" class="btn btn-primary" data-action="coach-new-quiz" ${c.loadingQuiz ? "disabled" : ""}>
              ${c.loadingQuiz ? `<span class="spinner"></span> ${esc(t("coach_generating"))}` : `✦ ${esc(t("coach_new_question"))}`}
            </button>
            ${
              c.card
                ? `
                  <button type="button" class="btn btn-ghost" data-action="coach-mnemonic" ${c.loadingMnemonic ? "disabled" : ""}>
                    ${c.loadingMnemonic ? `<span class="spinner"></span> ${esc(t("card_mnemonic_loading"))}` : esc(t("card_mnemonic_btn"))}
                  </button>
                `
                : ""
            }
          </div>
        </div>

        ${renderAiErrorBanner(c.error)}

        ${
          hasQuiz && c.card
            ? `
              <div class="toolbar" style="font-size:0.82rem;color:var(--muted);">
                <span>${esc(t("coach_active_card"))}: <strong style="color:var(--text);">${esc(c.card.front.split("\n")[0]!.slice(0, 72))}</strong></span>
                <button type="button" class="btn btn-sm btn-ghost" data-action="coach-toggle-peek">
                  ${esc(c.peekCard ? t("coach_hide_peek") : t("coach_peek_btn"))}
                </button>
              </div>

              ${
                c.peekCard
                  ? `
                    <div class="card-explain-box">
                      <div><strong>${esc(t("card_front_label"))}:</strong> ${esc(c.card.front)}</div>
                      <div style="margin-top:0.35rem;"><strong>${esc(t("card_back_label"))}:</strong> ${esc(c.card.back)}</div>
                    </div>
                  `
                  : ""
              }

              <div class="coach-scenario">
                ${c.scenario ? `<div class="card-explain-title">${esc(t("coach_scenario_label"))}</div><div>${esc(c.scenario)}</div>` : ""}
                <div class="coach-question">${esc(c.question)}</div>
              </div>

              <div class="field-group">
                <label class="field-label" for="coachAnswerInput">${esc(t("coach_answer_label"))}</label>
                <textarea class="textarea" id="coachAnswerInput" style="min-height:110px;" placeholder="${esc(t("coach_answer_placeholder"))}">${esc(c.answerDraft)}</textarea>
              </div>

              <div class="toolbar" style="justify-content:flex-end;">
                <button type="button" class="btn btn-primary" data-action="coach-submit" ${c.loadingGrade || !c.answerDraft.trim() ? "disabled" : ""}>
                  ${c.loadingGrade ? `<span class="spinner"></span> ${esc(t("coach_grading"))}` : esc(t("coach_submit_btn"))}
                </button>
              </div>
            `
            : `
              <div class="empty-state" style="padding:1.8rem 1rem;">
                <p style="margin:0;max-width:440px;">${esc(t("coach_empty_prompt"))}</p>
                <button type="button" class="btn btn-primary" data-action="coach-new-quiz" ${c.loadingQuiz ? "disabled" : ""}>
                  ${c.loadingQuiz ? `<span class="spinner"></span> ${esc(t("coach_generating"))}` : `✦ ${esc(t("coach_new_question"))}`}
                </button>
              </div>
            `
        }
      </div>

      ${mnemonicHtml}
      ${gradeHtml}
    </div>
  `;
}

function renderStage(): void {
  const host = document.getElementById("stageContent")!;
  if (state.tab === "study") host.innerHTML = renderStudyTab();
  else if (state.tab === "cards") host.innerHTML = renderCardsTab();
  else if (state.tab === "generate") host.innerHTML = renderGenerateTab();
  else host.innerHTML = renderCoachTab();
  bindStageInputs();
}

function renderAll(): void {
  paintChrome();
  renderSidebar();
  renderStatsStrip();
  renderStage();
}

// ================= INTERACTIONS & HANDLERS =================
function closeMobileDrawer(): void {
  document.getElementById("sidebar")!.classList.remove("open");
  document.getElementById("drawerBackdrop")!.hidden = true;
  document.getElementById("menuBtn")!.setAttribute("aria-expanded", "false");
}

function openMobileDrawer(): void {
  document.getElementById("sidebar")!.classList.add("open");
  document.getElementById("drawerBackdrop")!.hidden = false;
  document.getElementById("menuBtn")!.setAttribute("aria-expanded", "true");
}

async function switchTab(tab: TabMode): Promise<void> {
  state.tab = tab;
  history.replaceState(null, "", `#${tab}`);
  if (tab === "study") await refreshStudyQueue(false);
  else if (tab === "cards") await refreshCardsList();
  renderAll();
}

async function selectDeck(deckId: string): Promise<void> {
  state.selectedDeckId = deckId;
  if (deckId !== "all") {
    state.genTargetDeckId = deckId;
  }
  closeMobileDrawer();
  if (state.tab === "study") await refreshStudyQueue(true);
  else if (state.tab === "cards") await refreshCardsList();
  renderAll();
}

async function submitStudyRating(rating: 1 | 2 | 3 | 4): Promise<void> {
  const card = state.studyQueue[state.studyIndex];
  if (!card || !state.studyFlipped) return;
  const durationMs = Math.max(0, Date.now() - state.studyCardStartedAt);

  try {
    const res = await apiFetch<{ ok: true; card: CardRecord; stats: StudyStats }>("api/review", {
      method: "POST",
      body: JSON.stringify({
        cardId: card.id,
        rating,
        durationMs,
        mode: "flip",
        localDate: localDateYmd(),
      }),
    });
    state.stats = res.stats;
    state.studySessionReviewed++;
    if (rating >= 3) state.studySessionPassed++;

    // If rated "Again", re-append card at the end of current session queue so learner tries again
    if (rating === 1) {
      state.studyQueue.push(res.card);
    }
    state.studyIndex++;
    state.studyFlipped = false;
    state.studyShowHint = false;
    state.studyCardStartedAt = Date.now();
    state.studyMnemonic = null;
    state.studyError = null;
    await refreshDecksAndStats();
    renderAll();
  } catch (err) {
    showToast(t("err_generic", { error: (err as Error).message }));
  }
}

async function fetchStudyMnemonic(): Promise<void> {
  const card = state.studyQueue[state.studyIndex];
  if (!card || state.studyMnemonicLoading) return;
  state.studyMnemonicLoading = true;
  state.studyError = null;
  renderStage();
  try {
    const data = await apiFetch<{ ok: true; result: { mnemonic: string; analogy: string; deepExplanation: string } }>(
      "api/ai/hint",
      {
        method: "POST",
        body: JSON.stringify({ cardId: card.id }),
      },
    );
    state.studyMnemonic = { cardId: card.id, ...data.result };
  } catch (err) {
    const e = err as Error & { code?: string };
    state.studyError = { code: e.code, message: e.message };
  } finally {
    state.studyMnemonicLoading = false;
    renderStage();
  }
}

async function startCoachQuiz(specificCardId?: string): Promise<void> {
  state.tab = "coach";
  history.replaceState(null, "", "#coach");
  state.coach.loadingQuiz = true;
  state.coach.error = null;
  state.coach.grade = null;
  state.coach.mnemonic = null;
  state.coach.sm2Recorded = false;
  state.coach.answerDraft = "";
  state.coach.peekCard = false;
  renderAll();

  try {
    const payload: Record<string, string> = {};
    if (specificCardId) payload.cardId = specificCardId;
    else if (state.selectedDeckId !== "all") payload.deckId = state.selectedDeckId;
    const data = await apiFetch<{
      ok: true;
      card: CardRecord;
      quiz: { scenario: string; question: string; rubricPoints: string[] };
    }>("api/ai/quiz", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    state.coach.card = data.card;
    state.coach.scenario = data.quiz.scenario;
    state.coach.question = data.quiz.question;
    state.coach.rubricPoints = data.quiz.rubricPoints;
  } catch (err) {
    const e = err as Error & { code?: string };
    state.coach.error = { code: e.code, message: e.message };
  } finally {
    state.coach.loadingQuiz = false;
    renderStage();
  }
}

async function submitCoachAnswer(): Promise<void> {
  const c = state.coach;
  if (!c.card || !c.question || !c.answerDraft.trim() || c.loadingGrade) return;
  c.loadingGrade = true;
  c.error = null;
  renderStage();
  try {
    const data = await apiFetch<{ ok: true; result: NonNullable<QuizState["grade"]> }>("api/ai/grade", {
      method: "POST",
      body: JSON.stringify({
        cardId: c.card.id,
        scenario: c.scenario,
        question: c.question,
        rubricPoints: c.rubricPoints,
        userAnswer: c.answerDraft.trim(),
      }),
    });
    c.grade = data.result;
    c.sm2Recorded = false;
  } catch (err) {
    const e = err as Error & { code?: string };
    c.error = { code: e.code, message: e.message };
  } finally {
    c.loadingGrade = false;
    renderStage();
  }
}

async function fetchCoachMnemonic(): Promise<void> {
  const c = state.coach;
  if (!c.card || c.loadingMnemonic) return;
  c.loadingMnemonic = true;
  c.error = null;
  renderStage();
  try {
    const data = await apiFetch<{ ok: true; result: { mnemonic: string; analogy: string; deepExplanation: string } }>(
      "api/ai/hint",
      {
        method: "POST",
        body: JSON.stringify({ cardId: c.card.id }),
      },
    );
    c.mnemonic = data.result;
  } catch (err) {
    const e = err as Error & { code?: string };
    c.error = { code: e.code, message: e.message };
  } finally {
    c.loadingMnemonic = false;
    renderStage();
  }
}

async function recordCoachSm2(rating: 1 | 2 | 3 | 4): Promise<void> {
  const c = state.coach;
  if (!c.card || c.sm2Recorded) return;
  try {
    const data = await apiFetch<{ ok: true; card: CardRecord; stats: StudyStats }>("api/review", {
      method: "POST",
      body: JSON.stringify({
        cardId: c.card.id,
        rating,
        mode: "quiz",
        score: c.grade?.score ?? null,
        localDate: localDateYmd(),
      }),
    });
    c.card = data.card;
    c.sm2Recorded = true;
    state.stats = data.stats;
    await refreshDecksAndStats();
    const interval = formatIntervalShort(data.card.intervalDays);
    showToast(t("coach_sm2_recorded", { interval }));
    renderAll();
  } catch (err) {
    showToast(t("err_generic", { error: (err as Error).message }));
  }
}

async function handleAttachFiles(fileList: FileList | null): Promise<void> {
  if (!fileList || fileList.length === 0) return;
  for (const file of Array.from(fileList)) {
    if (!ALLOWED_EXT.test(file.name)) {
      showToast(t("gen_file_bad_type", { name: file.name }));
      continue;
    }
    if (file.size > MAX_FILE_BYTES) {
      showToast(t("gen_file_too_large", { name: file.name }));
      continue;
    }
    const content = await file.text();
    state.genFiles.push({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: file.name,
      size: file.size,
      content,
    });
  }
  renderStage();
}

async function runAiGenerate(): Promise<void> {
  if (!state.genNotes.trim() && state.genFiles.length === 0) {
    state.genError = { message: t("gen_need_input") };
    renderStage();
    return;
  }
  state.genLoading = true;
  state.genError = null;
  renderStage();

  try {
    const data = await apiFetch<{
      ok: true;
      suggestedDeckName: string;
      suggestedDescription: string;
      cards: Omit<DraftGeneratedCard, "selected">[];
    }>("api/ai/generate", {
      method: "POST",
      body: JSON.stringify({
        text: state.genNotes,
        files: state.genFiles.map((f) => ({ name: f.name, content: f.content })),
        count: state.genCount,
        difficulty: state.genDifficulty,
      }),
    });
    state.genSuggestedDeckName = data.suggestedDeckName || (lang === "zh" ? "AI 生成牌组" : "AI Generated Deck");
    state.genSuggestedDescription = data.suggestedDescription || "";
    state.genPreviewCards = data.cards.map((c) => ({ ...c, selected: true }));
  } catch (err) {
    const e = err as Error & { code?: string };
    state.genError = { code: e.code, message: e.message };
  } finally {
    state.genLoading = false;
    renderStage();
  }
}

async function saveGeneratedCards(): Promise<void> {
  const chosen = state.genPreviewCards.filter((c) => c.selected && c.front.trim() && c.back.trim());
  if (chosen.length === 0 || state.genSaving) return;
  state.genSaving = true;
  renderStage();

  try {
    let targetDeckId = state.genTargetDeckId;
    let targetDeckName = state.decks.find((d) => d.id === targetDeckId)?.name ?? "";

    if (targetDeckId === "__new__" || !targetDeckName) {
      const name = state.genSuggestedDeckName.trim() || (lang === "zh" ? "AI 生成牌组" : "AI Generated Deck");
      const createdDeck = await apiFetch<{ ok: true; deck: { id: string; name: string } }>("api/decks", {
        method: "POST",
        body: JSON.stringify({ name, description: state.genSuggestedDescription }),
      });
      targetDeckId = createdDeck.deck.id;
      targetDeckName = createdDeck.deck.name;
    }

    await apiFetch("api/cards", {
      method: "POST",
      body: JSON.stringify({
        deckId: targetDeckId,
        cards: chosen.map(({ front, back, hint, explanation, tags, sourceExcerpt }) => ({
          front,
          back,
          hint,
          explanation,
          tags,
          sourceExcerpt,
        })),
      }),
    });

    state.genPreviewCards = [];
    state.genNotes = "";
    state.genFiles = [];
    state.selectedDeckId = targetDeckId;
    showToast(t("gen_saved_toast", { count: chosen.length, deck: targetDeckName }));
    await refreshDecksAndStats();
    await switchTab("study");
  } catch (err) {
    showToast(t("err_generic", { error: (err as Error).message }));
  } finally {
    state.genSaving = false;
    renderStage();
  }
}

// ================= MODALS =================
function closeModal(): void {
  state.modalOpen = false;
  document.getElementById("modalBackdrop")!.hidden = true;
  document.getElementById("modalDialog")!.innerHTML = "";
}

function openModal(html: string, onMount?: (dialog: HTMLElement) => void): void {
  state.modalOpen = true;
  const dialog = document.getElementById("modalDialog")!;
  dialog.innerHTML = html;
  document.getElementById("modalBackdrop")!.hidden = false;
  onMount?.(dialog);
}

function openDeckModal(deck?: DeckSummary): void {
  let chosenColor = deck?.color || "indigo";
  openModal(
    `
      <div class="modal-head">
        <h2>${esc(deck ? t("modal_edit_deck") : t("modal_new_deck"))}</h2>
        <button type="button" class="mini-act-btn" data-close-modal aria-label="${esc(t("close"))}">✕</button>
      </div>
      <form id="deckForm" style="display:flex;flex-direction:column;gap:0.85rem;">
        <div class="field-group">
          <label class="field-label" for="deckNameInput">${esc(t("deck_name_label"))}</label>
          <input type="text" class="input" id="deckNameInput" required maxlength="120" value="${esc(deck?.name ?? "")}" placeholder="${esc(t("deck_name_placeholder"))}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="deckDescInput">${esc(t("deck_desc_label"))}</label>
          <textarea class="textarea" id="deckDescInput" style="min-height:80px;" placeholder="${esc(t("deck_desc_placeholder"))}">${esc(deck?.description ?? "")}</textarea>
        </div>
        <div class="field-group">
          <span class="field-label">${esc(t("deck_color_label"))}</span>
          <div class="color-swatches" id="deckColorSwatches">
            ${DECK_COLORS.map(
              (col) =>
                `<button type="button" class="swatch-btn dot-${col} ${col === chosenColor ? "selected" : ""}" data-swatch="${col}" aria-label="${col}"></button>`,
            ).join("")}
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-close-modal>${esc(t("cancel"))}</button>
          <button type="submit" class="btn btn-primary">${esc(t("save"))}</button>
        </div>
      </form>
    `,
    (dialog) => {
      const nameInput = dialog.querySelector<HTMLInputElement>("#deckNameInput")!;
      nameInput.focus();
      dialog.querySelector("#deckColorSwatches")!.addEventListener("click", (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-swatch]");
        if (!btn) return;
        chosenColor = btn.dataset.swatch!;
        for (const el of dialog.querySelectorAll("[data-swatch]")) {
          el.classList.toggle("selected", el === btn);
        }
      });
      dialog.querySelector("#deckForm")!.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = nameInput.value.trim();
        const description = dialog.querySelector<HTMLTextAreaElement>("#deckDescInput")!.value.trim();
        if (!name) return;
        try {
          if (deck) {
            await apiFetch(`api/decks/${encodeURIComponent(deck.id)}`, {
              method: "PATCH",
              body: JSON.stringify({ name, description, color: chosenColor }),
            });
            showToast(t("deck_updated"));
          } else {
            const res = await apiFetch<{ ok: true; deck: { id: string } }>("api/decks", {
              method: "POST",
              body: JSON.stringify({ name, description, color: chosenColor }),
            });
            state.selectedDeckId = res.deck.id;
            showToast(t("deck_created"));
          }
          closeModal();
          await reloadAll(true);
        } catch (err) {
          showToast(t("err_generic", { error: (err as Error).message }));
        }
      });
    },
  );
}

function openCardModal(card?: CardRecord): void {
  if (state.decks.length === 0) {
    openDeckModal();
    return;
  }
  const defaultDeckId = card?.deckId ?? (state.selectedDeckId !== "all" ? state.selectedDeckId : state.decks[0]!.id);
  openModal(
    `
      <div class="modal-head">
        <h2>${esc(card ? t("modal_edit_card") : t("modal_new_card"))}</h2>
        <button type="button" class="mini-act-btn" data-close-modal aria-label="${esc(t("close"))}">✕</button>
      </div>
      <form id="cardForm" style="display:flex;flex-direction:column;gap:0.75rem;">
        <div class="field-group">
          <label class="field-label" for="cardDeckSelect">${esc(t("card_deck_label"))}</label>
          <select class="select" id="cardDeckSelect">
            ${state.decks.map((d) => `<option value="${esc(d.id)}" ${d.id === defaultDeckId ? "selected" : ""}>${esc(d.name)}</option>`).join("")}
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="cardFrontInput">${esc(t("card_front_field"))}</label>
          <textarea class="textarea" id="cardFrontInput" style="min-height:82px;" required>${esc(card?.front ?? "")}</textarea>
        </div>
        <div class="field-group">
          <label class="field-label" for="cardBackInput">${esc(t("card_back_field"))}</label>
          <textarea class="textarea" id="cardBackInput" style="min-height:86px;" required>${esc(card?.back ?? "")}</textarea>
        </div>
        <div class="field-group">
          <label class="field-label" for="cardHintInput">${esc(t("card_hint_field"))}</label>
          <input type="text" class="input" id="cardHintInput" value="${esc(card?.hint ?? "")}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="cardExplainInput">${esc(t("card_explanation_field"))}</label>
          <textarea class="textarea" id="cardExplainInput" style="min-height:68px;">${esc(card?.explanation ?? "")}</textarea>
        </div>
        <div class="field-group">
          <label class="field-label" for="cardTagsInput">${esc(t("card_tags_field"))}</label>
          <input type="text" class="input" id="cardTagsInput" value="${esc((card?.tags ?? []).join(", "))}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="cardSourceInput">${esc(t("card_source_field"))}</label>
          <input type="text" class="input" id="cardSourceInput" value="${esc(card?.sourceExcerpt ?? "")}" />
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-close-modal>${esc(t("cancel"))}</button>
          <button type="submit" class="btn btn-primary">${esc(t("save"))}</button>
        </div>
      </form>
    `,
    (dialog) => {
      const frontInput = dialog.querySelector<HTMLTextAreaElement>("#cardFrontInput")!;
      frontInput.focus();
      dialog.querySelector("#cardForm")!.addEventListener("submit", async (e) => {
        e.preventDefault();
        const deckId = dialog.querySelector<HTMLSelectElement>("#cardDeckSelect")!.value;
        const front = frontInput.value.trim();
        const back = dialog.querySelector<HTMLTextAreaElement>("#cardBackInput")!.value.trim();
        const hint = dialog.querySelector<HTMLInputElement>("#cardHintInput")!.value.trim();
        const explanation = dialog.querySelector<HTMLTextAreaElement>("#cardExplainInput")!.value.trim();
        const tags = dialog
          .querySelector<HTMLInputElement>("#cardTagsInput")!
          .value.split(/[,，]+/)
          .map((s) => s.trim())
          .filter(Boolean);
        const sourceExcerpt = dialog.querySelector<HTMLInputElement>("#cardSourceInput")!.value.trim();
        if (!front || !back) return;
        try {
          if (card) {
            await apiFetch(`api/cards/${encodeURIComponent(card.id)}`, {
              method: "PATCH",
              body: JSON.stringify({ deckId, front, back, hint, explanation, tags, sourceExcerpt }),
            });
          } else {
            await apiFetch("api/cards", {
              method: "POST",
              body: JSON.stringify({ deckId, front, back, hint, explanation, tags, sourceExcerpt }),
            });
          }
          showToast(t("card_saved"));
          closeModal();
          await reloadAll(false);
        } catch (err) {
          showToast(t("err_generic", { error: (err as Error).message }));
        }
      });
    },
  );
}

function openImportModal(): void {
  const defaultTarget = state.selectedDeckId !== "all" ? state.selectedDeckId : "__new__";
  openModal(
    `
      <div class="modal-head">
        <h2>${esc(t("modal_import_title"))}</h2>
        <button type="button" class="mini-act-btn" data-close-modal aria-label="${esc(t("close"))}">✕</button>
      </div>
      <form id="importForm" style="display:flex;flex-direction:column;gap:0.8rem;">
        <div class="field-group">
          <label class="field-label" for="importTargetSelect">${esc(t("import_target_label"))}</label>
          <select class="select" id="importTargetSelect">
            <option value="__new__" ${defaultTarget === "__new__" ? "selected" : ""}>${esc(t("import_new_deck_opt"))}</option>
            ${state.decks.map((d) => `<option value="${esc(d.id)}" ${d.id === defaultTarget ? "selected" : ""}>${esc(d.name)}</option>`).join("")}
          </select>
        </div>
        <div class="field-group" id="importNewDeckWrap" ${defaultTarget !== "__new__" ? "hidden" : ""}>
          <label class="field-label" for="importDeckNameInput">${esc(t("import_new_deck_name"))}</label>
          <input type="text" class="input" id="importDeckNameInput" placeholder="${esc(t("deck_name_placeholder"))}" />
        </div>
        <div class="field-group">
          <button type="button" class="btn btn-sm btn-ghost" id="importFileBtn">📎 ${esc(t("import_file_btn"))}</button>
          <input type="file" id="importFileInput" accept=".json,.tsv,.txt,.csv" hidden />
        </div>
        <div class="field-group">
          <label class="field-label" for="importContentInput">${esc(t("import_paste_label"))}</label>
          <textarea class="textarea" id="importContentInput" style="min-height:130px;" required></textarea>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-close-modal>${esc(t("cancel"))}</button>
          <button type="submit" class="btn btn-primary">${esc(t("import_run_btn"))}</button>
        </div>
      </form>
    `,
    (dialog) => {
      const targetSel = dialog.querySelector<HTMLSelectElement>("#importTargetSelect")!;
      const newWrap = dialog.querySelector<HTMLElement>("#importNewDeckWrap")!;
      const contentInput = dialog.querySelector<HTMLTextAreaElement>("#importContentInput")!;
      const fileInput = dialog.querySelector<HTMLInputElement>("#importFileInput")!;

      targetSel.addEventListener("change", () => {
        newWrap.hidden = targetSel.value !== "__new__";
      });
      dialog.querySelector("#importFileBtn")!.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", async () => {
        const f = fileInput.files?.[0];
        if (!f) return;
        contentInput.value = await f.text();
        const nameInput = dialog.querySelector<HTMLInputElement>("#importDeckNameInput")!;
        if (!nameInput.value.trim()) {
          nameInput.value = f.name.replace(/\.[^.]+$/, "");
        }
      });

      dialog.querySelector("#importForm")!.addEventListener("submit", async (e) => {
        e.preventDefault();
        const content = contentInput.value.trim();
        if (!content) return;
        try {
          const deckId = targetSel.value === "__new__" ? undefined : targetSel.value;
          const deckName = dialog.querySelector<HTMLInputElement>("#importDeckNameInput")!.value.trim();
          const res = await apiFetch<{ ok: true; deck: { id: string; name: string }; importedCount: number }>(
            "api/import",
            {
              method: "POST",
              body: JSON.stringify({ content, deckId, deckName }),
            },
          );
          state.selectedDeckId = res.deck.id;
          showToast(t("import_success", { count: res.importedCount, deck: res.deck.name }));
          closeModal();
          await reloadAll(true);
        } catch (err) {
          showToast(t("err_generic", { error: (err as Error).message }));
        }
      });
    },
  );
}

// ================= DYNAMIC INPUT BINDINGS PER TAB =================
let searchDebounce: ReturnType<typeof setTimeout> | null = null;

function bindStageInputs(): void {
  // Cards search input
  const searchEl = document.getElementById("cardsSearchInput") as HTMLInputElement | null;
  if (searchEl) {
    searchEl.addEventListener("input", () => {
      state.cardsSearch = searchEl.value;
      if (searchDebounce) clearTimeout(searchDebounce);
      searchDebounce = setTimeout(async () => {
        await refreshCardsList();
        const prevPos = searchEl.selectionStart;
        renderStage();
        const nextEl = document.getElementById("cardsSearchInput") as HTMLInputElement | null;
        if (nextEl) {
          nextEl.focus();
          if (prevPos !== null) nextEl.setSelectionRange(prevPos, prevPos);
        }
      }, 180);
    });
  }

  // AI Generate inputs & file dropzone
  const genNotes = document.getElementById("genNotesInput") as HTMLTextAreaElement | null;
  if (genNotes) {
    genNotes.addEventListener("input", () => {
      state.genNotes = genNotes.value;
    });
  }
  const genCount = document.getElementById("genCountSelect") as HTMLSelectElement | null;
  if (genCount) {
    genCount.addEventListener("change", () => {
      state.genCount = Number(genCount.value) || 10;
    });
  }
  const genDiff = document.getElementById("genDiffSelect") as HTMLSelectElement | null;
  if (genDiff) {
    genDiff.addEventListener("change", () => {
      state.genDifficulty = genDiff.value as "foundational" | "standard" | "advanced";
    });
  }
  const genTarget = document.getElementById("genTargetSelect") as HTMLSelectElement | null;
  if (genTarget) {
    genTarget.addEventListener("change", () => {
      state.genTargetDeckId = genTarget.value;
      renderStage();
    });
  }
  const genDeckName = document.getElementById("genDeckNameInput") as HTMLInputElement | null;
  if (genDeckName) {
    genDeckName.addEventListener("input", () => {
      state.genSuggestedDeckName = genDeckName.value;
    });
  }
  const genFileInput = document.getElementById("genFileInput") as HTMLInputElement | null;
  const genAttachBtn = document.getElementById("genAttachBtn");
  if (genAttachBtn && genFileInput) {
    genAttachBtn.addEventListener("click", () => genFileInput.click());
    genFileInput.addEventListener("change", () => {
      handleAttachFiles(genFileInput.files);
      genFileInput.value = "";
    });
  }
  const dropzone = document.getElementById("genDropzone");
  if (dropzone) {
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      handleAttachFiles(e.dataTransfer?.files ?? null);
    });
  }

  // Preview card inline edits
  const stage = document.getElementById("stageContent")!;
  for (const el of stage.querySelectorAll<HTMLInputElement>("[data-gen-toggle]")) {
    el.addEventListener("change", () => {
      const idx = Number(el.dataset.genToggle);
      if (state.genPreviewCards[idx]) {
        state.genPreviewCards[idx]!.selected = el.checked;
        renderStage();
      }
    });
  }
  for (const el of stage.querySelectorAll<HTMLTextAreaElement>("[data-gen-front]")) {
    el.addEventListener("input", () => {
      const idx = Number(el.dataset.genFront);
      if (state.genPreviewCards[idx]) state.genPreviewCards[idx]!.front = el.value;
    });
  }
  for (const el of stage.querySelectorAll<HTMLTextAreaElement>("[data-gen-back]")) {
    el.addEventListener("input", () => {
      const idx = Number(el.dataset.genBack);
      if (state.genPreviewCards[idx]) state.genPreviewCards[idx]!.back = el.value;
    });
  }

  // AI Coach composer: Enter sends, Shift+Enter newline, IME isComposing safe!
  const coachInput = document.getElementById("coachAnswerInput") as HTMLTextAreaElement | null;
  if (coachInput) {
    coachInput.addEventListener("input", () => {
      state.coach.answerDraft = coachInput.value;
      const submitBtn = stage.querySelector<HTMLButtonElement>('[data-action="coach-submit"]');
      if (submitBtn) submitBtn.disabled = state.coach.loadingGrade || !state.coach.answerDraft.trim();
    });
    coachInput.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submitCoachAnswer();
      }
    });
  }
}

// ================= GLOBAL EVENT DELEGATION =================
document.getElementById("langs")!.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>("[data-lang]");
  if (!b) return;
  lang = b.dataset.lang as Lang;
  savePref("flashcard-coach.lang", lang);
  renderAll();
});

document.getElementById("theme")!.addEventListener("click", () => {
  theme = ({ system: "light", light: "dark", dark: "system" } as const)[theme];
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  savePref("flashcard-coach.theme", theme);
  paintChrome();
});

document.getElementById("menuBtn")!.addEventListener("click", () => {
  const sidebar = document.getElementById("sidebar")!;
  if (sidebar.classList.contains("open")) closeMobileDrawer();
  else openMobileDrawer();
});
document.getElementById("drawerBackdrop")!.addEventListener("click", closeMobileDrawer);

document.getElementById("modeTabs")!.addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-tab]");
  if (!btn) return;
  switchTab(btn.dataset.tab as TabMode);
});

document.getElementById("newDeckBtn")!.addEventListener("click", () => openDeckModal());
document.getElementById("openImportBtn")!.addEventListener("click", () => openImportModal());

document.getElementById("deckList")!.addEventListener("click", async (e) => {
  const target = e.target as HTMLElement;
  const editBtn = target.closest<HTMLElement>("[data-edit-deck]");
  if (editBtn) {
    e.stopPropagation();
    const deck = state.decks.find((d) => d.id === editBtn.dataset.editDeck);
    if (deck) openDeckModal(deck);
    return;
  }
  const delBtn = target.closest<HTMLElement>("[data-delete-deck]");
  if (delBtn) {
    e.stopPropagation();
    const deck = state.decks.find((d) => d.id === delBtn.dataset.deleteDeck);
    if (deck && confirm(t("confirm_delete_deck", { name: deck.name }))) {
      try {
        await apiFetch(`api/decks/${encodeURIComponent(deck.id)}`, { method: "DELETE" });
        showToast(t("deck_deleted"));
        await reloadAll(true);
      } catch (err) {
        showToast(t("err_generic", { error: (err as Error).message }));
      }
    }
    return;
  }
  const item = target.closest<HTMLElement>("[data-select-deck]");
  if (item) selectDeck(item.dataset.selectDeck!);
});

document.getElementById("statsStrip")!.addEventListener("click", async (e) => {
  const btn = (e.target as HTMLElement).closest("#editGoalBtn");
  if (!btn) return;
  const raw = prompt(t("edit_goal_prompt"), String(state.stats.dailyGoal));
  if (raw === null) return;
  const parsed = Number(raw.trim());
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > 500) return;
  try {
    const res = await apiFetch<{ ok: true; dailyGoal: number; stats: StudyStats }>("api/settings", {
      method: "PATCH",
      body: JSON.stringify({ dailyGoal: Math.round(parsed), localDate: localDateYmd() }),
    });
    state.stats = res.stats;
    showToast(t("goal_saved", { goal: res.dailyGoal }));
    renderStatsStrip();
  } catch (err) {
    showToast(t("err_generic", { error: (err as Error).message }));
  }
});

document.getElementById("stageContent")!.addEventListener("click", async (e) => {
  const target = e.target as HTMLElement;

  const goTab = target.closest<HTMLElement>("[data-go-tab]");
  if (goTab) {
    await switchTab(goTab.dataset.goTab as TabMode);
    return;
  }

  const rateBtn = target.closest<HTMLElement>("[data-rate]");
  if (rateBtn) {
    await submitStudyRating(Number(rateBtn.dataset.rate) as 1 | 2 | 3 | 4);
    return;
  }

  const coachRateBtn = target.closest<HTMLElement>("[data-coach-rate]");
  if (coachRateBtn) {
    await recordCoachSm2(Number(coachRateBtn.dataset.coachRate) as 1 | 2 | 3 | 4);
    return;
  }

  const filterBtn = target.closest<HTMLElement>("[data-card-filter]");
  if (filterBtn) {
    state.cardsFilter = filterBtn.dataset.cardFilter as CardFilter;
    await refreshCardsList();
    renderStage();
    return;
  }

  const editCardBtn = target.closest<HTMLElement>("[data-edit-card]");
  if (editCardBtn) {
    const card = state.cards.find((c) => c.id === editCardBtn.dataset.editCard);
    if (card) openCardModal(card);
    return;
  }

  const delCardBtn = target.closest<HTMLElement>("[data-delete-card]");
  if (delCardBtn) {
    if (confirm(t("confirm_delete_card"))) {
      try {
        await apiFetch(`api/cards/${encodeURIComponent(delCardBtn.dataset.deleteCard!)}`, { method: "DELETE" });
        showToast(t("card_deleted"));
        await reloadAll(false);
      } catch (err) {
        showToast(t("err_generic", { error: (err as Error).message }));
      }
    }
    return;
  }

  const removeFileBtn = target.closest<HTMLElement>("[data-remove-file]");
  if (removeFileBtn) {
    state.genFiles = state.genFiles.filter((f) => f.id !== removeFileBtn.dataset.removeFile);
    renderStage();
    return;
  }

  const actionEl = target.closest<HTMLElement>("[data-action]");
  if (!actionEl) return;
  const action = actionEl.dataset.action;

  if (action === "flip-card") {
    state.studyFlipped = !state.studyFlipped;
    renderStage();
  } else if (action === "toggle-hint") {
    state.studyShowHint = !state.studyShowHint;
    renderStage();
  } else if (action === "toggle-cram") {
    state.studyCram = !state.studyCram;
    await refreshStudyQueue(true);
    renderAll();
  } else if (action === "start-cram") {
    state.studyCram = true;
    await refreshStudyQueue(true);
    renderAll();
  } else if (action === "study-mnemonic") {
    await fetchStudyMnemonic();
  } else if (action === "quiz-card") {
    await startCoachQuiz(actionEl.dataset.cardId);
  } else if (action === "open-new-card") {
    openCardModal();
  } else if (action === "open-import") {
    openImportModal();
  } else if (action === "run-generate") {
    await runAiGenerate();
  } else if (action === "gen-select-all") {
    for (const c of state.genPreviewCards) c.selected = true;
    renderStage();
  } else if (action === "gen-deselect-all") {
    for (const c of state.genPreviewCards) c.selected = false;
    renderStage();
  } else if (action === "gen-save") {
    await saveGeneratedCards();
  } else if (action === "coach-new-quiz") {
    await startCoachQuiz();
  } else if (action === "coach-toggle-peek") {
    state.coach.peekCard = !state.coach.peekCard;
    renderStage();
  } else if (action === "coach-submit") {
    await submitCoachAnswer();
  } else if (action === "coach-mnemonic") {
    await fetchCoachMnemonic();
  }
});

document.getElementById("modalBackdrop")!.addEventListener("click", (e) => {
  const target = e.target as HTMLElement;
  if (target === e.currentTarget || target.closest("[data-close-modal]")) {
    closeModal();
  }
});

// ================= KEYBOARD SHORTCUTS (STUDY MODE & ESC) =================
document.addEventListener("keydown", (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === "Escape" && state.modalOpen) {
    closeModal();
    return;
  }
  if (state.modalOpen || state.tab !== "study") return;

  const active = document.activeElement;
  if (
    active &&
    (active.tagName === "INPUT" ||
      active.tagName === "TEXTAREA" ||
      active.tagName === "SELECT" ||
      (active as HTMLElement).isContentEditable)
  ) {
    return;
  }

  const card = state.studyQueue[state.studyIndex];
  if (!card) return;

  if (e.code === "Space" || e.key === " ") {
    e.preventDefault();
    state.studyFlipped = !state.studyFlipped;
    renderStage();
  } else if (e.key === "h" || e.key === "H") {
    if (!state.studyFlipped) {
      e.preventDefault();
      state.studyShowHint = !state.studyShowHint;
      renderStage();
    }
  } else if (state.studyFlipped && ["1", "2", "3", "4"].includes(e.key)) {
    e.preventDefault();
    submitStudyRating(Number(e.key) as 1 | 2 | 3 | 4);
  }
});

// In the system bar the panel's language and theme hold, and change while the page is open; they are not saved.
addEventListener("space-bar", (e) => {
  const panel = (e as CustomEvent<{ lang: Lang; theme: Theme }>).detail;
  const turned = lang !== panel.lang;
  lang = panel.lang;
  theme = panel.theme;
  if (turned) renderAll();
  else paintChrome();
});
// ================= BOOTSTRAP =================
paintChrome();
reloadAll(true).catch((err) => {
  showToast(t("err_generic", { error: (err as Error).message }));
});
