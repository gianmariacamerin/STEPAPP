# STM32F103C8T6 Pinout Reference - 78-Key Keyboard PCB

**Package:** LQFP-48
**Core:** ARM Cortex-M3 @ 72MHz
**Flash:** 64KB | **RAM:** 20KB

---

## Functional Pin Allocation Summary

### Key Matrix (7 rows x 12 columns = 84 positions, 78 used)

| Function | Pin | GPIO |
|----------|-----|------|
| ROW0 | 10 | PA0 |
| ROW1 | 11 | PA1 |
| ROW2 | 12 | PA2 |
| ROW3 | 13 | PA3 |
| ROW4 | 14 | PA4 |
| ROW5 | 15 | PA5 |
| ROW6 | 16 | PA6 |
| COL0 | 17 | PA7 |
| COL1 | 29 | PA8 |
| COL2 | 30 | PA9 |
| COL3 | 31 | PA10 |
| COL4 | 38 | PA15 |
| COL5 | 18 | PB0 |
| COL6 | 19 | PB1 |
| COL7 | 39 | PB3 |
| COL8 | 40 | PB4 |
| COL9 | 41 | PB5 |
| COL10 | 21 | PB8 |
| COL11 | 22 | PB9 |

> **Note:** PA15, PB3, and PB4 are JTAG pins by default. The JTAG interface must be disabled via AFIO remap (SWJ_CFG = 010 in AFIO_MAPR) to use these as GPIO. SWD remains functional after this remap.

### Display (SPI2)

| Function | Pin | GPIO | SPI2 Function |
|----------|-----|------|---------------|
| SCK | 26 | PB13 | SPI2_SCK |
| MOSI | 28 | PB15 | SPI2_MOSI |
| CS | 25 | PB12 | GPIO output (manual chip select) |
| DC | 27 | PB14 | GPIO output (data/command select) |
| RST | 3 | PC14 | GPIO output (display reset) |
| BLK | 4 | PC15 | GPIO output (backlight control) |

> **Note:** PC14 and PC15 are shared with the LSE oscillator (OSC32_IN/OSC32_OUT). If using the 32.768kHz RTC crystal, these pins cannot be used for the display. Choose one: RTC crystal OR display RST/BLK on PC14/PC15. Alternative: wire display RST to 3V3 via RC and control BLK from a different pin or tie it high.

### I2C1 (Space Mouse JST-SH Connector)

| Function | Pin | GPIO | I2C1 Function |
|----------|-----|------|---------------|
| SCL | 42 | PB6 | I2C1_SCL |
| SDA | 43 | PB7 | I2C1_SDA |

JST-SH 4-pin connector pinout: VCC (3.3V), GND, SCL (PB6), SDA (PB7).
External pull-ups (4.7k to 3.3V) may be needed if not present on the space mouse module.

### Rotary Encoder

| Function | Pin | GPIO |
|----------|-----|------|
| Encoder A | 21 | PB10 |
| Encoder B | 22 | PB11 |

> Encoder push-button (if present) can be wired into the key matrix as an additional key position, or connected to a spare GPIO if one becomes available.

**Correction:** PB10 = pin 21, PB11 = pin 22 on LQFP-48. However, PB8 and PB9 are assigned to COL10/COL11 above. Let me verify:

| GPIO | LQFP-48 Pin |
|------|-------------|
| PB8 | 45 |
| PB9 | 46 |
| PB10 | 21 |
| PB11 | 22 |

Updated encoder table:

| Function | Pin | GPIO |
|----------|-----|------|
| Encoder A | 21 | PB10 |
| Encoder B | 22 | PB11 |

And corrected COL10/COL11:

| Function | Pin | GPIO |
|----------|-----|------|
| COL10 | 45 | PB8 |
| COL11 | 46 | PB9 |

### USB

| Function | Pin | GPIO |
|----------|-----|------|
| USB D- | 32 | PA11 (USB_DM) |
| USB D+ | 33 | PA12 (USB_DP) |

USB-C CC1 and CC2 lines connect to 5.1k pull-down resistors (not MCU pins).
VBUS connects through ferrite bead to AMS1117-3.3 input.

### SWD Debug

| Function | Pin | GPIO |
|----------|-----|------|
| SWDIO | 34 | PA13 |
| SWCLK | 37 | PA14 |

4-pin header: SWDIO, SWCLK, GND, 3V3.

### Status LED

| Function | Pin | GPIO |
|----------|-----|------|
| LED (active low) | 2 | PC13 |

PC13 sources limited current (~3mA max on PC13). The 1k resistor limits current to ~1.5mA which is safe. LED anode to 3.3V, cathode through resistor to PC13.

### Boot and Reset

| Function | Pin | Details |
|----------|-----|---------|
| BOOT0 | 44 | 10k pull-down to GND (default: boot from Flash). 2-pin header to select high for bootloader mode. |
| NRST | 7 | 100nF cap to GND for debounce. Tactile reset button pulls NRST low. |

---

## Complete Pin Map (LQFP-48)

| Pin | Name | Allocation | Direction/Mode |
|-----|------|------------|----------------|
| 1 | VBAT | Power: 3.3V (battery backup or tied to VDD) | Power |
| 2 | PC13 | Status LED (active low) | GPIO Output |
| 3 | PC14 | Display RST (or OSC32_IN if RTC crystal used) | GPIO Output |
| 4 | PC15 | Display BLK (or OSC32_OUT if RTC crystal used) | GPIO Output |
| 5 | OSC_IN | 8MHz HSE Crystal | Oscillator |
| 6 | OSC_OUT | 8MHz HSE Crystal | Oscillator |
| 7 | NRST | Reset button + 100nF debounce cap | Reset |
| 8 | VSSA | Power: GND (analog ground) | Power |
| 9 | VDDA | Power: 3.3V + 1uF filter cap (analog supply) | Power |
| 10 | PA0 | ROW0 (key matrix) | GPIO Output |
| 11 | PA1 | ROW1 (key matrix) | GPIO Output |
| 12 | PA2 | ROW2 (key matrix) | GPIO Output |
| 13 | PA3 | ROW3 (key matrix) | GPIO Output |
| 14 | PA4 | ROW4 (key matrix) | GPIO Output |
| 15 | PA5 | ROW5 (key matrix) | GPIO Output |
| 16 | PA6 | ROW6 (key matrix) | GPIO Output |
| 17 | PA7 | COL0 (key matrix) | GPIO Input Pull-up |
| 18 | PB0 | COL5 (key matrix) | GPIO Input Pull-up |
| 19 | PB1 | COL6 (key matrix) | GPIO Input Pull-up |
| 20 | PB2/BOOT1 | Unused (BOOT1, internally pulled down) | N/C |
| 21 | PB10 | Encoder A | GPIO Input (with timer or interrupt) |
| 22 | PB11 | Encoder B | GPIO Input (with timer or interrupt) |
| 23 | VSS | Power: GND | Power |
| 24 | VDD | Power: 3.3V + 100nF bypass cap | Power |
| 25 | PB12 | Display CS (SPI2) | GPIO Output |
| 26 | PB13 | Display SCK (SPI2_SCK) | AF Push-pull |
| 27 | PB14 | Display DC | GPIO Output |
| 28 | PB15 | Display MOSI (SPI2_MOSI) | AF Push-pull |
| 29 | PA8 | COL1 (key matrix) | GPIO Input Pull-up |
| 30 | PA9 | COL2 (key matrix) | GPIO Input Pull-up |
| 31 | PA10 | COL3 (key matrix) | GPIO Input Pull-up |
| 32 | PA11 | USB D- (USB_DM) | AF (USB) |
| 33 | PA12 | USB D+ (USB_DP) | AF (USB) |
| 34 | PA13 | SWDIO (SWD debug) | AF (SWD) |
| 35 | VSS | Power: GND | Power |
| 36 | VDD | Power: 3.3V + 100nF bypass cap | Power |
| 37 | PA14 | SWCLK (SWD debug) | AF (SWD) |
| 38 | PA15 | COL4 (key matrix) -- JTAG remap required | GPIO Input Pull-up |
| 39 | PB3 | COL7 (key matrix) -- JTAG remap required | GPIO Input Pull-up |
| 40 | PB4 | COL8 (key matrix) -- JTAG remap required | GPIO Input Pull-up |
| 41 | PB5 | COL9 (key matrix) | GPIO Input Pull-up |
| 42 | PB6 | I2C1_SCL (Space Mouse) | AF Open-drain |
| 43 | PB7 | I2C1_SDA (Space Mouse) | AF Open-drain |
| 44 | BOOT0 | Boot select: 10k pull-down + 2-pin header | Config |
| 45 | PB8 | COL10 (key matrix) | GPIO Input Pull-up |
| 46 | PB9 | COL11 (key matrix) | GPIO Input Pull-up |
| 47 | VSS | Power: GND | Power |
| 48 | VDD | Power: 3.3V + 100nF bypass cap | Power |

---

## GPIO Usage Summary

| GPIO | Pin | Function | Remap Needed |
|------|-----|----------|--------------|
| PA0 | 10 | ROW0 | No |
| PA1 | 11 | ROW1 | No |
| PA2 | 12 | ROW2 | No |
| PA3 | 13 | ROW3 | No |
| PA4 | 14 | ROW4 | No |
| PA5 | 15 | ROW5 | No |
| PA6 | 16 | ROW6 | No |
| PA7 | 17 | COL0 | No |
| PA8 | 29 | COL1 | No |
| PA9 | 30 | COL2 | No |
| PA10 | 31 | COL3 | No |
| PA11 | 32 | USB D- | No |
| PA12 | 33 | USB D+ | No |
| PA13 | 34 | SWDIO | No (default SWD) |
| PA14 | 37 | SWCLK | No (default SWD) |
| PA15 | 38 | COL4 | Yes (JTAG disable) |
| PB0 | 18 | COL5 | No |
| PB1 | 19 | COL6 | No |
| PB2 | 20 | Unused (BOOT1) | N/A |
| PB3 | 39 | COL7 | Yes (JTAG disable) |
| PB4 | 40 | COL8 | Yes (JTAG disable) |
| PB5 | 41 | COL9 | No |
| PB6 | 42 | I2C1_SCL | No |
| PB7 | 43 | I2C1_SDA | No |
| PB8 | 45 | COL10 | No |
| PB9 | 46 | COL11 | No |
| PB10 | 21 | Encoder A | No |
| PB11 | 22 | Encoder B | No |
| PB12 | 25 | Display CS | No |
| PB13 | 26 | Display SCK | No |
| PB14 | 27 | Display DC | No |
| PB15 | 28 | Display MOSI | No |
| PC13 | 2 | Status LED | No |
| PC14 | 3 | Display RST | No (conflicts with LSE) |
| PC15 | 4 | Display BLK | No (conflicts with LSE) |

**Total GPIOs used:** 33 out of 33 available (PB2/BOOT1 excluded)
**Unused:** PB2 only (reserved as BOOT1)

---

## Key Matrix Wiring

### Scanning Method

The matrix uses a **column-to-row** scanning scheme:

1. **Rows (PA0-PA6)** are configured as **outputs**, active low
2. **Columns (PA7, PA8-PA10, PA15, PB0-PB1, PB3-PB5, PB8-PB9)** are configured as **inputs with internal pull-ups**
3. One row is driven low at a time while all others are held high
4. Column inputs are read -- a low reading indicates a pressed key at that row/column intersection

### Diode Orientation

Each key position has a **1N4148W diode** to prevent ghosting:

```
        COL (input, pull-up)
          |
    [Switch] --- |>|--- ROW (output, driven low)
                Anode    Cathode
```

- **Anode** connects to the switch/column side
- **Cathode** connects to the row line
- When the row is driven low and the switch is pressed, current flows through the diode, pulling the column low
- The diode blocks reverse current paths that would cause ghost key readings

### Matrix Layout (7x12)

```
         COL0  COL1  COL2  COL3  COL4  COL5  COL6  COL7  COL8  COL9  COL10 COL11
         PA7   PA8   PA9   PA10  PA15  PB0   PB1   PB3   PB4   PB5   PB8   PB9
ROW0 PA0  [K00] [K01] [K02] [K03] [K04] [K05] [K06] [K07] [K08] [K09] [K0A] [K0B]
ROW1 PA1  [K10] [K11] [K12] [K13] [K14] [K15] [K16] [K17] [K18] [K19] [K1A] [K1B]
ROW2 PA2  [K20] [K21] [K22] [K23] [K24] [K25] [K26] [K27] [K28] [K29] [K2A] [K2B]
ROW3 PA3  [K30] [K31] [K32] [K33] [K34] [K35] [K36] [K37] [K38] [K39] [K3A] [K3B]
ROW4 PA4  [K40] [K41] [K42] [K43] [K44] [K45] [K46] [K47] [K48] [K49] [K4A] [K4B]
ROW5 PA5  [K50] [K51] [K52] [K53] [K54] [K55] [K56] [K57] [K58] [K59] [K5A] [K5B]
ROW6 PA6  [K60] [K61] [K62] [K63] [K64] [K65] [    ] [    ] [    ] [    ] [    ] [    ]
```

- **84 total positions** in the 7x12 matrix
- **78 positions used** for keys
- **6 positions empty** in ROW6 (COL6-COL11) -- these can be left unconnected or reserved for future use
- The encoder push-button could occupy one of the empty ROW6 positions

### Firmware Scan Pseudocode

```
for each row in [PA0..PA6]:
    set row LOW (output)
    set all other rows HIGH
    short delay (~5us for signal settling)
    for each col in [PA7, PA8..PA10, PA15, PB0..PB1, PB3..PB5, PB8..PB9]:
        if col reads LOW:
            key[row][col] = PRESSED
        else:
            key[row][col] = RELEASED
    set row HIGH
```

Typical full scan time: ~100us (suitable for 1kHz polling or higher).

---

## JTAG Remap Note

Three column GPIOs (PA15, PB3, PB4) are assigned to JTAG by default. To use them as general-purpose I/O:

```c
// In STM32 HAL initialization
__HAL_RCC_AFIO_CLK_ENABLE();
__HAL_AFIO_REMAP_SWJ_NOJTAG();  // Disable JTAG, keep SWD on PA13/PA14
```

This sets SWJ_CFG = 010 in AFIO_MAPR, releasing PA15, PB3, and PB4 while keeping SWD debug functional on PA13 (SWDIO) and PA14 (SWCLK).

---

## PC14/PC15 Conflict Note

PC14 and PC15 serve dual roles:
- **Default:** OSC32_IN and OSC32_OUT for the optional 32.768kHz LSE crystal (RTC)
- **This design:** Display RST and BLK control

**If RTC is needed**, the 32.768kHz crystal must be installed and PC14/PC15 cannot be used for the display. In that case:
- Wire display RST to 3.3V through a 10k resistor (always-on reset, power-on reset via RC delay)
- Wire display BLK to 3.3V directly (always-on backlight) or use a transistor controlled by a spare pin

**If RTC is not needed** (recommended for keyboard use), omit the 32.768kHz crystal and its load caps, and use PC14/PC15 freely for the display.
