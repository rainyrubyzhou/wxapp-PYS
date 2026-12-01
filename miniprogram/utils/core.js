/* 瑜伽经学习 · 共享逻辑（移植自小红书小工具 dist/app.js，去掉 DOM 部分） */
const { data: DATA } = require('../data/sutras');
const CON = require('../data/concepts');
const { gloss: GLOSS } = require('../data/gloss');
const { quiz: QUIZ } = require('../data/quiz');

/* ---------- 文案（中 / 英） ---------- */
const I18N = {
  zh: {
    'title.sutras': '瑜伽经', 'sub.sutras': '196 条经文 · 梵文与多家译本对照',
    'title.concepts': '核心概念', 'sub.concepts': '结构 · 心理学 · 烦恼 · 八支',
    'title.cards': '闪卡记忆', 'sub.cards': '点卡片翻面，按熟悉程度复习',
    'title.quiz': '测验', 'sub.quiz': '每轮 10 题，混合经文与概念',
    'title.me': '我的', 'sub.me': '收藏 · 学习进度 · 来源说明',
    'tab.sutras': '经文', 'tab.concepts': '概念', 'tab.cards': '闪卡', 'tab.quiz': '测验', 'tab.me': '我的',
    'search.ph': '搜索：编号 / 梵文 / 中文 / 英文', 'list.empty': '没有找到匹配的经文',
    'chip.all': '全部', 'ch.head': '第 {0} 章 · {1}', 'ch.count': '{0} · {1} 条', 'pending': '译文待补充',
    'd.prev': '上一条', 'd.next': '下一条', 'd.swipe': '← 左右滑动 →',
    'd.fav': '☆ 收藏', 'd.faved': '★ 已收藏', 'd.learn': '标记已学', 'd.learned': '✓ 已学',
    'd.versions': '显示版本', 'd.related': '相关概念', 'd.pending': '第 {0} 章内置译文待补充，目前提供梵文转写。',
    'd.first': '已经是第一条', 'd.last': '已经是最后一条',
    'ver.main': '中文（本工具译）', 'ver.mainShort': '中文',
    'cn.show': '点击看中文', 'cn.hide': '收起中文', 'cn.note': '中文对照 · 本工具译',
    'cm.title': '注解 · 辨喜', 'cm.short': '注解', 'cm.show': '看英文原文', 'cm.hide': '收起英文', 'cm.enLabel': '英文原文 · SWAMI VIVEKANANDA (1896)',
    'cm.none': '辨喜对本条没有单独作注。', 'cm.note': '注解中文为本小程序据辨喜英文原文译出，供学习参考',
    'toast.faved': '已收藏', 'toast.unfaved': '已取消收藏', 'toast.saveFail': '本地保存失败，记录可能不会保留',
    'toast.reset': '已重置', 'toast.cleared': '已清空',
    'deck.sutra': '经文', 'deck.term': '术语', 'deck.fav': '收藏', 'dir.sa': '梵 → 中', 'dir.zh': '中 → 梵',
    'card.empty': '这个卡组还没有卡片。先在经文页收藏几条吧。', 'card.again': '不熟', 'card.good': '认识',
    'card.reset': '重置本卡组进度', 'card.stats': '共 {0} 张 · 已掌握 {1} 张', 'card.flip': '点击翻面',
    'card.box': '箱位 {0} / 4', 'card.ref': '出处 {0}', 'card.resetConfirm': '确定重置当前卡组的复习进度吗？',
    'quiz.intro': '题目侧重核心概念的理解与应用：情境判断、概念辨析、背后的原因。每题附解析与对应经文。', 'quiz.go': '开始测验', 'quiz.again': '再来一轮',
    'quiz.best': '最高分：{0} / 10', 'quiz.none': '还没有测验记录', 'quiz.recent': '最近记录',
    'quiz.idx': '第 {0} / {1} 题', 'quiz.score': '得分 {0}', 'quiz.next': '下一题', 'quiz.result': '查看结果',
    'quiz.right': '回答正确。', 'quiz.answer': '正确答案：{0}', 'quiz.final': '本轮得分 {0} / {1}', 'quiz.newBest': ' · 新纪录！',
    'quiz.review': '错题回顾', 'quiz.ans': '答案：', 'quiz.perfect': '全部答对，太棒了。',
    'me.progress': '学习进度', 'me.favs': '我的收藏', 'me.favEmpty': '还没有收藏。在经文详情页点“收藏”即可。',
    'me.sources': '内容来源', 'me.reset': '清空全部学习记录', 'me.ch': '第 {0} 章 {1}',
    'me.summary': '术语闪卡已掌握 {0} / {1} · 测验最高分 {2} / 10',
    'me.resetConfirm': '确定清空收藏、已学标记、闪卡与测验记录吗？此操作无法撤销。',
    'fb.btn': '反馈 / 贡献这一条的译文', 'fb.title': '反馈 · {0}',
    'fb.fix': '纠错', 'fb.contribute': '贡献译文', 'fb.other': '其他',
    'fb.ph.fix': '哪里有错？比如梵文、译文或某个版本的错字，写下你的修改建议。',
    'fb.ph.contribute': '写下你对这一条的译法（中文或英文），可附一句理解或出处。',
    'fb.ph.other': '想说的话、功能建议都可以。',
    'fb.note': '反馈先存入草稿箱，攒几条后可在“我的”页一键复制，发给作者或贴到交流群。',
    'fb.cancel': '取消', 'fb.save': '存入草稿箱',
    'fb.saved': '已存入草稿箱（我的 › 待发送的反馈）', 'fb.empty': '请先写点内容',
    'fb.tag.fix': '纠错', 'fb.tag.contribute': '贡献译文', 'fb.tag.other': '反馈',
    'draft.title': '待发送的反馈（{0}）', 'draft.empty': '草稿箱是空的。在经文详情页点“反馈 / 贡献这一条的译文”即可添加。',
    'draft.note': '复制后可粘贴到聊天或交流群；复制不会清空草稿。', 'draft.copy': '复制全部反馈', 'draft.copied': '已复制 {0} 条反馈',
    'draft.del': '删除', 'draft.clear': '清空草稿箱', 'draft.clearConfirm': '确定清空草稿箱吗？',
    'q.explain': '解析', 'q.see': '查看经文 {0}', 'q.concept': '相关概念',
    'back.sutra': '‹ 返回经文 {0}',
    'w.hint': '点击梵文词查看释义', 'w.term': '核心术语：{0}',
    'like.add': '喜欢这个译法', 'like.remove': '取消喜欢', 'like.added': '已加入我喜欢的译文',
    'me.likes': '我喜欢的译文', 'me.likesEmpty': '还没有喜欢的译文。在经文详情页点译本卡片上的 ♡ 即可。',
    'confirm': '确定', 'cancel': '取消', 'share.title': '瑜伽经 {0}'
  },
  en: {
    'title.sutras': 'Yoga Sūtras', 'sub.sutras': '196 sutras · Sanskrit with several translations',
    'title.concepts': 'Key Concepts', 'sub.concepts': 'Structure · Mind · Afflictions · Eight Limbs',
    'title.cards': 'Flashcards', 'sub.cards': 'Tap a card to flip; review by familiarity',
    'title.quiz': 'Quiz', 'sub.quiz': '10 questions per round, sutras and concepts',
    'title.me': 'Me', 'sub.me': 'Favorites · Progress · Sources',
    'tab.sutras': 'Sutras', 'tab.concepts': 'Concepts', 'tab.cards': 'Cards', 'tab.quiz': 'Quiz', 'tab.me': 'Me',
    'search.ph': 'Search: number / Sanskrit / English', 'list.empty': 'No matching sutras',
    'chip.all': 'All', 'ch.head': 'Chapter {0} · {1}', 'ch.count': '{0} · {1} sutras', 'pending': 'Translation coming soon',
    'd.prev': 'Prev', 'd.next': 'Next', 'd.swipe': '← swipe →',
    'd.fav': '☆ Save', 'd.faved': '★ Saved', 'd.learn': 'Mark learned', 'd.learned': '✓ Learned',
    'd.versions': 'Versions', 'd.related': 'Related concepts', 'd.pending': 'Chapter {0} translations are coming soon; Sanskrit only for now.',
    'd.first': 'This is the first sutra', 'd.last': 'This is the last sutra',
    'ver.main': 'ENGLISH · THIS APP', 'ver.mainShort': 'This app',
    'cn.show': '', 'cn.hide': '', 'cn.note': '',
    'cm.title': 'COMMENTARY · SWAMI VIVEKANANDA', 'cm.short': 'Notes', 'cm.show': '', 'cm.hide': '', 'cm.enLabel': '',
    'cm.none': 'Vivekananda gives no separate commentary on this sutra.', 'cm.note': '',
    'toast.faved': 'Saved', 'toast.unfaved': 'Removed', 'toast.saveFail': 'Could not save locally; progress may be lost',
    'toast.reset': 'Reset', 'toast.cleared': 'Cleared',
    'deck.sutra': 'Sutras', 'deck.term': 'Terms', 'deck.fav': 'Saved', 'dir.sa': 'Skt → EN', 'dir.zh': 'EN → Skt',
    'card.empty': 'No cards in this deck yet. Save a few sutras first.', 'card.again': 'Again', 'card.good': 'Got it',
    'card.reset': 'Reset this deck', 'card.stats': '{0} cards · {1} mastered', 'card.flip': 'Tap to flip',
    'card.box': 'Box {0} / 4', 'card.ref': 'See {0}', 'card.resetConfirm': 'Reset review progress for this deck?',
    'quiz.intro': 'Questions focus on understanding and applying key concepts — scenarios, distinctions and the reasons behind them. Each comes with an explanation and its sutra.', 'quiz.go': 'Start quiz', 'quiz.again': 'Play again',
    'quiz.best': 'Best: {0} / 10', 'quiz.none': 'No quiz results yet', 'quiz.recent': 'Recent',
    'quiz.idx': 'Question {0} / {1}', 'quiz.score': 'Score {0}', 'quiz.next': 'Next', 'quiz.result': 'See results',
    'quiz.right': 'Correct.', 'quiz.answer': 'Answer: {0}', 'quiz.final': 'Score {0} / {1}', 'quiz.newBest': ' · New best!',
    'quiz.review': 'Review mistakes', 'quiz.ans': 'Answer: ', 'quiz.perfect': 'All correct. Well done!',
    'me.progress': 'Progress', 'me.favs': 'Saved sutras', 'me.favEmpty': 'Nothing saved yet. Tap “Save” on a sutra page.',
    'me.sources': 'Sources', 'me.reset': 'Clear all study data', 'me.ch': 'Ch. {0} {1}',
    'me.summary': 'Terms mastered {0} / {1} · Best quiz {2} / 10',
    'me.resetConfirm': 'Clear favorites, learned marks, flashcard and quiz history? This cannot be undone.',
    'fb.btn': 'Feedback / contribute a translation', 'fb.title': 'Feedback · {0}',
    'fb.fix': 'Correction', 'fb.contribute': 'Translation', 'fb.other': 'Other',
    'fb.ph.fix': "What's wrong? A typo in the Sanskrit, a translation or a version — suggest your fix.",
    'fb.ph.contribute': 'Write your own translation of this sutra (English or Chinese), with a note or source if you like.',
    'fb.ph.other': 'Any thoughts or feature ideas.',
    'fb.note': 'Feedback is saved to drafts. Copy them all from the Me tab and send them to the author or your study group.',
    'fb.cancel': 'Cancel', 'fb.save': 'Save to drafts',
    'fb.saved': 'Saved to drafts (Me › Drafts)', 'fb.empty': 'Please write something first',
    'fb.tag.fix': 'Correction', 'fb.tag.contribute': 'Translation', 'fb.tag.other': 'Feedback',
    'draft.title': 'Drafts to send ({0})', 'draft.empty': 'No drafts yet. Use “Feedback / contribute” on a sutra page.',
    'draft.note': 'Paste them into a chat or group after copying; copying keeps your drafts.', 'draft.copy': 'Copy all feedback', 'draft.copied': 'Copied {0} items',
    'draft.del': 'Delete', 'draft.clear': 'Clear drafts', 'draft.clearConfirm': 'Clear all drafts?',
    'q.explain': 'Explanation', 'q.see': 'Open {0}', 'q.concept': 'Related concept',
    'back.sutra': '‹ Back to {0}',
    'w.hint': 'Tap a Sanskrit word for its meaning', 'w.term': 'Key term: {0}',
    'like.add': 'Like this rendering', 'like.remove': 'Unlike', 'like.added': 'Added to liked translations',
    'me.likes': 'Liked translations', 'me.likesEmpty': 'Nothing liked yet. Tap ♡ on a translation card.',
    'confirm': 'OK', 'cancel': 'Cancel', 'share.title': 'Yoga Sūtra {0}'
  }
};

/* ---------- 状态（本地存储） ---------- */
// 功能开关：反馈 / 贡献译文目前只存本机草稿，没有后端，先隐藏入口；接入云开发后改为 true
const FEATURES = { feedback: false };

const STORAGE_KEY = 'ys_state_v1';
// v2：默认显示全部译本。旧版本存下的“隐藏译本”是当时的默认值，读取时丢弃
const STATE_VER = 2;
function emptyState(lang) {
  // 默认展开全部译本（主译文与所有英译）；可在详情页“显示版本”中关闭某个译本
  return { v: STATE_VER, fav: [], learned: [], likes: [], drafts: [], boxes: {}, quiz: { best: 0, history: [] },
    hide: [], lang: lang || 'zh' };
}
let state = emptyState();

function t(key) {
  let s = (I18N[state.lang] && I18N[state.lang][key]) || I18N.zh[key] || key;
  for (let i = 1; i < arguments.length; i++) s = s.split('{' + (i - 1) + '}').join(String(arguments[i]));
  return s;
}
function isEn() { return state.lang === 'en'; }
function texts(keys) { const o = {}; keys.forEach((k) => { o[k.replace(/\./g, '_')] = t(k); }); return o; }

/* ---------- 数据索引 ---------- */
// row: [id, iast, zh?, devanagari?, {versionKey: [english, chinese]}?, englishMain?]
const SUTRAS = DATA.sutras.map((r) => {
  const p = r[0].split('.');
  return { id: r[0], ch: Number(p[0]), n: Number(p[1]), sa: r[1], zh: r[2] || '', dev: r[3] || '', vers: r[4] || {}, en: r[5] || '' };
});
const BY_ID = {};
SUTRAS.forEach((s, i) => { s.idx = i; BY_ID[s.id] = s; });
const CHAPTERS = DATA.chapters;
const CHAPTER = {};
CHAPTERS.forEach((c) => { CHAPTER[c.n] = c; });

function concepts() { return isEn() && CON.conceptsEn ? CON.conceptsEn : (CON.concepts || []); }
function terms() { return isEn() && CON.termsEn ? CON.termsEn : (CON.terms || []); }
function chName(c) { return isEn() ? c.en : c.zh; }
function mainText(s) { return isEn() ? s.en : s.zh; }
function translated() { return SUTRAS.filter((s) => !!mainText(s)); }

// 搜索文本（去掉梵文变音符，方便用普通字母搜索）
const FOLD = { 'ā': 'a', 'ī': 'i', 'ū': 'u', 'ṛ': 'r', 'ṝ': 'r', 'ḷ': 'l', 'ṅ': 'n', 'ñ': 'n', 'ṭ': 't',
  'ḍ': 'd', 'ṇ': 'n', 'ś': 's', 'ṣ': 's', 'ḥ': 'h', 'ṁ': 'm', 'ṃ': 'm', 'Ī': 'i', 'Ā': 'a', 'Ś': 's' };
function fold(str) {
  return String(str).toLowerCase().replace(/[āīūṛṝḷṅñṭḍṇśṣḥṁṃĪĀŚ]/g, (c) => FOLD[c] || c);
}
// 只有与梵文分词完全对齐的释义才启用点词功能
function glossFor(s) {
  const rows = GLOSS[s.id];
  if (!rows) return null;
  const toks = s.sa.split(' ');
  if (rows.length !== toks.length) return null;
  for (let i = 0; i < toks.length; i++) if (!rows[i] || rows[i][0] !== toks[i]) return null;
  return rows;
}
SUTRAS.forEach((s) => {
  const parts = [s.id, s.sa, s.sa.replace(/\s+/g, ''), s.zh, s.en];
  (GLOSS[s.id] || []).forEach((r) => { parts.push(r[1], r[2]); });
  Object.keys(s.vers).forEach((k) => { parts.push(s.vers[k][0], s.vers[k][1]); });
  s.hay = fold(parts.join(' '));
});

function filterSutras(ch, query) {
  const q = fold(String(query || '').trim());
  return SUTRAS.filter((s) => {
    if (ch && s.ch !== ch) return false;
    if (!q) return true;
    if (/^\d+(\.\d*)?$/.test(q)) return s.id === q || s.id.indexOf(q + (q.indexOf('.') < 0 ? '.' : '')) === 0;
    return s.hay.indexOf(q) >= 0;
  });
}

/* ---------- 术语匹配 ---------- */
// 术语表用的是英文化拼写（Chitta、Vritti），与 IAST（citta、vṛtti）统一成同一种简化形式再比较
function simp(x) { return fold(x).replace(/ch/g, 'c').replace(/sh/g, 's').replace(/ri/g, 'r').replace(/[^a-z]/g, ''); }
const TERM_KEYS = (CON.terms || []).map((r, i) => ({ key: simp(r[0]), i }))
  .filter((x) => x.key.length >= 4).sort((a, b) => b.key.length - a.key.length);
function termFor(token) {
  const w = simp(token);
  for (let i = 0; i < TERM_KEYS.length; i++) {
    // 词形变化只看词干：术语去掉末尾元音后作为前缀匹配
    const stem = TERM_KEYS[i].key.replace(/[aeiou]+$/, '');
    if (w === TERM_KEYS[i].key || (stem.length >= 4 && w.indexOf(stem) === 0)) return terms()[TERM_KEYS[i].i] || null;
  }
  return null;
}

/* ---------- 译本 ---------- */
// 英文版本按接受度与知名度排序：辨喜 > Woods > Johnston > Prasada > Dvivedi
const VERSIONS = [
  { key: 'main' },
  { key: 'vi', short: '辨喜', shortEn: 'Vivekananda', label: 'ENGLISH · SWAMI VIVEKANANDA 辨喜 (1896)', labelEn: 'SWAMI VIVEKANANDA (1896)', accent: true },
  { key: 'wo', short: 'Woods', label: 'ENGLISH · J. H. WOODS (1914)', labelEn: 'J. H. WOODS (1914)' },
  { key: 'jo', short: 'Johnston', label: 'ENGLISH · CHARLES JOHNSTON (1912)', labelEn: 'CHARLES JOHNSTON (1912)' },
  { key: 'pr', short: 'Prasada', label: 'ENGLISH · RAMA PRASADA (1912)', labelEn: 'RAMA PRASADA (1912)' },
  { key: 'dv', short: 'Dvivedi', label: 'ENGLISH · M. N. DVIVEDI (1890)', labelEn: 'M. N. DVIVEDI (1890)' }
];
function versionsFor(s) {
  const list = [];
  VERSIONS.forEach((v) => {
    if (v.key === 'main') {
      const m = mainText(s);
      if (m) list.push({ key: 'main', short: t('ver.mainShort'), label: t('ver.main'), text: m, zh: !isEn() });
      return;
    }
    const pair = s.vers[v.key];
    if (pair && pair[0]) {
      list.push({ key: v.key, short: isEn() ? (v.shortEn || v.short) : v.short, label: isEn() ? v.labelEn : v.label,
        text: pair[0], cn: isEn() ? '' : (pair[1] || ''), accent: !!v.accent });
    }
  });
  return list;
}
function relatedConcepts(id) { return concepts().filter((c) => c.refs.indexOf(id) >= 0); }

/* ---------- 状态读写 ---------- */
let saveTimer = 0;
function writeNow() {
  clearTimeout(saveTimer);
  try { wx.setStorageSync(STORAGE_KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
}
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { if (!writeNow()) toast(t('toast.saveFail')); }, 300);
}
function loadState() {
  let s = null;
  try { const raw = wx.getStorageSync(STORAGE_KEY); s = raw ? JSON.parse(raw) : null; } catch (e) { s = null; }
  state = emptyState();
  if (!s || typeof s !== 'object') return;
  if (Array.isArray(s.fav)) state.fav = s.fav.filter((id) => !!BY_ID[id]);
  if (Array.isArray(s.learned)) state.learned = s.learned.filter((id) => !!BY_ID[id]);
  if (s.boxes && typeof s.boxes === 'object') state.boxes = s.boxes;
  if (Number(s.v) >= STATE_VER && Array.isArray(s.hide)) state.hide = s.hide.filter((k) => typeof k === 'string');
  if (Array.isArray(s.drafts)) {
    state.drafts = s.drafts.filter((d) => d && typeof d.text === 'string' && d.text && BY_ID[d.id] &&
      /^(fix|contribute|other)$/.test(d.type)).slice(0, 50);
  }
  if (Array.isArray(s.likes)) state.likes = s.likes.filter((k) => typeof k === 'string' && !!BY_ID[k.split('|')[0]]);
  if (s.lang === 'en' || s.lang === 'zh') state.lang = s.lang;
  if (s.quiz && typeof s.quiz === 'object') {
    state.quiz.best = Number(s.quiz.best) || 0;
    state.quiz.history = Array.isArray(s.quiz.history) ? s.quiz.history.slice(0, 10) : [];
  }
}
function resetAll() { state = emptyState(state.lang); save(); }
function getState() { return state; }
function setLang(next) { state.lang = next; save(); }

function isFav(id) { return state.fav.indexOf(id) >= 0; }
function isLearned(id) { return state.learned.indexOf(id) >= 0; }
function isHidden(key) { return state.hide.indexOf(key) >= 0; }
function likeKey(id, vkey) { return id + '|' + vkey; }
function isLiked(id, vkey) { return state.likes.indexOf(likeKey(id, vkey)) >= 0; }
function toggle(list, id) {
  const i = list.indexOf(id);
  if (i >= 0) list.splice(i, 1); else list.push(id);
}
function likedEntry(k) {
  const p = k.split('|'); const s = BY_ID[p[0]]; const vkey = p[1];
  if (!s) return null;
  const v = versionsFor(s).filter((x) => x.key === vkey)[0];
  return v ? { s, v } : null;
}

/* ---------- 闪卡（简易 Leitner：0–4 盒，≥3 视为掌握） ---------- */
function deckItems(deck) {
  if (deck === 'term') {
    return terms().map((r) => ({ key: 't:' + r[0], front: r[0], back: r[1], sub: r[2], ref: r[3], kind: 'term' }));
  }
  const src = deck === 'fav' ? state.fav.map((id) => BY_ID[id]) : translated();
  return src.filter(Boolean).map((s) => {
    const sub = isEn() ? '' : (s.vers.vi ? s.vers.vi[0] : '');
    return { key: 's:' + s.id, front: s.sa, back: mainText(s) || t('pending'), sub, ref: s.id, kind: 'sutra' };
  });
}
function boxOf(key) { return Number(state.boxes[key]) || 0; }
function nextCard(items, lastKey) {
  if (!items.length) return null;
  let min = 99;
  items.forEach((it) => { min = Math.min(min, boxOf(it.key)); });
  // 优先抽低盒子的卡，偶尔混入高一级的卡
  const pool = items.filter((it) => boxOf(it.key) <= min + (Math.random() < 0.25 ? 1 : 0));
  let cand = pool.filter((it) => it.key !== lastKey);
  if (!cand.length) cand = pool;
  return cand[Math.floor(Math.random() * cand.length)];
}
function gradeCard(key, ok) {
  const b = boxOf(key);
  state.boxes[key] = ok ? Math.min(4, b + 1) : 0;
  save();
}
function resetDeck(deck) {
  deckItems(deck).forEach((it) => { delete state.boxes[it.key]; });
  save();
}

/* ---------- 测验 ---------- */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}
// 题目全部来自概念理解题库（情境、辨析、原因）
function makeQuestions() {
  return shuffle(QUIZ || []).slice(0, 10).map((x) => {
    const d = isEn() ? x.en : x.zh;
    return { q: d[0], right: d[1], opts: shuffle(d.slice(1)), ref: x.ref || '',
      explain: isEn() ? x.ex[1] : x.ex[0], concept: x.concept || '' };
  });
}
function explainVM(q) {
  return {
    explain: q.explain || '',
    ref: q.ref && BY_ID[q.ref] ? q.ref : '',
    refLabel: q.ref ? t('q.see', q.ref) : '',
    concept: q.concept && concepts().some((c) => c.id === q.concept) ? q.concept : ''
  };
}
function today() {
  const d = new Date();
  const p = (n) => (n < 10 ? '0' + n : String(n));
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function recordQuiz(score) {
  const newBest = score > state.quiz.best;
  state.quiz.best = Math.max(state.quiz.best, score);
  state.quiz.history.unshift({ date: today(), score });
  state.quiz.history = state.quiz.history.slice(0, 10);
  save();
  return newBest;
}

/* ---------- 反馈草稿 ---------- */
function addDraft(id, type, text) {
  state.drafts.push({ id, type, text: text.slice(0, 500), t: Date.now() });
  state.drafts = state.drafts.slice(-50);
  save();
}
function draftLine(d) { return '【' + t('fb.tag.' + d.type) + '·' + d.id + '】' + d.text; }

/* ---------- 平台小工具 ---------- */
let lastHaptic = 0;
function haptic(type) {
  const now = Date.now();
  if (now - lastHaptic < 80) return;
  lastHaptic = now;
  try { wx.vibrateShort({ type: type || 'light', fail() {} }); } catch (e) { /* 无体感也不影响功能 */ }
}
function toast(msg) { wx.showToast({ title: msg, icon: 'none', duration: 1600 }); }
function confirm(content) {
  return new Promise((resolve) => {
    wx.showModal({ content, confirmText: t('confirm'), cancelText: t('cancel'), confirmColor: '#b5562f',
      success: (r) => resolve(!!r.confirm), fail: () => resolve(false) });
  });
}

module.exports = {
  FEATURES, t, texts, isEn, SUTRAS, BY_ID, CHAPTERS, CHAPTER, concepts, terms, chName, mainText,
  filterSutras, glossFor, termFor, versionsFor, relatedConcepts,
  loadState, save, writeNow, resetAll, getState, setLang,
  isFav, isLearned, isHidden, isLiked, likeKey, toggle, likedEntry,
  deckItems, boxOf, nextCard, gradeCard, resetDeck,
  makeQuestions, explainVM, recordQuiz, addDraft, draftLine,
  haptic, toast, confirm
};
