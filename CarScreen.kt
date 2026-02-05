
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.model.*
import androidx.core.app.NotificationCompat
import android.app.NotificationManager
import android.graphics.Color

class CarScreen(carContext: CarContext) : Screen(carContext) {

    private var safetyStatus = "SAFE"

    override fun onGetTemplate(): Template {
        val paneBuilder = Pane.Builder()

        val tintColor = when(safetyStatus) {
            "DANGER" -> CarColor.RED
            "CAUTION" -> CarColor.YELLOW
            else -> CarColor.GREEN
        }

        val title = if (safetyStatus == "DANGER") "⚠️ SLOW DOWN" else "Kashif Monitoring"
        val subtitle = if (safetyStatus == "DANGER") "CRITICAL PROXIMITY" else "Driving Safely"

        paneBuilder.addRow(
            Row.Builder()
                .setTitle(title)
                .addText(subtitle)
                .setImage(
                    CarIcon.Builder(IconCompat.createWithResource(carContext, R.drawable.ic_status))
                        .setTint(tintColor)
                        .build()
                )
                .build()
        )

        // Important: High Priority Notification for DANGER
        if (safetyStatus == "DANGER") {
            triggerHeadsUpNotification()
        }

        return PaneTemplate.Builder(paneBuilder.build())
            .setHeaderAction(Action.APP_ICON)
            .setTitle("Amman Traffic Safety")
            .build()
    }

    private fun triggerHeadsUpNotification() {
        val notification = NotificationCompat.Builder(carContext, "safety_channel")
            .setContentTitle("⚠️ SLOW DOWN")
            .setContentText("Radar or Hazard Ahead")
            .setSmallIcon(R.drawable.ic_radar)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_NAVIGATION)
            .setColor(Color.RED)
            .setColorized(true)
            .build()

        val manager = carContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(101, notification)
    }
}
