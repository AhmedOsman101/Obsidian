---
title: Lecture 2
prev:
  text: "Lecture 1"
  link: "/College/yearThree/firstTerm/Microprocessor/Lectures/Lecture-1"
next:
  text: "Lecture 3"
  link: "/College/yearThree/firstTerm/Microprocessor/Lectures/Lecture-3"
---

# Microprocessor - Lecture 2: Common Components I — Breadboard to Display

<script setup>
import LedResistorViz from '@viz/LedResistorViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Breadboard and jumpers

- **Solderless breadboard** — reusable prototyping board, no soldering. Parts: **binding posts** (power terminals), **terminal strips** (5-hole connected columns), **power rails** (± rows), **DIP support** (center channel straddled by a chip).

> [!NOTE] How the holes connect
> Each 5-hole **terminal strip** is joined internally; **power rails** run the board's length; the **center channel** isolates the two sides.

**Jump wires** — stiff pre-bent wires that plug between strips.

## Resistor

- Causes **resistance** to current and hence a **voltage drop**: **`I = V / R`** (**Ohm's law**), unit **ohm (Ω)**. Used to **decrease voltage or current** to other devices.

| Color | black | brown | red  | orange | yellow | green | blue | violet | grey | white |
| ----- | ----- | ----- | ---- | ------ | ------ | ----- | ---- | ------ | ---- | ----- |
| Digit | 0     | 1     | 2    | 3      | 4      | 5     | 6    | 7      | 8    | 9     |
| Mult. | ×1    | ×10   | ×100 | ×1k    | ×10k   | ×100k | ×1M  | ×10M   | —    | —     |

- Band 4 = **tolerance** (brown 1%, red 2%, green 0.5%, blue 0.25%, violet 0.1%, gold 5%, silver 10%, none 20%); band 5 adds a 3rd digit, band 6 a **temperature coefficient**.
- Read from the end where the **gap separates band 3 from the tolerance band**. The gap is the reading direction.
- Deck samples: **82 kΩ 5%** (4-band), **521 Ω 1%** (5-band), **3.21 kΩ 1% 50 ppm/K** (6-band), 3-band = ±20%.

## Diode and LED

- **Diode** — allows current in **one direction only** (anode -> cathode); stops reverse current (protects against swapped power/ground).
- **LED** — a diode that also **emits light**; visible, **UV and infrared** (TV remotes).
- **Anode = long lead (+), cathode = short lead / flat spot (−)**.

```text
pin (5 V, up to 40 mA) ── LED (2 V, 20 mA) ── R ── GND
```

- **V_R = 5 − 2 = 3 V**, so **R = 3 / 0.02 = 150 Ω**. A **higher** R gives a **dimmer** LED.

<LedResistorViz />

## Potentiometer

- **Variable resistance** read as an **analog value**: **resistive track** between terminals **A** and **C**, **wiper B** moved by a **shaft**. Wire ends to **5 V** and **GND**, wiper to an **analog pin** (voltage divider).

## Buzzer

- Converts an electrical signal into **sound**: either a bare **piezo disc** (needs a drive signal) or a **3-pin module** (**VCC, GND, I/O**) that beeps on a logic HIGH.

## 7-segment display

- **7 bars a–g + decimal point = 8 LEDs**. **Common cathode** (shared −, segment HIGH = on) or **common anode** (shared +, LOW = on).
- 10-pin **MAN6190**: `1=A … 8=DP`, pins 9 and 10 = common. Multi-digit **SH5461AS** modules share segment pins (multiplexed).

## Bluetooth module

- Serial radio (HC-05/06): **VCC 3.6–6 V**, **GND**, **TXD**, **RXD**, **STATE**; replaces a serial cable, 9600 baud default, 3.3 V logic on RX.

## LCD 16×2

| Pin       | Symbol              | Function                                                                      |
| --------- | ------------------- | ----------------------------------------------------------------------------- |
| 1 / 2 / 3 | **GND / VCC / VEE** | ground, +5 V, contrast (pot)                                                  |
| 4 / 5 / 6 | **RS / R/W / E**    | register select (H data, L instruction), read/write (H LCD->µC), enable pulse |
| 7–14      | **D0–D7**           | data bits                                                                     |
| 15 / 16   | **A / K**           | backlight anode / cathode                                                     |

- **4-bit mode leaves D0–D3 unconnected** (saves 4 pins). Glue: **10 kΩ** contrast pot on VEE, **330 Ω** in series with the backlight.

## Dot matrix

- **8×8 LEDs** at **R1–R8 × C1–C8** crossings — needs scanning. The **MAX7219 module** does it: **DIN, CS, CLK, VCC, GND**.

<RecallQuiz :questions="[
  { q: 'V_R = 3 V and the LED wants 20 mA. R =', options: ['150 Ω', '15 Ω', '300 Ω'], answer: 0, why: 'R = 3 / 0.02 = 150 Ω.' },
  { q: 'Which LED lead is the cathode?', options: ['The long lead', 'The flat-spot lead', 'Either'], answer: 1, why: 'Flat spot / short lead = cathode.' },
  { q: '4-bit LCD mode leaves which pins unused?', options: ['D0–D3', 'D4–D7', 'RS and E'], answer: 0, why: 'Only D4–D7 carry data.' },
  { q: 'A potentiometer feeds an analog pin because…', options: ['the wiper voltage varies', 'it sends serial data', 'it stores a value'], answer: 0, why: 'As a divider its wiper voltage tracks the knob.' }
]" />

_5 min read (source: 11 min)_
