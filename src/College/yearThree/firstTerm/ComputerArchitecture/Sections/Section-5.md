---
title: Section 5
prev:
  text: "Section 4"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Sections/Section-4"
next: false
---

# Computer Architecture - Section 5: Program Logic and Control — Logic, Shift, and Rotate

<script setup>
import BitOpsViz from '@viz/BitOpsViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Why Bit Manipulation Matters

**Logic, shift, and rotate instructions** change the **bit pattern** in a byte or word. This ability to manipulate bits is **generally absent from high-level languages (except C)** — one of the important reasons to program in assembly. Typical uses: **check a bit** in a register or memory location, **clear** or **set** register contents.

## Logic Instructions

**AND, OR, XOR, NOT, TEST.**

| a   | b   | a AND b | a OR b | a XOR b |
| --- | --- | ------- | ------ | ------- |
| 0   | 0   | 0       | 0      | 0       |
| 0   | 1   | 0       | 1      | 1       |
| 1   | 0   | 0       | 1      | 1       |
| 1   | 1   | 1       | 1      | 0       |

```text
10101010  AND 11110000 = 10100000
10101010  OR  11110000 = 11111010
10101010  XOR 11110000 = 01011010
```

### Syntax and flags

```text
AND destination, source
OR  destination, source
XOR destination, source
```

- The **result is stored in the destination**.
- **Memory-to-memory is not allowed.**
- Flags: **SF, ZF, PF** reflect the result; **CF = OF = 0**.

### Masks

A **mask** is a source bit pattern chosen so the destination bits are modified as desired. The rules come from three identities:

- `b AND 1 = b`, `b AND 0 = 0` -> **AND clears** where the mask has **0** and **preserves** where it has **1**.
- `b OR 0 = b`, `b OR 1 = 1` -> **OR sets** where the mask has **1** and **preserves** where it has **0**.
- `b XOR 0 = b`, `b XOR 1 = ~b` -> **XOR complements** where the mask has **1** and **preserves** where it has **0**.

| Task                                 | Instruction     | Why                                                    |
| ------------------------------------ | --------------- | ------------------------------------------------------ |
| **Clear the sign bit** of AL         | `AND AL, 7Fh`   | mask `0111 1111` clears bit 7                          |
| **Set the msb and lsb** of AL        | `OR AL, 81h`    | mask `1000 0001` sets bits 7 and 0                     |
| **Change (flip) the sign bit** of DX | `XOR DX, 8000h` | mask bit 15 = 1 complements it                         |
| **ASCII digit -> number**            | `AND AL, 0Fh`   | `'0'`=`00110000` … `'9'`=`00111001`, drop the top half |
| **Lowercase -> uppercase**           | `AND DL, DFh`   | `DFh = 11011111` clears bit 5 (`a`->`A`)               |

> [!NOTE] The two idioms every exam asks for
> `AND reg, 0Fh` turns an ASCII digit into its numeric value; `AND reg, DFh` folds lowercase to uppercase. Both work by **clearing one field of bits** and preserving the rest.

### Clearing a register

| Form         | Machine code    | Note                                |
| ------------ | --------------- | ----------------------------------- |
| `MOV AX, 0`  | **three bytes** | immediate form, slowest             |
| `SUB AX, AX` | **two bytes**   | efficient                           |
| `XOR AX, AX` | **two bytes**   | efficient; the usual idiom to clear |

### Testing for zero — `OR CX, CX`

`OR CX, CX` leaves **CX unchanged**, but if `CX = 0` then **ZF = 1**. It is the classic "test a register without changing it" idiom.

### `NOT`

Performs the **one's complement** on the destination: `NOT 10101010 = 01010101`.

```text
NOT destination
```

**No status flags are affected.**

### `TEST`

**`TEST` performs an AND of destination and source but does not change the destination**; its whole purpose is to **set the status flags**.

```text
TEST destination, source
```

- Flags: **SF, ZF, PF** reflect the result; **CF = OF = 0**.
- To examine individual bits, the mask carries **1s in the positions to test and 0s elsewhere**.

```asm
TEST AL, 1        ; is the low bit set?
JZ   BELOW        ; jump if AL held an even number
```

## Shift and Rotate

- **Shift**: the bits shifted out are **lost**. Shifting **left multiplies by 2**; right **divides by 2**.
- **Rotate**: bits shifted out of one end **are put back into the other end**.

```text
SHL destination, 1
SHL destination, CL     ; CL holds N
```

Flags for shifts **and** rotates: **SF, PF, ZF** reflect the result; **CF = the last bit shifted out**; **OF = 1 if the result changes sign on the last shift**. The **value of CL is not changed** by repeated shifts.

<BitOpsViz />

### SHL — shift left

- A **0 is shifted into the rightmost bit**; the **msb shifts into CF**.
- One left shift multiplies by 2: `5d = 00000101b -> 10d = 00001010b -> 20d = 00010100b`.

```text
DH = 8Ah (1000 1010), CL = 3, SHL DH, CL  ->  DH = 50h (0101 0000), CF = 0
```

- **SAL** (shift arithmetic left) can replace SHL — **same machine codes**.
- When left shifts are used as multiplication, **overflow may occur**. For **one** shift, **CF** indicates **unsigned** overflow and **OF** indicates **signed** overflow.
- **For a multiple shift the overflow flags are not reliable**: `SHL BL, CL` with `BL = 80h`, `CL = 2` leaves **CF = OF = 0** even though **both** signed and unsigned overflow occurred.

### SHR — shift right

- A **0 is shifted into the msb**; the **rightmost bit shifts into CF**.
- Even numbers divide exactly: `6d (00000110b) -> 3d (00000011b)`. **Odd numbers round down**: `5d -> 2d`.

```text
DH = 8Ah (1000 1010), CL = 2, SHR DH, CL  ->  DH = 22h (0010 0010), CF = 1
```

- **SAR** (shift arithmetic right) can replace SHR — **same machine codes**.
- Divide 65143 by 4:

```asm
MOV AX, 65143    ; AX has the number
MOV CL, 2        ; number of right shifts = 4 / 2 = 2
SHR AX, CL       ; divide by 4
```

### ROL — rotate left

The **msb is shifted into the rightmost bit and also into CF**.

```text
CF <- [7 6 5 4 3 2 1 0] <- (msb wraps to bit 0)
```

### ROR — rotate right

The **rightmost bit is shifted into the msb and also into CF**.

```text
(lsb wraps to bit 7) -> [7 6 5 4 3 2 1 0] -> CF
```

## Summary

- **AND** clears (0 in mask), **OR** sets (1 in mask), **XOR** complements (1 in mask) — the three mask rules.
- `AND AL,0Fh` = ASCII->digit; `AND DL,DFh` = lowercase->uppercase; `XOR AX,AX` = clear in **2 bytes**.
- **`NOT`** complements and **touches no flags**; **`TEST`** ANDs **without writing the destination**, so it exists only to set **SF, ZF, PF** (`CF = OF = 0`).
- Logic instructions: **CF = OF = 0**; shift and rotate: **CF = last bit out**, **OF = sign change** on the last shift.
- **SHL** multiplies by 2, **SHR** divides by 2 (rounds odd values down); shift counts go in **CL** and are preserved.
- **SAL/SAR** are aliases of SHL/SHR with the **same machine code**.
- Overflow flags are trustworthy only for a **single** shift.

<RecallQuiz :questions="[
  { q: 'Which instruction clears AL with the fewest machine-code bytes?', options: ['MOV AL,0', 'XOR AL,AL', 'AND AL,0'], answer: 1, why: 'XOR AX,AX (or AL) is two bytes; the MOV immediate form is three.' },
  { q: 'What does TEST do to the destination operand?', options: ['It ANDs and stores it', 'It leaves it unchanged', 'It clears it to zero'], answer: 1, why: 'TEST only sets flags from the AND; the destination keeps its old value.' },
  { q: 'Which flag pair does a logic instruction (AND/OR/XOR/TEST) always clear?', options: ['SF and ZF', 'CF and OF', 'PF and AF'], answer: 1, why: 'CF = OF = 0 for logic ops; SF, ZF, and PF still reflect the result.' },
  { q: 'DH = 8Ah, CL = 2, then SHR DH,CL. What are DH and CF?', options: ['22h, CF = 1', '22h, CF = 0', '11h, CF = 1'], answer: 0, why: '10001010 shifted right twice leaves 00100010 = 22h, and the last bit shifted out was 1.' },
  { q: 'Which claim about a multiple left shift SHL BL,CL is correct?', options: ['CF shows unsigned overflow reliably', 'OF shows signed overflow reliably', 'Neither flag is reliable'], answer: 2, why: 'With BL = 80h and CL = 2 the flags read CF = OF = 0 even though both overflows happened.' }
]" />

_11 min read (source: 12 min)_
