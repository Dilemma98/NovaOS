
package com.novaos.launcher

data class NovaNotification(
    val key: String,
    val packageName: String,
    val id: Int,
    val title: String,
    val message: String,
    val postTime: Long
)

object NotificationStore {

    private val notifications =
        LinkedHashMap<String, NovaNotification>()

    private val listeners =
        mutableSetOf<(String, NovaNotification) -> Unit>()

    fun getAll(): List<NovaNotification> {
        synchronized(this) {
            return notifications.values.toList()
        }
    }

    fun addListener(
        listener: (String, NovaNotification) -> Unit
    ) {
        synchronized(this) {
            listeners.add(listener)
        }
    }
    
    fun removeListener(
        listener: (String, NovaNotification) -> Unit
    ) {
        synchronized(this) {
            listeners.remove(listener)
        }
    }

    fun post(notification: NovaNotification) {
        val currentListeners: List<(String, NovaNotification) -> Unit>

        synchronized(this) {
            notifications[notification.key] = notification
            currentListeners = listeners.toList()
        }

        currentListeners.forEach {
            it("notificationPosted", notification)
        }
    }

    fun remove(key: String) {
        val removed: NovaNotification?
        val currentListeners: List<(String, NovaNotification) -> Unit>

        synchronized(this) {
            removed = notifications.remove(key)
            currentListeners = listeners.toList()
        }

        if (removed != null) {
            currentListeners.forEach {
                it("notificationRemoved", removed)
            }
        }
    }
}
