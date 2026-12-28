---
title: Lecture 1
prev:
  text: "Microprocessor"
  link: "/College/yearThree/firstTerm/Microprocessor/index"
next:
  text: "Lecture 2"
  link: "/College/yearThree/firstTerm/Microprocessor/Lectures/Lecture-2"
---

# Microprocessor - Lecture 1: Microcontrollers, Development Boards and Arduino

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Microcontroller and development board

- **Microcontroller** — a **small computer on a single chip** holding **processor, memory and I/O**; **embedded** inside the device it controls; **small and low cost**.
- **Development board** — a **PCB that facilitates work** with a particular microcontroller. Typical parts: **power circuit**, **programming interface**, **basic input (buttons, LEDs)**, **I/O pins**. Purpose: easy access to the chip, attach inputs/outputs, add power, **program from a PC**, talk to other circuits.

## ATmega328 (the Uno's chip)

| Group      | Pins                                                      |
| ---------- | --------------------------------------------------------- |
| **Ports**  | **PB, PC, PD** (8 bits each)                              |
| **Port C** | `PC6` = **RESET**, `PC4/PC5` = SDA/SCL                    |
| **Port B** | `PB6` = **XTAL1**, `PB7` = **XTAL2**, `PB5` = **D13 LED** |
| **Port D** | `PD0` = **RX**, `PD1` = **TX**, `PD2/PD3` = INT0/INT1     |
| **Power**  | **VCC 5 V** (7), **GND** (8, 22), **AVCC** (20), **AREF** |
| **PWM**    | ~3, ~5, ~6, ~9, ~10, ~11                                  |

Inside: **CPU, Flash, RAM, EEPROM, timers/counters, serial UART, interrupts, ADC, analog comparator, I/O lines**. 28-pin DIP.

**Uno board parts:** USB jack + **USB-to-serial** (TX/RX LEDs), **16 MHz crystal**, **reset button**, **ICSP header**, **D13 LED**, **5 V / 3.3 V LDO regulators**, **DC power jack**, **500 mA resettable fuse**, power pins, **analog in A0–A5**, **digital I/O 0–13**. The **Leonardo** board uses the **ATmega32u4**.

## Arduino

- **Open source single-microcontroller prototyping board**; created **2005 by Massimo Banzi and David Cuartielles**; a **family of boards** for artists, hackers, hobbyists, professionals.
- Pins **read or output digital/analog voltages between 0 and 5 V**; sensors, LEDs, motors, speakers, servos plug straight in.
- Programs are **C/C++ sketches** written in the free **Arduino IDE** and **uploaded via USB**; afterwards the board runs **standalone** (just power).
- **Processing**-derived environment; used for standalone interactive objects or tethered to a PC.

| Inputs                                       | Outputs              |
| -------------------------------------------- | -------------------- |
| buttons, switches                            | lights, noise-makers |
| movement / temperature / light / gas sensors | motors, pumps, LCDs  |

- **Sensor** — converts a **real-world measurement into an electrical signal**. **Actuator** — converts an **electrical signal into a physical action**. An **interactive device** senses, **processes** through software, then acts.

## Shields

Plug-on boards adding a function: a **6-relay shield** (6 relays, 6 digital + 6 analog inputs, status LEDs; for Duemilanove/UNO/Seeeduino) and a **wireless shield** using the **MRF24J40MA** transceiver (**IEEE 802.15.4, 2.4 GHz**).

## Getting started (9 steps)

1. Install the **IDE** -> 2. Connect via **USB** -> 3. Install drivers -> 4. Launch the IDE -> 5. Select the **board** -> 6. Select the **serial port** -> 7. Build the circuit -> 8. Write the sketch -> 9. **Upload**.

```cpp
// Sketch structure: setup() runs once, loop() repeats forever
void setup() {
  pinMode(13, OUTPUT);            // pin 13 = onboard LED
}
void loop() {
  digitalWrite(13, HIGH);         // LED on
  delay(1000);
  digitalWrite(13, LOW);          // LED off
  delay(1000);
}
```

Flow: **compile -> upload -> TX/RX flash -> the sketch runs**.

<RecallQuiz :questions="[
  { q: 'A microcontroller is…', options: ['A computer on one chip', 'A CPU without memory', 'A board holding a CPU'], answer: 0, why: 'One chip with processor, memory and I/O.' },
  { q: 'Which ATmega328 pins carry RX and TX?', options: ['PB5 and PB6', 'PD0 and PD1', 'PC6 and PC7'], answer: 1, why: 'PD0 = RXD, PD1 = TXD; PB5 is the D13 LED, PC6 is RESET.' },
  { q: 'Arduino pins work over which voltage range?', options: ['0–3.3 V', '0–5 V', '0–12 V'], answer: 1, why: 'Digital and analog pins read/output 0 to 5 V.' },
  { q: 'A shield is…', options: ['Extra program memory', 'A plug-on board adding a function', 'A second microcontroller'], answer: 1, why: 'A shield stacks on the board and adds a peripheral.' }
]" />

_5 min read (source: 11 min)_
