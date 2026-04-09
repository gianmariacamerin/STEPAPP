#!/usr/bin/env node
/**
 * KiCad 8 PCB Generator for 78-Key Custom Mechanical Keyboard
 * Reads switch positions from switch-positions.js
 * Generates .kicad_pcb with board outline, footprints, and nets
 */

const { randomUUID } = require('crypto');
const fs = require('fs');
const path = require('path');
const { SWITCH_POSITIONS } = require('./switch-positions.js');

const uid = () => randomUUID();

// Board dimensions from DXF plate analysis
const BOARD_W = 349.1;
const BOARD_H = 135.8;
const CORNER_R = 3.0;

// PCB layers
const LAYER = {
  F_Cu: 0, B_Cu: 31, F_Paste: 32, B_Paste: 33,
  F_SilkS: 34, B_SilkS: 35, F_Mask: 36, B_Mask: 37,
  Dwgs_User: 38, Cmts_User: 39, Eco1_User: 40, Eco2_User: 41,
  Edge_Cuts: 42, Margin: 43, B_CrtYd: 44, F_CrtYd: 45,
  B_Fab: 46, F_Fab: 47,
};

// ============================================================
// Net definitions
// ============================================================
const nets = ['""']; // net 0 = unconnected
const ROW_NETS = [];
const COL_NETS = [];

for (let i = 0; i < 7; i++) {
  nets.push(`"ROW${i}"`);
  ROW_NETS.push(nets.length - 1);
}
for (let i = 0; i < 12; i++) {
  nets.push(`"COL${i}"`);
  COL_NETS.push(nets.length - 1);
}

// Additional nets
const additionalNets = [
  '+3V3', 'GND', 'VBUS', 'VBUS_F', 'USB_DP', 'USB_DM',
  'DISP_SCK', 'DISP_MOSI', 'DISP_CS', 'DISP_DC', 'DISP_RST', 'DISP_BLK',
  'I2C_SCL', 'I2C_SDA', 'ENC_A', 'ENC_B',
  'SWDIO', 'SWCLK', 'BOOT0', 'NRST', 'OSC_IN', 'OSC_OUT', 'STATUS_LED',
  'CC1', 'CC2'
];
const netIndex = {};
additionalNets.forEach(n => {
  nets.push(`"${n}"`);
  netIndex[n] = nets.length - 1;
});

function netDeclarations() {
  return nets.map((n, i) => `  (net ${i} ${n})`).join('\n');
}

// ============================================================
// Board outline - simple rectangle (no arcs = no Freerouting issues)
// ============================================================
function boardOutline() {
  const w = BOARD_W;
  const h = BOARD_H;
  const lines = [];

  // Simple rectangle - 4 lines, perfectly closed, no arcs = Freerouting compatible
  lines.push(`  (gr_line (start 0 0) (end ${w.toFixed(2)} 0) (layer "Edge.Cuts") (stroke (width 0.15) (type default)) (uuid "${uid()}"))`);
  lines.push(`  (gr_line (start ${w.toFixed(2)} 0) (end ${w.toFixed(2)} ${h.toFixed(2)}) (layer "Edge.Cuts") (stroke (width 0.15) (type default)) (uuid "${uid()}"))`);
  lines.push(`  (gr_line (start ${w.toFixed(2)} ${h.toFixed(2)}) (end 0 ${h.toFixed(2)}) (layer "Edge.Cuts") (stroke (width 0.15) (type default)) (uuid "${uid()}"))`);
  lines.push(`  (gr_line (start 0 ${h.toFixed(2)}) (end 0 0) (layer "Edge.Cuts") (stroke (width 0.15) (type default)) (uuid "${uid()}"))`);

  return lines.join('\n');
}

// ============================================================
// Mounting holes (6 holes from DXF analysis)
// ============================================================
function mountingHoles() {
  // Positions from DXF: 3 pairs at x≈3, x≈159, x≈346, spanning full height
  const holes = [
    [3.0, 3.0], [3.0, 132.8],
    [159.0, 3.0], [159.0, 132.8],
    [346.0, 3.0], [346.0, 132.8],
  ];
  return holes.map((h, i) => `  (footprint "MountingHole:MountingHole_3.2mm_M3"
    (layer "F.Cu")
    (uuid "${uid()}")
    (at ${h[0].toFixed(2)} ${h[1].toFixed(2)})
    (property "Reference" "H${i+1}" (at 0 -3 0) (layer "F.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "MountingHole_M3" (at 0 3 0) (layer "F.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (pad "" np_thru_hole circle (at 0 0) (size 3.2 3.2) (drill 3.2) (layers "*.Cu" "*.Mask") (uuid "${uid()}"))
  )`).join('\n');
}

// ============================================================
// MX Switch + Diode footprints (back side)
// ============================================================
function mxSwitchFootprint(sw, idx) {
  const x = sw.x;
  const y = sw.y;

  // Determine matrix row/col for net assignment
  // The schematic uses a 7x12 matrix but the physical layout has varying keys per row
  // We need to map 78 switches to a 7x12 matrix
  const matRow = Math.min(sw.row, 6);
  const matCol = Math.min(sw.col, 11);
  const rowNet = ROW_NETS[matRow] || 0;
  const colNet = COL_NETS[matCol] || 0;

  // Create a unique net for the SW-to-diode connection
  // Net chain: COL → SW_pin1 ... SW_pin2 → D_anode(pin1) ... D_cathode(pin2) → ROW
  // We use a local net name for the SW-D junction
  const junctionNetName = `"SWD_${idx}"`;
  // Add junction net if not already in nets array
  if (!nets.includes(junctionNetName)) {
    nets.push(junctionNetName);
  }
  const junctionNet = nets.indexOf(junctionNetName);

  return `  (footprint "MX_Switch:SW_Cherry_MX_PCB_Hotswap"
    (layer "F.Cu")
    (uuid "${uid()}")
    (at ${x.toFixed(2)} ${y.toFixed(2)})
    (property "Reference" "SW${idx}" (at 0 -9 0) (layer "F.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "${sw.label.replace(/\\/g, 'Bksl').replace(/"/g, "'")}" (at 0 9 0) (layer "F.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (pad "1" thru_hole circle (at -3.81 -2.54) (size 2.5 2.5) (drill 1.5) (layers "*.Cu" "*.Mask") (net ${colNet} ${nets[colNet]}) (uuid "${uid()}"))
    (pad "2" thru_hole circle (at 2.54 -5.08) (size 2.5 2.5) (drill 1.5) (layers "*.Cu" "*.Mask") (net ${junctionNet} ${junctionNetName}) (uuid "${uid()}"))
    (pad "" np_thru_hole circle (at 0 0) (size 4.0 4.0) (drill 4.0) (layers "*.Cu" "*.Mask") (uuid "${uid()}"))
    (pad "" np_thru_hole circle (at -5.08 0) (size 1.7 1.7) (drill 1.7) (layers "*.Cu" "*.Mask") (uuid "${uid()}"))
    (pad "" np_thru_hole circle (at 5.08 0) (size 1.7 1.7) (drill 1.7) (layers "*.Cu" "*.Mask") (uuid "${uid()}"))
  )
  (footprint "Diode_SMD:D_SOD-323"
    (layer "B.Cu")
    (uuid "${uid()}")
    (at ${(x + 5).toFixed(2)} ${(y + 4).toFixed(2)} 90)
    (property "Reference" "D${idx}" (at 0 -2 0) (layer "B.SilkS") (uuid "${uid()}") (effects (font (size 0.8 0.8) (thickness 0.12)) (justify mirror)))
    (property "Value" "1N4148W" (at 0 2 0) (layer "B.Fab") (uuid "${uid()}") (effects (font (size 0.8 0.8) (thickness 0.12)) (justify mirror)))
    (pad "1" smd rect (at 0 -1.27 90) (size 0.6 0.55) (layers "B.Cu" "B.Paste" "B.Mask") (net ${junctionNet} ${junctionNetName}) (uuid "${uid()}"))
    (pad "2" smd rect (at 0 1.27 90) (size 0.6 0.55) (layers "B.Cu" "B.Paste" "B.Mask") (net ${rowNet} ${nets[rowNet]}) (uuid "${uid()}"))
  )`;
}

// ============================================================
// MCU footprint (STM32F103C8T6 LQFP-48) with correct net assignments
// ============================================================
function mcuFootprint() {
  const x = 310, y = 45;
  const pkgHalf = 3.5;
  const padLen = 1.5;
  const pitch = 0.5;

  // LQFP-48 pin-to-net mapping (from PINOUT.md)
  // Pin: [number, net_name]
  // Left side pins 1-12 (top to bottom in physical, but pad positions calculated)
  // Bottom side pins 13-24
  // Right side pins 25-36
  // Top side pins 37-48
  const pinNets = {
    1: '+3V3',       // VBAT
    2: 'STATUS_LED', // PC13 (not in our net list yet but we have it)
    3: 'DISP_RST',   // PC14
    4: 'DISP_BLK',   // PC15
    5: 'OSC_IN',     // OSC_IN
    6: 'OSC_OUT',    // OSC_OUT
    7: 'NRST',       // NRST
    8: 'GND',        // VSSA
    9: '+3V3',       // VDDA
    10: 'ROW0',      // PA0
    11: 'ROW1',      // PA1
    12: 'ROW2',      // PA2
    13: 'ROW3',      // PA3
    14: 'ROW4',      // PA4
    15: 'ROW5',      // PA5
    16: 'ROW6',      // PA6
    17: 'COL0',      // PA7
    18: 'COL5',      // PB0
    19: 'COL6',      // PB1
    20: null,         // PB2/BOOT1 - unused
    21: 'ENC_A',     // PB10
    22: 'ENC_B',     // PB11
    23: 'GND',        // VSS_1
    24: '+3V3',       // VDD_1
    25: 'DISP_CS',   // PB12
    26: 'DISP_SCK',  // PB13
    27: 'DISP_DC',   // PB14
    28: 'DISP_MOSI', // PB15
    29: 'COL1',      // PA8
    30: 'COL2',      // PA9
    31: 'COL3',      // PA10
    32: 'USB_DM',    // PA11
    33: 'USB_DP',    // PA12
    34: 'SWDIO',     // PA13
    35: 'GND',        // VSS_2
    36: '+3V3',       // VDD_2
    37: 'SWCLK',     // PA14
    38: 'COL4',      // PA15
    39: 'COL7',      // PB3
    40: 'COL8',      // PB4
    41: 'COL9',      // PB5
    42: 'I2C_SCL',   // PB6
    43: 'I2C_SDA',   // PB7
    44: 'BOOT0',     // BOOT0
    45: 'COL10',     // PB8
    46: 'COL11',     // PB9
    47: 'GND',        // VSS_3
    48: '+3V3',       // VDD_3
  };

  function getNetForPin(pin) {
    const netName = pinNets[pin];
    if (!netName) return '0 ""';
    // ROW and COL nets are at specific indices
    if (netName.startsWith('ROW')) {
      const idx = parseInt(netName.slice(3));
      return `${ROW_NETS[idx]} ${nets[ROW_NETS[idx]]}`;
    }
    if (netName.startsWith('COL')) {
      const idx = parseInt(netName.slice(3));
      return `${COL_NETS[idx]} ${nets[COL_NETS[idx]]}`;
    }
    const ni = netIndex[netName];
    if (ni !== undefined) return `${ni} ${nets[ni]}`;
    return '0 ""';
  }

  const pads = [];

  // Left side: pins 1-12 (top to bottom)
  for (let i = 0; i < 12; i++) {
    const pin = i + 1;
    const py = -pkgHalf + 0.5 * 11 - i * pitch;
    pads.push(`    (pad "${pin}" smd rect (at ${(-pkgHalf - padLen/2).toFixed(2)} ${py.toFixed(2)}) (size ${padLen} 0.3) (layers "B.Cu" "B.Paste" "B.Mask") (net ${getNetForPin(pin)}) (uuid "${uid()}"))`);
  }
  // Bottom side: pins 13-24 (left to right)
  for (let i = 0; i < 12; i++) {
    const pin = i + 13;
    const px = -pkgHalf + 0.5 * 11 - (11 - i) * pitch;
    pads.push(`    (pad "${pin}" smd rect (at ${px.toFixed(2)} ${(pkgHalf + padLen/2).toFixed(2)}) (size 0.3 ${padLen}) (layers "B.Cu" "B.Paste" "B.Mask") (net ${getNetForPin(pin)}) (uuid "${uid()}"))`);
  }
  // Right side: pins 25-36 (bottom to top)
  for (let i = 0; i < 12; i++) {
    const pin = i + 25;
    const py = pkgHalf - 0.5 * 11 + (11 - i) * pitch;
    pads.push(`    (pad "${pin}" smd rect (at ${(pkgHalf + padLen/2).toFixed(2)} ${py.toFixed(2)}) (size ${padLen} 0.3) (layers "B.Cu" "B.Paste" "B.Mask") (net ${getNetForPin(pin)}) (uuid "${uid()}"))`);
  }
  // Top side: pins 37-48 (right to left)
  for (let i = 0; i < 12; i++) {
    const pin = i + 37;
    const px = pkgHalf - 0.5 * 11 + (11 - i) * pitch;
    pads.push(`    (pad "${pin}" smd rect (at ${px.toFixed(2)} ${(-pkgHalf - padLen/2).toFixed(2)}) (size 0.3 ${padLen}) (layers "B.Cu" "B.Paste" "B.Mask") (net ${getNetForPin(pin)}) (uuid "${uid()}"))`);
  }

  return `  (footprint "Package_QFP:LQFP-48_7x7mm_P0.5mm"
    (layer "B.Cu")
    (uuid "${uid()}")
    (at ${x} ${y})
    (property "Reference" "U1" (at 0 -6 0) (layer "B.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
    (property "Value" "STM32F103C8T6" (at 0 6 0) (layer "B.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
${pads.join('\n')}
  )`;
}

// ============================================================
// USB-C connector
// ============================================================
function usbCFootprint() {
  // Place at top-center-right of board (typical keyboard USB position)
  const x = 174.5, y = 2;
  return `  (footprint "Connector_USB:USB_C_Receptacle_HRO_TYPE-C-31-M-12"
    (layer "F.Cu")
    (uuid "${uid()}")
    (at ${x} ${y} 180)
    (property "Reference" "J1" (at 0 -5 0) (layer "F.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "USB-C" (at 0 5 0) (layer "F.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (pad "A1" smd rect (at -3.25 0) (size 0.6 1.2) (layers "F.Cu" "F.Paste" "F.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
    (pad "A4" smd rect (at -2.25 0) (size 0.6 1.2) (layers "F.Cu" "F.Paste" "F.Mask") (net ${netIndex['VBUS']} "VBUS") (uuid "${uid()}"))
    (pad "A5" smd rect (at -1.25 0) (size 0.6 1.2) (layers "F.Cu" "F.Paste" "F.Mask") (net ${netIndex['CC1']} "CC1") (uuid "${uid()}"))
    (pad "A6" smd rect (at -0.25 0) (size 0.6 1.2) (layers "F.Cu" "F.Paste" "F.Mask") (net ${netIndex['USB_DP']} "USB_DP") (uuid "${uid()}"))
    (pad "A7" smd rect (at 0.25 0) (size 0.6 1.2) (layers "F.Cu" "F.Paste" "F.Mask") (net ${netIndex['USB_DM']} "USB_DM") (uuid "${uid()}"))
    (pad "B1" smd rect (at 3.25 0) (size 0.6 1.2) (layers "F.Cu" "F.Paste" "F.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
    (pad "B5" smd rect (at 1.25 0) (size 0.6 1.2) (layers "F.Cu" "F.Paste" "F.Mask") (net ${netIndex['CC2']} "CC2") (uuid "${uid()}"))
    (pad "S1" thru_hole circle (at -4.32 -1.5) (size 1.0 1.0) (drill 0.6) (layers "*.Cu" "*.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
    (pad "S2" thru_hole circle (at 4.32 -1.5) (size 1.0 1.0) (drill 0.6) (layers "*.Cu" "*.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
  )`;
}

// ============================================================
// AMS1117-3.3 voltage regulator
// ============================================================
function regulatorFootprint() {
  const x = 295, y = 20;
  return `  (footprint "Package_TO_SOT_SMD:SOT-223-3_TabPin2"
    (layer "B.Cu")
    (uuid "${uid()}")
    (at ${x} ${y})
    (property "Reference" "U2" (at 0 -5 0) (layer "B.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
    (property "Value" "AMS1117-3.3" (at 0 5 0) (layer "B.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
    (pad "1" smd rect (at -2.3 3.15) (size 1.0 1.5) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
    (pad "2" smd rect (at 0 3.15) (size 1.0 1.5) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['+3V3']} "+3V3") (uuid "${uid()}"))
    (pad "3" smd rect (at 2.3 3.15) (size 1.0 1.5) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['VBUS_F']} "VBUS_F") (uuid "${uid()}"))
    (pad "4" smd rect (at 0 -3.15) (size 3.0 1.5) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['+3V3']} "+3V3") (uuid "${uid()}"))
  )`;
}

// ============================================================
// USBLC6-2SC6 ESD protection
// ============================================================
function esdFootprint() {
  const x = 295, y = 10;
  return `  (footprint "Package_TO_SOT_SMD:SOT-23-6"
    (layer "B.Cu")
    (uuid "${uid()}")
    (at ${x} ${y})
    (property "Reference" "U3" (at 0 -3 0) (layer "B.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
    (property "Value" "USBLC6-2SC6" (at 0 3 0) (layer "B.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
    (pad "1" smd rect (at -1.1 0.95) (size 0.6 0.7) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['USB_DP']} "USB_DP") (uuid "${uid()}"))
    (pad "2" smd rect (at -1.1 0) (size 0.6 0.7) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
    (pad "3" smd rect (at -1.1 -0.95) (size 0.6 0.7) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['USB_DP']} "USB_DP") (uuid "${uid()}"))
    (pad "4" smd rect (at 1.1 -0.95) (size 0.6 0.7) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['USB_DM']} "USB_DM") (uuid "${uid()}"))
    (pad "5" smd rect (at 1.1 0) (size 0.6 0.7) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['USB_DM']} "USB_DM") (uuid "${uid()}"))
    (pad "6" smd rect (at 1.1 0.95) (size 0.6 0.7) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['VBUS']} "VBUS") (uuid "${uid()}"))
  )`;
}

// ============================================================
// Passives (caps, resistors, crystal, ferrite, LED)
// ============================================================
function passiveFootprint(ref, value, x, y, pkg, layer, net1, net2, rotation = 0) {
  const size = pkg === '0402' ? [1.0, 0.5] : pkg === '0805' ? [2.0, 1.25] : [1.6, 0.8]; // 0603 default
  const padW = pkg === '0402' ? 0.5 : pkg === '0805' ? 1.0 : 0.8;
  const padH = pkg === '0402' ? 0.6 : pkg === '0805' ? 1.35 : 0.95;
  const padSpacing = pkg === '0402' ? 0.5 : pkg === '0805' ? 1.0 : 0.8;

  const layers = layer === 'B' ? '"B.Cu" "B.Paste" "B.Mask"' : '"F.Cu" "F.Paste" "F.Mask"';
  const silkLayer = layer === 'B' ? 'B.SilkS' : 'F.SilkS';
  const fabLayer = layer === 'B' ? 'B.Fab' : 'F.Fab';
  const cuLayer = layer === 'B' ? 'B.Cu' : 'F.Cu';
  const mirror = layer === 'B' ? ' (justify mirror)' : '';
  const n1 = typeof net1 === 'number' ? net1 : (netIndex[net1] || 0);
  const n2 = typeof net2 === 'number' ? net2 : (netIndex[net2] || 0);

  return `  (footprint "Passive_SMD:${ref.startsWith('C') ? 'C' : ref.startsWith('R') || ref.startsWith('FB') ? 'R' : 'LED'}_${pkg}_Metric"
    (layer "${cuLayer}")
    (uuid "${uid()}")
    (at ${x.toFixed(2)} ${y.toFixed(2)} ${rotation})
    (property "Reference" "${ref}" (at 0 -1.5 0) (layer "${silkLayer}") (uuid "${uid()}") (effects (font (size 0.8 0.8) (thickness 0.12))${mirror}))
    (property "Value" "${value}" (at 0 1.5 0) (layer "${fabLayer}") (uuid "${uid()}") (effects (font (size 0.8 0.8) (thickness 0.12))${mirror}))
    (pad "1" smd rect (at ${(-padSpacing).toFixed(2)} 0) (size ${padW} ${padH}) (layers ${layers}) (net ${n1} ${nets[n1]}) (uuid "${uid()}"))
    (pad "2" smd rect (at ${padSpacing.toFixed(2)} 0) (size ${padW} ${padH}) (layers ${layers}) (net ${n2} ${nets[n2]}) (uuid "${uid()}"))
  )`;
}

// ============================================================
// Crystal footprint
// ============================================================
function crystalFootprint(ref, value, x, y, net1, net2) {
  const n1 = netIndex[net1] || 0;
  const n2 = netIndex[net2] || 0;
  return `  (footprint "Crystal:Crystal_SMD_3225-4Pin_3.2x2.5mm"
    (layer "B.Cu")
    (uuid "${uid()}")
    (at ${x.toFixed(2)} ${y.toFixed(2)})
    (property "Reference" "${ref}" (at 0 -2.5 0) (layer "B.SilkS") (uuid "${uid()}") (effects (font (size 0.8 0.8) (thickness 0.12)) (justify mirror)))
    (property "Value" "${value}" (at 0 2.5 0) (layer "B.Fab") (uuid "${uid()}") (effects (font (size 0.8 0.8) (thickness 0.12)) (justify mirror)))
    (pad "1" smd rect (at -1.1 -0.8) (size 1.2 1.0) (layers "B.Cu" "B.Paste" "B.Mask") (net ${n1} ${nets[n1]}) (uuid "${uid()}"))
    (pad "2" smd rect (at 1.1 -0.8) (size 1.2 1.0) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
    (pad "3" smd rect (at 1.1 0.8) (size 1.2 1.0) (layers "B.Cu" "B.Paste" "B.Mask") (net ${n2} ${nets[n2]}) (uuid "${uid()}"))
    (pad "4" smd rect (at -1.1 0.8) (size 1.2 1.0) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
  )`;
}

// ============================================================
// Encoder footprint (EC11)
// ============================================================
function encoderFootprint() {
  // Place encoder in the display/encoder cutout area (upper right, ~310, 25)
  const x = 320, y = 70;
  return `  (footprint "Rotary_Encoder:RotaryEncoder_Alps_EC11E-Switch_Vertical_H20mm"
    (layer "F.Cu")
    (uuid "${uid()}")
    (at ${x} ${y})
    (property "Reference" "SW79" (at 0 -10 0) (layer "F.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "EC11" (at 0 10 0) (layer "F.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (pad "A" thru_hole circle (at -2.5 -7.5) (size 1.5 1.5) (drill 1.0) (layers "*.Cu" "*.Mask") (net ${netIndex['ENC_A']} "ENC_A") (uuid "${uid()}"))
    (pad "C" thru_hole circle (at 0 -7.5) (size 1.5 1.5) (drill 1.0) (layers "*.Cu" "*.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
    (pad "B" thru_hole circle (at 2.5 -7.5) (size 1.5 1.5) (drill 1.0) (layers "*.Cu" "*.Mask") (net ${netIndex['ENC_B']} "ENC_B") (uuid "${uid()}"))
    (pad "" np_thru_hole circle (at -5.6 0) (size 2.0 2.0) (drill 2.0) (layers "*.Cu" "*.Mask") (uuid "${uid()}"))
    (pad "" np_thru_hole circle (at 5.6 0) (size 2.0 2.0) (drill 2.0) (layers "*.Cu" "*.Mask") (uuid "${uid()}"))
  )`;
}

// ============================================================
// Connector footprints
// ============================================================
function displayConnFootprint() {
  // 8-pin 2.54mm header for display, near the display cutout
  const x = 330, y = 30;
  const pads = [];
  const labels = ['VCC', 'GND', 'SCK', 'MOSI', 'CS', 'DC', 'RST', 'BLK'];
  const connNets = ['+3V3', 'GND', 'DISP_SCK', 'DISP_MOSI', 'DISP_CS', 'DISP_DC', 'DISP_RST', 'DISP_BLK'];

  for (let i = 0; i < 8; i++) {
    const n = netIndex[connNets[i]] || 0;
    pads.push(`    (pad "${i+1}" thru_hole ${i === 0 ? 'rect' : 'circle'} (at 0 ${(i * 2.54).toFixed(2)}) (size 1.7 1.7) (drill 1.0) (layers "*.Cu" "*.Mask") (net ${n} ${nets[n]}) (uuid "${uid()}"))`);
  }

  return `  (footprint "Connector_PinHeader_2.54mm:PinHeader_1x08_P2.54mm_Vertical"
    (layer "F.Cu")
    (uuid "${uid()}")
    (at ${x} ${y})
    (property "Reference" "J2" (at -2 -2 0) (layer "F.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "Display_ST7789" (at -2 22 0) (layer "F.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
${pads.join('\n')}
  )`;
}

function jstConnFootprint() {
  // JST-SH 4-pin for space mouse I2C
  const x = 340, y = 65;
  const connNets = ['+3V3', 'GND', 'I2C_SCL', 'I2C_SDA'];
  const pads = connNets.map((n, i) => {
    const ni = netIndex[n] || 0;
    return `    (pad "${i+1}" smd rect (at ${(-1.5 + i).toFixed(2)} 0) (size 0.6 1.2) (layers "F.Cu" "F.Paste" "F.Mask") (net ${ni} ${nets[ni]}) (uuid "${uid()}"))`;
  });

  return `  (footprint "Connector_JST:JST_SH_SM04B-SRSS-TB_1x04-1MP_P1.00mm_Horizontal"
    (layer "F.Cu")
    (uuid "${uid()}")
    (at ${x} ${y})
    (property "Reference" "J3" (at 0 -3 0) (layer "F.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "JST-SH_I2C" (at 0 3 0) (layer "F.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
${pads.join('\n')}
  )`;
}

function swdConnFootprint() {
  const x = 340, y = 50;
  const connNets = ['SWDIO', 'SWCLK', '+3V3', 'GND'];
  const pads = connNets.map((n, i) => {
    const ni = netIndex[n] || 0;
    return `    (pad "${i+1}" thru_hole ${i === 0 ? 'rect' : 'circle'} (at 0 ${(i * 2.54).toFixed(2)}) (size 1.7 1.7) (drill 1.0) (layers "*.Cu" "*.Mask") (net ${ni} ${nets[ni]}) (uuid "${uid()}"))`;
  });

  return `  (footprint "Connector_PinHeader_2.54mm:PinHeader_1x04_P2.54mm_Vertical"
    (layer "F.Cu")
    (uuid "${uid()}")
    (at ${x} ${y})
    (property "Reference" "J4" (at -2 -2 0) (layer "F.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "SWD" (at -2 12 0) (layer "F.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
${pads.join('\n')}
  )`;
}

function boot0ConnFootprint() {
  const x = 340, y = 75;
  return `  (footprint "Connector_PinHeader_2.54mm:PinHeader_1x02_P2.54mm_Vertical"
    (layer "F.Cu")
    (uuid "${uid()}")
    (at ${x} ${y})
    (property "Reference" "J5" (at -2 -2 0) (layer "F.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (property "Value" "BOOT0_HDR" (at -2 5 0) (layer "F.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15))))
    (pad "1" thru_hole rect (at 0 0) (size 1.7 1.7) (drill 1.0) (layers "*.Cu" "*.Mask") (net ${netIndex['BOOT0']} "BOOT0") (uuid "${uid()}"))
    (pad "2" thru_hole circle (at 0 2.54) (size 1.7 1.7) (drill 1.0) (layers "*.Cu" "*.Mask") (net ${netIndex['+3V3']} "+3V3") (uuid "${uid()}"))
  )`;
}

// ============================================================
// Reset button
// ============================================================
function resetButtonFootprint() {
  const x = 340, y = 85;
  return `  (footprint "Button_Switch_SMD:SW_SPST_TL3342"
    (layer "B.Cu")
    (uuid "${uid()}")
    (at ${x} ${y})
    (property "Reference" "SW80" (at 0 -3 0) (layer "B.SilkS") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
    (property "Value" "RESET" (at 0 3 0) (layer "B.Fab") (uuid "${uid()}") (effects (font (size 1 1) (thickness 0.15)) (justify mirror)))
    (pad "1" smd rect (at -3.1 0) (size 1.8 1.1) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['NRST']} "NRST") (uuid "${uid()}"))
    (pad "2" smd rect (at 3.1 0) (size 1.8 1.1) (layers "B.Cu" "B.Paste" "B.Mask") (net ${netIndex['GND']} "GND") (uuid "${uid()}"))
  )`;
}

// ============================================================
// Main PCB generation
// ============================================================
function generatePCB() {
  const parts = [];

  parts.push(`(kicad_pcb
  (version 20240108)
  (generator "keyboard_pcb_generator")
  (generator_version "1.0")
  (general
    (thickness 1.6)
    (legacy_teardrops no)
  )
  (paper "A3")
  (layers
    (0 "F.Cu" signal)
    (31 "B.Cu" signal)
    (32 "B.Adhes" user "B.Adhesive")
    (33 "F.Adhes" user "F.Adhesive")
    (34 "B.Paste" user)
    (35 "F.Paste" user)
    (36 "B.SilkS" user "B.Silkscreen")
    (37 "F.SilkS" user "F.Silkscreen")
    (38 "B.Mask" user "B.Mask")
    (39 "F.Mask" user "F.Mask")
    (40 "Dwgs.User" user "User.Drawings")
    (41 "Cmts.User" user "User.Comments")
    (42 "Eco1.User" user "User.Eco1")
    (43 "Eco2.User" user "User.Eco2")
    (44 "Edge.Cuts" user)
    (45 "Margin" user)
    (46 "B.CrtYd" user "B.Courtyard")
    (47 "F.CrtYd" user "F.Courtyard")
    (48 "B.Fab" user "B.Fabrication")
    (49 "F.Fab" user "F.Fabrication")
    (50 "User.1" user)
    (51 "User.2" user)
  )
  (setup
    (pad_to_mask_clearance 0.05)
    (allow_soldermask_bridges_in_footprints no)
    (pcbplotparams
      (layerselection 0x00010fc_ffffffff)
      (plot_on_all_layers_selection 0x0000000_00000000)
      (disableapertmacros no)
      (usegerberextensions no)
      (usegerberattributes yes)
      (usegerberadvancedattributes yes)
      (creategerberjobfile yes)
      (dashed_line_dash_ratio 12.000000)
      (dashed_line_gap_ratio 3.000000)
      (svgprecision 4)
      (plotframeref no)
      (viasonmask no)
      (mode 1)
      (useauxorigin no)
      (hpglpennumber 1)
      (hpglpenspeed 20)
      (hpglpendiameter 15.000000)
      (pdf_front_fp_property_popups yes)
      (pdf_back_fp_property_popups yes)
      (dxf_units 0)
      (dxf_use_pcbnew_font yes)
      (psnegative no)
      (psa4output no)
      (plotreference yes)
      (plotvalue yes)
      (plotfptext yes)
      (plotinvisibletext no)
      (sketchpadsonfab no)
      (subtractmaskfromsilk no)
      (outputformat 1)
      (mirror no)
      (drillshape 1)
      (scaleselection 1)
      (outputdirectory "gerber/")
    )
  )
`);

  // Pre-register all switch-diode junction nets BEFORE generating net declarations
  for (let i = 1; i <= 78; i++) {
    const jn = `"SWD_${i}"`;
    if (!nets.includes(jn)) nets.push(jn);
  }

  // Nets (must come after all nets are registered)
  parts.push(netDeclarations());
  parts.push('');

  // Board outline
  parts.push(boardOutline());
  parts.push('');

  // Mounting holes
  parts.push(mountingHoles());
  parts.push('');

  // Key switches + diodes (78 switches)
  SWITCH_POSITIONS.forEach((sw, i) => {
    parts.push(mxSwitchFootprint(sw, i + 1));
  });
  parts.push('');

  // MCU
  parts.push(mcuFootprint());
  parts.push('');

  // USB-C
  parts.push(usbCFootprint());
  parts.push('');

  // Voltage regulator
  parts.push(regulatorFootprint());
  parts.push('');

  // ESD protection
  parts.push(esdFootprint());
  parts.push('');

  // Encoder
  parts.push(encoderFootprint());
  parts.push('');

  // Connectors
  parts.push(displayConnFootprint());
  parts.push(jstConnFootprint());
  parts.push(swdConnFootprint());
  parts.push(boot0ConnFootprint());
  parts.push('');

  // Reset button
  parts.push(resetButtonFootprint());
  parts.push('');

  // Passives on back of PCB
  // Bypass caps near MCU (310, 45 area)
  parts.push(passiveFootprint('C1', '10uF_IN', 288, 23, '0805', 'B', 'VBUS_F', 'GND'));
  parts.push(passiveFootprint('C2', '10uF_OUT', 302, 23, '0805', 'B', '+3V3', 'GND'));
  parts.push(passiveFootprint('C3', '100nF', 304, 38, '0402', 'B', '+3V3', 'GND'));
  parts.push(passiveFootprint('C4', '100nF', 304, 40.5, '0402', 'B', '+3V3', 'GND'));
  parts.push(passiveFootprint('C5', '100nF', 316, 38, '0402', 'B', '+3V3', 'GND'));
  parts.push(passiveFootprint('C6', '100nF', 316, 40.5, '0402', 'B', '+3V3', 'GND'));
  parts.push(passiveFootprint('C7', '4.7uF', 310, 35, '0805', 'B', '+3V3', 'GND'));
  parts.push(passiveFootprint('C8', '1uF_VDDA', 310, 55, '0402', 'B', '+3V3', 'GND'));

  // Crystal load caps
  parts.push(passiveFootprint('C9', '20pF', 318, 57, '0402', 'B', 'OSC_IN', 'GND'));
  parts.push(passiveFootprint('C10', '20pF', 322, 57, '0402', 'B', 'OSC_OUT', 'GND'));

  // 8MHz crystal near MCU
  parts.push(crystalFootprint('Y1', '8MHz', 320, 55, 'OSC_IN', 'OSC_OUT'));

  // USB resistors
  parts.push(passiveFootprint('R1', '5.1k_CC1', 290, 8, '0402', 'B', 'CC1', 'GND'));
  parts.push(passiveFootprint('R2', '5.1k_CC2', 290, 10.5, '0402', 'B', 'CC2', 'GND'));
  parts.push(passiveFootprint('R3', '22R_DP', 300, 8, '0402', 'B', 'USB_DP', 'USB_DP'));
  parts.push(passiveFootprint('R4', '22R_DM', 300, 10.5, '0402', 'B', 'USB_DM', 'USB_DM'));
  parts.push(passiveFootprint('R5', '1.5k_PULL', 305, 8, '0402', 'B', 'USB_DP', '+3V3'));

  // BOOT0 pull-down + NRST pull-up
  parts.push(passiveFootprint('R6', '10k_BOOT0', 335, 78, '0402', 'B', 'BOOT0', 'GND'));
  parts.push(passiveFootprint('R7', '10k_NRST', 335, 83, '0402', 'B', 'NRST', '+3V3'));

  // LED + resistor
  parts.push(passiveFootprint('LED1', 'GREEN', 330, 90, '0805', 'B', '+3V3', 'STATUS_LED'));
  parts.push(passiveFootprint('R8', '1k_LED', 325, 90, '0402', 'B', 'STATUS_LED', 'GND'));

  // Reset debounce cap
  parts.push(passiveFootprint('C13', '100nF_RST', 335, 88, '0402', 'B', 'NRST', 'GND'));

  // Ferrite bead
  parts.push(passiveFootprint('FB1', '600R', 285, 15, '0805', 'B', 'VBUS', 'VBUS_F'));

  parts.push('');

  // Close
  parts.push(')');

  return parts.join('\n');
}

// Execute
const pcb = generatePCB();
const outPath = path.join(__dirname, 'keyboard.kicad_pcb');
fs.writeFileSync(outPath, pcb, 'utf-8');

console.log(`PCB generated: ${outPath}`);
console.log(`File size: ${(pcb.length / 1024).toFixed(1)} KB`);
console.log(`Board: ${BOARD_W}mm x ${BOARD_H}mm`);
console.log(`Components: 78 switches + 78 diodes + MCU + regulator + USB-C + ESD + encoder + connectors + passives`);
