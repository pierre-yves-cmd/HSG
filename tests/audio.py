"""Measure the actual output after compression, with real user gestures."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium") or None,
                                 args=["--no-sandbox", "--autoplay-policy=user-gesture-required"])
    page = browser.new_page(has_touch=True)
    page.add_init_script("""
      window.AudioContext = class extends AudioContext {
        createDynamicsCompressor() {
          const output = super.createDynamicsCompressor()
          const meter = this.createAnalyser()
          output.connect(meter)
          const data = new Float32Array(meter.fftSize)
          window.peak = () => {
            meter.getFloatTimeDomainData(data)
            return Math.max(...data.map(Math.abs))
          }
          window.interrupt = () => this.suspend()
          return output
        }
      }
    """)
    page.goto(os.getenv("URL", "http://localhost:8111/"))
    def audible():
        page.wait_for_function("window.peak && peak() > 0.003", timeout=2500)
    page.tap("#sound")
    audible()
    page.click("#sound")
    page.wait_for_timeout(400)
    assert page.evaluate("peak()") < 0.00001
    page.click("#sound")
    audible()
    page.reload()
    page.click("#play")
    audible()
    page.evaluate("interrupt()")
    page.wait_for_timeout(200)
    page.keyboard.press("Space")
    page.wait_for_function("peak() > 0.003 && document.querySelector('#again')", timeout=3000)
    print("Audio OK")
