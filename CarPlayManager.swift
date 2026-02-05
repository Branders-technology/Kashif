
import CarPlay

class CarPlayManager: NSObject, CPInterfaceControllerDelegate {
    var interfaceController: CPInterfaceController?

    func updateSafetyStatus(status: String) {
        guard let controller = interfaceController else { return }

        if status == "DANGER" {
            presentCriticalAlert()
        }
    }

    private func presentCriticalAlert() {
        let okAction = CPAlertAction(title: "I'm Safe", style: .default) { _ in
            self.interfaceController?.dismissTemplate(animated: true, completion: nil)
        }

        let alertTemplate = CPAlertTemplate(
            titleVariants: ["⚠️ SLOW DOWN"],
            actions: [okAction]
        )

        // Play Haptic / Warning Sound
        AudioServicesPlaySystemSound(SystemSoundID(1011)) // Example: Warning sound

        interfaceController?.presentTemplate(alertTemplate, animated: true, completion: nil)
    }
    
    // CarPlay template setup would go here...
}
