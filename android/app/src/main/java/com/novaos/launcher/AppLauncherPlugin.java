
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

@CapacitorPlugin(name = "AppLauncher")
public class AppLauncherPlugin extends Plugin {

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
