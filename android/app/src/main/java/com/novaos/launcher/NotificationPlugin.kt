
package com.novaos.launcher

import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject

@CapacitorPlugin(name = "NotificationBridge")
class NotificationPlugin : Plugin() {

    private val notificationListener:
        (String, NovaNotification) -> Unit = { event, notification ->

        val data = notification.toJson()

        notifyListeners(event, data)
    }

    override fun load() {
        super.load()

        NotificationStore.addListener(notificationListener)
    }

    @PluginMethod
    fun getNotifications(call: PluginCall) {
        val notifications = NotificationStore.getAll()

        val result = JSArray()

        notifications.forEach { notification ->
            result.put(notification.toJson())
        }

        val response = JSObject()
        response.put("notifications", result)

        call.resolve(response)
    }

    private fun NovaNotification.toJson(): JSObject {
        return JSObject().apply {
            put("key", key)
            put("packageName", packageName)
            put("id", id)
            put("title", title)
            put("message", message)
            put("postTime", postTime)
        }
    }

    override fun handleOnDestroy() {
        NotificationStore.removeListener(notificationListener)
        super.handleOnDestroy()
    }
}
