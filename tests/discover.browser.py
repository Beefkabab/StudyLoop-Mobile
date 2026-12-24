"""Optional visual/interaction regression suite against the running Expo Web app.

Prerequisite: Python Playwright and Chromium (not app runtime dependencies).
Run: STUDYLOOP_PREVIEW_URL=http://127.0.0.1:8081 python3 tests/discover.browser.py
Screenshot output defaults to a temporary directory; override STUDYLOOP_SCREENSHOTS.
These checks do not verify native iPhone rendering or release builds.
"""
import json
import os
import re
import shutil
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

URL = os.environ.get("STUDYLOOP_PREVIEW_URL", "http://127.0.0.1:8081").rstrip("/")
OUTPUT = Path(os.environ.get("STUDYLOOP_SCREENSHOTS", tempfile.mkdtemp(prefix="studyloop-polish-")))
OUTPUT.mkdir(parents=True, exist_ok=True)
VIEW_STUDY = re.compile(r"^View study:")
errors = []
measurements = []

with sync_playwright() as playwright:
    executable = os.environ.get("CHROMIUM_EXECUTABLE") or shutil.which("chromium")
    browser = playwright.chromium.launch(executable_path=executable, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.on("pageerror", lambda error: errors.append(str(error)))

    def load():
        page.goto(URL, wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        expect(page.get_by_role("button", name="More study filters", exact=True)).to_be_visible()
        page.wait_for_function("Array.from(document.fonts).length >= 2 && document.fonts.check('24px material') && document.fonts.check('24px feather')")

    load()
    cards = page.get_by_role("button", name=VIEW_STUDY)
    original_count = cards.count()
    assert original_count > 1, "Expected the unchanged demo catalog"
    first_label = cards.first.get_attribute("aria-label")
    full_title = first_label.removeprefix("View study: ")
    tabs = page.get_by_role("tab", name=re.compile("Discover"))
    tab_top = tabs.bounding_box()["y"]
    second_card = cards.nth(1).bounding_box()
    assert second_card["y"] + second_card["height"] < tab_top, "Two complete cards should fit at 390px"
    page.screenshot(path=str(OUTPUT / "discover-390.png"))

    # Every original filter is accessible; changing or closing the sheet is non-destructive.
    page.get_by_role("button", name="More study filters", exact=True).click()
    for label in ("All", "Remote", "Healthy volunteers", "Paid $500+", "Clinical trials"):
        expect(page.get_by_role("radio", name=f"Filter: {label}", exact=True)).to_be_visible()
    page.get_by_role("button", name="Close study filters", exact=True).click()
    expect(cards).to_have_count(original_count)
    page.get_by_role("button", name="More study filters", exact=True).click()
    page.get_by_role("radio", name="Filter: Paid $500+", exact=True).click()
    expect(page.get_by_text("Study filters", exact=True)).not_to_be_visible()
    expect(page.get_by_role("button", name="Clear filter: Paid $500+", exact=True)).to_be_visible()
    assert cards.count() > 0
    for card in cards.all():
        amount = re.search(r"\$([\d,]+)", card.inner_text())
        assert amount and int(amount.group(1).replace(",", "")) >= 500
    page.get_by_role("button", name="More study filters", exact=True).click()
    expect(page.get_by_role("radio", name="Filter: Paid $500+", exact=True)).to_be_checked()
    page.get_by_role("radio", name="Filter: Clinical trials", exact=True).click()
    expect(page.get_by_role("button", name="Clear filter: Clinical trials", exact=True)).to_be_visible()
    assert cards.count() > 0
    cards.first.click()
    expect(page.get_by_text(re.compile(r"^CLINICAL TRIAL •"))).to_be_visible()
    page.get_by_role("button", name="Close study details", exact=True).click()
    page.get_by_role("button", name="Clear filter: Clinical trials", exact=True).click()
    expect(cards).to_have_count(original_count)

    # Search still intersects with filters instead of replacing their semantics.
    search = page.get_by_role("textbox", name="Search studies", exact=True)
    search.fill("sleep")
    page.get_by_role("button", name="Remote", exact=True).click()
    expect(cards).to_have_count(1)
    page.get_by_role("button", name="Clear search", exact=True).click()
    expect(search).to_have_value("")
    page.get_by_role("button", name="All", exact=True).click()
    expect(cards).to_have_count(original_count)
    page.get_by_role("button", name="Healthy volunteers", exact=True).click()
    assert cards.count() > 0
    page.get_by_role("button", name="All", exact=True).click()
    search.fill("nonexistent-study-token")
    expect(page.get_by_text("No matching studies found", exact=True)).to_be_visible()
    page.get_by_text("Reset filters", exact=True).click()
    expect(cards).to_have_count(original_count)

    # Bookmark remains a separate action and does not open the details sheet.
    bookmark = page.get_by_role("button", name=f"Unsave study: {full_title}", exact=True)
    if not bookmark.count():
        bookmark = page.get_by_role("button", name=f"Save study: {full_title}", exact=True)
    old_label = bookmark.get_attribute("aria-label")
    bookmark.click()
    new_label = ("Save" if old_label.startswith("Unsave") else "Unsave") + f" study: {full_title}"
    expect(page.get_by_role("button", name=new_label, exact=True)).to_be_visible()
    expect(page.get_by_text("Check eligibility", exact=True)).not_to_be_visible()
    page.get_by_role("button", name=new_label, exact=True).click()

    # Feed title is only a preview. Full original title and visit commitment remain available.
    page.get_by_role("button", name=first_label, exact=True).click()
    expect(page.get_by_text(full_title, exact=True).last).to_be_visible()
    expect(page.get_by_text("Time commitment", exact=True)).to_be_visible()
    expect(page.get_by_text("3 visits over 6 weeks (1.5 hrs/visit)", exact=True)).to_be_visible()
    page.screenshot(path=str(OUTPUT / "study-details-390.png"))
    page.get_by_role("button", name="Close study details", exact=True).click()

    # Stable navigation and no app-root horizontal overflow on narrow / wider screens.
    for name in ("My Studies", "Profile", "Institutions", "Discover"):
        page.get_by_role("tab", name=re.compile(name)).click()
        expect(page.get_by_role("tab", name=re.compile(name))).to_have_attribute("aria-selected", "true")
    for width, height in ((320, 700), (390, 844), (430, 932), (768, 900)):
        page.set_viewport_size({"width": width, "height": height})
        load()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), f"Overflow at {width}px"
        for label in ("All", "Remote", "Healthy volunteers", "More study filters"):
            control = page.get_by_role("button", name=label, exact=True).bounding_box()
            assert control["width"] >= 44 and control["height"] >= 44, (width, label, control)
            assert control["x"] >= 0 and control["x"] + control["width"] <= width, (width, label, control)
        measurements.append({"width": width, "firstCard": cards.first.bounding_box(), "secondCard": cards.nth(1).bounding_box()})
        page.screenshot(path=str(OUTPUT / f"discover-{width}.png"))
        # Check continuous canvas using rendered background colors, not source strings.
        for label in ("Research for real life.", "StudyLoop"):
            backgrounds = page.get_by_text(label, exact=True).first.evaluate("""element => {
                const result = [];
                for (let node = element; node; node = node.parentElement) {
                    const color = getComputedStyle(node).backgroundColor;
                    if (color !== 'rgba(0, 0, 0, 0)') result.push(color);
                }
                return result;
            }""")
            assert backgrounds[0] == "rgb(247, 249, 252)", (label, backgrounds)

    # Simulated iPhone insets: header owns top and tab bar owns bottom once only.
    page.set_viewport_size({"width": 390, "height": 844})
    page.route("**/__polish-frame", lambda route: route.fulfill(content_type="text/html", body=f"""
        <html><body style="margin:0;background:#F7F9FC">
        <iframe src="{URL}" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>
        <div style="position:absolute;left:26px;top:20px;font:600 15px Arial">9:41</div>
        <div style="position:absolute;left:134px;top:10px;width:122px;height:32px;border-radius:22px;background:#000"></div>
        </body></html>"""))
    page.goto(URL + "/__polish-frame")
    frame = page.frames[1]
    frame.wait_for_load_state("networkidle")
    frame.get_by_role("button", name="More study filters", exact=True).wait_for()
    frame.evaluate("window.postMessage({type:'SpacePreviewerChannel',payload:{type:'setSafeAreaInsets',from:'container',to:'content',payload:{top:59,bottom:34,left:0,right:0}}},'*')")
    page.wait_for_timeout(500)
    header = frame.get_by_text("StudyLoop", exact=True).first.bounding_box()
    assert 59 <= header["y"] < 95, ("Insets doubled or ignored", header)
    second = frame.get_by_role("button", name=VIEW_STUDY).nth(1).bounding_box()
    tab = frame.get_by_role("tab", name=re.compile("Discover")).bounding_box()
    assert second["y"] + second["height"] < tab["y"], "Two cards should fit in framed preview"
    page.screenshot(path=str(OUTPUT / "discover-framed-390.png"))
    assert not errors, errors
    browser.close()

print(json.dumps({"status": "passed", "screenshots": str(OUTPUT), "layout": measurements,
    "checks": ["all five filters", "advanced selection and reset", "search intersections", "empty state reset",
        "independent bookmarks", "full details and commitment", "four tabs", "44px quick-filter targets",
        "320/390/430/768px layouts", "continuous canvas", "two visible cards", "single framed inset ownership"],
    "runtimeErrors": errors}, indent=2))
