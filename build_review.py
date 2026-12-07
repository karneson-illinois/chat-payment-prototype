"""Build the reviewer version (docs/index.html) from prototype.html.

The reviewer version is the same file with REVIEW_MODE turned on, plus the intro images,
a build version stamp, and the feedback form URL. Run after every change to prototype.html:

    FEEDBACK_URL="https://script.google.com/macros/s/.../exec" python3 build_review.py
"""
import base64, datetime, json, os
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, 'prototype.html'), encoding='utf-8').read()
out = src.replace('<title>Chat Payment &amp; Usage</title>', '<title>Chat Payment Review</title>', 1)
imgs = []
for f in ['s1.webp', 's2.webp', 'how.webp', 's4.webp']:
    fp = os.path.join(D, 'intro-images', f)
    imgs.append('data:image/webp;base64,' + base64.b64encode(open(fp, 'rb').read()).decode() if os.path.exists(fp) else '')
cfg = {'version': datetime.datetime.now().strftime('%Y.%m.%d-%H%M'), 'url': os.environ.get('FEEDBACK_URL', '')}
inj = ('<script>window.REVIEW_MODE = true; window.PROTO_VERSION = ' + json.dumps(cfg['version']) +
       '; window.FEEDBACK_URL = ' + json.dumps(cfg['url']) + '; window.RV_IMG = ' + json.dumps(imgs) + ';</script>\n')
i = out.index('<script>')
out = out[:i] + inj + out[i:]
os.makedirs(os.path.join(D, 'docs'), exist_ok=True)
open(os.path.join(D, 'docs', 'index.html'), 'w', encoding='utf-8').write(out)
print('built docs/index.html', cfg)
