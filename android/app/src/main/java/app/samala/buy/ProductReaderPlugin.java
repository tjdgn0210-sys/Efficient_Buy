package app.samala.buy;

import android.annotation.SuppressLint;
import android.os.Handler;
import android.os.Looper;
import android.view.ViewGroup;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

/** 보이지 않는 인터넷 창으로 상품 페이지를 열어 상품명·가격·사진 주소를 읽는다. */
@CapacitorPlugin(name = "ProductReader")
public class ProductReaderPlugin extends Plugin {
  private static final long TICK = 700;

  @SuppressLint("SetJavaScriptEnabled")
  @PluginMethod
  public void read(final PluginCall call) {
    final String url = call.getString("url");
    final String script = call.getString("script");
    final int timeout = call.getInt("timeout", 20000);
    if (url == null || script == null || !url.matches("(?i)^https?://.*")) {
      call.reject("bad request");
      return;
    }
    getActivity().runOnUiThread(() -> {
      final WebView web = new WebView(getActivity());
      WebSettings s = web.getSettings();
      s.setJavaScriptEnabled(true);
      s.setDomStorageEnabled(true);
      s.setBlockNetworkImage(true);
      s.setUserAgentString(WebSettings.getDefaultUserAgent(getActivity()).replace("; wv", ""));
      web.setWebViewClient(new WebViewClient() {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
          String scheme = request.getUrl().getScheme();
          return scheme == null || !(scheme.equals("http") || scheme.equals("https"));
        }
      });
      // 화면 밖에 두되 크기는 있어야 페이지 안의 가격 위치를 계산할 수 있다.
      ViewGroup root = (ViewGroup) getActivity().getWindow().getDecorView();
      FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(1080, 1920);
      web.setTranslationX(-20000f);
      web.setLayoutParams(lp);
      root.addView(web, lp);

      final Handler handler = new Handler(Looper.getMainLooper());
      final long deadline = System.currentTimeMillis() + timeout;
      final boolean[] done = {false};
      final JSONObject[] best = {null};

      final Runnable[] tick = new Runnable[1];
      final Runnable finish = () -> {
        if (done[0]) return;
        done[0] = true;
        handler.removeCallbacks(tick[0]);
        web.stopLoading();
        root.removeView(web);
        web.destroy();
        if (best[0] == null || best[0].optString("name").isEmpty()) {
          call.reject("not found");
        } else {
          try {
            call.resolve(new JSObject(best[0].toString()));
          } catch (Exception e) {
            call.reject("bad result");
          }
        }
      };
      tick[0] = () -> {
        if (done[0]) return;
        web.evaluateJavascript(script, value -> {
          if (done[0]) return;
          try {
            if (value != null && value.startsWith("{")) {
              JSONObject found = new JSONObject(value);
              boolean usable = !found.optString("name").isEmpty() && !found.optString("url").startsWith("about:");
              if (usable) best[0] = found;
              if (usable && !found.optString("price").isEmpty() && !found.optString("image").isEmpty()) {
                finish.run();
                return;
              }
            }
          } catch (Exception ignored) {
          }
          if (System.currentTimeMillis() >= deadline) finish.run();
          else handler.postDelayed(tick[0], TICK);
        });
      };
      web.loadUrl(url);
      handler.postDelayed(tick[0], 1500);
    });
  }
}
