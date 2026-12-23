
package com.novaos.launcher

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import android.util.Log

class NotificationService : NotificationListenerService() {


override fun onListenerConnected() {
    super.onListenerConnected()

    Log.i("NOVAOS_NOTIFICATIONS", "Notification listener connected")

    activeNotifications?.forEach { sbn ->
        onNotificationPosted(sbn)
    }
}
  
override fun onNotificationPosted(sbn: StatusBarNotification) {
    super.onNotificationPosted(sbn)

    Log.i(
        "NOVAOS_NOTIFICATIONS",
        """
        Notification received:
        Package: ${sbn.packageName}
        ID: ${sbn.id}
        Key: ${sbn.key}
        """.trimIndent()
    )

    val extras = sbn.notification.extras

    val title = extras
        .getCharSequence(Notification.EXTRA_TITLE)
        ?.toString() ?: ""

    val message = extras
        .getCharSequence(Notification.EXTRA_BIG_TEXT)
        ?.toString()
        ?: extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()
        ?: ""

    val notification = NovaNotification(
        key = sbn.key,
        packageName = sbn.packageName,
        id = sbn.id,
        title = title,
        message = message,
        postTime = sbn.postTime
    )

    NotificationStore.post(notification)

    Log.i(
        "NOVAOS_NOTIFICATIONS",
        "Saved notification: ${notification.title}"
    )
}


    override fun onNotificationRemoved(sbn: StatusBarNotification) {
        super.onNotificationRemoved(sbn)

        NotificationStore.remove(sbn.key)

        Log.i(
            "NOVAOS_NOTIFICATIONS",
            "Removed notification: ${sbn.packageName}"
        )
    }
}
