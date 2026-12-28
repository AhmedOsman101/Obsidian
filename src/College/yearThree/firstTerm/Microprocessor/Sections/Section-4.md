---
title: Section 4
prev:
  text: "Section 3"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-3"
next:
  text: "Section 5"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-5"
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Microprocessor - Section 4: LDR and Ultrasonic Sensors

## LDR sensor

- **LDR** (Light Dependent Resistor / **photoresistor**) is a light-controlled variable resistor; its resistance **decreases as light intensity increases**.
- In the dark: several **MΩ**; in the light: a few hundred **Ω**.
- **Voltage divider**: **Vout = Vin × R2/(R1+R2)**; solving for the LDR: **R2 = (Vout × R1)/(Vin − Vout)**.
- Wiring: **LDR from 5V to A0**, fixed **R1 from A0 to GND**; the analog input reads the divider midpoint.
- Code: `value = analogRead(A0); value = (value/1023)*5; res = (1000*value)/(5-value); Serial.println(res); delay(100);` where `1000` is R1 in ohms.
- Task: controlling an LED by the LDR sensor (wiring given, code to write).

## Ultrasonic sensor

- Ultrasonic sensors measure distance by emitting an ultrasonic wave and timing the reflection from the target; module **HC-SR04** pins: **Vcc, Trig, Echo, GND**.
- Set **Trig HIGH for 10 µs** to send an **8-cycle** sonic burst; **Echo** outputs the travel time in **microseconds**.
- Distance: **L = 1/2 × T × C**; the `1/2` accounts for the go-and-return path.
- Worked example: target at **10 cm**, speed of sound **v = 340 m/s = 0.034 cm/µs**; `t = s/v = 10/0.034 = 294 µs`; `s = t × 0.034 / 2`.
- Code: `trigPin = 9`, `echoPin = 10`; `digitalWrite(trigPin, LOW); delayMicroseconds(2); digitalWrite(trigPin, HIGH); delayMicroseconds(10); digitalWrite(trigPin, LOW);` then `duration = pulseIn(echoPin, HIGH); distance = duration * 0.034 / 2;`.

## Summary

- LDR resistance falls with light: MΩ in dark, hundreds of Ω in light.
- Voltage divider gives **R2 = Vout × R1/(Vin − Vout)**; code computes `res = (1000*value)/(5-value)`.
- Ultrasonic: 10 µs Trig pulse, 8-cycle burst, Echo time in µs.
- Distance **L = 1/2 × T × C**; 10 cm example gives **294 µs** with C = 0.034 cm/µs.

<RecallQuiz :questions="[
  { q: 'How does an LDR resistance change with light?', options: ['It increases', 'It decreases', 'It stays constant'], answer: 1, why: 'A photoresistor decreases in resistance as incident light intensity increases.' },
  { q: 'How long must Trig stay HIGH to start an ultrasonic burst?', options: ['2 µs', '10 µs', '100 µs'], answer: 1, why: 'The sensor needs a 10 µs HIGH trigger to emit the 8-cycle sonic burst.' },
  { q: 'Using C = 0.034 cm/µs, what Echo time matches 10 cm?', options: ['294 µs', '340 µs', '147 µs'], answer: 0, why: 'The round trip is 20 cm at 0.034 cm/µs, giving t = 10/0.034 = 294 µs.' }
]" />

_2 min read (source: 2 min)_
