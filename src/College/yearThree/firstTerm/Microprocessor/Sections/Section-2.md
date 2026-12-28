---
title: Section 2
prev:
  text: "Section 1"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-1"
next:
  text: "Section 3"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-3"
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Microprocessor - Section 2: RGB LED, Buzzer, PWM, Potentiometer, Push-Button

## RGB LED and buzzer

- **RGB LED** mixes **red, green, and blue** to emit different colors; it is three LEDs in one case with **4 leads** (R, common, G, B).
- Common **cathode** connects the shared lead to GND; common **anode** connects it to `+`.
- Code pins: `B=6`, `G=5`, `R=3`; each color pin has a series resistor.
- **Buzzer/beeper** produces sound; in the task, buzzer pin `13` and LED pin `5` both toggle with `delay(1000)`.

```cpp
// RGB LED: turn blue on, green on, then red on, 1 s each
digitalWrite(B, HIGH); digitalWrite(G, LOW); digitalWrite(R, LOW);
delay(1000);  // repeat with G HIGH, then R HIGH, others LOW
```

## Analog, digital, and PWM

- **Analog signal**: continuous waveform changing smoothly over time. **Digital signal**: discrete, often only 0 and 1.
- **PWM** (Pulse Width Modulation) controls analog devices with a digital output; **duty cycle** sets average voltage.
- `analogWrite` duty cycle at 5 V: **0%=0**, **25%=64**, **50%=127**, **75%=191**, **100%=255**.

## Potentiometer and push-button

- **Potentiometer**: three pins **Vcc, Signal, GND**; returns **0-1023** proportional to the voltage applied to the analog pin.
- Read code: `pinMode(A0, INPUT); Serial.begin(9600); sensorValue=analogRead(A0); Serial.println(sensorValue); delay(10);`.
- LED control: `pinMode(3, OUTPUT); analogWrite(3, analogRead(A0));`.
- Bonus fade: pin `10`; `for (i=0; i<255; i++) { analogWrite(10,i); delay(10); }` then count down.
- **Push-button**: 4-pin tactile switch. With a **pull-down** resistor, `Vout` is **HIGH when pressed**; with a **pull-up** resistor, `Vout` is **LOW when pressed**.

## Summary

- RGB LED has 4 leads; pins B=6, G=5, R=3 in the example.
- PWM maps duty cycle to 0-255: 50% = 127, 100% = 255.
- Potentiometer reads 0-1023 on an analog pin; analogWrite drives an LED from it.
- Pull-down gives HIGH when pressed; pull-up gives LOW when pressed.

<RecallQuiz :questions="[
  { q: 'Which analogWrite value gives 25% duty cycle?', options: ['64', '127', '191'], answer: 0, why: 'The PWM slide maps 25% to analogWrite(64); 127 is 50% and 191 is 75%.' },
  { q: 'What range does analogRead return from a potentiometer?', options: ['0-255', '0-1023', '0-5'], answer: 1, why: 'The slide states it returns a number between 0 and 1023 proportional to the applied voltage.' },
  { q: 'With a pull-up resistor, what is Vout when the button is pressed?', options: ['HIGH', 'LOW', 'Floating'], answer: 1, why: 'Pressing the button connects Vout to ground in the pull-up circuit, so Vout is LOW when pressed.' }
]" />

_2 min read (source: 2 min)_
