// Switch positions extracted from 5.DXF plate drawing
// Coordinates in actual mm, PCB convention: origin at top-left, Y increases downward
// Plate size: 349.1mm x 135.8mm
// DXF was at 1:2 scale; all coordinates already converted to actual mm
//
// Matrix: 7 rows x 12 columns (78 of 84 positions used)
// Row 0: Function row (13 keys)
// Row 1: Number row (14 keys)
// Row 2: QWERTY row (13 keys)
// Row 3: Backslash key (1 key, positioned between rows 2 and 4)
// Row 4: Home row (13 keys)
// Row 5: Shift row (14 keys)
// Row 6: Bottom/modifier row (10 keys)

const SWITCH_POSITIONS = [
  {id: 1, x: 9.52, y: 15.52, row: 0, col: 0, label: "Esc"},
  {id: 2, x: 47.62, y: 15.52, row: 0, col: 1, label: "F1"},
  {id: 3, x: 66.68, y: 15.52, row: 0, col: 2, label: "F2"},
  {id: 4, x: 85.72, y: 15.52, row: 0, col: 3, label: "F3"},
  {id: 5, x: 104.77, y: 15.52, row: 0, col: 4, label: "F4"},
  {id: 6, x: 133.35, y: 15.52, row: 0, col: 5, label: "F5"},
  {id: 7, x: 152.40, y: 15.52, row: 0, col: 6, label: "F6"},
  {id: 8, x: 171.45, y: 15.52, row: 0, col: 7, label: "F7"},
  {id: 9, x: 190.50, y: 15.52, row: 0, col: 8, label: "F8"},
  {id: 10, x: 219.07, y: 15.52, row: 0, col: 9, label: "F9"},
  {id: 11, x: 238.12, y: 15.52, row: 0, col: 10, label: "F10"},
  {id: 12, x: 257.18, y: 15.52, row: 0, col: 11, label: "F11"},
  {id: 13, x: 276.23, y: 15.52, row: 0, col: 12, label: "F12"},
  {id: 14, x: 9.52, y: 44.10, row: 1, col: 0, label: "`"},
  {id: 15, x: 28.57, y: 44.10, row: 1, col: 1, label: "1"},
  {id: 16, x: 47.62, y: 44.10, row: 1, col: 2, label: "2"},
  {id: 17, x: 66.68, y: 44.10, row: 1, col: 3, label: "3"},
  {id: 18, x: 85.72, y: 44.10, row: 1, col: 4, label: "4"},
  {id: 19, x: 104.77, y: 44.10, row: 1, col: 5, label: "5"},
  {id: 20, x: 123.82, y: 44.10, row: 1, col: 6, label: "6"},
  {id: 21, x: 142.88, y: 44.10, row: 1, col: 7, label: "7"},
  {id: 22, x: 161.93, y: 44.10, row: 1, col: 8, label: "8"},
  {id: 23, x: 180.97, y: 44.10, row: 1, col: 9, label: "9"},
  {id: 24, x: 200.02, y: 44.10, row: 1, col: 10, label: "0"},
  {id: 25, x: 219.07, y: 44.10, row: 1, col: 11, label: "-"},
  {id: 26, x: 238.12, y: 44.10, row: 1, col: 12, label: "="},
  {id: 27, x: 266.70, y: 44.10, row: 1, col: 13, label: "Bksp"},
  {id: 28, x: 14.29, y: 63.15, row: 2, col: 0, label: "Tab"},
  {id: 29, x: 38.10, y: 63.15, row: 2, col: 1, label: "Q"},
  {id: 30, x: 57.15, y: 63.15, row: 2, col: 2, label: "W"},
  {id: 31, x: 76.20, y: 63.15, row: 2, col: 3, label: "E"},
  {id: 32, x: 95.25, y: 63.15, row: 2, col: 4, label: "R"},
  {id: 33, x: 114.30, y: 63.15, row: 2, col: 5, label: "T"},
  {id: 34, x: 133.35, y: 63.15, row: 2, col: 6, label: "Y"},
  {id: 35, x: 152.40, y: 63.15, row: 2, col: 7, label: "U"},
  {id: 36, x: 171.45, y: 63.15, row: 2, col: 8, label: "I"},
  {id: 37, x: 190.50, y: 63.15, row: 2, col: 9, label: "O"},
  {id: 38, x: 209.55, y: 63.15, row: 2, col: 10, label: "P"},
  {id: 39, x: 228.60, y: 63.15, row: 2, col: 11, label: "["},
  {id: 40, x: 247.65, y: 63.15, row: 2, col: 12, label: "]"},
  {id: 41, x: 273.84, y: 72.67, row: 3, col: 0, label: "\\"},
  {id: 42, x: 16.67, y: 82.20, row: 4, col: 0, label: "Caps"},
  {id: 43, x: 42.86, y: 82.20, row: 4, col: 1, label: "A"},
  {id: 44, x: 61.91, y: 82.20, row: 4, col: 2, label: "S"},
  {id: 45, x: 80.96, y: 82.20, row: 4, col: 3, label: "D"},
  {id: 46, x: 100.01, y: 82.20, row: 4, col: 4, label: "F"},
  {id: 47, x: 119.06, y: 82.20, row: 4, col: 5, label: "G"},
  {id: 48, x: 138.11, y: 82.20, row: 4, col: 6, label: "H"},
  {id: 49, x: 157.16, y: 82.20, row: 4, col: 7, label: "J"},
  {id: 50, x: 176.21, y: 82.20, row: 4, col: 8, label: "K"},
  {id: 51, x: 195.26, y: 82.20, row: 4, col: 9, label: "L"},
  {id: 52, x: 214.31, y: 82.20, row: 4, col: 10, label: ";"},
  {id: 53, x: 233.36, y: 82.20, row: 4, col: 11, label: "'"},
  {id: 54, x: 252.41, y: 82.20, row: 4, col: 12, label: "Enter"},
  {id: 55, x: 11.91, y: 101.25, row: 5, col: 0, label: "LShift"},
  {id: 56, x: 33.34, y: 101.25, row: 5, col: 1, label: "Z"},
  {id: 57, x: 52.39, y: 101.25, row: 5, col: 2, label: "X"},
  {id: 58, x: 71.44, y: 101.25, row: 5, col: 3, label: "C"},
  {id: 59, x: 90.49, y: 101.25, row: 5, col: 4, label: "V"},
  {id: 60, x: 109.54, y: 101.25, row: 5, col: 5, label: "B"},
  {id: 61, x: 128.59, y: 101.25, row: 5, col: 6, label: "N"},
  {id: 62, x: 147.64, y: 101.25, row: 5, col: 7, label: "M"},
  {id: 63, x: 166.69, y: 101.25, row: 5, col: 8, label: ","},
  {id: 64, x: 185.74, y: 101.25, row: 5, col: 9, label: "."},
  {id: 65, x: 204.79, y: 101.25, row: 5, col: 10, label: "/"},
  {id: 66, x: 223.84, y: 101.25, row: 5, col: 11, label: "RShift"},
  {id: 67, x: 257.18, y: 101.25, row: 5, col: 12, label: "Up"},
  {id: 68, x: 290.51, y: 101.25, row: 5, col: 13, label: "Del"},
  {id: 69, x: 11.91, y: 120.30, row: 6, col: 0, label: "LCtrl"},
  {id: 70, x: 35.72, y: 120.30, row: 6, col: 1, label: "Win"},
  {id: 71, x: 59.53, y: 120.30, row: 6, col: 2, label: "LAlt"},
  {id: 72, x: 130.97, y: 120.30, row: 6, col: 3, label: "Space"},
  {id: 73, x: 202.41, y: 120.30, row: 6, col: 4, label: "RAlt"},
  {id: 74, x: 226.22, y: 120.30, row: 6, col: 5, label: "Fn"},
  {id: 75, x: 250.03, y: 120.30, row: 6, col: 6, label: "RCtrl"},
  {id: 76, x: 271.46, y: 120.30, row: 6, col: 7, label: "Left"},
  {id: 77, x: 290.51, y: 120.30, row: 6, col: 8, label: "Down"},
  {id: 78, x: 309.56, y: 120.30, row: 6, col: 9, label: "Right"}
];

module.exports = { SWITCH_POSITIONS };
