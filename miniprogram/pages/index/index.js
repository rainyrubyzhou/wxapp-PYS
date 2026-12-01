const core = require('../../utils/core');
const { t } = core;

const VIEWS = ['sutras', 'concepts', 'cards', 'quiz', 'me'];
const TAB_ICONS = { sutras: 'ॐ', concepts: '◎', cards: '❖', quiz: '✎', me: '☆' };
const TEXT_KEYS = [
  'search.ph', 'list.empty', 'deck.sutra', 'deck.term', 'deck.fav', 'dir.sa', 'dir.zh',
  'card.empty', 'card.again', 'card.good', 'card.reset', 'card.flip',
  'quiz.intro', 'quiz.go', 'quiz.again', 'quiz.recent', 'quiz.review', 'quiz.ans', 'quiz.perfect', 'q.explain', 'q.concept',
  'me.progress', 'me.favs', 'me.favEmpty', 'me.sources', 'me.reset', 'me.likes', 'me.likesEmpty',
  'draft.empty', 'draft.note', 'draft.copy', 'draft.del', 'draft.clear'
];

Page({
  data: {
    L: {}, isEn: false, langBtn: 'EN',
    navTop: 20, navH: 44, capsuleW: 96,
    view: 'sutras', title: '', sub: '', tabs: [],
    // 经文
    chips: [], filterCh: 0, rows: [], listEmpty: false, listTop: 0,
    // 概念
    concepts: [], openConcept: '', conceptInto: '', returnSutra: '', backLabel: '',
    // 闪卡
    deck: 'sutra', dir: 'sa', card: null, flipped: false, deckStats: '', cardEmpty: false,
    // 测验
    quizMode: 'start', quizBest: '', quizHistory: [], q: null, quizIdx: '', quizScore: '', quizPct: 0,
    answered: false, picked: -1, quizFinal: '', wrong: [], nextLabel: '', quizTop: 0,
    // 我的
    progress: [], meSummary: '', favRows: [], drafts: [], draftTitle: '', likes: []
  },

  onLoad() {
    this.query = '';
    this.quiz = null;
    this.lastCardKey = '';
    this.measure();
    this.renderAll();
  },

  // 顶部避让：状态栏高度 + 胶囊按钮位置；横竖屏切换后数值会变，需要重新量
  measure() {
    try {
      const sys = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      const cap = wx.getMenuButtonBoundingClientRect();
      const sb = sys.statusBarHeight || 0;
      const gap = Math.max(4, cap.top - sb);
      // 右侧让出胶囊按钮的宽度：只用胶囊自身宽度 + 边距，不依赖窗口宽度。
      // 旋转屏幕的瞬间窗口宽度与胶囊位置可能不同步，用“窗口宽度 - 胶囊左边”会算出过大的值，把标题挤成竖排
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      this.setData({ navTop: sb, navH: clamp(cap.height + gap * 2, 32, 64), capsuleW: clamp(cap.width + 24, 80, 140) });
    } catch (e) { /* 使用默认值 */ }
  },
  onResize() {
    this.measure();
    // 旋转动画结束后再量一次，取最终位置
    clearTimeout(this.measureTimer);
    this.measureTimer = setTimeout(() => this.measure(), 350);
  },

  onShow() {
    // 从详情页返回：同步收藏 / 已学标记，必要时跳到概念页
    const app = getApp();
    const pending = app.globalData.pendingConcept;
    if (pending) {
      app.globalData.pendingConcept = null;
      this.gotoConcept(pending.cid, pending.from);
      return;
    }
    if (this.loaded) this.refreshCurrent();
    this.loaded = true;
  },

  onShareAppMessage() { return { title: t('title.sutras') + ' · ' + t('sub.sutras'), path: '/pages/index/index' }; },
  onShareTimeline() { return { title: t('title.sutras') + ' · ' + t('sub.sutras') }; },

  /* ---------- 公共 ---------- */
  renderAll() {
    const en = core.isEn();
    wx.setNavigationBarTitle({ title: t('title.sutras') });
    this.setData({
      L: core.texts(TEXT_KEYS), isEn: en, fbEnabled: core.FEATURES.feedback, langBtn: en ? '中文' : 'EN',
      tabs: VIEWS.map((v) => ({ key: v, ico: TAB_ICONS[v], label: t('tab.' + v) }))
    });
    this.renderChips();
    this.renderList();
    this.renderConcepts();
    this.showView(this.data.view, true);
  },
  refreshCurrent() {
    this.renderList();
    if (this.data.view === 'me') this.renderMe();
    if (this.data.view === 'cards') this.renderCard(true);
  },
  showView(name, keepReturn) {
    const up = { view: name, title: t('title.' + name), sub: t('sub.' + name) };
    if (name !== 'concepts' && !keepReturn) { up.returnSutra = ''; }
    this.setData(up);
    if (name === 'me') this.renderMe();
    if (name === 'cards') this.renderCard(true);
    if (name === 'quiz' && !(this.quiz && this.quiz.running)) this.renderQuizStart();
  },
  onTab(e) {
    const v = e.currentTarget.dataset.view;
    if (v === this.data.view) return;
    // 切换选项：只在真正改变时给一次最轻的触感
    core.haptic('light');
    this.showView(v);
  },
  onLang() {
    core.haptic('medium');
    core.setLang(core.isEn() ? 'zh' : 'en');
    this.quiz = null;
    this.setData({ card: null, quizMode: 'start' });
    this.renderAll();
  },
  openSutra(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    core.haptic('light');
    wx.navigateTo({ url: '/pages/detail/detail?id=' + encodeURIComponent(id) });
  },

  /* ---------- 经文列表 ---------- */
  renderChips() {
    const chips = [{ n: 0, label: t('chip.all') }].concat(core.CHAPTERS.map((c) => ({ n: c.n, label: c.n + ' ' + core.chName(c) })));
    this.setData({ chips });
  },
  sutraRow(s) {
    const txt = core.mainText(s);
    return { id: s.id, sa: s.sa, txt: txt || t('pending'), missing: !txt, fav: core.isFav(s.id), learned: core.isLearned(s.id) };
  },
  renderList() {
    const q = this.query.trim();
    const list = core.filterSutras(this.data.filterCh, q);
    const rows = [];
    let lastCh = 0;
    list.forEach((s) => {
      if (s.ch !== lastCh && !q) {
        const c = core.CHAPTER[s.ch];
        rows.push({ head: true, key: 'h' + s.ch, text: t('ch.head', s.ch, core.chName(c)), count: t('ch.count', c.sa, c.count) });
        lastCh = s.ch;
      }
      const r = this.sutraRow(s);
      r.key = s.id;
      rows.push(r);
    });
    this.setData({ rows, listEmpty: list.length === 0 });
  },
  onChip(e) {
    const ch = Number(e.currentTarget.dataset.ch);
    if (ch !== this.data.filterCh) core.haptic('light');
    this.setData({ filterCh: ch, listTop: this.data.listTop === 0 ? 0.01 : 0 });
    this.renderList();
  },
  onSearch(e) {
    const v = e.detail.value;
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => { this.query = v; this.renderList(); }, 180);
  },

  /* ---------- 概念 ---------- */
  renderConcepts() {
    const open = this.data.openConcept;
    const list = core.concepts().map((c) => ({
      id: c.id, tag: c.tag, title: c.title, summary: c.summary, open: c.id === open,
      items: c.id === open ? c.items.map((it) => ({ term: it[0], zh: it[1], desc: it[2] || '' })) : [],
      refs: c.refs
    }));
    this.setData({ concepts: list });
  },
  onConceptToggle(e) {
    const id = e.currentTarget.dataset.id;
    core.haptic('light');
    this.setData({ openConcept: this.data.openConcept === id ? '' : id });
    this.renderConcepts();
  },
  gotoConcept(cid, fromSutra) {
    this.setData({ openConcept: cid, conceptInto: '' });
    this.showView('concepts', true);
    this.renderConcepts();
    this.setReturnSutra(fromSutra || '');
    this.renderList();
    // 等列表渲染后再定位
    setTimeout(() => this.setData({ conceptInto: 'concept-' + cid }), 50);
  },
  onConceptLink(e) {
    this.gotoConcept(e.currentTarget.dataset.concept, '');
  },
  setReturnSutra(id) {
    const ok = id && core.BY_ID[id];
    this.setData({ returnSutra: ok ? id : '', backLabel: ok ? t('back.sutra', id) : '' });
  },
  onBackToSutra() {
    const id = this.data.returnSutra;
    this.setReturnSutra('');
    if (!id) return;
    core.haptic('light');
    wx.navigateTo({ url: '/pages/detail/detail?id=' + encodeURIComponent(id) });
  },

  /* ---------- 闪卡 ---------- */
  renderCard(keepCurrent) {
    const items = core.deckItems(this.data.deck);
    const mastered = items.filter((it) => core.boxOf(it.key) >= 3).length;
    if (!items.length) {
      this.cur = null;
      this.setData({ card: null, cardEmpty: true, deckStats: '', flipped: false });
      return;
    }
    let card;
    if (keepCurrent && this.cur) card = items.filter((it) => it.key === this.cur.key)[0] || core.nextCard(items, this.lastCardKey);
    else card = core.nextCard(items, this.lastCardKey);
    this.cur = card;
    this.lastCardKey = card.key;
    const saFront = this.data.dir === 'sa';
    this.setData({
      cardEmpty: false, flipped: false,
      deckStats: t('card.stats', items.length, mastered),
      card: {
        key: card.key,
        ref: card.ref ? (card.kind === 'sutra' ? card.ref : t('card.ref', card.ref)) : '',
        front: saFront ? card.front : card.back, back: saFront ? card.back : card.front,
        frontSa: saFront, sub: card.sub || '', box: t('card.box', core.boxOf(card.key))
      }
    });
  },
  onDeck(e) {
    if (e.currentTarget.dataset.deck !== this.data.deck) core.haptic('light');
    this.cur = null;
    this.setData({ deck: e.currentTarget.dataset.deck });
    this.renderCard();
  },
  onDir(e) {
    if (e.currentTarget.dataset.dir !== this.data.dir) core.haptic('light');
    this.setData({ dir: e.currentTarget.dataset.dir });
    this.renderCard(true);
  },
  onFlip() {
    core.haptic('medium');
    this.setData({ flipped: !this.data.flipped });
  },
  onGrade(e) {
    if (!this.cur) return;
    const ok = e.currentTarget.dataset.ok === '1';
    core.gradeCard(this.cur.key, ok);
    core.haptic(ok ? 'light' : 'medium');
    this.renderCard();
  },
  async onDeckReset() {
    if (!(await core.confirm(t('card.resetConfirm')))) return;
    core.resetDeck(this.data.deck);
    this.renderCard();
    core.toast(t('toast.reset'));
  },

  /* ---------- 测验 ---------- */
  renderQuizStart() {
    const st = core.getState();
    this.setData({
      quizMode: 'start',
      quizBest: st.quiz.history.length ? t('quiz.best', st.quiz.best) : t('quiz.none'),
      quizHistory: st.quiz.history.map((h, i) => ({ k: i, date: h.date, score: h.score + ' / 10' }))
    });
  },
  startQuiz() {
    this.quiz = { running: true, qs: core.makeQuestions(), i: 0, score: 0, wrong: [] };
    this.setData({ quizMode: 'run' });
    this.renderQuestion();
  },
  renderQuestion() {
    const z = this.quiz;
    const q = z.qs[z.i];
    this.setData({
      quizIdx: t('quiz.idx', z.i + 1, z.qs.length), quizScore: t('quiz.score', z.score),
      quizPct: z.i / z.qs.length * 100,
      q: { q: q.q, opts: q.opts.map((o, k) => ({ k, text: o, cls: '' })) },
      answered: false, explain: null, quizTop: this.data.quizTop === 0 ? 0.01 : 0
    });
  },
  onAnswer(e) {
    const z = this.quiz;
    if (!z || this.data.answered) return;
    const k = Number(e.currentTarget.dataset.k);
    const q = z.qs[z.i];
    const ok = q.opts[k] === q.right;
    if (ok) z.score++;
    else z.wrong.push({ q: q.q, right: q.right, ref: q.ref, explain: q.explain, concept: q.concept });
    const opts = q.opts.map((o, i) => ({ k: i, text: o, cls: o === q.right ? 'is-right' : (i === k ? 'is-wrong' : '') }));
    const ex = core.explainVM(q);
    ex.ok = ok;
    ex.head = ok ? t('quiz.right') : t('quiz.answer', q.right);
    this.setData({
      'q.opts': opts, answered: true, explain: ex, quizScore: t('quiz.score', z.score),
      nextLabel: z.i === z.qs.length - 1 ? t('quiz.result') : t('quiz.next')
    });
    core.haptic(ok ? 'light' : 'heavy');
  },
  onNextQuestion() {
    const z = this.quiz;
    if (z.i < z.qs.length - 1) { z.i++; this.renderQuestion(); return; }
    z.running = false;
    const newBest = core.recordQuiz(z.score);
    this.setData({
      quizMode: 'end', quizTop: this.data.quizTop === 0 ? 0.01 : 0,
      quizFinal: t('quiz.final', z.score, z.qs.length) + (newBest ? t('quiz.newBest') : ''),
      wrong: z.wrong.map((w, i) => Object.assign({ k: i, q: w.q, right: w.right }, core.explainVM(w)))
    });
  },

  /* ---------- 我的 ---------- */
  renderMe() {
    const st = core.getState();
    const progress = core.CHAPTERS.map((c) => {
      const n = st.learned.filter((id) => core.BY_ID[id].ch === c.n).length;
      return { n: c.n, label: t('me.ch', c.n, core.chName(c)), count: n + ' / ' + c.count, pct: Math.round(n / c.count * 100) };
    });
    const tm = core.terms();
    const termMastered = tm.filter((r) => core.boxOf('t:' + r[0]) >= 3).length;
    const likes = st.likes.map(core.likedEntry).filter(Boolean).map((en) => ({
      key: en.s.id + '|' + en.v.key, id: en.s.id, src: en.v.short, text: en.v.text, isEnText: !en.v.zh
    }));
    this.setData({
      progress,
      meSummary: t('me.summary', termMastered, tm.length, st.quiz.best),
      favRows: st.fav.map((id) => core.BY_ID[id]).filter(Boolean).map((s) => this.sutraRow(s)),
      drafts: st.drafts.map((d, i) => ({ i, id: d.id, tag: t('fb.tag.' + d.type), text: d.text })),
      draftTitle: t('draft.title', st.drafts.length),
      likes
    });
  },
  onDraftDel(e) {
    core.getState().drafts.splice(Number(e.currentTarget.dataset.i), 1);
    core.save();
    this.renderMe();
  },
  async onDraftClear() {
    if (!(await core.confirm(t('draft.clearConfirm')))) return;
    core.getState().drafts = [];
    core.save();
    this.renderMe();
  },
  async onResetAll() {
    if (!(await core.confirm(t('me.resetConfirm')))) return;
    core.resetAll();
    this.renderMe();
    this.renderList();
    core.toast(t('toast.cleared'));
  }
});
