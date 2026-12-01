const core = require('./utils/core');

App({
  globalData: {
    // 详情页点“相关概念”后，回到首页时要打开的概念与“返回经文”的来源
    pendingConcept: null
  },
  onLaunch() {
    core.loadState();
  }
});
