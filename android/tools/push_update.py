"""Tells the phones that a new version is out, so they look right away. Run once per version, by the Android workflow
after publish_app.py. Needs the repository secret FCM_SERVICE_ACCOUNT, the JSON key of a Firebase service account that
may send messages."""
import json, os, sys, time, urllib.error, urllib.request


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


def main():
    """No secret, no push: phones look for a new version every hour anyway."""
    raw = os.environ.get('FCM_SERVICE_ACCOUNT', '').strip()
    if not raw:
        print('::notice::FCM_SERVICE_ACCOUNT is not set, so no push was sent. Phones find the new version within about an hour.')
        return 0
    key = json.loads(raw)
    body = {'message': {'topic': 'updates', 'data': {'kind': 'app'}, 'android': {'priority': 'high', 'ttl': '2419200s', 'collapse_key': 'app'}}}
    return 0 if send(f"https://fcm.googleapis.com/v1/projects/{key['project_id']}/messages:send", access_token(key), body) else 1


if __name__ == '__main__':
    sys.exit(main())
