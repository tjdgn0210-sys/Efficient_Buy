// Only used in disposable Playwright contexts after the app has opened its DB.
export async function loadFixture(page, items) {
  await page.locator("main").waitFor();
  await page.evaluate(async (rows) => {
    await new Promise((resolve, reject) => {
      const request = indexedDB.open("still-wish", 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("data", "readwrite");
        tx.objectStore("data").put(rows, "items");
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
        db.close();
      };
    });
  }, items);
  await page.reload();
  await page.locator("main").waitFor();
}
