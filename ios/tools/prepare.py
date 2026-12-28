"""Collects what the iPhone app bundles: the built engine page, fonts, template posters and the icon."""
import json, os, re, shutil, xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RES = os.path.join(ROOT, 'ios', 'Resources')
AND = os.path.join(ROOT, 'android', 'app', 'src', 'main')
shutil.rmtree(RES, ignore_errors=True)

shutil.copytree(os.path.join(ROOT, 'dist'), os.path.join(RES, 'engine'))
# the same version and build number as the site and the Android app
v = json.load(open(os.path.join(ROOT, 'dist', 'version.json')))
open(os.path.join(RES, 'Version.xcconfig'), 'w').write('MARKETING_VERSION = %s\nCURRENT_PROJECT_VERSION = %s\n' % (v['version'], v['minApp']))
page = open(os.path.join(RES, 'engine', 'index.html'), encoding='utf-8').read()
page, n = re.subn(r'https://fonts\.googleapis\.com/css2\?[^"]*', '/fonts/fonts.css', page)
assert n, 'font link not found'
open(os.path.join(RES, 'engine', 'index.html'), 'w', encoding='utf-8').write(page)

shutil.copytree(os.path.join(AND, 'assets', 'fonts'), os.path.join(RES, 'fonts'))
css = os.path.join(RES, 'fonts', 'fonts.css')
text = open(css).read().replace('https://appassets.androidplatform.net/fonts/', '/fonts/')
open(css, 'w').write(text)

os.makedirs(os.path.join(RES, 'library'))
src = os.path.join(AND, 'assets', 'library')
for f in os.listdir(src):
    if f.endswith('.jpg') or f == 'library.json':
        shutil.copy(os.path.join(src, f), os.path.join(RES, 'library', f))

# app icon: the Android vector mark on white, 1024 x 1024
A = '{http://schemas.android.com/apk/res/android}'
vec = ET.parse(os.path.join(AND, 'res', 'drawable', 'ic_mark.xml')).getroot()
defs, paths = [], []
for i, p in enumerate(vec.iter('path')):
    fill = p.get(A + 'fillColor')
    g = next(iter(p.iter('gradient')), None)
    if g is not None:
        stops = ''.join('<stop offset="%s" stop-color="#%s"/>' % (s.get(A + 'offset'), s.get(A + 'color')[3:]) for s in g)
        defs.append('<linearGradient id="g%d" gradientUnits="userSpaceOnUse" x1="%s" y1="%s" x2="%s" y2="%s">%s</linearGradient>'
                    % (i, g.get(A + 'startX'), g.get(A + 'startY'), g.get(A + 'endX'), g.get(A + 'endY'), stops))
        fill = 'url(#g%d)' % i
    else:
        fill = '#' + fill[3:]
    paths.append('<path fill="%s" d="%s"/>' % (fill, p.get(A + 'pathData')))
grp = vec.find('group')
# iOS icons have no safe-zone margin, so the mark is drawn a little larger than on Android (crop 108 -> 84)
svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="12 12 84 84"><defs>%s</defs><rect x="0" y="0" width="108" height="108" fill="#fff"/>'
       '<g transform="translate(%s %s) scale(%s)">%s</g></svg>') % (''.join(defs), grp.get(A + 'translateX'), grp.get(A + 'translateY'), grp.get(A + 'scaleX'), ''.join(paths))
icon = os.path.join(RES, 'Assets.xcassets', 'AppIcon.appiconset')
os.makedirs(icon)
# drawn once and kept beside this script, so the build machine needs no drawing library; redrawn when the mark changes
import hashlib
KEEP = os.path.join(ROOT, 'ios', 'tools', 'icon-%s.png' % hashlib.sha1(svg.encode()).hexdigest()[:8])
if not os.path.exists(KEEP):
    import cairosvg
    cairosvg.svg2png(bytestring=svg.encode(), write_to=KEEP, output_width=1024, output_height=1024)
shutil.copy(KEEP, os.path.join(icon, 'icon.png'))
from PIL import Image
Image.open(os.path.join(icon, 'icon.png')).convert('RGB').save(os.path.join(icon, 'icon.png'))
json.dump({'images': [{'filename': 'icon.png', 'idiom': 'universal', 'platform': 'ios', 'size': '1024x1024'}], 'info': {'author': 'xcode', 'version': 1}},
          open(os.path.join(icon, 'Contents.json'), 'w'))
json.dump({'info': {'author': 'xcode', 'version': 1}}, open(os.path.join(RES, 'Assets.xcassets', 'Contents.json'), 'w'))
print('ok', len(os.listdir(os.path.join(RES, 'library'))) - 1, 'posters')
