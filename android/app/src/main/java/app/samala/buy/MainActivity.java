package app.samala.buy;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(ProductReaderPlugin.class);
    super.onCreate(savedInstanceState);
  }
}
