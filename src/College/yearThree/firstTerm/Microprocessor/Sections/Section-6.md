---
title: Section 6
prev:
  text: "Section 5"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-5"
next:
  text: "Section 7"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-7"
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Microprocessor - Section 6: PIR, Flame, and MQ5 Gas Sensors

## Passive Infra-Red (PIR) sensor

- **PIR** sensors sense motion by detecting **infrared (IR) radiation**, the heat energy emitted by warm-blooded humans and animals.
- At the heart is a **pyroelectric sensor** that generates a small electrical signal when IR radiation changes.
- **Passive** means the sensor **emits no energy**; it only receives IR from other objects.
- The white dome is a **Fresnel lens**: collects IR from a wide area, focuses it on the sensor, and increases range, sensitivity, and field of view.
- Module pins: **GND, OUT, VCC**; sensitivity up to **7 m**; delay time **0.3 s to 5 min**; repeatable and non-repeatable trigger pots.
- Code: `pirPin = 2`, `ledPin = 13`; when `digitalRead(pirPin) == HIGH`, LED on, print `"Motion Detected!"`, else LED off, print `"No Motion"`; `delay(200)`.

## Flame sensor

- Sensitive to flame and radiation; detects ordinary light at **760 nm-1100 nm**; detection up to **100 cm**; **60 degree** viewing angle.
- Pins: **VCC 3.3V-5V, GND, AO (analog output), DO (digital output)**; sensitivity adjust pot and signal indicator on board.
- Code: `flamePin = A0`, `buzzerPin = 9`, `ledPin = 12`; `flameValue = analogRead(flamePin)`; if `flameValue < 300` turn LED on, `tone(buzzerPin, 1000)`, print `"Flame Detected!"`; else LED off, `noTone(buzzerPin)`; `delay(200)`.

## MQ5 gas sensor

- **MQ5** detects **LPG** concentrations; module wiring: red = **5V**, black = **GND**, blue = **AO** (to an analog pin).

## Summary

- PIR: passive IR motion sensor with pyroelectric element and Fresnel lens; OUT to pin 2, LED on pin 13.
- Flame sensor: 760-1100 nm, up to 100 cm, 60° angle; analog pin A0, alarm below 300, buzzer pin 9, LED pin 12.
- MQ5: LPG gas sensor with analog output (red 5V, black GND, blue AO).

<RecallQuiz :questions="[
  { q: 'Why is the PIR sensor called passive?', options: ['It emits no energy', 'It uses no power', 'It has no lens'], answer: 0, why: 'Passive means the sensor does not emit energy or radiation; it only receives infrared energy.' },
  { q: 'What does the Fresnel lens do on a PIR module?', options: ['Cools the sensor', 'Focuses IR and widens coverage', 'Converts to digital'], answer: 1, why: 'The white dome collects IR from a wide area, focuses it, and increases range and sensitivity.' },
  { q: 'Which flame sensor reading triggers the alarm in the code?', options: ['flameValue > 300', 'flameValue < 300', 'flameValue == 0'], answer: 1, why: 'The code turns the LED and buzzer on when flameValue is below 300.' }
]" />

_2 min read (source: 2 min)_
