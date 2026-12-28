---
title: Section 1
prev:
  text: "Microprocessor"
  link: "/College/yearThree/firstTerm/Microprocessor/index"
next:
  text: "Section 2"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-2"
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Microprocessor - Section 1: Introduction, Microcontroller vs Microprocessor, Arduino

## Microprocessor vs Microcontroller

| Feature     | **Microprocessor**                               | **Microcontroller**                            |
| ----------- | ------------------------------------------------ | ---------------------------------------------- |
| Definition  | CPU on one chip; external memory and peripherals | CPU + memory + peripherals on one chip         |
| Components  | CPU only; RAM, ROM, I/O external                 | CPU, RAM, ROM/Flash, I/O ports, timers on-chip |
| Cost/power  | Higher cost, higher power                        | Lower cost, low power                          |
| Speed       | Fast; runs complex OS (Windows/Linux)            | Moderate; optimized for control                |
| Use         | PCs, servers, smartphones                        | Embedded systems, robots, IoT, appliances      |
| Examples    | Intel Core, AMD Ryzen, ARM Cortex-A              | ATmega, PIC, STM32, 8051                       |
| Programming | OS and multitasking                              | Simple programs, often real-time               |

## ATmega and Arduino

- **ATmega**: Atmel **8-bit** microcontrollers based on **AVR** (Advanced Virtual RISC); high speed, low power.
- **Arduino**: open-source platform based on a microcontroller; programmed in the Arduino language (**C/C++**); no complex components needed.
- Board components: microcontroller, digital I/O pins (Uno: **2-13**), analog input pins (**A0-A5**), USB port, power supply, built-in LED, resistors, voltage regulators.
- Uno pins: **5V**, **3.3V**, Vin, GND, AREF, reset, TX/RX (serial).

| Board        | Microcontroller | Feature                                     |
| ------------ | --------------- | ------------------------------------------- |
| **Uno**      | ATmega328P      | most common for learning and small projects |
| **Mega**     | ATmega2560      | more pins and memory                        |
| **Nano**     | ATmega328P      | small size                                  |
| **Leonardo** | ATmega32u4      | USB HID like a keyboard                     |

## IDE, breadboard, and jumpers

- **Arduino IDE**: free, open-source; C/C++ editor with syntax highlighting; **Verify**, **Upload** via USB, **Serial Monitor**, libraries for sensors, motors, displays.
- **Breadboard**: tie-point rows and edge power rails (`+` red, `-` blue); components plug into holes.
- **Jumpers** (3 types): male-male, male-female, female-female.

## Lab tasks

```cpp
// Task 1: blink an LED on pin 13 (anode to pin, cathode to GND via resistor)
void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}
```

- **Task 2 (controlling three LEDs)** and **Task 3 (blinking three LEDs in sequence)** use: Arduino board ×1, breadboard ×1, colored LEDs (red, green, blue) ×3, **150Ω** resistors ×3, jumper wires.
- LED polarity: **anode `+`** is the long leg, **cathode `-`** the short leg.

## Summary

- Microprocessor = CPU only; microcontroller = CPU + memory + peripherals on one chip.
- ATmega is Atmel's 8-bit AVR family; Uno and Nano use ATmega328P, Mega uses ATmega2560, Leonardo ATmega32u4.
- IDE workflow: edit, Verify, Upload over USB, watch Serial Monitor.
- Task 1 blinks pin 13 at 1000 ms intervals; Tasks 2-3 use three LEDs with 150Ω resistors.

<RecallQuiz :questions="[
  { q: 'Which chip is the microcontroller on the Arduino Mega?', options: ['ATmega328P', 'ATmega2560', 'ATmega32u4'], answer: 1, why: 'The table lists Arduino Mega as ATmega2560, with more pins and memory.' },
  { q: 'Which is a microcontroller rather than a microprocessor?', options: ['Intel Core', 'STM32', 'AMD Ryzen'], answer: 1, why: 'STM32 is listed with ATmega, PIC, and 8051 as a microcontroller; Core and Ryzen are microprocessors.' },
  { q: 'How many digital I/O pins does the Arduino Uno expose?', options: ['Pins 0-5', 'Pins 2-13', 'Pins 0-13'], answer: 1, why: 'The Uno diagram labels digital I/O pins 2-13 and analog input pins A0-A5.' },
  { q: 'What resistor value do the three-LED tasks specify?', options: ['150Ω', '220Ω', '10kΩ'], answer: 0, why: 'Tasks 2 and 3 list three 150Ω resistors, one per LED.' }
]" />

_3 min read (source: 3 min)_
