---
title: Section 5
prev:
  text: "Section 4"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-4"
next:
  text: "Section 6"
  link: "/College/yearThree/firstTerm/Microprocessor/Sections/Section-6"
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Microprocessor - Section 5: 7-Segment Display and LCD

## 7-segment display

- **7-segment display (SSD)** displays decimal numerals using segments **a-g** plus decimal point **dp**.
- **Common anode** pins connect to Vcc; **common cathode** pins connect to GND; each segment needs a current-limiting resistor.
- Sketch pin map: `#define A 2`, `B 3`, `C 4`, `D 5`, `E 6`, `F 7`, `G 8`.
- **Task 1**: button press counts **0 to 9**, next press counts **9 to 0**.
- Code details: button pin **9** with `INPUT_PULLUP` (**active LOW**); debounce `delay(200)`; each digit shown `delay(700)`; `digits[10][7]` holds patterns, e.g. **0 = 1,1,1,1,1,1,0**; `displayDigit()` writes segment i on pin `2+i`.

## Liquid Crystal Display (LCD)

- **16x2 LCD** has **16 pins**: VSS, VDD, V0, RS, R/W, E, D0-D7, A, K.
- Wiring: **RS->12**, **E->11**, **D4->5**, **D5->4**, **D6->3**, **D7->2**; R/W->GND; VSS->GND; VCC->5V.
- Contrast: **10K resistor/potentiometer** ends to +5V and GND, wiper to **V0 (pin 3)**.

```cpp
// Print two lines on a 16x2 LCD (RS, E, D4, D5, D6, D7)
#include <LiquidCrystal.h>
LiquidCrystal lcd_1(12, 11, 5, 4, 3, 2);
void setup() { lcd_1.begin(16, 2); }
void loop() {
  lcd_1.setCursor(2, 0); lcd_1.print("hello world!");
  lcd_1.setCursor(1, 1); lcd_1.print("Microprocessor");
}
```

- Task: display ultrasonic and LM35 readings on the LCD.
- Output puzzle: `setCursor(1,0); print("I")`, then `(5,0) "LOVE"`, then `(10,0) "IEEE"`, each for `1000 ms` after `lcd.clear()`.
- Slide "Peace Love Code" uses **custom characters** (`createChar`).

## Summary

- SSD: 7 segments a-g plus dp; common anode to Vcc, common cathode to GND; pins A=2 to G=8.
- Task 1: active-LOW button on pin 9 counts 0->9 then 9->0, debounce 200 ms, 700 ms per digit.
- LCD: 16 pins, 4-bit wiring RS=12, E=11, D4-D7=5,4,3,2; pot wiper to V0.
- `lcd.begin(16,2)` and `setCursor(col,row)` place text; custom chars draw icons.

<RecallQuiz :questions="[
  { q: 'Which Arduino pin does Task 1 wire to segment A?', options: ['Pin 2', 'Pin 3', 'Pin 8'], answer: 0, why: 'The sketch defines A as 2, B as 3, through G as 8.' },
  { q: 'In the LCD circuit, where does the 10K pot wiper connect?', options: ['RS pin 4', 'V0 pin 3', 'VDD pin 2'], answer: 1, why: 'The LCD circuit notes say the wiper goes to LCD V0 pin 3 for contrast.' },
  { q: 'How many pins does a 16x2 LCD have?', options: ['8 pins', '14 pins', '16 pins'], answer: 2, why: 'The slide states the 16x2 LCD has a total of 16 pins, from VSS to K.' }
]" />

_2 min read (source: 2 min)_
