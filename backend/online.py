"""Gunicorn entry point for the hosted research demo only."""
import os
from weights import ROOT, FILES, check

if len(os.environ.get("MOIRE_ACCESS_KEY", "").strip()) < 24:
    raise RuntimeError("Set MOIRE_ACCESS_KEY to a random server secret (24+ characters).")

for name in FILES:
    check(ROOT / name, name)

from app import app


@app.after_request
def hosted_headers(response):
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Permissions-Policy"] = "camera=(self), microphone=()"
    return response
