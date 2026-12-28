---
title: Section 7
prev:
  text: "Section 6"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-6"
next: false
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Microprocessor - Section 7: DC Motor, H-Bridge, and Servo Motor

## DC motor

- A **DC motor** converts electrical energy into mechanical energy; electricity and a magnetic field produce torque that turns the rotor.
- Construction parts: **armature**, **commutator segments**, **brushes**, north and south **poles**.

## H-bridge

- An **H-bridge** uses **four switches** (transistors, usually **MOSFETs**) arranged like the letter H, with the motor as the crossbar; it reverses voltage polarity to control direction and speed.
- **Forward**: switches **1 and 4** (top-left and bottom-right) close, current flows one way.
- **Reverse**: switches **2 and 3** (top-right and bottom-left) close, current reverses.
- **Speed control (PWM)**: rapid on/off pulses change the average voltage sent to the motor.
- **L298N module pins**: 1 motor1 `+`; 2 motor1 `-`; 3 12V jumper (remove if supply >12V, enables onboard 5V regulator); 4 motor supply max **35V DC**; 5 GND; 6 5V output if 12V jumper in place; 7 motor1 enable jumper/PWM; 8-11 IN1-IN4; 12 motor2 enable jumper/PWM; 13 motor2 `+`; 14 motor2 `-`.

```cpp
// DC motor with H-bridge: enb=6 (PWM), in3=7, in4=8
void slow() { analogWrite(enb, 128); }   // half speed
void fast() { analogWrite(enb, 255); }   // full speed
void loop() {
  digitalWrite(in3, LOW); digitalWrite(in4, HIGH);  // one direction
  slow(); delay(5000); fast(); delay(5000);
  digitalWrite(in3, HIGH); digitalWrite(in4, LOW);  // reverse direction
  slow(); delay(5000); fast(); delay(5000);
}
```

- Supply in wiring: **5-12V** motor supply; Arduino ground and H-bridge ground are shared.

## Servo motor

- A **servo motor** precisely controls position, speed, and angle; it moves to a specific angle and holds it, unlike a DC motor that spins continuously.
- Controlled by **PWM**: pulse width sets position; standard servos rotate about **0° to 180°**; some rotate continuously.
- Built-in control circuitry: small **DC motor**, **gear train**, **potentiometer**, and **control unit** inside the case.
- Wiring: signal to a digital pin (pin 9 in the slide), VCC to 5V, GND to GND.

```cpp
// Servo sweep: 0 to 180 degrees, 1 degree every 15 ms
#include <Servo.h>
Servo myservo;
void setup() { myservo.attach(5); }      // slide comment says pin 9, code uses 5
void loop() {
  for (int pos = 0; pos <= 180; pos += 1) { myservo.write(pos); delay(15); }
  for (int pos = 180; pos >= 0; pos -= 1) { myservo.write(pos); delay(15); }
}
```

> [!WARNING] Slide discrepancy
> The Sweep code calls `myservo.attach(5)` while its comment and the wiring diagram show pin 9. Match the wiring you build: attach to the pin actually wired.

## Summary

- DC motor: electrical energy to mechanical energy; armature, commutator, brushes, poles.
- H-bridge: 4 switches; forward closes S1 and S4, reverse closes S2 and S3; PWM sets speed.
- L298N: max motor supply 35V DC, 12V jumper enables 5V regulator, pins 8-11 are IN1-IN4.
- Servo: PWM pulse width controls 0°-180°, holds position; `Servo.h`, `attach`, `write`.

<RecallQuiz :questions="[
  { q: 'Which H-bridge switches close for forward rotation?', options: ['S1 and S4', 'S2 and S3', 'S1 and S2'], answer: 0, why: 'Forward closes switches 1 and 4 (top-left and bottom-right); reverse closes 2 and 3.' },
  { q: 'What is the maximum motor supply voltage for the L298N module?', options: ['12V DC', '35V DC', '5V DC'], answer: 1, why: 'Pin 4 accepts a motor supply up to a maximum of 35V DC; remove the 12V jumper above 12V.' },
  { q: 'How is a servo motor position commanded?', options: ['PWM pulse width', 'Analog voltage', 'Serial bytes'], answer: 0, why: 'The servo is controlled by PWM signals; the position is set by sending a pulse of varying width.' },
  { q: 'What is the standard rotation range of most servo motors?', options: ['0° to 90°', '0° to 180°', '0° to 360°'], answer: 1, why: 'The slide says most standard servos rotate about 0° to 180°, with some special types rotating continuously.' }
]" />

_3 min read (source: 3 min)_
