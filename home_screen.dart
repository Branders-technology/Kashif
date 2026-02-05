import 'package:flutter/material.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int currentSpeed = 105;
  int speedLimit = 100;
  bool isDanger = false;

  @override
  Widget build(BuildContext context) {
    bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      body: Stack(
        children: [
          // 1. Full Screen Map Placeholder
          Container(color: isDark ? const Color(0xFF1C1C1E) : const Color(0xFFF2F2F7)),

          // 2. Top Alert Island
          _buildTopAlertIsland(),

          // 3. Integrated Bottom Island (Refined telemetry cluster)
          _buildBottomIsland(isDark),
        ],
      ),
    );
  }

  Widget _buildTopAlertIsland() {
    return Positioned(
      top: 60,
      left: 16,
      right: 16,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
        decoration: BoxDecoration(
          color: isDanger ? const Color(0xFFFF3B30) : const Color(0xFF1C1C1E),
          borderRadius: BorderRadius.circular(30),
          boxShadow: const [
            BoxShadow(
              color: Colors.black26,
              blurRadius: 20,
              offset: Offset(0, 10),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: isDanger ? Colors.white24 : const Color(0xFF4CD964),
                shape: BoxShape.circle,
              ),
              child: Icon(
                isDanger ? Icons.warning_rounded : Icons.navigation_rounded,
                color: Colors.white,
                size: 28,
              ),
            ),
            const SizedBox(width: 16),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  isDanger ? "SLOW DOWN" : "RADAR AHEAD",
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.w900,
                    letterSpacing: -0.5,
                  ),
                ),
                Text(
                  isDanger ? "CRITICAL PROXIMITY" : "200 METERS",
                  style: TextStyle(
                    color: isDanger ? Colors.white70 : Colors.white54,
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                    letterSpacing: 1.2,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildBottomIsland(bool isDark) {
    return Positioned(
      bottom: 40,
      left: 20,
      right: 20,
      child: Container(
        height: 84, // Slightly taller to breathe
        padding: const EdgeInsets.symmetric(horizontal: 24),
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF2C2C2E) : Colors.white,
          borderRadius: BorderRadius.circular(42), // Perfectly round pill shape
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.15),
              blurRadius: 25,
              offset: const Offset(0, 10),
            ),
          ],
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            // 1. LEFT ACTION: Search
            IconButton(
              onPressed: () => print("Search Tapped"),
              icon: Icon(
                Icons.search_rounded,
                color: isDark ? Colors.white54 : const Color(0xFF9AA0A6),
                size: 32,
              ),
            ),

            // 2. CENTER: TELEMETRY CLUSTER
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                // A. Current Speed Column
                Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  crossAxisAlignment: CrossAxisAlignment.end, // Align text to divider
                  children: [
                    Text(
                      "$currentSpeed",
                      style: TextStyle(
                        fontSize: 34,
                        fontWeight: FontWeight.w800,
                        height: 1.0,
                        letterSpacing: -1.0,
                        // If speeding, turn red. Else standard black.
                        color: currentSpeed > speedLimit 
                            ? const Color(0xFFCE0E2D) 
                            : (isDark ? Colors.white : const Color(0xFF202124)),
                      ),
                    ),
                    Text(
                      "KM/H",
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        color: isDark ? Colors.white38 : const Color(0xFF9AA0A6),
                        letterSpacing: 0.5,
                      ),
                    ),
                  ],
                ),

                // B. Vertical Divider
                Container(
                  height: 32,
                  width: 1.5,
                  margin: const EdgeInsets.symmetric(horizontal: 16),
                  color: isDark ? Colors.white12 : Colors.grey.withOpacity(0.2),
                ),

                // C. Speed Limit Sign
                Container(
                  width: 42,
                  height: 42,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: const Color(0xFFCE0E2D), // Standard Traffic Red
                      width: 3.5,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.08),
                        blurRadius: 6,
                        offset: const Offset(0, 3),
                      )
                    ],
                  ),
                  child: Center(
                    child: Text(
                      "$speedLimit",
                      style: const TextStyle(
                        color: Colors.black, // Limit text is always black on white sign
                        fontSize: 16,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                  ),
                ),
              ],
            ),

            // 3. RIGHT ACTION: Menu
            IconButton(
              onPressed: () => print("Menu Tapped"),
              icon: Icon(
                Icons.keyboard_arrow_up_rounded,
                color: isDark ? Colors.white54 : const Color(0xFF9AA0A6),
                size: 36,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
