package com.novaos.launcher;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import android.util.Log;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppLauncherPlugin.class);
        registerPlugin(WifiScannerPlugin.class);
        registerPlugin(NotificationPlugin.class);
        registerPlugin(BrightnessPlugin.class);
        registerPlugin(VolumePlugin.class);

        super.onCreate(savedInstanceState);
        Log.i("NOVAOS_LIFECYCLE", "MainActivity onCreate called");

        hideSystemBars();
    }

    // Hides Android's status bar and navigation bar
    private void hideSystemBars() {
        WindowInsetsControllerCompat controller =
            new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());

        controller.hide(WindowInsetsCompat.Type.systemBars());

        // Allows system bars to appear temporarily with a swipe
        controller.setSystemBarsBehavior(
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        );
    }

    // Keeps system bars hidden when NovaOS regains focus
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        Log.i("NOVAOS_LIFECYCLE", "Window focus changed: " + hasFocus);

        if (hasFocus) {
            hideSystemBars();
        }
    }

    @Override
    public void onPause() {
        super.onPause();
        Log.i("NOVAOS_LIFECYCLE", "MainActivity onPause");
    }

    @Override
    public void onResume() {
        super.onResume();
        Log.i("NOVAOS_LIFECYCLE", "MainActivity onResume");
    }
}
