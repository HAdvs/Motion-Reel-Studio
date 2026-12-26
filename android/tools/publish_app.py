"""Publishes a build for the app's own updater: a file of its own per version, then app.json pointing at it.
Usage: publish_app.py <apk> <version code>. Every tested build goes out by itself when the app changed since the
published one; template changes alone reach phones through the site. Only the newest build stays on GitHub."""
import hashlib, json, os, re, subprocess, sys

TAG = 'android-latest'
apk, code = sys.argv[1], int(sys.argv[2])
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name = re.search(r'APP_VERSION=(\S+)', open(os.path.join(root, 'version.properties')).read()).group(1) + f'.{code}'
APP = ['android/app', 'android/gradle', 'android/build.gradle.kts', 'android/settings.gradle.kts', 'android/gradle.properties', 'android/version.properties']


def gh(*a, ok=False):
    r = subprocess.run(['gh', *a], capture_output=True, text=True)
    if r.returncode and not ok:
        sys.exit(r.stderr)
    return r


gh('release', 'download', TAG, '-p', 'app.json', '-O', 'app.old.json', '--clobber', ok=True)
old = json.load(open('app.old.json')) if os.path.exists('app.old.json') and os.path.getsize('app.old.json') else {}
if old.get('commit') and subprocess.run(['git', 'diff', '--quiet', old['commit'], 'HEAD', '--', *APP], cwd=os.path.dirname(root)).returncode == 0:
    print('the app has not changed since', old['name'])
    sys.exit(0)
if old.get('code', 0) >= code:
    sys.exit('this build is older than the announced one')
data = open(apk, 'rb').read()
file = f'MotionReelStudio-{name}-{code}.apk'
open(file, 'wb').write(data)
# the build goes up first: app.json must never point at something that is not there yet
gh('release', 'upload', TAG, file, '--clobber')
json.dump({'code': code, 'name': name, 'minSdk': 26, 'size': len(data), 'commit': os.environ['GITHUB_SHA'], 'sha256': hashlib.sha256(data).hexdigest(),
           'url': f'https://github.com/{os.environ["GITHUB_REPOSITORY"]}/releases/download/{TAG}/{file}'}, open('app.json', 'w'))
gh('release', 'upload', TAG, 'app.json', '--clobber')
# previous versions go; a phone that was downloading one asks again and gets the new one
for a in json.loads(gh('release', 'view', TAG, '--json', 'assets').stdout)['assets']:
    if re.fullmatch(r'MotionReelStudio-\d.*-\d+\.apk', a['name']) and a['name'] != file:
        gh('release', 'delete-asset', TAG, a['name'], '-y')
        print('removed', a['name'])
open('announced', 'w').write(name)
print('announced', name, 'build', code)
