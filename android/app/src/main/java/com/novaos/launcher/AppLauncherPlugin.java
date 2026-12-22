
package com.novaos.launcher;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.util.Base64;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.util.List;

import android.util.Log;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.IntentFilter;
import android.os.Build;

@CapacitorPlugin(name = "AppLauncher")
public class AppLauncherPlugin extends Plugin {

        private BroadcastReceiver appChangeReceiver;

    @Override
    public void load() {
        super.load();

        appChangeReceiver = new BroadcastReceiver() {
            @Override
public void onReceive(Context context, Intent intent) {
    Log.i("NOVAOS_APP_CHANGE", "Package event received: " + intent.getAction());

    notifyListeners("installedAppsChanged", new JSObject());
}
        };

        IntentFilter filter = new IntentFilter();
        filter.addAction(Intent.ACTION_PACKAGE_ADDED);
        filter.addAction(Intent.ACTION_PACKAGE_REMOVED);
        filter.addAction(Intent.ACTION_PACKAGE_REPLACED);
        filter.addDataScheme("package");

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getContext().registerReceiver(
                appChangeReceiver,
                filter,
                Context.RECEIVER_NOT_EXPORTED
            );
        } else {
            getContext().registerReceiver(
                appChangeReceiver,
                filter
            );
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (appChangeReceiver != null) {
            getContext().unregisterReceiver(appChangeReceiver);
            appChangeReceiver = null;
        }

        super.handleOnDestroy();
    }

    @PluginMethod
    public void getInstalledApps(PluginCall call) {

        PackageManager packageManager = getContext().getPackageManager();

        Intent intent = new Intent(Intent.ACTION_MAIN);
        intent.addCategory(Intent.CATEGORY_LAUNCHER);

        List<ResolveInfo> activities =
                packageManager.queryIntentActivities(intent, 0);

        JSArray apps = new JSArray();

        for (ResolveInfo activity : activities) {

            String appName = activity.loadLabel(packageManager).toString();
            String packageName = activity.activityInfo.packageName;

            Drawable icon = activity.loadIcon(packageManager);

            Bitmap bitmap = Bitmap.createBitmap(
                    128,
                    128,
                    Bitmap.Config.ARGB_8888
            );

            Canvas canvas = new Canvas(bitmap);
            icon.setBounds(0, 0, 128, 128);
            icon.draw(canvas);

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, outputStream);

            String iconBase64 = Base64.encodeToString(
                    outputStream.toByteArray(),
                    Base64.NO_WRAP
            );

            JSObject app = new JSObject();
            app.put("name", appName);
            app.put("packageName", packageName);
            app.put("icon", iconBase64);

            apps.put(app);

            bitmap.recycle();
        }

        

        JSObject result = new JSObject();
        result.put("apps", apps);

        call.resolve(result);
    }


    @PluginMethod
    public void openApp(PluginCall call) {

        String packageName = call.getString("packageName");

        if (packageName == null || packageName.isEmpty()) {
            call.reject("Package name is required");
            return;
        }

        PackageManager packageManager = getContext().getPackageManager();

        Intent launchIntent = packageManager.getLaunchIntentForPackage(packageName);

        if (launchIntent == null) {
            call.reject("Could not open app");
            return;
        }

        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

        getContext().startActivity(launchIntent);

        call.resolve();
    }

}
