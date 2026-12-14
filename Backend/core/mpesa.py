
import base64
from datetime import datetime
from zoneinfo import ZoneInfo

import requests
from django.conf import settings
from requests.auth import HTTPBasicAuth


def normalize_mpesa_phone(phone_number):
    phone = (
        str(phone_number)
        .strip()
        .replace(" ", "")
        .replace("-", "")
    )

    if phone.startswith("+"):
        phone = phone[1:]

    if phone.startswith("0") and len(phone) == 10:
        phone = "254" + phone[1:]

    elif phone.startswith("7") and len(phone) == 9:
        phone = "254" + phone

    elif phone.startswith("1") and len(phone) == 9:
        phone = "254" + phone

    if not (
        phone.startswith("254")
        and len(phone) == 12
        and phone.isdigit()
    ):
        raise ValueError(
            "Enter a valid Kenyan M-Pesa phone number."
        )

    return phone


def get_mpesa_access_token():
    consumer_key = settings.DARAJA_CONSUMER_KEY
    consumer_secret = settings.DARAJA_CONSUMER_SECRET

    if not consumer_key or not consumer_secret:
        raise ValueError("Daraja credentials are missing.")

    url = (
        f"{settings.DARAJA_BASE_URL.rstrip('/')}"
        "/oauth/v1/generate"
    )

    try:
        response = requests.get(
            url,
            params={"grant_type": "client_credentials"},
            auth=HTTPBasicAuth(
                consumer_key,
                consumer_secret
            ),
            timeout=30
        )

        response.raise_for_status()

        token = response.json().get("access_token")

        if not token:
            raise RuntimeError(
                "No access token returned by Daraja."
            )

        return token

    except requests.RequestException as error:
        raise RuntimeError(
            f"Daraja authentication failed: {error}"
        ) from error


def initiate_stk_push(phone_number, amount, account_reference):
    shortcode = settings.DARAJA_SHORTCODE
    passkey = settings.DARAJA_PASSKEY
    callback_url = settings.DARAJA_CALLBACK_URL

    if not all([shortcode, passkey, callback_url]):
        raise ValueError(
            "Daraja shortcode, passkey, or callback URL is missing."
        )

    phone_number = normalize_mpesa_phone(phone_number)

    if amount <= 0 or amount != int(amount):
        raise ValueError(
            "M-Pesa payment amount must be a positive whole number."
        )

    timestamp = datetime.now(
        ZoneInfo("Africa/Nairobi")
    ).strftime("%Y%m%d%H%M%S")

    password_string = f"{shortcode}{passkey}{timestamp}"

    password = base64.b64encode(
        password_string.encode("utf-8")
    ).decode("utf-8")

    token = get_mpesa_access_token()

    url = (
        f"{settings.DARAJA_BASE_URL.rstrip('/')}"
        "/mpesa/stkpush/v1/processrequest"
    )

    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int(amount),
        "PartyA": phone_number,
        "PartyB": shortcode,
        "PhoneNumber": phone_number,
        "CallBackURL": callback_url,
        "AccountReference": str(account_reference)[:12],
        "TransactionDesc": "MavunoLink payment",
    }

    try:
        response = requests.post(
            url,
            json=payload,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
            },
            timeout=30
        )

        response.raise_for_status()
        result = response.json()

        if result.get("ResponseCode") != "0":
            raise RuntimeError(
                result.get(
                    "errorMessage",
                    result.get(
                        "ResponseDescription",
                        "Safaricom rejected the STK Push request."
                    )
                )
            )

        return result

    except requests.RequestException as error:
        raise RuntimeError(
            f"STK Push request failed: {error}"
        ) from error
