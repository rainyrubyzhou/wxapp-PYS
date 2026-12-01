const core = require('../../utils/core');
const { t } = core;
const { commentary: COMM } = require('../../data/commentary');

const TEXT_KEYS = ['d.versions', 'd.related', 'd.prev', 'd.next', 'd.swipe', 'w.hint',
  'cn.note', 'cm.note', 'cm.enLabel', 'fb.btn', 'fb.fix', 'fb.contribute', 'fb.other', 'fb.note', 'fb.cancel', 'fb.save'];

Page({
  data: {
    L: {}, s: null, words: [], gloss: null,
    vchips: [], blocks: [], comment: null, noComment: '', pending: '', related: [],
    favLabel: '', favOn: false, learnedLabel: '', learnedOn: false, isFirst: false, isLast: false,
    slide: '', scrollTop: 0,
    fbOpen: false, fbTitle: '', fbType: 'fix', fbText: '', fbPh: ''
  },

  onLoad(q) {
    this.openWord = -1;
    this.shownCn = {};
    this.fbDrafts = {};
    this.slideFlip = false;
    const id = q && q.id ? decodeURIComponent(q.id) : '1.1';
    this.setData({ L: core.texts(TEXT_KEYS), fbEnabled: core.FEATURES.feedback });
    this.open(core.BY_ID[id] ? id : '1.1');
  },
  onShow() {
    if (this.id) this.open(this.id);
  },
  onShareAppMessage() {
    const s = core.BY_ID[this.id];
    return { title: t('share.title', this.id) + ' · ' + (core.mainText(s) || s.sa), path: '/pages/detail/detail?id=' + this.id };
  },
  onShareTimeline() {
    const s = core.BY_ID[this.id];
    return { title: t('share.title', this.id) + ' · ' + (core.mainText(s) || s.sa), query: 'id=' + this.id };
  },

  open(id, slide) {
    const s = core.BY_ID[id];
    if (!s) return;
    const same = this.id === id;
    if (!same) { this.shownCn = {}; this.openWord = -1; }
    this.id = id;
    const c = core.CHAPTER[s.ch];
    wx.setNavigationBarTitle({ title: t('ch.head', s.ch, core.chName(c)) });

    // 梵文：可点词时按词切分
    const rows = core.glossFor(s);
    const toks = s.sa.split(' ');
    const words = rows ? toks.map((w, i) => ({ i, w, on: i === this.openWord })) : [];
    let gloss = null;
    if (rows && this.openWord >= 0 && rows[this.openWord]) {
      const r = rows[this.openWord];
      const en = core.isEn();
      const term = core.termFor(r[0]);
      gloss = { w: r[0], main: en ? r[2] : r[1], other: en ? r[1] : r[2], note: (en ? r[4] : r[3]) || '',
        term: term ? t('w.term', term[0] + ' · ' + term[1]) : '' };
    }

    // 译本
    const vers = core.versionsFor(s);
    const vchips = vers.map((v) => ({ key: v.key, short: v.short, on: !core.isHidden(v.key) }));
    // 注解：辨喜对本条的评述；中文界面显示中文，可展开英文原文
    const cm = COMM[id];
    if (cm) vchips.push({ key: 'cm', short: t('cm.short'), on: !core.isHidden('cm') });
    let comment = null;
    if (cm && !core.isHidden('cm')) {
      const en = core.isEn();
      const hasEn = !en && !!cm.zh;
      const open = hasEn && !!this.shownCn.cm;
      comment = { title: t('cm.title'), paras: en ? cm.en : (cm.zh || cm.en), isZh: !en && !!cm.zh,
        hasEn, enOpen: open, enParas: open ? cm.en : [], hint: hasEn ? (open ? t('cm.hide') : t('cm.show')) : '' };
    }
    const blocks = vers.filter((v) => !core.isHidden(v.key)).map((v) => {
      const open = !!this.shownCn[v.key];
      return {
        key: v.key, label: v.label, text: v.text, isZh: !!v.zh, accent: !!v.accent,
        cn: v.cn || '', cnOpen: open, cnHint: v.cn ? (open ? t('cn.hide') : t('cn.show')) : '',
        liked: core.isLiked(id, v.key)
      };
    });

    const up = {
      s: { id: s.id, sa: s.sa, dev: s.dev },
      words, gloss,
      vchips, blocks, comment, noComment: cm ? '' : t('cm.none'),
      pending: core.mainText(s) ? '' : t('d.pending', s.ch),
      related: core.relatedConcepts(id).map((r) => ({ id: r.id, title: r.title })),
      isFirst: s.idx === 0, isLast: s.idx === core.SUTRAS.length - 1
    };
    if (!same) up.scrollTop = this.data.scrollTop === 0 ? 0.01 : 0;
    if (slide) {
      // 交替使用两组同样的动画名，保证每次切换都能重新播放
      this.slideFlip = !this.slideFlip;
      up.slide = (slide === 'next' ? 'slide-left' : 'slide-right') + (this.slideFlip ? '' : '-b');
    }
    this.setData(up);
    this.syncButtons();
  },
  syncButtons() {
    const f = core.isFav(this.id); const l = core.isLearned(this.id);
    this.setData({ favOn: f, favLabel: f ? t('d.faved') : t('d.fav'), learnedOn: l, learnedLabel: l ? t('d.learned') : t('d.learn') });
  },
  step(delta) {
    const s = core.BY_ID[this.id];
    const to = s.idx + delta;
    if (to < 0) { core.toast(t('d.first')); return; }
    if (to >= core.SUTRAS.length) { core.toast(t('d.last')); return; }
    core.haptic('medium');
    this.open(core.SUTRAS[to].id, delta > 0 ? 'next' : 'prev');
  },
  onPrev() { this.step(-1); },
  onNext() { this.step(1); },

  // 左右滑动切换：水平位移足够大、且明显大于垂直位移时才触发，不影响上下滚动
  onTouchStart(e) {
    if (e.touches.length !== 1) { this.touch = null; return; }
    this.touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  },
  onTouchEnd(e) {
    const st = this.touch; this.touch = null;
    const p = e.changedTouches && e.changedTouches[0];
    if (!st || !p) return;
    const dx = p.clientX - st.x; const dy = p.clientY - st.y;
    if (Date.now() - st.t > 800) return;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    this.step(dx < 0 ? 1 : -1);
  },

  onWord(e) {
    const i = Number(e.currentTarget.dataset.i);
    this.openWord = this.openWord === i ? -1 : i;
    core.haptic('light');
    this.open(this.id);
  },
  onVersion(e) {
    core.toggle(core.getState().hide, e.currentTarget.dataset.key);
    core.save();
    this.open(this.id);
  },
  onCmEn() {
    this.shownCn.cm = !this.shownCn.cm;
    core.haptic('medium');
    this.open(this.id);
  },
  onCn(e) {
    const k = e.currentTarget.dataset.key;
    if (!e.currentTarget.dataset.has) return;
    this.shownCn[k] = !this.shownCn[k];
    // 展开 / 收起中文对照：比普通点击更明显的触感
    core.haptic('medium');
    this.open(this.id);
  },
  onLike(e) {
    const vkey = e.currentTarget.dataset.key;
    const key = core.likeKey(this.id, vkey);
    core.toggle(core.getState().likes, key);
    core.save();
    const on = core.isLiked(this.id, vkey);
    core.haptic(on ? 'medium' : 'light');
    if (on) core.toast(t('like.added'));
    this.open(this.id);
  },
  onFav() {
    core.toggle(core.getState().fav, this.id);
    core.save();
    this.syncButtons();
    core.haptic('light');
    core.toast(core.isFav(this.id) ? t('toast.faved') : t('toast.unfaved'));
  },
  onLearned() {
    core.toggle(core.getState().learned, this.id);
    core.save();
    this.syncButtons();
    if (core.isLearned(this.id)) core.haptic('light');
  },
  onConcept(e) {
    // 回到首页的概念页，并显示“返回经文”
    getApp().globalData.pendingConcept = { cid: e.currentTarget.dataset.id, from: this.id };
    if (getCurrentPages().length > 1) wx.navigateBack();
    else wx.reLaunch({ url: '/pages/index/index' });
  },

  /* ---------- 反馈 / 贡献译文（存入草稿箱） ---------- */
  fbKey() { return this.id + ':' + this.data.fbType; },
  syncFb(type) {
    this.setData({ fbType: type, fbPh: t('fb.ph.' + type), fbText: this.fbDrafts[this.id + ':' + type] || '' });
  },
  onFbOpen() {
    core.haptic('light');
    this.setData({ fbOpen: true, fbTitle: t('fb.title', this.id) });
    this.syncFb(this.data.fbType);
  },
  onFbType(e) {
    this.fbDrafts[this.fbKey()] = this.data.fbText;
    this.syncFb(e.currentTarget.dataset.type);
  },
  onFbInput(e) {
    this.fbDrafts[this.fbKey()] = e.detail.value;
    this.setData({ fbText: e.detail.value });
  },
  onFbCancel() { this.setData({ fbOpen: false }); },
  onFbSave() {
    const text = this.data.fbText.trim();
    if (!text) { core.toast(t('fb.empty')); return; }
    core.addDraft(this.id, this.data.fbType, text);
    delete this.fbDrafts[this.fbKey()];
    core.haptic('light');
    this.setData({ fbOpen: false, fbText: '' });
    core.toast(t('fb.saved'));
  },
  noop() {}
});
