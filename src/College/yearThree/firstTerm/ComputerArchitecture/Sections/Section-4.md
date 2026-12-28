---
title: Section 4
prev:
  text: "Section 3"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Sections/Section-3"
next:
  text: "Section 5"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Sections/Section-5"
---

# Computer Architecture - Section 4: The FLAGS Register

<script setup>
import FlagsViz from '@viz/FlagsViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Why Flags Exist

What separates a computer from other machines is its **ability to make decisions**, and every decision is based on the **current state of the processor**. In the 8086 that state is **nine individual bits called flags**, held in the **FLAGS register** (drawn across bits 15–0 of a 16-bit register).

| Kind              | Role                                                      | Flags                              |
| ----------------- | --------------------------------------------------------- | ---------------------------------- |
| **Status flags**  | **reflect the result** of the instruction just executed   | `CF`, `PF`, `AF`, `ZF`, `SF`, `OF` |
| **Control flags** | **enable or disable** certain operations of the processor | `TF`, `IF`, `DF`                   |

A control-flag example from the slides: **if `IF` (Interrupt Flag) is 0, keyboard inputs are ignored** by the processor.

### Status flags

| Flag   | Name            | Set (=1) when                                                                                                          |
| ------ | --------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **CF** | Carry           | a **carry out of the msb** on addition, or a **borrow into the msb** on subtraction; also affected by shift and rotate |
| **PF** | Parity          | the **low byte** of the result has an **even** number of one bits (0 if odd)                                           |
| **AF** | Auxiliary carry | a **carry out of bit 3** on addition, or a **borrow into bit 3** on subtraction — used in **BCD** operations           |
| **ZF** | Zero            | the **result is zero**                                                                                                 |
| **SF** | Sign            | the **msb of the result is 1** (negative under signed interpretation)                                                  |
| **OF** | Overflow        | a **signed overflow** occurred                                                                                         |

- `AF` example: `29H + 4CH = 75H` with **AF = 1**, because the low nibble `9 + C` carries out of bit 3.
- `PF` example: result `FFFE` -> low byte `11111110` has **seven** one bits, so **PF = 0**.

### Control flags

- **TF** (Trap Flag) — single-step/trap control.
- **IF** (Interrupt Flag) — when 0, interrupts (keyboard input) are ignored.
- **DF** (Direction Flag) — string instruction direction.

## Overflow

**Overflow** exists because the **range of numbers representable in a computer is limited**. When an operation's result falls outside that range, the **truncated result that is stored is incorrect**.

**When does signed overflow happen?**

| Operation                                 | Overflow?                                                 |
| ----------------------------------------- | --------------------------------------------------------- |
| Addition of **same-sign** numbers         | **Yes**, when the sum has the **opposite sign**           |
| Addition of **different-sign** numbers    | **Never**                                                 |
| Subtraction of **different-sign** numbers | Equivalent to adding same-sign numbers — **can overflow** |
| Subtraction of **same-sign** numbers      | **Never**                                                 |

## How Instructions Affect the Flags

| Instruction    | Flags affected    |
| -------------- | ----------------- |
| **MOV / XCHG** | **none**          |
| **ADD / SUB**  | **all**           |
| **INC / DEC**  | **all except CF** |

<FlagsViz />

## Worked examples

### `ADD AX, BX` with AX = FFFFh, BX = FFFFh

```text
   FFFFh
 + FFFFh
  1FFFEh  = 1111 1111 1111 1110 b (stored FFFEh)
```

- **SF = 1** — msb of the result is 1.
- **PF = 0** — low byte has **7** (odd) one bits.
- **ZF = 0** — result is nonzero.
- **CF = 1** — carry out of the msb.
- **OF = 0** — stored result's sign is the same as the operands' signs.

### `ADD AL, BL` with AL = 80h, BL = 80h

```text
   80h
 + 80h
  100h   (stored 00h)
```

- **SF = 0** (msb 0) · **PF = 1** (all result bits zero) · **ZF = 1** · **CF = 1** · **OF = 1** (both operands negative, result 0).

### `SUB AX, BX` with AX = 8000h, BX = 0001h

```text
   8000h
 - 0001h
   7FFFh  = 0111 1111 1111 1111 b
```

- **SF = 0** · **PF = 1** (eight one bits in the low byte) · **ZF = 0** · **CF = 0** (smaller unsigned from larger) · **OF = 1** (negative minus positive gave a positive).

### `MOV AX, -5`

**No flags are affected** by `MOV`.

> [!WARNING] PF looks only at the low byte
> Even for a 16-bit result, **parity is computed over the low byte only**. Counting one bits in the whole word is the fastest way to get a parity question wrong.

> [!NOTE] CF and OF are different overflows
> `CF` reports an **unsigned** overflow (carry/borrow at the msb); `OF` reports a **signed** overflow (sign flipped unexpectedly). A result can set one, the other, both, or neither.

<RecallQuiz :questions="[
  { q: 'Which instruction leaves CF unchanged while still setting other flags?', options: ['ADD', 'INC', 'SUB'], answer: 1, why: 'INC and DEC affect all flags except CF; ADD and SUB affect all of them.' },
  { q: 'PF is set when the result is FFFEh. Which claim is true?', options: ['PF = 0, an odd number of low-byte bits', 'PF = 1, an even number of low-byte bits', 'PF cannot be determined from FFFEh'], answer: 0, why: 'The low byte FEh = 11111110 has seven one bits, an odd count, so PF = 0.' },
  { q: 'AF = 1 signals a carry out of which bit?', options: ['Bit 3', 'Bit 7', 'Bit 15'], answer: 0, why: 'AF is the auxiliary carry from bit 3 between nibbles, used by BCD operations.' },
  { q: 'When is signed overflow impossible?', options: ['Adding numbers with different signs', 'Adding numbers with the same sign', 'Subtracting numbers with different signs'], answer: 0, why: 'Different-sign addition always yields a value inside range; same-sign addition and different-sign subtraction can overflow.' },
  { q: 'Which flag is a control flag rather than a status flag?', options: ['SF', 'IF', 'ZF'], answer: 1, why: 'IF disables interrupts when cleared; SF and ZF report the result of the last operation.' }
]" />

_6 min read (source: 7 min)_
