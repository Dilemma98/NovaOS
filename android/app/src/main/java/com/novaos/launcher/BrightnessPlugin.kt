
package com.novaos.launcher

import android.content.Intent
import android.net.Uri
import android.provider.Settings
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.JSObject

@CapacitorPlugin(name = "Brightness")
class BrightnessPlugin : Plugin() {

    // Checks whether NovaOS can modify system brightness
    @PluginMethod
    fun hasPermission(call: PluginCall) {
        val granted = Settings.System.canWrite(context)

        val result = JSObject()
        result.put("granted", granted)

        call.resolve(result)
    }

    // Opens Android's special permission settings
    @PluginMethod
    fun openPermissionSettings(call: PluginCall) {
        val intent = Intent(
            Settings.ACTION_MANAGE_WRITE_SETTINGS,
            Uri.parse("package:${context.packageName}")
        )

        activity.startActivity(intent)
        call.resolve()
    }

    // Reads the current system brightness
    @PluginMethod
    fun getBrightness(call: PluginCall) {
        try {
            val brightness = Settings.System.getInt(
                context.contentResolver,
                Settings.System.SCREEN_BRIGHTNESS
            )

            val percentage = (brightness / 255f * 100).toInt()

            val result = JSObject()
            result.put("brightness", percentage)

            call.resolve(result)

        } catch (error: Settings.SettingNotFoundException) {
            call.reject("Could not read screen brightness", error)
        }
    }

    // Changes the system brightness
    @PluginMethod
    fun setBrightness(call: PluginCall) {
        if (!Settings.System.canWrite(context)) {
            call.reject("NovaOS does not have permission to change brightness")
            return
        }

        val percentage = call.getInt("brightness")

        if (percentage == null) {
            call.reject("Brightness value is missing")
            return
        }

        val safePercentage = percentage.coerceIn(1, 100)
        val androidBrightness = (safePercentage / 100f * 255).toInt()

        val success = Settings.System.putInt(
            context.contentResolver,
            Settings.System.SCREEN_BRIGHTNESS,
            androidBrightness
        )

        if (success) {
            call.resolve()
        } else {
            call.reject("Could not change screen brightness")
        }
    }
}
