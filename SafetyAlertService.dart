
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

  void updateStatus({
    required double speed,
    required double? limit,
    required double minDistanceToHazard,
  }) {
    SafetyStatus nextStatus = SafetyStatus.safe;

    // Red Logic: Speeding or very close to hazard
    if ((limit != null && speed > limit + 5) || minDistanceToHazard < 200) {
      nextStatus = SafetyStatus.danger;
    } 
    // Yellow Logic: Near hazard
    else if (minDistanceToHazard < 1000) {
      nextStatus = SafetyStatus.caution;
    }

    if (_currentStatus != nextStatus) {
      _currentStatus = nextStatus;
      _statusController.add(_currentStatus);
      
      // Trigger Native Bridge Alerts
      _notifyNativePlatforms(nextStatus);
    }
  }

  void _notifyNativePlatforms(SafetyStatus status) {
    // Logic to call MethodChannels for CarPlay and Android Auto
    print("Safety Status Changed: $status");
  }

  void dispose() {
    _statusController.close();
  }
}
