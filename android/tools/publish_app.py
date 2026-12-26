"""Publishes a build for the app's own updater: a file of its own per version, then app.json pointing at it.
Usage: publish_app.py <apk> <version code>. Does nothing while APP_VERSION is the one already announced."""
import hashlib, json, os, re, subprocess, sys

TAG = 'android-latest'
apk, code = sys.argv[1], int(sys.argv[2])
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name = re.search(r'APP_VERSION=(\S+)', open(os.path.join(root, 'version.properties')).read()).group(1)


def gh(*a, ok=False):
    r = subprocess.run(['gh', *a], capture_output=True, text=True)
    if r.returncode and not ok:
        sys.exit(r.stderr)
    return r


gh('release', 'download', TAG, '-p', 'app.json', '-O', 'app.old.json', '--clobber', ok=True)
old = json.load(open('app.old.json')) if os.path.exists('app.old.json') and os.path.getsize('app.old.json') else {}
if old.get('name') == name:
    print('version', name, 'is already announced (build', old.get('code'), ')')
    sys.exit(0)
if old.get('code', 0) >= code:
    sys.exit('this build is older than the announced one')
data = open(apk, 'rb').read()
file = f'MotionReelStudio-{name}-{code}.apk'
open(file, 'wb').write(data)
# the build goes up first: app.json must never point at something that is not there yet
gh('release', 'upload', TAG, file, '--clobber')
json.dump({'code': code, 'name': name, 'minSdk': 26, 'size': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
           'url': f'https://github.com/{os.environ["GITHUB_REPOSITORY"]}/releases/download/{TAG}/{file}'}, open('app.json', 'w'))
gh('release', 'upload', TAG, 'app.json', '--clobber')
# keep the previous build too, for phones in the middle of downloading it
keep = {file, (old.get('url') or '').rsplit('/', 1)[-1]}
for a in json.loads(gh('release', 'view', TAG, '--json', 'assets').stdout)['assets']:
    if re.fullmatch(r'MotionReelStudio-\d.*-\d+\.apk', a['name']) and a['name'] not in keep:
        gh('release', 'delete-asset', TAG, a['name'], '-y', ok=True)
open('announced', 'w').write(name)
print('announced', name, 'build', code)
