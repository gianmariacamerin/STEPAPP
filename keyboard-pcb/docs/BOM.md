# Bill of Materials - 78-Key Mechanical Keyboard PCB

**Project:** Custom 78-key mechanical keyboard with display, rotary encoder, and space mouse I2C port
**MCU:** STM32F103C8T6 (LQFP-48)
**Matrix:** 7 rows x 12 columns (78 keys used out of 84 positions)

---

## MCU

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 1 | Microcontroller | STM32F103C8T6 | LQFP-48 | 1 | ARM Cortex-M3, 72MHz, 64KB Flash, 20KB RAM | $2.50 |

## Power

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 2 | LDO Voltage Regulator | AMS1117-3.3 | SOT-223 | 1 | 3.3V output, 5V USB input | $0.15 |
| 3 | Regulator Input Cap | 10uF MLCC | 0805 | 1 | Input decoupling for AMS1117 | $0.05 |
| 4 | Regulator Output Cap | 10uF MLCC | 0805 | 1 | Output stabilization for AMS1117 | $0.05 |
| 5 | Bulk Decoupling Cap | 4.7uF MLCC | 0805 | 1 | Bulk bypass near MCU | $0.03 |
| 6 | VDD Bypass Cap | 100nF MLCC | 0402 | 4 | One per VDD pin (pins 24, 36, 48, 9) | $0.04 |
| 7 | VDDA Filter Cap | 1uF MLCC | 0402 | 1 | Analog supply filtering on VDDA (pin 9) | $0.02 |
| 8 | Ferrite Bead | 600 Ohm @ 100MHz | 0805 | 1 | USB VBUS power filtering before regulator | $0.05 |

## USB

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 9 | USB-C Connector | TYPE-C-31-M-12 (or equiv.) | 16-pin mid-mount | 1 | USB 2.0, common LCSC part | $0.35 |
| 10 | USB ESD Protection | USBLC6-2SC6 | SOT-23-6 | 1 | Bidirectional ESD clamp on D+/D- | $0.25 |
| 11 | USB CC Resistor | 5.1k Ohm | 0402 | 2 | CC1 and CC2 pull-down for USB-C host detection | $0.02 |
| 12 | USB DP Pull-up Resistor | 1.5k Ohm | 0402 | 1 | D+ pull-up for USB full-speed device identification | $0.01 |
| 13 | USB Data Series Resistor | 22 Ohm | 0402 | 2 | Series resistors on D+/D- lines (recommended for STM32) | $0.02 |

## Clocks

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 14 | HSE Crystal | 8MHz | HC49/SMD or 3225 | 1 | High-speed external clock for STM32 PLL (8MHz x9 = 72MHz) | $0.15 |
| 15 | HSE Load Cap | 20pF MLCC | 0402 | 2 | Load capacitors for 8MHz crystal (OSC_IN/OSC_OUT) | $0.02 |
| 16 | LSE Crystal (optional) | 32.768kHz | 2x1.2mm SMD | 1 | Low-speed external clock for RTC | $0.10 |
| 17 | LSE Load Cap | 6.8pF MLCC | 0402 | 2 | Load capacitors for 32.768kHz crystal (OSC32_IN/OSC32_OUT) | $0.02 |

## Key Matrix

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 18 | Switching Diode | 1N4148W | SOD-323 | 78 | One per key, anti-ghosting (cathode to column) | $1.56 |
| 19 | Hotswap Socket | Kailh MX Hotswap | Through-hole pads | 78 | CPG151101S11 or equivalent, for MX-style switches | $7.80 |

## Display

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 20 | TFT Display Module | 1.69" IPS ST7789 SPI | Module | 1 | 240x280 or 240x320, breakout board with 8-pin header | $3.50 |
| 21 | Display Pin Header | 2.54mm 1x8 male | Through-hole | 1 | Connection header for display module | $0.05 |

## Encoder

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 22 | Rotary Encoder | EC11 | Through-hole vertical | 1 | With push button, 20 detents, D-shaft | $0.50 |

## Space Mouse (I2C)

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 23 | JST-SH Connector | 4-pin JST-SH | 1.0mm pitch SMD | 1 | I2C connection: VCC, GND, SCL, SDA | $0.15 |

## Debug and Configuration

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 24 | SWD Debug Header | 2.54mm 1x4 male | Through-hole | 1 | SWDIO, SWCLK, GND, 3V3 | $0.03 |
| 25 | BOOT0 Header | 2.54mm 1x2 male | Through-hole | 1 | Jumper to select BOOT0 high/low | $0.02 |
| 26 | BOOT0 Pull-down Resistor | 10k Ohm | 0402 | 1 | Default BOOT0 = 0 (boot from Flash) | $0.01 |

## Miscellaneous

| # | Component | Value/Part | Package | Qty | Note | Estimated Cost |
|---|-----------|------------|---------|-----|------|----------------|
| 27 | Status LED | 0805 SMD LED (green) | 0805 | 1 | Connected to PC13, active low | $0.03 |
| 28 | LED Current Limiting Resistor | 1k Ohm | 0402 | 1 | ~1.5mA at 3.3V with typical green LED | $0.01 |
| 29 | Reset Tactile Switch | 6mm tactile | SMD or THT | 1 | NRST button, active low | $0.05 |
| 30 | Reset Debounce Cap | 100nF MLCC | 0402 | 1 | Debounce capacitor on NRST line | $0.01 |

---

## Summary

| Section | Items | Subtotal |
|---------|-------|----------|
| MCU | 1 | $2.50 |
| Power | 9 | $0.39 |
| USB | 8 | $0.65 |
| Clocks | 6 | $0.29 |
| Key Matrix | 156 | $9.36 |
| Display | 2 | $3.55 |
| Encoder | 1 | $0.50 |
| Space Mouse | 1 | $0.15 |
| Debug/Config | 3 | $0.06 |
| Misc | 4 | $0.10 |
| **Total** | **191 parts** | **~$17.55** |

> **Note:** Estimated costs are per-unit at LCSC/JLCPCB quantities of ~10-50 pcs. Prices do not include PCB fabrication, shipping, keycaps, switches, stabilizers, or case. Actual prices may vary by supplier and quantity.
