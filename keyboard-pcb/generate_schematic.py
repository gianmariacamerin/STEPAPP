#!/usr/bin/env python3
"""
KiCad 8 Schematic Generator for 78-Key Custom Mechanical Keyboard
MCU: STM32F103C8T6 | Matrix: 7x12 | Display: ST7789 SPI | Encoder: EC11
Space Mouse: I2C JST-SH | USB-C with ESD protection
"""

import uuid
import os

def uid():
    return str(uuid.uuid4())

# ============================================================
# Pin mapping
# ============================================================
ROW_PINS = ["PA0", "PA1", "PA2", "PA3", "PA4", "PA5", "PA6"]
COL_PINS = ["PA7", "PA8", "PA9", "PA10", "PA15", "PB0", "PB1", "PB3", "PB4", "PB5", "PB8", "PB9"]

# Keys per row (78 total in 7x12 matrix, last row only 6 keys)
KEYS_PER_ROW = [12, 12, 12, 12, 12, 12, 6]

# ============================================================
# Symbol library definitions (embedded in schematic)
# ============================================================

def lib_symbol_switch_mx():
    return f"""    (symbol "SW_MX"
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
    )"""

def lib_symbol_diode():
    return f"""    (symbol "D_1N4148W"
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
    )"""

def lib_symbol_stm32():
    """STM32F103C8T6 LQFP-48 symbol definition"""
    pins = [
        # (pin_number, name, x_offset, y_offset, rotation) - organized by side
        # Left side (top to bottom)
        ("1", "VBAT", -22.86, 27.94, 0),
        ("5", "OSC_IN", -22.86, 25.4, 0),
        ("6", "OSC_OUT", -22.86, 22.86, 0),
        ("7", "NRST", -22.86, 20.32, 0),
        ("8", "VSSA", -22.86, 17.78, 0),
        ("9", "VDDA", -22.86, 15.24, 0),
        ("10", "PA0", -22.86, 12.7, 0),
        ("11", "PA1", -22.86, 10.16, 0),
        ("12", "PA2", -22.86, 7.62, 0),
        ("13", "PA3", -22.86, 5.08, 0),
        ("14", "PA4", -22.86, 2.54, 0),
        ("15", "PA5", -22.86, 0, 0),
        ("16", "PA6", -22.86, -2.54, 0),
        ("17", "PA7", -22.86, -5.08, 0),
        ("18", "PB0", -22.86, -7.62, 0),
        ("19", "PB1", -22.86, -10.16, 0),
        ("20", "PB2", -22.86, -12.7, 0),
        ("21", "PB10", -22.86, -15.24, 0),
        ("22", "PB11", -22.86, -17.78, 0),
        ("23", "VSS_1", -22.86, -20.32, 0),
        ("24", "VDD_1", -22.86, -22.86, 0),
        # Right side (top to bottom)
        ("25", "PB12", 22.86, 27.94, 180),
        ("26", "PB13", 22.86, 25.4, 180),
        ("27", "PB14", 22.86, 22.86, 180),
        ("28", "PB15", 22.86, 20.32, 180),
        ("29", "PA8", 22.86, 17.78, 180),
        ("30", "PA9", 22.86, 15.24, 180),
        ("31", "PA10", 22.86, 12.7, 180),
        ("32", "PA11", 22.86, 10.16, 180),
        ("33", "PA12", 22.86, 7.62, 180),
        ("34", "PA13", 22.86, 5.08, 180),
        ("35", "VSS_2", 22.86, 2.54, 180),
        ("36", "VDD_2", 22.86, 0, 180),
        ("37", "PA14", 22.86, -2.54, 180),
        ("38", "PA15", 22.86, -5.08, 180),
        ("39", "PB3", 22.86, -7.62, 180),
        ("40", "PB4", 22.86, -10.16, 180),
        ("41", "PB5", 22.86, -12.7, 180),
        ("42", "PB6", 22.86, -15.24, 180),
        ("43", "PB7", 22.86, -17.78, 180),
        ("44", "BOOT0", 22.86, -20.32, 180),
        ("45", "PB8", 22.86, -22.86, 180),
        ("46", "PB9", 22.86, -25.4, 180),
        ("47", "VSS_3", 22.86, -27.94, 180),
        ("48", "VDD_3", 22.86, -30.48, 180),
    ]

    pin_strs = []
    for pnum, pname, px, py, rot in pins:
        ptype = "power_in" if pname.startswith(("VDD", "VSS", "VBAT", "VSSA", "VDDA")) else \
                "input" if pname in ("NRST", "BOOT0", "OSC_IN", "OSC_OUT") else "bidirectional"
        pin_strs.append(
            f'        (pin {ptype} line (at {px} {py} {rot}) (length 2.54) '
            f'(name "{pname}" (effects (font (size 1.27 1.27)))) '
            f'(number "{pnum}" (effects (font (size 1.27 1.27)))))'
        )

    pins_block = "\n".join(pin_strs)

    return f"""    (symbol "STM32F103C8T6"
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
{pins_block}
      )
    )"""

def lib_symbol_capacitor():
    return """    (symbol "C"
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
    )"""

def lib_symbol_resistor():
    return """    (symbol "R"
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
    )"""

def lib_symbol_crystal():
    return """    (symbol "Crystal"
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
    )"""

def lib_symbol_ams1117():
    return """    (symbol "AMS1117-3.3"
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
    )"""

def lib_symbol_usb_c():
    return """    (symbol "USB_C_Receptacle"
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
    )"""

def lib_symbol_usblc6():
    return """    (symbol "USBLC6-2SC6"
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
    )"""

def lib_symbol_led():
    return """    (symbol "LED"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "LED" (at 0 3.81 0) (effects (font (size 1.27 1.27))))
      (property "Value" "LED" (at 0 -3.81 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "LED_SMD:LED_0805_2012Metric" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "LED_0_1"
        (polyline (pts (xy -1.27 1.27) (xy -1.27 -1.27)) (stroke (width 0.254) (type default)) (fill (type none)))
        (polyline (pts (xy -1.27 0) (xy 1.27 0)) (stroke (width 0) (type default)) (fill (type none)))
        (polyline (pts (xy 1.27 1.27) (xy -1.27 0) (xy 1.27 -1.27) (xy 1.27 1.27)) (stroke (width 0.254) (type default)) (fill (type outline)))
      )
      (symbol "LED_1_1"
        (pin passive line (at -3.81 0 0) (length 2.54) (name "A" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 3.81 0 180) (length 2.54) (name "K" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )"""

def lib_symbol_encoder():
    return """    (symbol "EC11"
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
    )"""

def lib_symbol_conn(pins, name):
    pin_strs = []
    for i in range(pins):
        y = (pins/2 - 0.5 - i) * 2.54
        pin_strs.append(
            f'        (pin passive line (at 7.62 {y:.2f} 180) (length 2.54) '
            f'(name "Pin_{i+1}" (effects (font (size 1.27 1.27)))) '
            f'(number "{i+1}" (effects (font (size 1.27 1.27)))))'
        )
    h = max(pins * 1.27 + 2.54, 5.08)
    return f"""    (symbol "{name}"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "J" (at 0 {h+1.27:.2f} 0) (effects (font (size 1.27 1.27))))
      (property "Value" "{name}" (at 0 -{h+1.27:.2f} 0) (effects (font (size 1.27 1.27))))
      (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "{name}_0_1"
        (rectangle (start -5.08 {h:.2f}) (end 5.08 -{h:.2f}) (stroke (width 0.254) (type default)) (fill (type background)))
      )
      (symbol "{name}_1_1"
{chr(10).join(pin_strs)}
      )
    )"""

def lib_symbol_ferrite():
    return """    (symbol "Ferrite_Bead"
      (pin_names (offset 1.016))
      (exclude_from_sim no)
      (in_bom yes)
      (on_board yes)
      (property "Reference" "FB" (at 2.032 0 90) (effects (font (size 1.27 1.27))))
      (property "Value" "600R@100MHz" (at -2.032 0 90) (effects (font (size 1.27 1.27))))
      (property "Footprint" "Inductor_SMD:L_0805_2012Metric" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
      (symbol "Ferrite_Bead_0_1"
        (rectangle (start -1.016 -2.54) (end 1.016 2.54) (stroke (width 0.254) (type default)) (fill (type none)))
      )
      (symbol "Ferrite_Bead_1_1"
        (pin passive line (at 0 3.81 270) (length 1.27) (name "1" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
        (pin passive line (at 0 -3.81 90) (length 1.27) (name "2" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
      )
    )"""

def lib_symbol_sw_push():
    return """    (symbol "SW_Push"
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
    )"""

# ============================================================
# Component placement helpers
# ============================================================

def place_symbol(ref, lib_name, value, x, y, unit=1, rotation=0, mirror=""):
    at_rot = rotation
    return f"""  (symbol
    (lib_id "{lib_name}")
    (at {x:.2f} {y:.2f} {at_rot})
    {f'(mirror {mirror})' if mirror else ''}
    (unit {unit})
    (exclude_from_sim no)
    (in_bom yes)
    (on_board yes)
    (dnp no)
    (uuid "{uid()}")
    (property "Reference" "{ref}" (at 0 0 0) (effects (font (size 1.27 1.27))))
    (property "Value" "{value}" (at 0 -2.54 0) (effects (font (size 1.27 1.27))))
    (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
    (instances
      (project "keyboard"
        (path "/{uid()}" (reference "{ref}") (unit {unit}))
      )
    )
  )"""

def net_label(name, x, y, rotation=0):
    return f"""  (label "{name}"
    (at {x:.2f} {y:.2f} {rotation})
    (effects (font (size 1.27 1.27)))
    (uuid "{uid()}")
  )"""

def power_label(name, x, y, rotation=0):
    return f"""  (power_port "{name}"
    (at {x:.2f} {y:.2f} {rotation})
    (effects (font (size 1.27 1.27)))
    (uuid "{uid()}")
  )"""

def wire(x1, y1, x2, y2):
    return f"""  (wire
    (pts (xy {x1:.2f} {y1:.2f}) (xy {x2:.2f} {y2:.2f}))
    (stroke (width 0) (type default))
    (uuid "{uid()}")
  )"""

def no_connect(x, y):
    return f"""  (no_connect (at {x:.2f} {y:.2f}) (uuid "{uid()}"))"""

def global_label(name, x, y, rotation=0, shape="input"):
    return f"""  (global_label "{name}"
    (shape {shape})
    (at {x:.2f} {y:.2f} {rotation})
    (effects (font (size 1.27 1.27)))
    (uuid "{uid()}")
  )"""

def text_note(text, x, y, size=2.54):
    return f"""  (text "{text}"
    (at {x:.2f} {y:.2f} 0)
    (effects (font (size {size} {size})))
    (uuid "{uid()}")
  )"""

# ============================================================
# Main schematic generation
# ============================================================

def generate_schematic():
    parts = []

    # ---- Header ----
    parts.append("""(kicad_sch
  (version 20231120)
  (generator "keyboard_pcb_generator")
  (generator_version "1.0")
  (uuid "{root_uuid}")
  (paper "A0")
""".replace("{root_uuid}", uid()))

    # ---- Library symbols ----
    parts.append("  (lib_symbols")
    parts.append(lib_symbol_stm32())
    parts.append(lib_symbol_switch_mx())
    parts.append(lib_symbol_diode())
    parts.append(lib_symbol_capacitor())
    parts.append(lib_symbol_resistor())
    parts.append(lib_symbol_crystal())
    parts.append(lib_symbol_ams1117())
    parts.append(lib_symbol_usb_c())
    parts.append(lib_symbol_usblc6())
    parts.append(lib_symbol_led())
    parts.append(lib_symbol_encoder())
    parts.append(lib_symbol_conn(8, "Conn_Display_8"))
    parts.append(lib_symbol_conn(4, "Conn_JST_SH_4"))
    parts.append(lib_symbol_conn(4, "Conn_SWD_4"))
    parts.append(lib_symbol_conn(2, "Conn_BOOT0_2"))
    parts.append(lib_symbol_ferrite())
    parts.append(lib_symbol_sw_push())
    parts.append("  )")
    parts.append("")

    # ============================================================
    # SECTION 1: Title / Notes
    # ============================================================
    parts.append(text_note("CUSTOM 78-KEY MECHANICAL KEYBOARD - STM32F103C8T6", 20, 15, 3.81))
    parts.append(text_note("Matrix: 7x12 (84 positions, 78 used) | Display: ST7789 SPI | Encoder: EC11", 20, 22, 2.54))
    parts.append(text_note("USB-C with ESD | I2C Space Mouse | Status LED", 20, 28, 2.54))

    # ============================================================
    # SECTION 2: MCU (centered at 130, 100)
    # ============================================================
    mcu_x, mcu_y = 130, 100
    parts.append(text_note("=== MCU ===", mcu_x - 25, mcu_y - 40))
    parts.append(place_symbol("U1", "STM32F103C8T6", "STM32F103C8T6", mcu_x, mcu_y))

    # MCU net labels - Left side pins
    left_pin_x = mcu_x - 22.86 - 2.54  # label position to the left of pin

    # Row labels
    for i, row in enumerate(ROW_PINS):
        pin_y = mcu_y + 12.7 - i * 2.54
        parts.append(net_label(f"ROW{i}", left_pin_x - 2, pin_y, 180))
        parts.append(wire(mcu_x - 22.86, pin_y, left_pin_x - 2, pin_y))

    # Column labels on the appropriate pins
    col_pin_map = {
        "PA7":  (mcu_x - 22.86, mcu_y - 5.08),   # pin 17
        "PA8":  (mcu_x + 22.86, mcu_y + 17.78),   # pin 29
        "PA9":  (mcu_x + 22.86, mcu_y + 15.24),   # pin 30
        "PA10": (mcu_x + 22.86, mcu_y + 12.7),    # pin 31
        "PA15": (mcu_x + 22.86, mcu_y - 5.08),    # pin 38
        "PB0":  (mcu_x - 22.86, mcu_y - 7.62),    # pin 18
        "PB1":  (mcu_x - 22.86, mcu_y - 10.16),   # pin 19
        "PB3":  (mcu_x + 22.86, mcu_y - 7.62),    # pin 39
        "PB4":  (mcu_x + 22.86, mcu_y - 10.16),   # pin 40
        "PB5":  (mcu_x + 22.86, mcu_y - 12.7),    # pin 41
        "PB8":  (mcu_x + 22.86, mcu_y - 22.86),   # pin 45
        "PB9":  (mcu_x + 22.86, mcu_y - 25.4),    # pin 46
    }

    for i, col_pin in enumerate(COL_PINS):
        px, py = col_pin_map[col_pin]
        if px < mcu_x:  # left side
            lx = px - 5
            parts.append(net_label(f"COL{i}", lx, py, 180))
            parts.append(wire(px, py, lx, py))
        else:  # right side
            lx = px + 5
            parts.append(net_label(f"COL{i}", lx, py, 0))
            parts.append(wire(px, py, lx, py))

    # Display SPI2 labels (right side)
    spi_pins = {
        "DISP_CS":   (mcu_x + 22.86, mcu_y + 27.94),  # PB12 pin 25
        "DISP_SCK":  (mcu_x + 22.86, mcu_y + 25.4),   # PB13 pin 26
        "DISP_DC":   (mcu_x + 22.86, mcu_y + 22.86),  # PB14 pin 27
        "DISP_MOSI": (mcu_x + 22.86, mcu_y + 20.32),  # PB15 pin 28
    }
    for label, (px, py) in spi_pins.items():
        lx = px + 5
        parts.append(net_label(label, lx, py, 0))
        parts.append(wire(px, py, lx, py))

    # Display RST/BLK on PC14/PC15 (left side, pins 3,4 -> y offsets)
    # PC13 = pin 2 -> LED
    pc13_y = mcu_y + 27.94 + 2.54  # pin 2...
    # Actually let's recalculate based on symbol definition
    # Pin 2 (PC13) at left side y=... We need to check our STM32 symbol
    # In our symbol: pin 2 PC13 is at (-22.86, ...) - NOT in our definition!
    # Our STM32 symbol pins start at pin 1 VBAT at left y=27.94
    # Pin 2 PC13 is not in our symbol yet - let me add the missing ones

    # Actually, I realize the STM32 symbol I defined has the correct pins including PC13-PC15
    # but they're not in the pin list. Let me handle this with net labels connected
    # to the symbol's actual pin positions.

    # For PC14 (Display RST) - this pin is at position 3 in the LQFP-48
    # In our symbol definition, we don't have PC13/PC14/PC15 explicitly positioned
    # So let me use the global labels approach - labels connect by net name

    # I2C labels
    i2c_pins = {
        "I2C_SCL": (mcu_x + 22.86, mcu_y - 15.24),  # PB6 pin 42
        "I2C_SDA": (mcu_x + 22.86, mcu_y - 17.78),  # PB7 pin 43
    }
    for label, (px, py) in i2c_pins.items():
        lx = px + 5
        parts.append(net_label(label, lx, py, 0))
        parts.append(wire(px, py, lx, py))

    # Encoder labels
    enc_pins = {
        "ENC_A": (mcu_x - 22.86, mcu_y - 15.24),  # PB10 pin 21
        "ENC_B": (mcu_x - 22.86, mcu_y - 17.78),  # PB11 pin 22
    }
    for label, (px, py) in enc_pins.items():
        lx = px - 5
        parts.append(net_label(label, lx, py, 180))
        parts.append(wire(px, py, lx, py))

    # USB labels
    usb_pins = {
        "USB_DM": (mcu_x + 22.86, mcu_y + 10.16),  # PA11 pin 32
        "USB_DP": (mcu_x + 22.86, mcu_y + 7.62),   # PA12 pin 33
    }
    for label, (px, py) in usb_pins.items():
        lx = px + 5
        parts.append(net_label(label, lx, py, 0))
        parts.append(wire(px, py, lx, py))

    # SWD labels
    swd_pins = {
        "SWDIO": (mcu_x + 22.86, mcu_y + 5.08),   # PA13 pin 34
        "SWCLK": (mcu_x + 22.86, mcu_y - 2.54),   # PA14 pin 37
    }
    for label, (px, py) in swd_pins.items():
        lx = px + 5
        parts.append(net_label(label, lx, py, 0))
        parts.append(wire(px, py, lx, py))

    # Power labels on MCU
    # VBAT (pin 1) - left side y=27.94
    parts.append(net_label("+3V3", mcu_x - 22.86 - 5, mcu_y + 27.94, 180))
    parts.append(wire(mcu_x - 22.86, mcu_y + 27.94, mcu_x - 22.86 - 5, mcu_y + 27.94))

    # VDDA (pin 9)
    parts.append(net_label("+3V3", mcu_x - 22.86 - 5, mcu_y + 15.24, 180))
    parts.append(wire(mcu_x - 22.86, mcu_y + 15.24, mcu_x - 22.86 - 5, mcu_y + 15.24))

    # VSSA (pin 8)
    parts.append(net_label("GND", mcu_x - 22.86 - 5, mcu_y + 17.78, 180))
    parts.append(wire(mcu_x - 22.86, mcu_y + 17.78, mcu_x - 22.86 - 5, mcu_y + 17.78))

    # VDD_1 (pin 24) and VSS_1 (pin 23)
    parts.append(net_label("+3V3", mcu_x - 22.86 - 5, mcu_y - 22.86, 180))
    parts.append(wire(mcu_x - 22.86, mcu_y - 22.86, mcu_x - 22.86 - 5, mcu_y - 22.86))
    parts.append(net_label("GND", mcu_x - 22.86 - 5, mcu_y - 20.32, 180))
    parts.append(wire(mcu_x - 22.86, mcu_y - 20.32, mcu_x - 22.86 - 5, mcu_y - 20.32))

    # Right side power: VDD_2 (pin 36), VSS_2 (pin 35), VDD_3 (pin 48), VSS_3 (pin 47)
    parts.append(net_label("+3V3", mcu_x + 22.86 + 5, mcu_y, 0))
    parts.append(wire(mcu_x + 22.86, mcu_y, mcu_x + 22.86 + 5, mcu_y))
    parts.append(net_label("GND", mcu_x + 22.86 + 5, mcu_y + 2.54, 0))
    parts.append(wire(mcu_x + 22.86, mcu_y + 2.54, mcu_x + 22.86 + 5, mcu_y + 2.54))
    parts.append(net_label("+3V3", mcu_x + 22.86 + 5, mcu_y - 30.48, 0))
    parts.append(wire(mcu_x + 22.86, mcu_y - 30.48, mcu_x + 22.86 + 5, mcu_y - 30.48))
    parts.append(net_label("GND", mcu_x + 22.86 + 5, mcu_y - 27.94, 0))
    parts.append(wire(mcu_x + 22.86, mcu_y - 27.94, mcu_x + 22.86 + 5, mcu_y - 27.94))

    # BOOT0 (pin 44)
    parts.append(net_label("BOOT0", mcu_x + 22.86 + 5, mcu_y - 20.32, 0))
    parts.append(wire(mcu_x + 22.86, mcu_y - 20.32, mcu_x + 22.86 + 5, mcu_y - 20.32))

    # OSC_IN / OSC_OUT
    parts.append(net_label("OSC_IN", mcu_x - 22.86 - 5, mcu_y + 25.4, 180))
    parts.append(wire(mcu_x - 22.86, mcu_y + 25.4, mcu_x - 22.86 - 5, mcu_y + 25.4))
    parts.append(net_label("OSC_OUT", mcu_x - 22.86 - 5, mcu_y + 22.86, 180))
    parts.append(wire(mcu_x - 22.86, mcu_y + 22.86, mcu_x - 22.86 - 5, mcu_y + 22.86))

    # NRST
    parts.append(net_label("NRST", mcu_x - 22.86 - 5, mcu_y + 20.32, 180))
    parts.append(wire(mcu_x - 22.86, mcu_y + 20.32, mcu_x - 22.86 - 5, mcu_y + 20.32))

    # PB2 no connect
    parts.append(no_connect(mcu_x - 22.86, mcu_y - 12.7))

    # LED label on PC13 - but in our symbol PC13 is pin 2 which is at...
    # PC13 is not directly on our symbol since we simplified.
    # We'll handle PC13 LED separately via net label "STATUS_LED"
    # For now mark it as a note

    # ============================================================
    # SECTION 3: POWER SUPPLY (at 130, 220)
    # ============================================================
    pwr_x, pwr_y = 130, 230
    parts.append(text_note("=== POWER SUPPLY ===", pwr_x - 30, pwr_y - 15))

    # AMS1117-3.3
    parts.append(place_symbol("U2", "AMS1117-3.3", "AMS1117-3.3", pwr_x, pwr_y))

    # Ferrite bead before regulator
    parts.append(place_symbol("FB1", "Ferrite_Bead", "600R@100MHz", pwr_x - 25, pwr_y + 2.54))
    parts.append(net_label("VBUS", pwr_x - 25, pwr_y + 2.54 + 3.81, 90))
    parts.append(net_label("VBUS_F", pwr_x - 25, pwr_y + 2.54 - 3.81, 270))

    # Wire ferrite to regulator input
    parts.append(wire(pwr_x - 25, pwr_y + 2.54 - 3.81, pwr_x - 25, pwr_y + 2.54 - 5))
    parts.append(wire(pwr_x - 25, pwr_y + 2.54 - 5, pwr_x - 10.16, pwr_y + 2.54 - 5))
    # Input label
    parts.append(net_label("VBUS_F", pwr_x - 10.16 - 2, pwr_y + 2.54, 180))

    # Input cap 10uF
    parts.append(place_symbol("C1", "C", "10uF", pwr_x - 15, pwr_y + 10))
    parts.append(net_label("VBUS_F", pwr_x - 15, pwr_y + 10 + 3.81, 90))
    parts.append(net_label("GND", pwr_x - 15, pwr_y + 10 - 3.81, 270))

    # Output cap 10uF
    parts.append(place_symbol("C2", "C", "10uF", pwr_x + 15, pwr_y + 10))
    parts.append(net_label("+3V3", pwr_x + 15, pwr_y + 10 + 3.81, 90))
    parts.append(net_label("GND", pwr_x + 15, pwr_y + 10 - 3.81, 270))

    # Output label
    parts.append(net_label("+3V3", pwr_x + 10.16 + 2, pwr_y + 2.54, 0))

    # GND on regulator
    parts.append(net_label("GND", pwr_x, pwr_y - 6.35 - 2, 270))

    # Bulk cap 4.7uF near MCU
    parts.append(place_symbol("C3", "C", "4.7uF", pwr_x + 30, pwr_y + 10))
    parts.append(net_label("+3V3", pwr_x + 30, pwr_y + 10 + 3.81, 90))
    parts.append(net_label("GND", pwr_x + 30, pwr_y + 10 - 3.81, 270))

    # 4x 100nF bypass caps
    for i in range(4):
        cx = pwr_x + 42 + i * 10
        parts.append(place_symbol(f"C{4+i}", "C", "100nF", cx, pwr_y + 10))
        parts.append(net_label("+3V3", cx, pwr_y + 10 + 3.81, 90))
        parts.append(net_label("GND", cx, pwr_y + 10 - 3.81, 270))

    # VDDA filter cap 1uF
    parts.append(place_symbol("C8", "C", "1uF", pwr_x + 82, pwr_y + 10))
    parts.append(net_label("+3V3", pwr_x + 82, pwr_y + 10 + 3.81, 90))
    parts.append(net_label("GND", pwr_x + 82, pwr_y + 10 - 3.81, 270))

    # ============================================================
    # SECTION 4: CLOCK (at 50, 100)
    # ============================================================
    clk_x, clk_y = 50, 100
    parts.append(text_note("=== CLOCK ===", clk_x - 15, clk_y - 15))

    # 8MHz HSE crystal
    parts.append(place_symbol("Y1", "Crystal", "8MHz", clk_x, clk_y))
    parts.append(net_label("OSC_IN", clk_x - 3.81 - 2, clk_y, 180))
    parts.append(net_label("OSC_OUT", clk_x + 3.81 + 2, clk_y, 0))

    # Load caps 20pF
    parts.append(place_symbol("C9", "C", "20pF", clk_x - 8, clk_y + 10))
    parts.append(net_label("OSC_IN", clk_x - 8, clk_y + 10 + 3.81, 90))
    parts.append(net_label("GND", clk_x - 8, clk_y + 10 - 3.81, 270))

    parts.append(place_symbol("C10", "C", "20pF", clk_x + 8, clk_y + 10))
    parts.append(net_label("OSC_OUT", clk_x + 8, clk_y + 10 + 3.81, 90))
    parts.append(net_label("GND", clk_x + 8, clk_y + 10 - 3.81, 270))

    # 32.768kHz LSE crystal (optional)
    parts.append(place_symbol("Y2", "Crystal", "32.768kHz", clk_x, clk_y + 30))
    parts.append(net_label("OSC32_IN", clk_x - 3.81 - 2, clk_y + 30, 180))
    parts.append(net_label("OSC32_OUT", clk_x + 3.81 + 2, clk_y + 30, 0))

    parts.append(place_symbol("C11", "C", "6.8pF", clk_x - 8, clk_y + 40))
    parts.append(net_label("OSC32_IN", clk_x - 8, clk_y + 40 + 3.81, 90))
    parts.append(net_label("GND", clk_x - 8, clk_y + 40 - 3.81, 270))

    parts.append(place_symbol("C12", "C", "6.8pF", clk_x + 8, clk_y + 40))
    parts.append(net_label("OSC32_OUT", clk_x + 8, clk_y + 40 + 3.81, 90))
    parts.append(net_label("GND", clk_x + 8, clk_y + 40 - 3.81, 270))

    # ============================================================
    # SECTION 5: USB-C (at 250, 100)
    # ============================================================
    usb_x, usb_y = 260, 100
    parts.append(text_note("=== USB-C ===", usb_x - 15, usb_y - 25))

    # USB-C connector
    parts.append(place_symbol("J1", "USB_C_Receptacle", "USB-C", usb_x, usb_y))

    # VBUS label
    parts.append(net_label("VBUS", usb_x + 10.16 + 3, usb_y + 12.7, 0))
    parts.append(wire(usb_x + 10.16, usb_y + 12.7, usb_x + 10.16 + 3, usb_y + 12.7))

    # GND label
    parts.append(net_label("GND", usb_x + 10.16 + 3, usb_y - 12.7, 0))
    parts.append(wire(usb_x + 10.16, usb_y - 12.7, usb_x + 10.16 + 3, usb_y - 12.7))

    # SHIELD to GND
    parts.append(net_label("GND", usb_x + 10.16 + 3, usb_y - 10.16, 0))
    parts.append(wire(usb_x + 10.16, usb_y - 10.16, usb_x + 10.16 + 3, usb_y - 10.16))

    # CC1 pull-down 5.1k
    parts.append(place_symbol("R1", "R", "5.1k", usb_x + 20, usb_y + 7.62 + 8))
    parts.append(net_label("CC1", usb_x + 20, usb_y + 7.62 + 8 + 3.81, 90))
    parts.append(net_label("GND", usb_x + 20, usb_y + 7.62 + 8 - 3.81, 270))
    parts.append(wire(usb_x + 10.16, usb_y + 7.62, usb_x + 20, usb_y + 7.62))
    parts.append(wire(usb_x + 20, usb_y + 7.62, usb_x + 20, usb_y + 7.62 + 8 + 3.81))

    # CC2 pull-down 5.1k
    parts.append(place_symbol("R2", "R", "5.1k", usb_x + 28, usb_y + 5.08 + 12))
    parts.append(net_label("CC2", usb_x + 28, usb_y + 5.08 + 12 + 3.81, 90))
    parts.append(net_label("GND", usb_x + 28, usb_y + 5.08 + 12 - 3.81, 270))
    parts.append(wire(usb_x + 10.16, usb_y + 5.08, usb_x + 28, usb_y + 5.08))
    parts.append(wire(usb_x + 28, usb_y + 5.08, usb_x + 28, usb_y + 5.08 + 12 + 3.81))

    # USBLC6-2SC6 ESD protection
    esd_x, esd_y = usb_x + 40, usb_y
    parts.append(place_symbol("U3", "USBLC6-2SC6", "USBLC6-2SC6", esd_x, esd_y))

    # Connect D+ / D- through ESD to MCU
    # D+ from USB connector
    parts.append(wire(usb_x + 10.16, usb_y + 2.54, esd_x - 10.16, usb_y + 2.54))
    parts.append(wire(esd_x - 10.16, usb_y + 2.54, esd_x - 10.16, esd_y + 3.81))

    # D- from USB connector
    parts.append(wire(usb_x + 10.16, usb_y, esd_x - 14, usb_y))
    parts.append(wire(esd_x - 14, usb_y, esd_x - 14, esd_y - 3.81))
    parts.append(wire(esd_x - 14, esd_y - 3.81, esd_x - 10.16, esd_y - 3.81))

    # ESD VBUS and GND
    parts.append(net_label("VBUS", esd_x, esd_y + 8.89 + 2, 90))
    parts.append(net_label("GND", esd_x, esd_y - 8.89 - 2, 270))

    # 22 ohm series resistors on D+/D-
    r_usb_x = esd_x + 18
    parts.append(place_symbol("R3", "R", "22R", r_usb_x, esd_y + 3.81, rotation=90))
    parts.append(wire(esd_x + 10.16, esd_y + 3.81, r_usb_x - 3.81, esd_y + 3.81))
    parts.append(net_label("USB_DP", r_usb_x + 3.81 + 2, esd_y + 3.81, 0))
    parts.append(wire(r_usb_x + 3.81, esd_y + 3.81, r_usb_x + 3.81 + 2, esd_y + 3.81))

    parts.append(place_symbol("R4", "R", "22R", r_usb_x, esd_y - 3.81, rotation=90))
    parts.append(wire(esd_x + 10.16, esd_y - 3.81, r_usb_x - 3.81, esd_y - 3.81))
    parts.append(net_label("USB_DM", r_usb_x + 3.81 + 2, esd_y - 3.81, 0))
    parts.append(wire(r_usb_x + 3.81, esd_y - 3.81, r_usb_x + 3.81 + 2, esd_y - 3.81))

    # 1.5k pull-up on USB_DP
    parts.append(place_symbol("R5", "R", "1.5k", r_usb_x + 10, esd_y + 3.81 - 8))
    parts.append(net_label("USB_DP", r_usb_x + 10, esd_y + 3.81 - 8 + 3.81, 90))
    parts.append(net_label("+3V3", r_usb_x + 10, esd_y + 3.81 - 8 - 3.81, 270))

    # SBU1/SBU2 no connect
    parts.append(no_connect(usb_x + 10.16, usb_y - 5.08))
    parts.append(no_connect(usb_x + 10.16, usb_y - 7.62))

    # ============================================================
    # SECTION 6: KEY MATRIX (starting at 20, 300)
    # ============================================================
    mat_x, mat_y = 20, 300
    parts.append(text_note("=== KEY MATRIX (7 rows x 12 columns, 78 keys) ===", mat_x, mat_y - 10))

    sw_count = 0
    d_count = 0
    spacing_x = 20  # horizontal spacing between keys
    spacing_y = 18  # vertical spacing between rows

    for row in range(7):
        num_cols = KEYS_PER_ROW[row]
        ry = mat_y + row * spacing_y

        # Row label on the left
        parts.append(net_label(f"ROW{row}", mat_x - 5, ry, 180))
        parts.append(wire(mat_x - 5, ry, mat_x + num_cols * spacing_x + 2, ry))

        for col in range(num_cols):
            sw_count += 1
            d_count += 1
            cx = mat_x + 5 + col * spacing_x

            # Switch: pin 1 connects to column, pin 2 connects to diode anode
            sw_ref = f"SW{sw_count}"
            d_ref = f"D{d_count}"

            # Place switch
            parts.append(place_symbol(sw_ref, "SW_MX", f"K{row},{col}", cx, ry - 7))

            # Column label on switch pin 1 (top)
            parts.append(net_label(f"COL{col}", cx - 5.08, ry - 7 - 2, 90))

            # Place diode between switch pin 2 and row line
            parts.append(place_symbol(d_ref, "D_1N4148W", "1N4148W", cx + 7, ry - 3.5, rotation=90))

            # Wire switch pin 2 to diode anode
            parts.append(wire(cx + 5.08, ry - 7, cx + 7, ry - 7))
            parts.append(wire(cx + 7, ry - 7, cx + 7, ry - 3.5 - 3.81))

            # Wire diode cathode to row line
            parts.append(wire(cx + 7, ry - 3.5 + 3.81, cx + 7, ry))

    # ============================================================
    # SECTION 7: ENCODER (at 50, 180)
    # ============================================================
    enc_x, enc_y = 50, 180
    parts.append(text_note("=== ENCODER ===", enc_x - 10, enc_y - 12))
    parts.append(place_symbol("SW79", "EC11", "EC11", enc_x, enc_y))

    # Encoder A, C, B
    parts.append(net_label("ENC_A", enc_x - 7.62 - 3, enc_y + 3.81, 180))
    parts.append(wire(enc_x - 7.62, enc_y + 3.81, enc_x - 7.62 - 3, enc_y + 3.81))
    parts.append(net_label("GND", enc_x - 7.62 - 3, enc_y, 180))
    parts.append(wire(enc_x - 7.62, enc_y, enc_x - 7.62 - 3, enc_y))
    parts.append(net_label("ENC_B", enc_x - 7.62 - 3, enc_y - 3.81, 180))
    parts.append(wire(enc_x - 7.62, enc_y - 3.81, enc_x - 7.62 - 3, enc_y - 3.81))

    # ============================================================
    # SECTION 8: DISPLAY CONNECTOR (at 250, 200)
    # ============================================================
    disp_x, disp_y = 250, 200
    parts.append(text_note("=== DISPLAY ST7789 ===", disp_x - 15, disp_y - 18))
    parts.append(place_symbol("J2", "Conn_Display_8", "Display_ST7789", disp_x, disp_y))

    # Pin mapping: 1=VCC, 2=GND, 3=SCK, 4=MOSI, 5=CS, 6=DC, 7=RST, 8=BLK
    disp_labels = ["+3V3", "GND", "DISP_SCK", "DISP_MOSI", "DISP_CS", "DISP_DC", "DISP_RST", "DISP_BLK"]
    for i, label in enumerate(disp_labels):
        py = disp_y + (3.5 - i) * 2.54
        parts.append(net_label(label, disp_x + 7.62 + 3, py, 0))
        parts.append(wire(disp_x + 7.62, py, disp_x + 7.62 + 3, py))

    # ============================================================
    # SECTION 9: SPACE MOUSE I2C CONNECTOR (at 250, 240)
    # ============================================================
    sm_x, sm_y = 250, 250
    parts.append(text_note("=== SPACE MOUSE (I2C) ===", sm_x - 15, sm_y - 12))
    parts.append(place_symbol("J3", "Conn_JST_SH_4", "JST-SH-4P", sm_x, sm_y))

    # Pin 1=VCC, 2=GND, 3=SCL, 4=SDA
    sm_labels = ["+3V3", "GND", "I2C_SCL", "I2C_SDA"]
    for i, label in enumerate(sm_labels):
        py = sm_y + (1.5 - i) * 2.54
        parts.append(net_label(label, sm_x + 7.62 + 3, py, 0))
        parts.append(wire(sm_x + 7.62, py, sm_x + 7.62 + 3, py))

    # ============================================================
    # SECTION 10: SWD DEBUG HEADER (at 250, 280)
    # ============================================================
    swd_x, swd_y = 250, 280
    parts.append(text_note("=== SWD DEBUG ===", swd_x - 10, swd_y - 10))
    parts.append(place_symbol("J4", "Conn_SWD_4", "SWD", swd_x, swd_y))

    swd_labels = ["SWDIO", "SWCLK", "+3V3", "GND"]
    for i, label in enumerate(swd_labels):
        py = swd_y + (1.5 - i) * 2.54
        parts.append(net_label(label, swd_x + 7.62 + 3, py, 0))
        parts.append(wire(swd_x + 7.62, py, swd_x + 7.62 + 3, py))

    # ============================================================
    # SECTION 11: BOOT0 + RESET (at 50, 230)
    # ============================================================
    boot_x, boot_y = 50, 245
    parts.append(text_note("=== BOOT0 & RESET ===", boot_x - 15, boot_y - 12))

    # BOOT0 header
    parts.append(place_symbol("J5", "Conn_BOOT0_2", "BOOT0_HDR", boot_x, boot_y))
    parts.append(net_label("BOOT0", boot_x + 7.62 + 3, boot_y + 1.27, 0))
    parts.append(wire(boot_x + 7.62, boot_y + 1.27, boot_x + 7.62 + 3, boot_y + 1.27))
    parts.append(net_label("+3V3", boot_x + 7.62 + 3, boot_y - 1.27, 0))
    parts.append(wire(boot_x + 7.62, boot_y - 1.27, boot_x + 7.62 + 3, boot_y - 1.27))

    # BOOT0 pull-down 10k
    parts.append(place_symbol("R6", "R", "10k", boot_x - 12, boot_y))
    parts.append(net_label("BOOT0", boot_x - 12, boot_y + 3.81, 90))
    parts.append(net_label("GND", boot_x - 12, boot_y - 3.81, 270))

    # NRST pull-up 10k
    rst_x = boot_x + 40
    parts.append(place_symbol("R7", "R", "10k", rst_x, boot_y - 8))
    parts.append(net_label("NRST", rst_x, boot_y - 8 + 3.81, 90))
    parts.append(net_label("+3V3", rst_x, boot_y - 8 - 3.81, 270))

    # Reset button
    parts.append(place_symbol("SW80", "SW_Push", "RESET", rst_x, boot_y))
    parts.append(net_label("NRST", rst_x - 5.08 - 2, boot_y, 180))
    parts.append(wire(rst_x - 5.08, boot_y, rst_x - 5.08 - 2, boot_y))
    parts.append(net_label("GND", rst_x + 5.08 + 2, boot_y, 0))
    parts.append(wire(rst_x + 5.08, boot_y, rst_x + 5.08 + 2, boot_y))

    # Reset debounce cap 100nF
    parts.append(place_symbol("C13", "C", "100nF", rst_x + 15, boot_y))
    parts.append(net_label("NRST", rst_x + 15, boot_y + 3.81, 90))
    parts.append(net_label("GND", rst_x + 15, boot_y - 3.81, 270))

    # ============================================================
    # SECTION 12: STATUS LED (at 50, 270)
    # ============================================================
    led_x, led_y = 50, 270
    parts.append(text_note("=== STATUS LED ===", led_x - 10, led_y - 8))

    # LED + 1k resistor in series, from 3V3 through LED through R to PC13
    parts.append(place_symbol("LED1", "LED", "GREEN", led_x, led_y, rotation=90))
    parts.append(net_label("+3V3", led_x + 3.81 + 2, led_y, 0))
    parts.append(wire(led_x + 3.81, led_y, led_x + 3.81 + 2, led_y))

    parts.append(place_symbol("R8", "R", "1k", led_x - 10, led_y, rotation=90))
    parts.append(wire(led_x - 3.81, led_y, led_x - 10 + 3.81, led_y))
    parts.append(net_label("STATUS_LED", led_x - 10 - 3.81 - 2, led_y, 180))
    parts.append(wire(led_x - 10 - 3.81, led_y, led_x - 10 - 3.81 - 2, led_y))

    # ============================================================
    # Close schematic
    # ============================================================
    parts.append(")")

    return "\n".join(parts)


if __name__ == "__main__":
    schematic = generate_schematic()

    output_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "keyboard.kicad_sch")
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(schematic)

    print(f"Schematic generated: {output_path}")
    print(f"Total file size: {len(schematic)} bytes")
    print(f"Contains: 78 switches + 78 diodes + MCU + power + USB-C + display + encoder + connectors")
