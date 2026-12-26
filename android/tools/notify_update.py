"""Sends the push that announces a new version, once per version.

Run by .github/workflows/notify-update.yml after the site is deployed, and every hour after that
until the send has gone through. It needs the repository secret FCM_SERVICE_ACCOUNT (the JSON key
of a Firebase service account allowed to send messages); without it nothing is sent, and the app's
own background check still announces the version. A sent version is recorded as the tag
notified-v<version>, so it is never sent twice.
"""
import json, os, subprocess, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def message(info):
    note = next((n for n in info.get('notes', []) if n.get('v') == info['version']), {})
    data = {'kind': 'update', 'version': info['version'], 'date': note.get('date') or info.get('date', ''),
            'minApp': str(info.get('minApp', 1)), 'important': 'true' if note.get('important') else 'false',
            'mandatory': 'true' if note.get('mandatory') else 'false',
            # a push carries 4 KB at most
            'ar': note.get('ar', '')[:600], 'en': note.get('en', '')[:600]}
    return {'message': {'topic': 'updates', 'data': data, 'android': {'priority': 'high', 'ttl': '2419200s', 'collapse_key': 'update'}}}


def send(url, token, body, tries=5, pause=2.0):
    """True once accepted. Busy or unreachable servers are tried again with growing pauses."""
    for i in range(tries):
        try:
            req = urllib.request.Request(url, json.dumps(body).encode(), {'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
            with urllib.request.urlopen(req, timeout=30):
                return True
        except urllib.error.HTTPError as e:
            print('FCM answered', e.code, e.read().decode(errors='replace')[:300])
            if e.code != 429 and e.code < 500:
                return False
        except (urllib.error.URLError, TimeoutError) as e:
            print('FCM unreachable:', e)
        if i < tries - 1:
            time.sleep(pause * 2 ** i)
    return False


def access_token(key):
    from google.auth.transport.requests import Request
    from google.oauth2 import service_account
    c = service_account.Credentials.from_service_account_info(key, scopes=['https://www.googleapis.com/auth/firebase.messaging'])
    c.refresh(Request())
    return c.token


def app():
    """A new build of the app was published: tell the phones to look at it. No secret, no push; they look every hour anyway."""
    raw = os.environ.get('FCM_SERVICE_ACCOUNT', '').strip()
    if not raw:
        print('::notice::FCM_SERVICE_ACCOUNT is not set, so no push was sent. Phones find the new app within about an hour.')
        return 0
    key = json.loads(raw)
    body = {'message': {'topic': 'updates', 'data': {'kind': 'app'}, 'android': {'priority': 'high', 'ttl': '2419200s', 'collapse_key': 'app'}}}
    return 0 if send(f"https://fcm.googleapis.com/v1/projects/{key['project_id']}/messages:send", access_token(key), body) else 1


def main():
    if sys.argv[1:] == ['app']:
        return app()
    info = json.load(open(os.path.join(ROOT, 'src/version.json'), encoding='utf-8'))
    tag = 'notified-v' + info['version']
    if subprocess.run(['git', 'ls-remote', '--exit-code', '--tags', 'origin', 'refs/tags/' + tag], cwd=ROOT, capture_output=True).returncode == 0:
        print('already sent for', info['version'])
        return 0
    raw = os.environ.get('FCM_SERVICE_ACCOUNT', '').strip()
    if not raw:
        print('::notice::FCM_SERVICE_ACCOUNT is not set, so no push was sent. The app still finds the version by itself.')
        return 0
    key = json.loads(raw)
    if not send(f"https://fcm.googleapis.com/v1/projects/{key['project_id']}/messages:send", access_token(key), message(info)):
        print('::error::the push was not sent; the next hourly run tries again')
        return 1
    subprocess.run(['gh', 'api', f"repos/{os.environ['GITHUB_REPOSITORY']}/git/refs", '-f', 'ref=refs/tags/' + tag, '-f', 'sha=' + os.environ['GITHUB_SHA']], cwd=ROOT, check=True, capture_output=True)
    print('push sent for', info['version'])
    return 0


if __name__ == '__main__':
    sys.exit(main())
