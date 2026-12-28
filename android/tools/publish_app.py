"""Publishes a version of the app: publish_app.py <apk> <aab>.
A version goes out once, when src/version.json holds a higher one than the published. The release page keeps
that version alone: its APK, its AAB for Google Play, and app.json, which the installed apps read."""
import hashlib, json, os, subprocess, sys

TAG = 'android-latest'  # the installed apps look here, so the tag never changes
apk, aab = sys.argv[1:3]
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
name = json.load(open(os.path.join(root, 'src/version.json')))['version']
major, minor = map(int, name.split('.'))
code = major * 100 + minor  # the same rule as android/app/build.gradle.kts


def gh(*a, ok=False):
    r = subprocess.run(['gh', *a], capture_output=True, text=True)
    if r.returncode and not ok:
        sys.exit(r.stderr)
    return r


if gh('release', 'view', TAG, ok=True).returncode:
    gh('release', 'create', TAG, '--prerelease', '--latest=false', '--title', 'Motion Reel Studio', '--notes', '')
if os.path.exists('app.old.json'):
    os.remove('app.old.json')
has = [a['name'] for a in json.loads(gh('release', 'view', TAG, '--json', 'assets').stdout)['assets']]
old = {}
if 'app.json' in has:
    gh('release', 'download', TAG, '-p', 'app.json', '-O', 'app.old.json')
    old = json.load(open('app.old.json'))
if old.get('code', 0) == code:
    print(f'::notice::version {name} is already out. To send this build to phones, raise the version in src/version.json.')
    sys.exit(0)
if old.get('code', 0) > code:
    sys.exit(f"version {name} is lower than the published {old['name']}")

data = open(apk, 'rb').read()
files = [f'MotionReelStudio-{name}.apk', f'MotionReelStudio-{name}.aab']
open(files[0], 'wb').write(data)
open(files[1], 'wb').write(open(aab, 'rb').read())
# the build goes up first: app.json must never point at something that is not there yet
gh('release', 'upload', TAG, *files, '--clobber')
json.dump({'code': code, 'name': name, 'minSdk': 26, 'size': len(data), 'commit': os.environ['GITHUB_SHA'], 'sha256': hashlib.sha256(data).hexdigest(),
           'url': f'https://github.com/{os.environ["GITHUB_REPOSITORY"]}/releases/download/{TAG}/{files[0]}'}, open('app.json', 'w'))
gh('release', 'upload', TAG, 'app.json', '--clobber')
gh('release', 'edit', TAG, '--title', f'Motion Reel Studio {name}', '--notes', f'Install MotionReelStudio-{name}.apk once. After that the app updates itself.')
# the version before goes; a phone that was downloading it asks again and gets the new one
for a in has:
    if a not in files + ['app.json']:
        gh('release', 'delete-asset', TAG, a, '-y')
        print('removed', a)
open('announced', 'w').write(name)
print('version', name, 'is out, build', code)
