---
title: Section 3
prev:
  text: "Section 2"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Sections/Section-2"
next:
  text: "Section 4"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Sections/Section-4"
---

# Computer Architecture - Section 3: Reading 8086 Assembly Code, Step by Step

<script setup>
import Trace8086Viz from '@viz/Trace8086Viz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Program structure (emu8086)

```asm
org 100h                ; .COM-style origin: code starts at offset 100h
.DATA
  ; define variables here
.CODE
MAIN PROC
  mov ax, @data         ; first two lines make DS point at the data segment
  mov ds, ax
MAIN ENDP               ; MAIN PROC ... MAIN ENDP is the main procedure
; other procedures
END MAIN
ret
```

- `.DATA` holds variables and constants; `.CODE` holds executable instructions.
- **`mov ax, @data` then `mov ds, ax`** loads the data-segment address into DS — every program starts with these two lines before touching a variable.

## DOS interrupt `INT 21h`: I/O services

**AH selects the service**; the `INT 21h` instruction calls DOS.

| AH      | Service               | Operand / result                                                                   |
| ------- | --------------------- | ---------------------------------------------------------------------------------- |
| **01h** | read one character    | ASCII code of the key arrives in **AL**                                            |
| **02h** | display one character | character to print goes in **DL**                                                  |
| **09h** | display a string      | **DX** holds its address (use **`LEA DX, msg`**); the string **must end with `$`** |

`0Dh` = carriage return, `0Ah` = new line.

```asm
; print one character
mov ah, 02h
mov dl, '*'
int 21h

; print a string (dx..$ terminator)
lea dx, msg
mov ah, 09h
int 21h

msg db 'Hello, World!$'          ; output: Hello, World!
; new line inside a string: msg db 'Hi',0Dh,0Ah,'Bye$'
```

## Tracing the worked program

```asm
org 100h
mov ax, 3F0Ah
mov al, 0FAh
mov bl, 12
mov bh, 23
mov cx, 1234o
mov dx, 10010011b
mov al, dl
mov [270h], 1Ah
mov ch, [270h]
ret
```

<Trace8086Viz />

Conversion table for the same numbers:

| Instruction        | Base    | Hex    |
| ------------------ | ------- | ------ |
| `mov ax,3F0Ah`     | hex     | `3F0A` |
| `mov bl,12`        | decimal | `0C`   |
| `mov bh,23`        | decimal | `17`   |
| `mov cx,1234o`     | octal   | `029C` |
| `mov dx,10010011b` | binary  | `0093` |

- Suffixes: **`o` octal, `b` binary, `h` hex**; a **plain number is decimal**.
- `mov al, 0FAh` shows the **high/low byte split**: **AH stays `3F`** while AL becomes `FA`.
- `mov al, dl` copies **DL into AL**, so AX ends as `3F93` — the final value comes from DX.
- `mov [270h], 1Ah` **writes** a byte to memory; `mov ch, [270h]` **reads the same byte back**, changing CX from `029C` to `1A9C`.
- Final registers: **AX = 3F93h, BX = 170Ch, CX = 1A9Ch, DX = 0093h**; **IP = 0154h** at the `ret`.

> [!NOTE] Brackets mean memory
> `mov ch, [270h]` loads the **contents** of address 270h; without brackets, `270h` would be the immediate value. The size of the access follows the register in the instruction — `ch` is a byte.

<RecallQuiz :questions="[
  { q: 'Which AH value makes INT 21h print a string that ends with $?', options: ['01h', '02h', '09h'], answer: 2, why: 'AH=09h prints the string addressed by DX; AH=01h reads a character and AH=02h prints one character.' },
  { q: 'After mov ax,3F0Ah then mov al,0FAh, AX equals…', options: ['3FFA', '00FA', '3F0A'], answer: 0, why: 'AH is untouched at 3F while AL is overwritten with FA.' },
  { q: 'Which value does 1234o produce in CX?', options: ['029C', '1234', '0A4C'], answer: 0, why: '1234 octal = 668 decimal = 029Ch.' },
  { q: 'What do the first two lines mov ax,@data / mov ds,ax do?', options: ['Set the stack pointer', 'Point DS at the data segment', 'Clear the registers'], answer: 1, why: 'They load the data-segment address into DS so named variables can be addressed.' }
]" />

_4 min read (source: 4 min)_
