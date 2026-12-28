---
title: Section 3
prev:
  text: "Section 2"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-2"
next:
  text: "Section 4"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-4"
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Microprocessor - Section 3: Push-Button, Buzzer Tones, LM35 Sensor

## Push-button and buzzer tasks

- **Task 1**: pull-down **10 kΩ**, button pin **5**, LED pin **13** via **220 Ω**; `digitalRead(5)==HIGH` lights the LED.
- **Task 2**: button pin **8**, buzzer pin **9**; tones **1000 Hz, 250 Hz, 750 Hz**, **1000 ms** each; `noTone(9)` on release.
- **Task 3**: combine button, LED, and buzzer.

```cpp
// Task 2: three tones while the button is held
if (digitalRead(8) == HIGH) {
  tone(9, 1000); delay(1000);
  tone(9, 250);  delay(1000);
  tone(9, 750);  delay(1000);
} else noTone(9);
```

## LM35 temperature sensor

- Features: calibrated in **Celsius**, linear **+10 mV/°C**, range **−55°C to 150°C**, supply **4 V to 30 V**.
- Transfer function: **VOUT = 10 mV/°C × T** (0°C = 0 V).
- Code: `temp_adc_val = analogRead(A0); volt_val = temp_adc_val * 4.88; temp_val = volt_val / 10;` then print `Temperature = ... Degree Celsius` every `1000 ms`; **4.88 mV** is one ADC step (5 V / 1023).
- Task **Temperature Alert System** wires LM35, buzzer, and LED together.

## Summary

- Tasks 1-3: button input, LED output with 220 Ω, buzzer pin 9 with three tones.
- LM35: 10 mV/°C, −55°C to 150°C, 4-30 V, VOUT = 10 mV/°C × T.
- Code converts ADC to voltage with 4.88, then voltage to Celsius by dividing by 10.

<RecallQuiz :questions="[
  { q: 'What is the LM35 scale factor?', options: ['10 mV/°C', '1 mV/°C', '100 mV/°C'], answer: 0, why: 'The LM35 has a linear +10 mV/°C scale factor.' },
  { q: 'Which pin drives the buzzer in Task 2?', options: ['Pin 5', 'Pin 8', 'Pin 9'], answer: 2, why: 'Task 2 uses pin 8 for the button and pin 9 for the buzzer.' },
  { q: 'Which factor converts the LM35 ADC reading to millivolts?', options: ['4.88', '10', '1023'], answer: 0, why: 'The code multiplies temp_adc_val by 4.88, one 5 V ADC step, then divides by 10 for °C.' }
]" />

_1 min read (source: 1 min)_
