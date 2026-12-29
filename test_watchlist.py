import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright


class WatchlistTest(unittest.TestCase):
    def setUp(self):
        engine = sync_playwright().start()
        self.addCleanup(engine.stop)
        browser = engine.chromium.launch()
        self.addCleanup(browser.close)
        self.page = browser.new_page(viewport={"width": 360, "height": 740}, offline=True)
        self.page.goto(Path("static/watchlist-demo.html").resolve().as_uri())

    def test_keyboard_reload_and_remove(self):
        page = self.page
        first = page.locator("#results button").first
        first.press("Enter")
        self.assertEqual(page.locator("#results button").last.inner_text(), "Remove")
        self.assertEqual(page.locator("li").count(), 1)
        page.reload()
        page.locator("li button").press("Space")
        self.assertEqual(first.inner_text(), "Save")
        self.assertTrue(page.locator("h2").first.evaluate("el => el === document.activeElement"))
        self.assertTrue(page.evaluate("document.documentElement.scrollWidth <= innerWidth"))

    def test_bad_storage_and_literal_text(self):
        page = self.page
        page.evaluate("localStorage.setItem('movie-world.watchlist.v1', 'broken')")
        page.reload()
        page.locator("#results button").nth(1).click()
        self.assertIn("only on this page", page.locator("[role=status]").inner_text())
        page.evaluate("watchButton(9, '<b>test</b>').click()")
        self.assertEqual(page.locator("li b").count(), 0)
        self.assertIn("<b>test</b>", page.locator("ol").inner_text())
        self.assertTrue(page.evaluate("watchButton(null, 'missing').disabled"))

    def test_write_failure(self):
        self.page.evaluate("Storage.prototype.setItem = () => {throw Error('full')}")
        self.page.locator("#results button").first.click()
        self.assertEqual(self.page.locator("li").count(), 1)
        self.assertIn("only on this page", self.page.locator("[role=status]").inner_text())
