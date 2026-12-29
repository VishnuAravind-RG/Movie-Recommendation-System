# Movie World | browser watchlist

Open [the offline fixture](static/watchlist-demo.html) from a local checkout in Chromium. It uses the same watchlist script as the Flask result table. No server or database is needed for this example.

1. Tab to **Save Moon Harbour** and press Enter. Both copies change to Remove and Watchlist shows 1.
2. Save East & West. Reload in the same browser and expect two titles when local storage is available.
3. Remove a title from the list with Space. Focus returns to the count heading.

The list stores IDs and titles locally per browser origin, independently of admin login. File URL storage varies by browser. Unreadable storage or failed writes trigger a visible page-only warning. Concurrent tabs do not synchronize.

## Regression checks

Use Python 3.10+, Playwright and a local Chromium. In a virtual environment run `python -m pip install playwright` and `python -m playwright install chromium`. Then from the repository root run

```sh
python -m unittest -v test_watchlist
```

Expect three passing offline browser tests. Duplicate rows simulate the same ID returning across searches.

## Existing database app

With Flask, flask-cors, psycopg2 and the original PostgreSQL Movies schema configured locally, run `python app.py` and open http://127.0.0.1:5000/. Select **Get All Movies** and save a title before changing pages. Results use the current origin. The legacy page also loads jQuery from a CDN. Database provisioning is separate from this checkout. Keep this coursework app isolated with disposable data. Its original database configuration, dynamic SQL and admin routes require review before any shared use.
