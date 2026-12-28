export const HARDWARE_COMPONENTS = [
  {
    id: 'esp32',
    name: 'ESP32 Development Board',
    category: 'Controller',
    icon: 'Cpu',
    pins: 'Wi-Fi / ADC / PWM / OneWire / HTTP (Port 80)',
    status: 'implemented',
    statusLabel: 'Active in Firmware',
    role: 'Central microcontroller performing analog-to-digital conversion, DS18B20 OneWire reads, dual-axis servo PWM control, Wi-Fi connectivity, and serving the local HTTP JSON API.',
    principle:
      'Runs Arduino-ESP32 Core 3.x with WiFi.h and WebServer.h to expose /, /json, /pump/on, and /pump/off while executing the periodic trackingStep() control loop.',
    notes:
      'Exact board variant/revision is determined by your physical prototype. ESP32 GPIO logic level is 3.3V — never apply voltages above the board’s permitted input range.',
  },
  {
    id: 'ldr-array',
    name: 'Four LDR Sensors',
    category: 'Optical Sensors',
    icon: 'Sun',
    pins: 'GPIO 32, 33, 34, 35',
    status: 'partial',
    statusLabel: 'Used in Firmware • Not in /json',
    role: 'Measure relative incident sunlight across four quadrants (top-left, top-right, bottom-left, bottom-right) to guide two-axis solar tracking.',
    principle:
      'Light-dependent resistors change resistance with irradiance; arranged in voltage-divider networks connected to ADC1 pins so the ESP32 can compare opposing quadrant pairs.',
    notes:
      'The current /json API does NOT expose the individual LDR readings. To display live quadrant values in the dashboard, extend the firmware JSON payload. Verify divider voltages stay within the ESP32 ADC input range.',
  },
  {
    id: 'ds18b20',
    name: 'Two DS18B20 Temperature Sensors',
    category: 'Thermal Sensors',
    icon: 'Thermometer',
    pins: 'Shared OneWire Data: GPIO 4',
    status: 'implemented',
    statusLabel: 'Active in /json',
    role: 'Measure temperature at two distinct locations on the solar assembly (e.g., panel surface and ambient or second point depending on mounting).',
    principle:
      'Digital temperature sensors sharing a single OneWire bus using OneWire.h and DallasTemperature.h. Each sensor has a unique 64-bit ROM address polled by index.',
    notes:
      'A reading of -127°C indicates a disconnected sensor (DEVICE_DISCONNECTED_C). A reading of 85°C can indicate a power-on reset value before conversion completes. Ensure proper external pull-up resistor configuration per sensor requirements.',
  },
  {
    id: 'acs712',
    name: 'ACS712 Current Sensor',
    category: 'Electrical Sensor',
    icon: 'Activity',
    pins: 'ADC Pin: GPIO 36',
    status: 'implemented',
    statusLabel: 'Active in /json',
    role: 'Measures solar panel output current via an analog voltage proportional to sensed current.',
    principle:
      'Hall-effect current sensor producing a bidirectional analog voltage centered around its quiescent offset. Firmware is configured for ACS712-20A sensitivity (100 mV/A).',
    notes:
      'Calibration and signal scaling MUST be verified against a multimeter. Because many ACS712 breakout boards are powered at 5V and output up to 5V, confirm appropriate voltage scaling/protection before connecting to ESP32 GPIO 36.',
  },
  {
    id: 'voltage-divider',
    name: 'Panel Voltage Divider',
    category: 'Electrical Sensor',
    icon: 'Zap',
    pins: 'ADC Pin: GPIO 39',
    status: 'implemented',
    statusLabel: 'Active in /json',
    role: 'Attenuates the solar panel terminal voltage into a safe measurement range for the ESP32 ADC.',
    principle:
      'Two-resistor voltage divider reducing input voltage by a configured factor of 11 in firmware. ESP32 multiplies the measured ADC voltage by 11 to estimate panel voltage.',
    notes:
      'Confirm actual resistor tolerances and maximum possible open-circuit panel voltage (Voc) so that GPIO 39 never exceeds the ESP32 board’s permitted ADC input range.',
  },
  {
    id: 'servo-x',
    name: 'X-Axis Servo Motor',
    category: 'Actuator',
    icon: 'Compass',
    pins: 'PWM Pin: GPIO 18',
    status: 'implemented',
    statusLabel: 'Active in /json',
    role: 'Adjusts the horizontal/azimuth (X-axis) orientation of the solar panel within 0° to 180°.',
    principle:
      'Controlled via pulse-width modulation (PWM) signal from GPIO 18. Position updates automatically inside the firmware trackingStep() routine.',
    notes:
      'Exact servo torque rating and supply requirements depend on your build. Do not power high-current servo motors directly from the ESP32 3.3V regulator. Current firmware exposes servo angle readback only — no remote manual override endpoint.',
  },
  {
    id: 'servo-y',
    name: 'Y-Axis Servo Motor',
    category: 'Actuator',
    icon: 'Compass',
    pins: 'PWM Pin: GPIO 19',
    status: 'implemented',
    statusLabel: 'Active in /json',
    role: 'Adjusts the tilt/elevation (Y-axis) orientation of the solar panel within 0° to 180°.',
    principle:
      'Driven by a PWM control signal on GPIO 19 updated automatically by the firmware trackingStep() function based on opposing LDR sensor comparisons.',
    notes:
      'Mechanical end-stops should align safely with the firmware’s angular limits. Ensure adequate external power supply grounding shared with the ESP32.',
  },
  {
    id: 'mosfet-driver',
    name: 'MOSFET Pump Driver',
    category: 'Power Control',
    icon: 'ToggleRight',
    pins: 'Control Pin: GPIO 13',
    status: 'implemented',
    statusLabel: 'Active via /pump/on & /pump/off',
    role: 'Acts as an electronic low-side/switching stage so the low-current ESP32 GPIO 13 can safely switch the water pump load.',
    principle:
      'When GPIO 13 is driven HIGH by /pump/on, the MOSFET conducts to energize the pump circuit. Driving GPIO 13 LOW via /pump/off disables the pump.',
    notes:
      'Verify gate threshold compatibility with 3.3V logic and include appropriate flyback protection across inductive pump loads. Exact MOSFET part number is prototype-specific.',
  },
  {
    id: 'water-pump',
    name: 'Water Pump',
    category: 'Cooling Actuator',
    icon: 'Droplets',
    pins: 'Switched via MOSFET (GPIO 13)',
    status: 'implemented',
    statusLabel: 'Manual Control Only',
    role: 'Circulates water for the panel cooling mechanism when switched on via the MOSFET driver.',
    principle:
      'Energized through the MOSFET switching stage on GPIO 13. Exact flow rate, supply voltage, and plumbing layout depend on the physical prototype.',
    notes:
      'Never run a submersible or wet-rotor pump dry. Current firmware supports manual ON/OFF endpoints only — automatic temperature-based pump control is not yet implemented.',
  },
  {
    id: 'cooling-fan',
    name: 'Cooling Fan',
    category: 'Cooling Component',
    icon: 'Fan',
    pins: 'No dedicated firmware control pin',
    status: 'planned',
    statusLabel: 'Not Independently Controlled',
    role: 'Optional auxiliary airflow component if physically installed in your prototype cooling assembly.',
    principle:
      'Can assist heat dissipation across a radiator, heat sink, or rear panel surface when integrated into the cooling loop.',
    notes:
      'The current ESP32 firmware does NOT provide an independent fan control GPIO or API endpoint. Do not assume independent fan toggling is available without additional hardware and firmware updates.',
  },
];

export const PIN_MAPPINGS = [
  { gpio: 'GPIO 32', peripheral: 'ADC1_CH4', component: 'LDR Sensor 1', direction: 'Analog Input', apiExposed: false, note: 'Used inside trackingStep(); not in /json' },
  { gpio: 'GPIO 33', peripheral: 'ADC1_CH5', component: 'LDR Sensor 2', direction: 'Analog Input', apiExposed: false, note: 'Used inside trackingStep(); not in /json' },
  { gpio: 'GPIO 34', peripheral: 'ADC1_CH6', component: 'LDR Sensor 3', direction: 'Analog Input', apiExposed: false, note: 'Input-only pin; not in /json' },
  { gpio: 'GPIO 35', peripheral: 'ADC1_CH7', component: 'LDR Sensor 4', direction: 'Analog Input', apiExposed: false, note: 'Input-only pin; not in /json' },
  { gpio: 'GPIO 36', peripheral: 'ADC1_CH0 (VP)', component: 'ACS712 Current Sensor', direction: 'Analog Input', apiExposed: true, note: '100 mV/A (ACS712-20A config); verify scaling' },
  { gpio: 'GPIO 39', peripheral: 'ADC1_CH3 (VN)', component: 'Panel Voltage Divider', direction: 'Analog Input', apiExposed: true, note: 'Divider factor 11; verify Voc limit' },
  { gpio: 'GPIO 4', peripheral: 'OneWire Bus', component: '2× DS18B20 Sensors', direction: 'Bidirectional Digital', apiExposed: true, note: 'Shared bus; exposed as temp1 & temp2' },
  { gpio: 'GPIO 18', peripheral: 'PWM Output', component: 'X-Axis Servo Motor', direction: 'Output', apiExposed: true, note: 'Exposed as servoX (0°–180°)' },
  { gpio: 'GPIO 19', peripheral: 'PWM Output', component: 'Y-Axis Servo Motor', direction: 'Output', apiExposed: true, note: 'Exposed as servoY (0°–180°)' },
  { gpio: 'GPIO 13', peripheral: 'Digital Output', component: 'MOSFET Pump Driver', direction: 'Output', apiExposed: true, note: 'Controlled via GET /pump/on & /pump/off' },
];

export const ESP32_ENDPOINTS = [
  { method: 'GET', path: '/', purpose: 'Built-in firmware HTML landing/control page served directly by ESP32.' },
  { method: 'GET', path: '/json', purpose: 'Returns current telemetry JSON: voltage, current, power, temp1, temp2, servoX, servoY, pump.' },
  { method: 'GET', path: '/pump/on', purpose: 'Drives GPIO 13 HIGH to switch the cooling pump ON via MOSFET driver. Verify afterwards via /json.' },
  { method: 'GET', path: '/pump/off', purpose: 'Drives GPIO 13 LOW to switch the cooling pump OFF. Verify afterwards via /json.' },
];
