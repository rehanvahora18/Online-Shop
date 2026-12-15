
import json
import os
import urllib.request
import urllib.error


def send_resend_email(subject, to, html_content, text_content):
    api_key = os.environ.get("RESEND_API_KEY")

    if not api_key:
        raise Exception("RESEND_API_KEY is not configured.")

    payload = {
        "from": os.environ.get(
            "RESEND_FROM_EMAIL",
            "ShopEase <onboarding@resend.dev>"
        ),
        "to": to,
        "subject": subject,
        "html": html_content,
        "text": text_content,
    }

    request = urllib.request.Request(
        "https://api.resend.com/emails",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "ShopEase/1.0",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            return json.loads(response.read().decode("utf-8"))

    except urllib.error.HTTPError as error:
        error_details = error.read().decode("utf-8")
        raise Exception(f"Resend API error: {error_details}")
