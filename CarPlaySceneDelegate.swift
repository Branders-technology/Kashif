
import CarPlay

class CarPlaySceneDelegate: UIResponder, CPTemplateApplicationSceneDelegate {
    var interfaceController: CPInterfaceController?
    var listTemplate: CPListTemplate?

    func templateApplicationScene(_ templateApplicationScene: CPTemplateApplicationScene, didConnect interfaceController: CPInterfaceController) {
        self.interfaceController = interfaceController
        
        // Initial Template: Status Dashboard
        let item = CPListItem(text: "System Ready", detailText: "Driving Safely in Amman")
        item.setImage(UIImage(named: "status_green"))
        
        let section = CPListSection(items: [item])
        listTemplate = CPListTemplate(title: "Kashif Radar", sections: [section])
        
        interfaceController.setRootTemplate(listTemplate!, animated: true, completion: nil)
    }

    func updateCarPlayStatus(status: String) {
        guard let controller = interfaceController else { return }

        if status == "DANGER" {
            // Present full screen critical alert overlay
            let okAction = CPAlertAction(title: "Dismiss", style: .default) { _ in
                self.interfaceController?.dismissTemplate(animated: true, completion: nil)
            }
            let alert = CPAlertTemplate(titleVariants: ["⚠️ SLOW DOWN"], actions: [okAction])
            controller.presentTemplate(alert, animated: true, completion: nil)
            
            // Critical sound
            AudioServicesPlaySystemSound(1521) 
        } else {
            // Update List Item Icon
            let iconName = (status == "CAUTION") ? "status_yellow" : "status_green"
            let detail = (status == "CAUTION") ? "Hazard Nearby" : "All Clear"
            
            let item = CPListItem(text: "Radar Status", detailText: detail)
            item.setImage(UIImage(named: iconName))
            listTemplate?.updateSections([CPListSection(items: [item])])
        }
    }
}
