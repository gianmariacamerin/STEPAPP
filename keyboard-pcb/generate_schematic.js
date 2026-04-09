#!/usr/bin/env node
/**
 * KiCad 8 Schematic Generator for 78-Key Custom Mechanical Keyboard
 * MCU: STM32F103C8T6 | Matrix: 7x12 | Display: ST7789 SPI | Encoder: EC11
 * Space Mouse: I2C JST-SH | USB-C with ESD protection
 */

const { randomUUID } = require('crypto');
const fs = require('fs');
const path = require('path');

const uid = () => randomUUID();

const ROW_PINS = ["PA0","PA1","PA2","PA3","PA4","PA5","PA6"];
const COL_PINS = ["PA7","PA8","PA9","PA10","PA15","PB0","PB1","PB3","PB4","PB5","PB8","PB9"];
const KEYS_PER_ROW = [12, 12, 12, 12, 12, 12, 6];

// ---- Symbol library definitions ----

function libSymbolSwitchMX() {
  return `    (symbol "SW_MX"
      (pin_names (offset 0))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "SW" (at 0 3.81 0) (effects (font (size 1.27 1.27))))
      (property "Value" "SW_MX" (at 0 -3.81 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "MX_Switch:SW_Cherry_MX_PCB" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "SW_MX_0_1"
        (circle (center -2.032 0) (radius 0.508) (stroke (width 0) (type default)) (fill (type none)))
        (circle (center 2.032 0) (radius 0.508) (stroke (width 0) (type default)) (fill (type none)))
        (polyline (pts (xy -2.032 0.508) (xy 2.032 2.54)) (stroke (width 0) (type default)) (fill (type none)))
      )
      (symbol "SW_MX_1_1"
        (pin passive line (at -5.08 0 0) (length 2.54) (name "1" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 5.08 0 180) (length 2.54) (name "2" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolDiode() {
  return `    (symbol "D_1N4148W"
      (pin_names (offset 0))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "D" (at 0 2.54 0) (effects (font (size 1.27 1.27))))
      (property "Value" "1N4148W" (at 0 -2.54 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "Diode_SMD:D_SOD-323" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "D_1N4148W_0_1"
        (polyline (pts (xy -1.27 1.27) (xy -1.27 -1.27)) (stroke (width 0.254) (type default)) (fill (type none)))
        (polyline (pts (xy -1.27 0) (xy 1.27 0)) (stroke (width 0) (type default)) (fill (type none)))
        (polyline (pts (xy 1.27 1.27) (xy -1.27 0) (xy 1.27 -1.27) (xy 1.27 1.27)) (stroke (width 0.254) (type default)) (fill (type outline)))
      )
      (symbol "D_1N4148W_1_1"
        (pin passive line (at -3.81 0 0) (length 2.54) (name "A" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 3.81 0 180) (length 2.54) (name "K" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolSTM32() {
  const pins = [
    [1,"VBAT",-22.86,27.94,0,"power_in"],
    [5,"OSC_IN",-22.86,25.4,0,"input"],
    [6,"OSC_OUT",-22.86,22.86,0,"input"],
    [7,"NRST",-22.86,20.32,0,"input"],
    [8,"VSSA",-22.86,17.78,0,"power_in"],
    [9,"VDDA",-22.86,15.24,0,"power_in"],
    [10,"PA0",-22.86,12.7,0,"bidirectional"],
    [11,"PA1",-22.86,10.16,0,"bidirectional"],
    [12,"PA2",-22.86,7.62,0,"bidirectional"],
    [13,"PA3",-22.86,5.08,0,"bidirectional"],
    [14,"PA4",-22.86,2.54,0,"bidirectional"],
    [15,"PA5",-22.86,0,0,"bidirectional"],
    [16,"PA6",-22.86,-2.54,0,"bidirectional"],
    [17,"PA7",-22.86,-5.08,0,"bidirectional"],
    [18,"PB0",-22.86,-7.62,0,"bidirectional"],
    [19,"PB1",-22.86,-10.16,0,"bidirectional"],
    [20,"PB2",-22.86,-12.7,0,"bidirectional"],
    [21,"PB10",-22.86,-15.24,0,"bidirectional"],
    [22,"PB11",-22.86,-17.78,0,"bidirectional"],
    [23,"VSS_1",-22.86,-20.32,0,"power_in"],
    [24,"VDD_1",-22.86,-22.86,0,"power_in"],
    [25,"PB12",22.86,27.94,180,"bidirectional"],
    [26,"PB13",22.86,25.4,180,"bidirectional"],
    [27,"PB14",22.86,22.86,180,"bidirectional"],
    [28,"PB15",22.86,20.32,180,"bidirectional"],
    [29,"PA8",22.86,17.78,180,"bidirectional"],
    [30,"PA9",22.86,15.24,180,"bidirectional"],
    [31,"PA10",22.86,12.7,180,"bidirectional"],
    [32,"PA11",22.86,10.16,180,"bidirectional"],
    [33,"PA12",22.86,7.62,180,"bidirectional"],
    [34,"PA13",22.86,5.08,180,"bidirectional"],
    [35,"VSS_2",22.86,2.54,180,"power_in"],
    [36,"VDD_2",22.86,0,180,"power_in"],
    [37,"PA14",22.86,-2.54,180,"bidirectional"],
    [38,"PA15",22.86,-5.08,180,"bidirectional"],
    [39,"PB3",22.86,-7.62,180,"bidirectional"],
    [40,"PB4",22.86,-10.16,180,"bidirectional"],
    [41,"PB5",22.86,-12.7,180,"bidirectional"],
    [42,"PB6",22.86,-15.24,180,"bidirectional"],
    [43,"PB7",22.86,-17.78,180,"bidirectional"],
    [44,"BOOT0",22.86,-20.32,180,"input"],
    [45,"PB8",22.86,-22.86,180,"bidirectional"],
    [46,"PB9",22.86,-25.4,180,"bidirectional"],
    [47,"VSS_3",22.86,-27.94,180,"power_in"],
    [48,"VDD_3",22.86,-30.48,180,"power_in"],
  ];

  const pinLines = pins.map(([num,name,x,y,rot,type]) =>
    `        (pin ${type} line (at ${x} ${y} ${rot}) (length 2.54) (name "${name}" (effects (font (size 1.27 1.27)))) (number "${num}" (effects (font (size 1.27 1.27)))))`
  ).join('\n');

  return `    (symbol "STM32F103C8T6"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "U" (at 0 33.02 0) (effects (font (size 1.27 1.27))))
      (property "Value" "STM32F103C8T6" (at 0 -33.02 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "Package_QFP:LQFP-48_7x7mm_P0.5mm" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "STM32F103C8T6_0_1"
        (rectangle (start -20.32 30.48) (end 20.32 -30.48) (stroke (width 0.254) (type default)) (fill (type background)))
      )
      (symbol "STM32F103C8T6_1_1"
${pinLines}
      )
    )`;
}

function libSymbolCapacitor() {
  return `    (symbol "C"
      (pin_names (offset 0.254))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "C" (at 0.635 2.54 0) (effects (font (size 1.27 1.27)) (justify left)))
      (property "Value" "C" (at 0.635 -2.54 0) (effects (font (size 1.27 1.27)) (justify left)))
      (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "C_0_1"
        (polyline (pts (xy -2.032 -0.762) (xy 2.032 -0.762)) (stroke (width 0.508) (type default)) (fill (type none)))
        (polyline (pts (xy -2.032 0.762) (xy 2.032 0.762)) (stroke (width 0.508) (type default)) (fill (type none)))
      )
      (symbol "C_1_1"
        (pin passive line (at 0 3.81 270) (length 2.794) (name "1" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 0 -3.81 90) (length 2.794) (name "2" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolResistor() {
  return `    (symbol "R"
      (pin_names (offset 0))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "R" (at 2.032 0 90) (effects (font (size 1.27 1.27))))
      (property "Value" "R" (at -2.032 0 90) (effects (font (size 1.27 1.27))))
      (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "R_0_1"
        (rectangle (start -1.016 -2.54) (end 1.016 2.54) (stroke (width 0.254) (type default)) (fill (type none)))
      )
      (symbol "R_1_1"
        (pin passive line (at 0 3.81 270) (length 1.27) (name "1" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 0 -3.81 90) (length 1.27) (name "2" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolCrystal() {
  return `    (symbol "Crystal"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "Y" (at 0 3.81 0) (effects (font (size 1.27 1.27))))
      (property "Value" "Crystal" (at 0 -3.81 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "Crystal_0_1"
        (rectangle (start -0.762 2.032) (end 0.762 -2.032) (stroke (width 0.254) (type default)) (fill (type none)))
        (polyline (pts (xy -1.778 -2.54) (xy -1.778 2.54)) (stroke (width 0.254) (type default)) (fill (type none)))
        (polyline (pts (xy 1.778 -2.54) (xy 1.778 2.54)) (stroke (width 0.254) (type default)) (fill (type none)))
      )
      (symbol "Crystal_1_1"
        (pin passive line (at -3.81 0 0) (length 2.032) (name "1" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 3.81 0 180) (length 2.032) (name "2" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolAMS1117() {
  return `    (symbol "AMS1117-3.3"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "U" (at 0 5.08 0) (effects (font (size 1.27 1.27))))
      (property "Value" "AMS1117-3.3" (at 0 -5.08 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "Package_TO_SOT_SMD:SOT-223-3_TabPin2" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "AMS1117-3.3_0_1"
        (rectangle (start -7.62 3.81) (end 7.62 -3.81) (stroke (width 0.254) (type default)) (fill (type background)))
      )
      (symbol "AMS1117-3.3_1_1"
        (pin power_in line (at -10.16 2.54 0) (length 2.54) (name "IN" (effects (font (size 1.27 1.27)))) (number "3" (effects (font (size 1.27 1.27)))))
        (pin power_in line (at 0 -6.35 90) (length 2.54) (name "GND" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin power_out line (at 10.16 2.54 180) (length 2.54) (name "OUT" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolUSBC() {
  return `    (symbol "USB_C_Receptacle"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "J" (at 0 16.51 0) (effects (font (size 1.27 1.27))))
      (property "Value" "USB_C" (at 0 -16.51 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "Connector_USB:USB_C_Receptacle_HRO_TYPE-C-31-M-12" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "USB_C_Receptacle_0_1"
        (rectangle (start -7.62 15.24) (end 7.62 -15.24) (stroke (width 0.254) (type default)) (fill (type background)))
      )
      (symbol "USB_C_Receptacle_1_1"
        (pin power_in line (at 10.16 12.7 180) (length 2.54) (name "VBUS" (effects (font (size 1.27 1.27)))) (number "A4" (effects (font (size 1.27 1.27)))))
        (pin bidirectional line (at 10.16 7.62 180) (length 2.54) (name "CC1" (effects (font (size 1.27 1.27)))) (number "A5" (effects (font (size 1.27 1.27)))))
        (pin bidirectional line (at 10.16 5.08 180) (length 2.54) (name "CC2" (effects (font (size 1.27 1.27)))) (number "B5" (effects (font (size 1.27 1.27)))))
        (pin bidirectional line (at 10.16 2.54 180) (length 2.54) (name "D+" (effects (font (size 1.27 1.27)))) (number "A6" (effects (font (size 1.27 1.27)))))
        (pin bidirectional line (at 10.16 0 180) (length 2.54) (name "D-" (effects (font (size 1.27 1.27)))) (number "A7" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 10.16 -5.08 180) (length 2.54) (name "SBU1" (effects (font (size 1.27 1.27)))) (number "A8" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 10.16 -7.62 180) (length 2.54) (name "SBU2" (effects (font (size 1.27 1.27)))) (number "B8" (effects (font (size 1.27 1.27)))))
        (pin power_in line (at 10.16 -12.7 180) (length 2.54) (name "GND" (effects (font (size 1.27 1.27)))) (number "A1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 10.16 -10.16 180) (length 2.54) (name "SHIELD" (effects (font (size 1.27 1.27)))) (number "S1" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolUSBLC6() {
  return `    (symbol "USBLC6-2SC6"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "U" (at 0 7.62 0) (effects (font (size 1.27 1.27))))
      (property "Value" "USBLC6-2SC6" (at 0 -7.62 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "Package_TO_SOT_SMD:SOT-23-6" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "USBLC6-2SC6_0_1"
        (rectangle (start -7.62 6.35) (end 7.62 -6.35) (stroke (width 0.254) (type default)) (fill (type background)))
      )
      (symbol "USBLC6-2SC6_1_1"
        (pin passive line (at -10.16 3.81 0) (length 2.54) (name "I/O1" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin power_in line (at 0 8.89 270) (length 2.54) (name "VBUS" (effects (font (size 1.27 1.27)))) (number "6" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 10.16 3.81 180) (length 2.54) (name "I/O2" (effects (font (size 1.27 1.27)))) (number "4" (effects (font (size 1.27 1.27)))))
        (pin power_in line (at 0 -8.89 90) (length 2.54) (name "GND" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
        (pin passive line (at -10.16 -3.81 0) (length 2.54) (name "I/O1b" (effects (font (size 1.27 1.27)))) (number "3" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 10.16 -3.81 180) (length 2.54) (name "I/O2b" (effects (font (size 1.27 1.27)))) (number "5" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolLED() {
  return `    (symbol "LED"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "LED" (at 0 3.81 0) (effects (font (size 1.27 1.27))))
      (property "Value" "LED" (at 0 -3.81 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "LED_SMD:LED_0805_2012Metric" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "LED_0_1"
        (polyline (pts (xy -1.27 1.27) (xy -1.27 -1.27)) (stroke (width 0.254) (type default)) (fill (type none)))
        (polyline (pts (xy 1.27 1.27) (xy -1.27 0) (xy 1.27 -1.27) (xy 1.27 1.27)) (stroke (width 0.254) (type default)) (fill (type outline)))
      )
      (symbol "LED_1_1"
        (pin passive line (at -3.81 0 0) (length 2.54) (name "A" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 3.81 0 180) (length 2.54) (name "K" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolEncoder() {
  return `    (symbol "EC11"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "SW" (at 0 7.62 0) (effects (font (size 1.27 1.27))))
      (property "Value" "EC11" (at 0 -7.62 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "Rotary_Encoder:RotaryEncoder_Alps_EC11E-Switch_Vertical_H20mm" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "EC11_0_1"
        (rectangle (start -5.08 6.35) (end 5.08 -6.35) (stroke (width 0.254) (type default)) (fill (type background)))
      )
      (symbol "EC11_1_1"
        (pin passive line (at -7.62 3.81 0) (length 2.54) (name "A" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at -7.62 0 0) (length 2.54) (name "C" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
        (pin passive line (at -7.62 -3.81 0) (length 2.54) (name "B" (effects (font (size 1.27 1.27)))) (number "3" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolConn(numPins, name) {
  const pinLines = [];
  for (let i = 0; i < numPins; i++) {
    const y = ((numPins / 2) - 0.5 - i) * 2.54;
    pinLines.push(
      `        (pin passive line (at 7.62 ${y.toFixed(2)} 180) (length 2.54) (name "Pin_${i+1}" (effects (font (size 1.27 1.27)))) (number "${i+1}" (effects (font (size 1.27 1.27)))))`
    );
  }
  const h = Math.max(numPins * 1.27 + 2.54, 5.08);
  return `    (symbol "${name}"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "J" (at 0 ${(h+1.27).toFixed(2)} 0) (effects (font (size 1.27 1.27))))
      (property "Value" "${name}" (at 0 -${(h+1.27).toFixed(2)} 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "${name}_0_1"
        (rectangle (start -5.08 ${h.toFixed(2)}) (end 5.08 -${h.toFixed(2)}) (stroke (width 0.254) (type default)) (fill (type background)))
      )
      (symbol "${name}_1_1"
${pinLines.join('\n')}
      )
    )`;
}

function libSymbolFerrite() {
  return `    (symbol "Ferrite_Bead"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "FB" (at 2.032 0 90) (effects (font (size 1.27 1.27))))
      (property "Value" "600R" (at -2.032 0 90) (effects (font (size 1.27 1.27))))
      (property "Footprint" "Inductor_SMD:L_0805_2012Metric" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "Ferrite_Bead_0_1"
        (rectangle (start -1.016 -2.54) (end 1.016 2.54) (stroke (width 0.254) (type default)) (fill (type none)))
      )
      (symbol "Ferrite_Bead_1_1"
        (pin passive line (at 0 3.81 270) (length 1.27) (name "1" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 0 -3.81 90) (length 1.27) (name "2" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

function libSymbolSwPush() {
  return `    (symbol "SW_Push"
      (pin_names (offset 0))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "SW" (at 0 3.81 0) (effects (font (size 1.27 1.27))))
      (property "Value" "RESET" (at 0 -3.81 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "SW_Push_0_1"
        (circle (center -2.032 0) (radius 0.508) (stroke (width 0) (type default)) (fill (type none)))
        (circle (center 2.032 0) (radius 0.508) (stroke (width 0) (type default)) (fill (type none)))
        (polyline (pts (xy 0 1.524) (xy 0 3.048)) (stroke (width 0) (type default)) (fill (type none)))
        (polyline (pts (xy -2.54 2.54) (xy 2.54 2.54)) (stroke (width 0) (type default)) (fill (type none)))
      )
      (symbol "SW_Push_1_1"
        (pin passive line (at -5.08 0 0) (length 2.54) (name "1" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 5.08 0 180) (length 2.54) (name "2" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )`;
}

// ---- Placement helpers ----

function placeSymbol(ref, libName, value, x, y, rotation = 0) {
  return `  (symbol
    (lib_id "${libName}")
    (at ${x.toFixed(2)} ${y.toFixed(2)} ${rotation})
    (unit 1)
    (exclude_from_sim no)
    (in_bom yes)
    (on_board yes)
    (dnp no)
    (uuid "${uid()}")
    (property "Reference" "${ref}" (at 0 0 0) (effects (font (size 1.27 1.27))))
    (property "Value" "${value}" (at 0 -2.54 0) (effects (font (size 1.27 1.27))))
    (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
    (instances
      (project "keyboard"
        (path "/${uid()}" (reference "${ref}") (unit 1))
      )
    )
  )`;
}

function netLabel(name, x, y, rotation = 0) {
  return `  (label "${name}"
    (at ${x.toFixed(2)} ${y.toFixed(2)} ${rotation})
    (effects (font (size 1.27 1.27)))
    (uuid "${uid()}")
  )`;
}

function wireSegment(x1, y1, x2, y2) {
  return `  (wire
    (pts (xy ${x1.toFixed(2)} ${y1.toFixed(2)}) (xy ${x2.toFixed(2)} ${y2.toFixed(2)}))
    (stroke (width 0) (type default))
    (uuid "${uid()}")
  )`;
}

function noConnect(x, y) {
  return `  (no_connect (at ${x.toFixed(2)} ${y.toFixed(2)}) (uuid "${uid()}"))`;
}

function textNote(text, x, y, size = 2.54) {
  return `  (text "${text}"
    (at ${x.toFixed(2)} ${y.toFixed(2)} 0)
    (effects (font (size ${size} ${size})))
    (uuid "${uid()}")
  )`;
}

// ---- Main generation ----

function generateSchematic() {
  const parts = [];

  // Header
  parts.push(`(kicad_sch
  (version 20231120)
  (generator "keyboard_pcb_generator")
  (generator_version "1.0")
  (uuid "${uid()}")
  (paper "A0")
`);

  // Library symbols
  parts.push('  (lib_symbols');
  parts.push(libSymbolSTM32());
  parts.push(libSymbolSwitchMX());
  parts.push(libSymbolDiode());
  parts.push(libSymbolCapacitor());
  parts.push(libSymbolResistor());
  parts.push(libSymbolCrystal());
  parts.push(libSymbolAMS1117());
  parts.push(libSymbolUSBC());
  parts.push(libSymbolUSBLC6());
  parts.push(libSymbolLED());
  parts.push(libSymbolEncoder());
  parts.push(libSymbolConn(8, 'Conn_Display_8'));
  parts.push(libSymbolConn(4, 'Conn_JST_SH_4'));
  parts.push(libSymbolConn(4, 'Conn_SWD_4'));
  parts.push(libSymbolConn(2, 'Conn_BOOT0_2'));
  parts.push(libSymbolFerrite());
  parts.push(libSymbolSwPush());
  parts.push('  )');
  parts.push('');

  // Title
  parts.push(textNote('CUSTOM 78-KEY MECHANICAL KEYBOARD - STM32F103C8T6', 20, 15, 3.81));
  parts.push(textNote('Matrix: 7x12 | Display: ST7789 SPI | Encoder: EC11 | USB-C | I2C Space Mouse', 20, 22, 2.54));

  // ===== MCU at (130, 100) =====
  const mcuX = 130, mcuY = 100;
  parts.push(textNote('=== MCU ===', mcuX - 25, mcuY - 40));
  parts.push(placeSymbol('U1', 'STM32F103C8T6', 'STM32F103C8T6', mcuX, mcuY));

  // Row labels (left side PA0-PA6)
  for (let i = 0; i < ROW_PINS.length; i++) {
    const py = mcuY + 12.7 - i * 2.54;
    const lx = mcuX - 22.86 - 7;
    parts.push(netLabel(`ROW${i}`, lx, py, 180));
    parts.push(wireSegment(mcuX - 22.86, py, lx, py));
  }

  // Column labels
  const colPinMap = {
    'PA7':  [mcuX - 22.86, mcuY - 5.08],
    'PA8':  [mcuX + 22.86, mcuY + 17.78],
    'PA9':  [mcuX + 22.86, mcuY + 15.24],
    'PA10': [mcuX + 22.86, mcuY + 12.7],
    'PA15': [mcuX + 22.86, mcuY - 5.08],
    'PB0':  [mcuX - 22.86, mcuY - 7.62],
    'PB1':  [mcuX - 22.86, mcuY - 10.16],
    'PB3':  [mcuX + 22.86, mcuY - 7.62],
    'PB4':  [mcuX + 22.86, mcuY - 10.16],
    'PB5':  [mcuX + 22.86, mcuY - 12.7],
    'PB8':  [mcuX + 22.86, mcuY - 22.86],
    'PB9':  [mcuX + 22.86, mcuY - 25.4],
  };

  COL_PINS.forEach((pin, i) => {
    const [px, py] = colPinMap[pin];
    if (px < mcuX) {
      const lx = px - 7;
      parts.push(netLabel(`COL${i}`, lx, py, 180));
      parts.push(wireSegment(px, py, lx, py));
    } else {
      const lx = px + 7;
      parts.push(netLabel(`COL${i}`, lx, py, 0));
      parts.push(wireSegment(px, py, lx, py));
    }
  });

  // Display SPI2 labels
  const spiPins = {
    'DISP_CS':   [mcuX + 22.86, mcuY + 27.94],
    'DISP_SCK':  [mcuX + 22.86, mcuY + 25.4],
    'DISP_DC':   [mcuX + 22.86, mcuY + 22.86],
    'DISP_MOSI': [mcuX + 22.86, mcuY + 20.32],
  };
  for (const [label, [px, py]] of Object.entries(spiPins)) {
    parts.push(netLabel(label, px + 7, py, 0));
    parts.push(wireSegment(px, py, px + 7, py));
  }

  // I2C labels
  parts.push(netLabel('I2C_SCL', mcuX + 22.86 + 7, mcuY - 15.24, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY - 15.24, mcuX + 22.86 + 7, mcuY - 15.24));
  parts.push(netLabel('I2C_SDA', mcuX + 22.86 + 7, mcuY - 17.78, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY - 17.78, mcuX + 22.86 + 7, mcuY - 17.78));

  // Encoder labels
  parts.push(netLabel('ENC_A', mcuX - 22.86 - 7, mcuY - 15.24, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY - 15.24, mcuX - 22.86 - 7, mcuY - 15.24));
  parts.push(netLabel('ENC_B', mcuX - 22.86 - 7, mcuY - 17.78, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY - 17.78, mcuX - 22.86 - 7, mcuY - 17.78));

  // USB labels
  parts.push(netLabel('USB_DM', mcuX + 22.86 + 7, mcuY + 10.16, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY + 10.16, mcuX + 22.86 + 7, mcuY + 10.16));
  parts.push(netLabel('USB_DP', mcuX + 22.86 + 7, mcuY + 7.62, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY + 7.62, mcuX + 22.86 + 7, mcuY + 7.62));

  // SWD labels
  parts.push(netLabel('SWDIO', mcuX + 22.86 + 7, mcuY + 5.08, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY + 5.08, mcuX + 22.86 + 7, mcuY + 5.08));
  parts.push(netLabel('SWCLK', mcuX + 22.86 + 7, mcuY - 2.54, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY - 2.54, mcuX + 22.86 + 7, mcuY - 2.54));

  // Power on MCU
  // VBAT, VDDA -> +3V3
  parts.push(netLabel('+3V3', mcuX - 22.86 - 7, mcuY + 27.94, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY + 27.94, mcuX - 22.86 - 7, mcuY + 27.94));
  parts.push(netLabel('+3V3', mcuX - 22.86 - 7, mcuY + 15.24, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY + 15.24, mcuX - 22.86 - 7, mcuY + 15.24));
  // VSSA -> GND
  parts.push(netLabel('GND', mcuX - 22.86 - 7, mcuY + 17.78, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY + 17.78, mcuX - 22.86 - 7, mcuY + 17.78));
  // VDD_1, VSS_1
  parts.push(netLabel('+3V3', mcuX - 22.86 - 7, mcuY - 22.86, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY - 22.86, mcuX - 22.86 - 7, mcuY - 22.86));
  parts.push(netLabel('GND', mcuX - 22.86 - 7, mcuY - 20.32, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY - 20.32, mcuX - 22.86 - 7, mcuY - 20.32));
  // VDD_2, VSS_2, VDD_3, VSS_3 (right side)
  parts.push(netLabel('+3V3', mcuX + 22.86 + 7, mcuY, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY, mcuX + 22.86 + 7, mcuY));
  parts.push(netLabel('GND', mcuX + 22.86 + 7, mcuY + 2.54, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY + 2.54, mcuX + 22.86 + 7, mcuY + 2.54));
  parts.push(netLabel('+3V3', mcuX + 22.86 + 7, mcuY - 30.48, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY - 30.48, mcuX + 22.86 + 7, mcuY - 30.48));
  parts.push(netLabel('GND', mcuX + 22.86 + 7, mcuY - 27.94, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY - 27.94, mcuX + 22.86 + 7, mcuY - 27.94));

  // BOOT0, OSC, NRST
  parts.push(netLabel('BOOT0', mcuX + 22.86 + 7, mcuY - 20.32, 0));
  parts.push(wireSegment(mcuX + 22.86, mcuY - 20.32, mcuX + 22.86 + 7, mcuY - 20.32));
  parts.push(netLabel('OSC_IN', mcuX - 22.86 - 7, mcuY + 25.4, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY + 25.4, mcuX - 22.86 - 7, mcuY + 25.4));
  parts.push(netLabel('OSC_OUT', mcuX - 22.86 - 7, mcuY + 22.86, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY + 22.86, mcuX - 22.86 - 7, mcuY + 22.86));
  parts.push(netLabel('NRST', mcuX - 22.86 - 7, mcuY + 20.32, 180));
  parts.push(wireSegment(mcuX - 22.86, mcuY + 20.32, mcuX - 22.86 - 7, mcuY + 20.32));

  // PB2 no connect
  parts.push(noConnect(mcuX - 22.86, mcuY - 12.7));

  // ===== POWER SUPPLY at (130, 230) =====
  const pwrX = 130, pwrY = 230;
  parts.push(textNote('=== POWER SUPPLY ===', pwrX - 30, pwrY - 15));
  parts.push(placeSymbol('U2', 'AMS1117-3.3', 'AMS1117-3.3', pwrX, pwrY));

  // Ferrite bead
  parts.push(placeSymbol('FB1', 'Ferrite_Bead', '600R@100MHz', pwrX - 25, pwrY - 5));
  parts.push(netLabel('VBUS', pwrX - 25, pwrY - 5 + 3.81, 90));
  parts.push(netLabel('VBUS_F', pwrX - 25, pwrY - 5 - 3.81, 270));
  // Wire ferrite output to regulator input
  parts.push(wireSegment(pwrX - 25, pwrY - 5 - 3.81, pwrX - 25, pwrY + 2.54));
  parts.push(wireSegment(pwrX - 25, pwrY + 2.54, pwrX - 10.16, pwrY + 2.54));

  // Input/Output caps and bulk caps
  parts.push(placeSymbol('C1', 'C', '10uF', pwrX - 15, pwrY + 12));
  parts.push(netLabel('VBUS_F', pwrX - 15, pwrY + 12 + 3.81, 90));
  parts.push(netLabel('GND', pwrX - 15, pwrY + 12 - 3.81, 270));

  parts.push(placeSymbol('C2', 'C', '10uF', pwrX + 15, pwrY + 12));
  parts.push(netLabel('+3V3', pwrX + 15, pwrY + 12 + 3.81, 90));
  parts.push(netLabel('GND', pwrX + 15, pwrY + 12 - 3.81, 270));

  parts.push(netLabel('+3V3', pwrX + 10.16 + 3, pwrY + 2.54, 0));
  parts.push(wireSegment(pwrX + 10.16, pwrY + 2.54, pwrX + 10.16 + 3, pwrY + 2.54));
  parts.push(netLabel('GND', pwrX, pwrY - 6.35 - 2, 270));

  // Bypass caps (4x 100nF + 1x 4.7uF + 1x 1uF)
  for (let i = 0; i < 4; i++) {
    const cx = pwrX + 30 + i * 10;
    parts.push(placeSymbol(`C${3+i}`, 'C', '100nF', cx, pwrY + 12));
    parts.push(netLabel('+3V3', cx, pwrY + 12 + 3.81, 90));
    parts.push(netLabel('GND', cx, pwrY + 12 - 3.81, 270));
  }
  parts.push(placeSymbol('C7', 'C', '4.7uF', pwrX + 70, pwrY + 12));
  parts.push(netLabel('+3V3', pwrX + 70, pwrY + 12 + 3.81, 90));
  parts.push(netLabel('GND', pwrX + 70, pwrY + 12 - 3.81, 270));

  parts.push(placeSymbol('C8', 'C', '1uF_VDDA', pwrX + 80, pwrY + 12));
  parts.push(netLabel('+3V3', pwrX + 80, pwrY + 12 + 3.81, 90));
  parts.push(netLabel('GND', pwrX + 80, pwrY + 12 - 3.81, 270));

  // ===== CLOCK at (50, 100) =====
  const clkX = 50, clkY = 100;
  parts.push(textNote('=== CLOCK ===', clkX - 15, clkY - 15));

  parts.push(placeSymbol('Y1', 'Crystal', '8MHz', clkX, clkY));
  parts.push(netLabel('OSC_IN', clkX - 3.81 - 3, clkY, 180));
  parts.push(wireSegment(clkX - 3.81, clkY, clkX - 3.81 - 3, clkY));
  parts.push(netLabel('OSC_OUT', clkX + 3.81 + 3, clkY, 0));
  parts.push(wireSegment(clkX + 3.81, clkY, clkX + 3.81 + 3, clkY));

  parts.push(placeSymbol('C9', 'C', '20pF', clkX - 8, clkY + 10));
  parts.push(netLabel('OSC_IN', clkX - 8, clkY + 10 + 3.81, 90));
  parts.push(netLabel('GND', clkX - 8, clkY + 10 - 3.81, 270));

  parts.push(placeSymbol('C10', 'C', '20pF', clkX + 8, clkY + 10));
  parts.push(netLabel('OSC_OUT', clkX + 8, clkY + 10 + 3.81, 90));
  parts.push(netLabel('GND', clkX + 8, clkY + 10 - 3.81, 270));

  // 32.768kHz optional
  parts.push(placeSymbol('Y2', 'Crystal', '32.768kHz', clkX, clkY + 30));
  parts.push(netLabel('OSC32_IN', clkX - 3.81 - 3, clkY + 30, 180));
  parts.push(wireSegment(clkX - 3.81, clkY + 30, clkX - 3.81 - 3, clkY + 30));
  parts.push(netLabel('OSC32_OUT', clkX + 3.81 + 3, clkY + 30, 0));
  parts.push(wireSegment(clkX + 3.81, clkY + 30, clkX + 3.81 + 3, clkY + 30));
  parts.push(placeSymbol('C11', 'C', '6.8pF', clkX - 8, clkY + 40));
  parts.push(netLabel('OSC32_IN', clkX - 8, clkY + 40 + 3.81, 90));
  parts.push(netLabel('GND', clkX - 8, clkY + 40 - 3.81, 270));
  parts.push(placeSymbol('C12', 'C', '6.8pF', clkX + 8, clkY + 40));
  parts.push(netLabel('OSC32_OUT', clkX + 8, clkY + 40 + 3.81, 90));
  parts.push(netLabel('GND', clkX + 8, clkY + 40 - 3.81, 270));

  // ===== USB-C at (260, 100) =====
  const usbX = 260, usbY = 100;
  parts.push(textNote('=== USB-C ===', usbX - 15, usbY - 25));
  parts.push(placeSymbol('J1', 'USB_C_Receptacle', 'USB-C', usbX, usbY));

  // VBUS
  parts.push(netLabel('VBUS', usbX + 10.16 + 3, usbY + 12.7, 0));
  parts.push(wireSegment(usbX + 10.16, usbY + 12.7, usbX + 10.16 + 3, usbY + 12.7));
  // GND
  parts.push(netLabel('GND', usbX + 10.16 + 3, usbY - 12.7, 0));
  parts.push(wireSegment(usbX + 10.16, usbY - 12.7, usbX + 10.16 + 3, usbY - 12.7));
  // SHIELD -> GND
  parts.push(netLabel('GND', usbX + 10.16 + 3, usbY - 10.16, 0));
  parts.push(wireSegment(usbX + 10.16, usbY - 10.16, usbX + 10.16 + 3, usbY - 10.16));

  // CC pull-downs
  parts.push(placeSymbol('R1', 'R', '5.1k', usbX + 22, usbY + 17));
  parts.push(netLabel('CC1', usbX + 22, usbY + 17 + 3.81, 90));
  parts.push(netLabel('GND', usbX + 22, usbY + 17 - 3.81, 270));
  parts.push(wireSegment(usbX + 10.16, usbY + 7.62, usbX + 22, usbY + 7.62));
  parts.push(wireSegment(usbX + 22, usbY + 7.62, usbX + 22, usbY + 17 + 3.81));

  parts.push(placeSymbol('R2', 'R', '5.1k', usbX + 30, usbY + 17));
  parts.push(netLabel('CC2', usbX + 30, usbY + 17 + 3.81, 90));
  parts.push(netLabel('GND', usbX + 30, usbY + 17 - 3.81, 270));
  parts.push(wireSegment(usbX + 10.16, usbY + 5.08, usbX + 30, usbY + 5.08));
  parts.push(wireSegment(usbX + 30, usbY + 5.08, usbX + 30, usbY + 17 + 3.81));

  // ESD protection
  const esdX = usbX + 45, esdY = usbY;
  parts.push(placeSymbol('U3', 'USBLC6-2SC6', 'USBLC6-2SC6', esdX, esdY));
  parts.push(netLabel('VBUS', esdX, esdY + 8.89 + 3, 90));
  parts.push(netLabel('GND', esdX, esdY - 8.89 - 3, 270));
  // D+ through ESD
  parts.push(wireSegment(usbX + 10.16, usbY + 2.54, esdX - 10.16, usbY + 2.54));
  parts.push(wireSegment(esdX - 10.16, usbY + 2.54, esdX - 10.16, esdY + 3.81));
  // D- through ESD
  parts.push(wireSegment(usbX + 10.16, usbY, esdX - 14, usbY));
  parts.push(wireSegment(esdX - 14, usbY, esdX - 14, esdY - 3.81));
  parts.push(wireSegment(esdX - 14, esdY - 3.81, esdX - 10.16, esdY - 3.81));

  // 22R series resistors
  const rUsbX = esdX + 20;
  parts.push(placeSymbol('R3', 'R', '22R', rUsbX, esdY + 3.81, 90));
  parts.push(wireSegment(esdX + 10.16, esdY + 3.81, rUsbX - 3.81, esdY + 3.81));
  parts.push(netLabel('USB_DP', rUsbX + 3.81 + 3, esdY + 3.81, 0));
  parts.push(wireSegment(rUsbX + 3.81, esdY + 3.81, rUsbX + 3.81 + 3, esdY + 3.81));

  parts.push(placeSymbol('R4', 'R', '22R', rUsbX, esdY - 3.81, 90));
  parts.push(wireSegment(esdX + 10.16, esdY - 3.81, rUsbX - 3.81, esdY - 3.81));
  parts.push(netLabel('USB_DM', rUsbX + 3.81 + 3, esdY - 3.81, 0));
  parts.push(wireSegment(rUsbX + 3.81, esdY - 3.81, rUsbX + 3.81 + 3, esdY - 3.81));

  // 1.5k DP pull-up
  parts.push(placeSymbol('R5', 'R', '1.5k', rUsbX + 12, esdY - 5));
  parts.push(netLabel('USB_DP', rUsbX + 12, esdY - 5 + 3.81, 90));
  parts.push(netLabel('+3V3', rUsbX + 12, esdY - 5 - 3.81, 270));

  // SBU no connects
  parts.push(noConnect(usbX + 10.16, usbY - 5.08));
  parts.push(noConnect(usbX + 10.16, usbY - 7.62));

  // ===== KEY MATRIX at (20, 300) =====
  const matX = 20, matY = 300;
  parts.push(textNote('=== KEY MATRIX (7 rows x 12 columns = 78 keys) ===', matX, matY - 12));

  let swCount = 0;
  let dCount = 0;
  const spacingX = 20;
  const spacingY = 18;

  for (let row = 0; row < 7; row++) {
    const numCols = KEYS_PER_ROW[row];
    const ry = matY + row * spacingY;

    // Row line
    parts.push(netLabel(`ROW${row}`, matX - 5, ry, 180));
    parts.push(wireSegment(matX - 5, ry, matX + numCols * spacingX + 5, ry));

    for (let col = 0; col < numCols; col++) {
      swCount++;
      dCount++;
      const cx = matX + 5 + col * spacingX;

      // Switch
      parts.push(placeSymbol(`SW${swCount}`, 'SW_MX', `K${row}${col}`, cx, ry - 7));

      // Column label on switch pin 1
      parts.push(netLabel(`COL${col}`, cx - 5.08, ry - 10, 90));
      parts.push(wireSegment(cx - 5.08, ry - 7, cx - 5.08, ry - 10));

      // Diode
      parts.push(placeSymbol(`D${dCount}`, 'D_1N4148W', '1N4148W', cx + 8, ry - 3.5, 90));

      // Wire switch pin 2 -> diode anode
      parts.push(wireSegment(cx + 5.08, ry - 7, cx + 8, ry - 7));
      parts.push(wireSegment(cx + 8, ry - 7, cx + 8, ry - 3.5 - 3.81));

      // Wire diode cathode -> row line
      parts.push(wireSegment(cx + 8, ry - 3.5 + 3.81, cx + 8, ry));
    }
  }

  // ===== ENCODER at (50, 180) =====
  const encX = 50, encY = 180;
  parts.push(textNote('=== ROTARY ENCODER ===', encX - 15, encY - 12));
  parts.push(placeSymbol('SW79', 'EC11', 'EC11', encX, encY));
  parts.push(netLabel('ENC_A', encX - 7.62 - 3, encY + 3.81, 180));
  parts.push(wireSegment(encX - 7.62, encY + 3.81, encX - 7.62 - 3, encY + 3.81));
  parts.push(netLabel('GND', encX - 7.62 - 3, encY, 180));
  parts.push(wireSegment(encX - 7.62, encY, encX - 7.62 - 3, encY));
  parts.push(netLabel('ENC_B', encX - 7.62 - 3, encY - 3.81, 180));
  parts.push(wireSegment(encX - 7.62, encY - 3.81, encX - 7.62 - 3, encY - 3.81));

  // ===== DISPLAY CONNECTOR at (250, 200) =====
  const dispX = 250, dispY = 200;
  parts.push(textNote('=== DISPLAY ST7789 ===', dispX - 15, dispY - 18));
  parts.push(placeSymbol('J2', 'Conn_Display_8', 'Display_ST7789', dispX, dispY));

  const dispLabels = ['+3V3', 'GND', 'DISP_SCK', 'DISP_MOSI', 'DISP_CS', 'DISP_DC', 'DISP_RST', 'DISP_BLK'];
  for (let i = 0; i < dispLabels.length; i++) {
    const py = dispY + (3.5 - i) * 2.54;
    parts.push(netLabel(dispLabels[i], dispX + 7.62 + 3, py, 0));
    parts.push(wireSegment(dispX + 7.62, py, dispX + 7.62 + 3, py));
  }

  // ===== SPACE MOUSE I2C at (250, 250) =====
  const smX = 250, smY = 250;
  parts.push(textNote('=== SPACE MOUSE (I2C) ===', smX - 15, smY - 12));
  parts.push(placeSymbol('J3', 'Conn_JST_SH_4', 'JST-SH-4P', smX, smY));

  const smLabels = ['+3V3', 'GND', 'I2C_SCL', 'I2C_SDA'];
  for (let i = 0; i < smLabels.length; i++) {
    const py = smY + (1.5 - i) * 2.54;
    parts.push(netLabel(smLabels[i], smX + 7.62 + 3, py, 0));
    parts.push(wireSegment(smX + 7.62, py, smX + 7.62 + 3, py));
  }

  // ===== SWD DEBUG at (250, 280) =====
  const swdX = 250, swdY = 280;
  parts.push(textNote('=== SWD DEBUG ===', swdX - 10, swdY - 10));
  parts.push(placeSymbol('J4', 'Conn_SWD_4', 'SWD', swdX, swdY));

  const swdLabels = ['SWDIO', 'SWCLK', '+3V3', 'GND'];
  for (let i = 0; i < swdLabels.length; i++) {
    const py = swdY + (1.5 - i) * 2.54;
    parts.push(netLabel(swdLabels[i], swdX + 7.62 + 3, py, 0));
    parts.push(wireSegment(swdX + 7.62, py, swdX + 7.62 + 3, py));
  }

  // ===== BOOT0 & RESET at (50, 245) =====
  const bootX = 50, bootY = 245;
  parts.push(textNote('=== BOOT0 & RESET ===', bootX - 15, bootY - 12));

  parts.push(placeSymbol('J5', 'Conn_BOOT0_2', 'BOOT0_HDR', bootX, bootY));
  parts.push(netLabel('BOOT0', bootX + 7.62 + 3, bootY + 1.27, 0));
  parts.push(wireSegment(bootX + 7.62, bootY + 1.27, bootX + 7.62 + 3, bootY + 1.27));
  parts.push(netLabel('+3V3', bootX + 7.62 + 3, bootY - 1.27, 0));
  parts.push(wireSegment(bootX + 7.62, bootY - 1.27, bootX + 7.62 + 3, bootY - 1.27));

  // BOOT0 pull-down 10k
  parts.push(placeSymbol('R6', 'R', '10k', bootX - 12, bootY));
  parts.push(netLabel('BOOT0', bootX - 12, bootY + 3.81, 90));
  parts.push(netLabel('GND', bootX - 12, bootY - 3.81, 270));

  // NRST pull-up + reset button
  const rstX = bootX + 40;
  parts.push(placeSymbol('R7', 'R', '10k', rstX, bootY - 10));
  parts.push(netLabel('NRST', rstX, bootY - 10 + 3.81, 90));
  parts.push(netLabel('+3V3', rstX, bootY - 10 - 3.81, 270));

  parts.push(placeSymbol('SW80', 'SW_Push', 'RESET', rstX, bootY));
  parts.push(netLabel('NRST', rstX - 5.08 - 3, bootY, 180));
  parts.push(wireSegment(rstX - 5.08, bootY, rstX - 5.08 - 3, bootY));
  parts.push(netLabel('GND', rstX + 5.08 + 3, bootY, 0));
  parts.push(wireSegment(rstX + 5.08, bootY, rstX + 5.08 + 3, bootY));

  parts.push(placeSymbol('C13', 'C', '100nF', rstX + 15, bootY));
  parts.push(netLabel('NRST', rstX + 15, bootY + 3.81, 90));
  parts.push(netLabel('GND', rstX + 15, bootY - 3.81, 270));

  // ===== STATUS LED at (50, 270) =====
  const ledX = 50, ledY = 270;
  parts.push(textNote('=== STATUS LED ===', ledX - 10, ledY - 8));

  parts.push(placeSymbol('LED1', 'LED', 'GREEN', ledX, ledY, 90));
  parts.push(netLabel('+3V3', ledX + 3.81 + 3, ledY, 0));
  parts.push(wireSegment(ledX + 3.81, ledY, ledX + 3.81 + 3, ledY));

  parts.push(placeSymbol('R8', 'R', '1k', ledX - 10, ledY, 90));
  parts.push(wireSegment(ledX - 3.81, ledY, ledX - 10 + 3.81, ledY));
  parts.push(netLabel('STATUS_LED', ledX - 10 - 3.81 - 3, ledY, 180));
  parts.push(wireSegment(ledX - 10 - 3.81, ledY, ledX - 10 - 3.81 - 3, ledY));

  // Close
  parts.push(')');

  return parts.join('\n');
}

// ---- Execute ----
const schematic = generateSchematic();
const outPath = path.join(__dirname, 'keyboard.kicad_sch');
fs.writeFileSync(outPath, schematic, 'utf-8');

console.log(`Schematic generated: ${outPath}`);
console.log(`File size: ${(schematic.length / 1024).toFixed(1)} KB`);
console.log('Components: 78 switches + 78 diodes + STM32F103C8T6 + AMS1117 + USB-C + USBLC6 + EC11 + connectors');
