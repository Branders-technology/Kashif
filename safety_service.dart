
import 'dart:async';

enum SafetyStatus {
  safe,
  caution,
  danger,
}

class SafetyAlertService {
  final _statusController = StreamController<SafetyStatus>.broadcast();
  Stream<SafetyStatus> get statusStream => _statusController.stream;

  SafetyStatus _currentStatus = SafetyStatus.safe;

  // This would be called by your Location Tracking logic
  void updateStatus({
    required double currentSpeed,
    required double speedLimit,
    required double distanceToNearestHazard,
  }) {
    SafetyStatus nextStatus = SafetyStatus.safe;

    // Red Logic: Speeding or Critical Hazard
    if (currentSpeed > (speedLimit + 5) || distanceToNearestHazard < 200) {
      nextStatus = SafetyStatus.danger;
    } 
    // Yellow Logic: Near Hazard
    else if (distanceToNearestHazard < 1000) {
      nextStatus = SafetyStatus.caution;
    }

    if (_currentStatus != nextStatus) {
      _currentStatus = nextStatus;
      _statusController.add(_currentStatus);
      _triggerHaptics(nextStatus);
    }
  }

  void _triggerHaptics(SafetyStatus status) {
    if (status == SafetyStatus.danger) {
      // Bridge call to Native for intense haptics
      print("CRITICAL: TRIGGERING FAIL HAPTICS");
    }
  }

  void dispose() {
    _statusController.close();
  }
}
