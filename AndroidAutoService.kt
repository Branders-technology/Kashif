
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.model.*
import androidx.core.app.NotificationCompat
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.graphics.Color

class AndroidAutoService(carContext: CarContext) : Screen(carContext) {

    private var currentStatus = "SAFE"

    override fun onGetTemplate(): Template {
        val paneBuilder = Pane.Builder()
        
        val color = when(currentStatus) {
            "DANGER" -> CarColor.RED
            "CAUTION" -> CarColor.YELLOW
            else -> CarColor.GREEN
        }

        val rowTitle = if (currentStatus == "DANGER") "⚠️ SLOW DOWN" else "Route Clear"
        
        paneBuilder.addRow(
            Row.Builder()
                .setTitle(rowTitle)
                .addText("Drive carefully in Amman")
                .setImage(
                    CarIcon.Builder(IconCompat.createWithResource(carContext, R.drawable.ic_radar))
                        .setTint(color)
                        .build()
                )
                .build()
        )

        return PaneTemplate.Builder(paneBuilder.build())
            .setHeaderAction(Action.APP_ICON)
            .build()
    }

    fun triggerHighPriorityNotification(context: Context, status: String) {
        if (status != "DANGER") return

        val channelId = "kashif_critical_alerts"
        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            val channel = NotificationChannel(channelId, "Kashif Danger Alerts", NotificationManager.IMPORTANCE_HIGH)
            notificationManager.createNotificationChannel(channel)
        }

        val notification = NotificationCompat.Builder(context, channelId)
            .setContentTitle("⚠️ SLOW DOWN")
            .setContentText("Speed Trap or Hazard within 200m")
            .setSmallIcon(R.drawable.ic_stat_name)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_NAVIGATION)
            .setColor(Color.RED)
            .setColorized(true)
            .build()

        notificationManager.notify(1, notification)
    }
}
