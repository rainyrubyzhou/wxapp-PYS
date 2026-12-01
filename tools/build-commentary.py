#!/usr/bin/env python3
"""把辨喜注解（英文 + 中文）合成小程序用的数据模块。
输入：source/commentary-en.json、source/commentary-zh.json（{经文编号: [段落, ...]}，段落一一对应）
输出：miniprogram/data/commentary.js
"""
import json, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
en = json.load(open(os.path.join(root, 'source/commentary-en.json')))
zhp = os.path.join(root, 'source/commentary-zh.json')
zh = json.load(open(zhp)) if os.path.exists(zhp) else {}
out = {}; problems = []
for i, paras in en.items():
    if not paras: continue
    item = {'en': paras}
    z = zh.get(i)
    if z is not None:
        if len(z) != len(paras) or not all(isinstance(p, str) and p.strip() for p in z): problems.append(i)
        else: item['zh'] = z
    out[i] = item
if problems: sys.exit('段落数不一致或有空段：' + ', '.join(problems))
body = 'exports.commentary = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
head = '/* 辨喜对各条经文的注解（《Raja-Yoga》1896，公有领域）。中文由本小程序译出。由 tools/build-commentary.py 生成，请勿手改 */\n'
open(os.path.join(root, 'miniprogram/data/commentary.js'), 'w').write(head + body)
print('经文', len(out), '含中文', sum(1 for v in out.values() if 'zh' in v), '大小', round(len(head + body) / 1024), 'KB')
