
package com.novaos.launcher

import android.content.Context
import android.media.AudioManager
import android.util.Log
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.JSObject

@CapacitorPlugin(name = "Volume")
class VolumePlugin : Plugin() {

    // Gets Android's audio manager
    private val audioManager: AudioManager
        get() = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager

    // Reads the current media volume
    @PluginMethod
    fun getVolume(call: PluginCall) {
        try {
            val currentVolume = audioManager.getStreamVolume(
                AudioManager.STREAM_MUSIC
            )

            val maxVolume = audioManager.getStreamMaxVolume(
                AudioManager.STREAM_MUSIC
            )

            val percentage = if (maxVolume > 0) {
                (currentVolume.toFloat() / maxVolume * 100).toInt()
            } else {
                0
            }

            val result = JSObject()
            result.put("volume", percentage)

            call.resolve(result)

        } catch (error: Exception) {
            Log.e("NOVAOS_VOLUME", "Could not read volume", error)
            call.reject("Could not read media volume", error)
        }
    }

    // Changes the actual Android media volume
    @PluginMethod
    fun setVolume(call: PluginCall) {
        try {
            val percentage = call.getInt("volume")

            if (percentage == null) {
                call.reject("Volume value is missing")
                return
            }

            val safePercentage = percentage.coerceIn(0, 100)

            val maxVolume = audioManager.getStreamMaxVolume(
                AudioManager.STREAM_MUSIC
            )

            val newVolume = (safePercentage / 100f * maxVolume).toInt()

            audioManager.setStreamVolume(
                AudioManager.STREAM_MUSIC,
                newVolume,
                0
            )

            call.resolve()

        } catch (error: Exception) {
            Log.e("NOVAOS_VOLUME", "Could not change volume", error)
            call.reject("Could not change media volume", error)
        }
    }
}
