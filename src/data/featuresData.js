export const SYSTEM_FEATURES = [
  {
    id: 'dual-axis',
    title: 'Dual-Axis Solar Tracking',
    status: 'implemented',
    icon: 'Compass',
    description:
      'Automatically adjusts panel azimuth (X-axis, GPIO 18) and elevation (Y-axis, GPIO 19) using the firmware trackingStep() routine.',
    detail: 'Readback of both servo angles (0°–180°) is available live in /json.',
  },
  {
    id: 'four-ldr',
    title: 'Four-LDR Sunlight Detection',
    status: 'partial',
    icon: 'Sun',
    description:
      'Uses four light-dependent resistors connected to GPIO 32, 33, 34, and 35 to compare light intensity across opposing quadrants.',
    detail: 'Active inside firmware control logic; individual LDR values are not yet included in /json.',
  },
  {
    id: 'temp-monitoring',
    title: 'Real-Time Temperature Monitoring',
    status: 'implemented',
    icon: 'Thermometer',
    description:
      'Reads two DS18B20 sensors sharing OneWire GPIO 4 and streams temp1 and temp2 values with automatic disconnect (-127°C) detection.',
    detail: 'Supports °C / °F display toggle and configurable app-level warning thresholds.',
  },
  {
    id: 'voltage-measure',
    title: 'Electrical Voltage Measurement',
    status: 'implemented',
    icon: 'Zap',
    description:
      'Samples scaled solar panel voltage via a voltage divider (configured factor 11) on ESP32 ADC pin GPIO 39.',
    detail: 'Hardware calibration should be verified with a reference multimeter.',
  },
  {
    id: 'current-measure',
    title: 'Electrical Current Measurement',
    status: 'implemented',
    icon: 'Activity',
    description:
      'Samples analog current output from an ACS712 sensor on GPIO 36, configured for ACS712-20A (100 mV/A sensitivity).',
    detail: 'Verify zero-current offset and safe ADC voltage scaling in your hardware build.',
  },
  {
    id: 'power-calc',
    title: 'Solar Power Calculation',
    status: 'implemented',
    icon: 'TrendingUp',
    description:
      'Computes instantaneous electrical power (P = V × I) strictly when valid voltage and current measurements are available.',
    detail: 'Never fabricates readings when sensors are invalid or disconnected.',
  },
  {
    id: 'pump-control',
    title: 'Web-Based Pump Control',
    status: 'implemented',
    icon: 'Droplets',
    description:
      'Issues manual ON/OFF commands to GPIO 13 via GET /pump/on and GET /pump/off with confirmation dialogs and state verification.',
    detail: 'After each command, SolarSync re-reads /json to verify the actual pump state.',
  },
  {
    id: 'wifi',
    title: 'Wi-Fi Connectivity',
    status: 'implemented',
    icon: 'Wifi',
    description:
      'Connects the ESP32 controller to a local Wi-Fi network using WiFi.h and serves an HTTP server on port 80.',
    detail: 'Accessible directly over local network when compatible CORS headers are configured.',
  },
  {
    id: 'json-api',
    title: 'JSON Telemetry API',
    status: 'implemented',
    icon: 'Braces',
    description:
      'Exposes machine-readable telemetry at GET /json with voltage, current, power, temp1, temp2, servoX, servoY, and pump fields.',
    detail: 'Schema-validated in the browser before displaying or charting readings.',
  },
  {
    id: 'live-dashboard',
    title: 'Real-Time Dashboard',
    status: 'implemented',
    icon: 'LayoutDashboard',
    description:
      'Responsive multi-page interface featuring non-overlapping polling, live Recharts graphs, stale-data warnings, and CSV session export.',
    detail: 'Separates LIVE hardware telemetry strictly from optional DEMO simulated mode.',
  },
  {
    id: 'historical-analytics',
    title: 'Historical Data Analytics',
    status: 'partial',
    icon: 'BarChart3',
    description:
      'In-session charts work immediately without external setup. Persistent multi-day history and date filtering require Supabase configuration.',
    detail: 'Requires Data Storage — Supabase SQL schema and RLS policies are included.',
  },
  {
    id: 'auto-cooling',
    title: 'Automatic Temperature-Based Cooling',
    status: 'planned',
    icon: 'Gauge',
    description:
      'Closed-loop pump activation driven by panel temperature thresholds, hysteresis bands, and DS18B20 failure fail-safes.',
    detail: 'Requires Firmware Enhancement — current firmware supports manual pump endpoints only.',
  },
  {
    id: 'fan-control',
    title: 'Independent Fan Control',
    status: 'planned',
    icon: 'Fan',
    description:
      'Dedicated PWM or switching channel for controlling a cooling fan independently from the water pump.',
    detail: 'Requires Additional Hardware Control and Firmware Support.',
  },
  {
    id: 'cloud-monitoring',
    title: 'Cloud Monitoring',
    status: 'planned',
    icon: 'Cloud',
    description:
      'Remote monitoring over the public internet using a secure TLS gateway/MQTT broker bridging the local ESP32 and the cloud.',
    detail: 'Requires Additional Network and Backend Configuration. Never expose raw ESP32 endpoints publicly.',
  },
];
