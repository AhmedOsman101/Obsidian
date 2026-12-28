---
title: Lecture 3
prev:
  text: "Lecture 2"
  link: "/College/yearThree/firstTerm/Microprocessor/Lectures/Lecture-2"
next: false
---

# Microprocessor - Lecture 3: Sensors and Actuators

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Inputs: sensors

| Component         | Senses            | Pins                                     |
| ----------------- | ----------------- | ---------------------------------------- |
| **LM35**          | temperature       | **1 = 4–20 V, 2 = OUT, 3 = GND**         |
| **HC-SR04**       | distance          | **VCC +5 V, Trig (out), Echo (in), GND** |
| **LDR**           | light             | 2 legs, **non-polarized**                |
| **PIR**           | motion (infrared) | **VCC 5 V, GND, OUT** (digital)          |
| **MQ-5 gas**      | gas / smoke       | **VCC, GND, D0, A0**                     |
| **IR Tx/Rx pair** | IR beam           | 2 legs each                              |
| **IR obstacle**   | object in front   | **Vcc, Gnd, Out**                        |
| **Sound**         | sound level       | **GND, VCC, OUT**                        |
| **Flame**         | fire (IR)         | **5 V, GND, OUT, analog**                |
| **Soil moisture** | water in soil     | **VCC, GND, A0, D0**                     |
| **Rain drop**     | water on pad      | **VCC, GND, A0, D0**                     |
| **4×4 keypad**    | key press         | **8 pins**: R1–R4, C1–C4                 |

### LM35 temperature sensor

```cpp
// LM35 = 10 mV per °C; 10-bit ADC on 5 V: 1024 bins (0..1023)
temp = (5.0 * analogRead(tempPin) * 100.0) / 1024;
```

- **×100** converts volts to °C (**1 °C = 10 mV**); **1024** is the bin count, not the max reading.

### HC-SR04 ultrasonic

- Send a pulse, measure the **echo time**, then **distance = echo_time × speed of sound / 2** (round trip).

### LDR and PIR

- **LDR** — _Light Dependent Resistor_: **N-type semiconductor** (silicon **doped with a valency-5 element, commonly arsenic**). **Resistance falls as light rises**; non-polarized; used in a **divider with a fixed resistor** into an analog pin.
- **PIR** — **Passive Infrared**, it only _detects_ IR from bodies, never emits. Board: **BISS0001** chip, **delay-time pot**, **sensitivity pot**, **retrigger jumper**, **3 V regulator**, protection diode; output is **digital HIGH on motion**.

### Other modules

- **Flame** uses an **IR receiver** (sees a flame's IR): **sensitivity pot**, both **analog and digital** outputs.
- **MQ-5 gas**: mesh cap; **D0** = threshold trip, **A0** = analog concentration.
- **IR obstacle avoidance**: IR **emitter + receiver** on one board, **distance-adjust pot**, **power LED** and **obstacle LED**.
- **Sound**: electret mic + amplifier, 3-pin **GND/VCC/OUT**.
- **Soil moisture**: two probes measure soil conductance through an **A0/D0** module; **rain drop** = interdigitated **resistive pad** + controller (**A0/D0**) — water shorts the tracks.

### 4×4 keypad

- **16 keys in a matrix**: **4 rows (R1–R4)** and **4 columns (C1–C4)** -> only **8 pins** instead of 16.
- Header order: **PIN 1 = COL4 … PIN 4 = COL1, PIN 5 = ROW4 … PIN 8 = ROW1**.
- Scanning pulls one row LOW and reads the columns to find the closed switch.

## Outputs: actuators

| Component    | Function                      | Interface                     |
| ------------ | ----------------------------- | ----------------------------- |
| **Servo**    | goes to a commanded **angle** | power, **control (PWM)**, GND |
| **DC motor** | continuous rotation           | 2 leads, **needs a driver**   |
| **L298N**    | dual **H-bridge**             | IN1–IN4, ENA/ENB, 12 V in     |

- **Servo**: DC motor + **gearbox** + **feedback potentiometer** inside; the pot reports the current angle, so **pulse width selects position**, not speed. A **horn** mounts on the output spline; "continuous rotation" servos behave as speed-controlled motors.
- **DC motor**: two terminals, **polarity reverses direction**; its current is far beyond an Arduino pin, so it needs a driver.
- **L298N** — two H-bridges: **Out1/Out2 = Motor A**, **Out3/Out4 = Motor B**; **IN1–IN4** set direction, **ENA/ENB** enable each motor and take **PWM** for speed (jumper in = always enabled); **12 V** input, **GND**, onboard **5 V regulator** with a 5 V output, **heatsink** (the bridges run hot).

<RecallQuiz :questions="[
  { q: 'Which LM35 line is correct?', options: ['temp = (5.0 * analogRead(pin) * 100.0) / 1024', 'temp = analogRead(pin) / 1024', 'temp = 5.0 * 100.0 / analogRead(pin)'], answer: 0, why: '100 scales volts at 10 mV/°C to °C; 1024 is the 10-bit bin count.' },
  { q: 'A PIR sensor outputs…', options: ['an analog voltage', 'a digital 5 V signal', 'a PWM signal'], answer: 1, why: 'Module OUT goes digital HIGH on motion.' },
  { q: 'A 4×4 keypad needs how many pins?', options: ['4', '8', '16'], answer: 1, why: '4 rows + 4 columns = 8 pins.' },
  { q: 'ENA/ENB on the L298N…', options: ['set direction', 'enable the motor / take PWM', 'power the logic'], answer: 1, why: 'They enable each bridge; PWM there sets speed.' },
  { q: 'An LDR is…', options: ['polarized', 'non-polarized', 'limited to 5 V'], answer: 1, why: 'Either leg can go either way.' }
]" />

_5 min read (source: 11 min)_
