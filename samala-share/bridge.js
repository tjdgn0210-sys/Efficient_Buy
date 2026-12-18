if (location.origin === "http://127.0.0.1:5173") {
  document.addEventListener(
    "DOMContentLoaded",
    () => (document.documentElement.dataset.samalaBridge = "1"),
  );
  window.addEventListener("message", async (e) => {
    if (
      e.source !== window ||
      e.origin !== location.origin ||
      !e.data?.samalaLookup
    )
      return;
    const product = await chrome.runtime
      .sendMessage({ link: e.data.link })
      .catch(() => null);
    window.postMessage(
      { samalaResult: e.data.samalaLookup, product },
      location.origin,
    );
  });
}
