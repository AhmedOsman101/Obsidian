---
title: Section 2
prev:
  text: "Section 1"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Sections/Section-1"
next:
  text: "Section 3"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Sections/Section-3"
---

# Computer Architecture - Section 2: The 8086 Registers and Its Instruction Set

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Register Organization of the 8086

The 8086 has **14 programmer-accessible registers** in **four groups**:

| Group               | Count | Members                |
| ------------------- | ----- | ---------------------- |
| **General purpose** | 4     | `AX`, `BX`, `CX`, `DX` |
| **Index / pointer** | 4     | `SP`, `BP`, `SI`, `DI` |
| **Segment**         | 4     | `CS`, `DS`, `SS`, `ES` |
| **Other**           | 2     | `IP`, `FLAGS`          |

### Data registers: AX, BX, CX, DX

- Each is **16 bits** and is also a **general-purpose** register, but each has a **special function**.
- The **high and low bytes are addressable separately**: `AX` = `AH` (high) + `AL` (low). That doubles the number of byte-wide registers.

| Register | Name            | Special function                                                |
| -------- | --------------- | --------------------------------------------------------------- |
| **AX**   | **Accumulator** | preferred register for **arithmetic, logic, and data transfer** |
| **BX**   | **Base**        | **also serves as an address register**                          |
| **CX**   | **Count**       | **loop counter** — loop constructions are built around it       |
| **DX**   | **Data**        | used in **multiplication and division**                         |

### Segment registers: CS, DS, SS, ES

- **Address registers** hold addresses of instructions and data, which the processor uses to access memory.
- The 8086 is a **16-bit processor**; memory is a collection of bytes, each with an address starting at 0.
- The processor assigns a **20-bit physical address**, so memory addresses reach **2^20 = 1,048,576 bytes = 1 MB**, from **`00000h` to `FFFFFh`**.

| Register | Holds                                                                |
| -------- | -------------------------------------------------------------------- |
| **CS**   | **Code Segment** number                                              |
| **DS**   | **Data Segment** number                                              |
| **SS**   | **Stack Segment** number                                             |
| **ES**   | **Extra Segment** — a **second data segment** when one is not enough |

### Index / pointer registers

| Register | Role                                                       |
| -------- | ---------------------------------------------------------- |
| **SP**   | **Stack Pointer** — pointer to the **top of the stack**    |
| **BP**   | **Base Pointer** — pointer to the **base address** (stack) |
| **SI**   | **Source Index** — source string / index pointer           |
| **DI**   | **Destination Index** — destination string / index pointer |

### Other registers

- **IP (Instruction Pointer)** — a **16-bit** register holding the memory location of the **next instruction to execute**.
- **FLAGS** — a group of **status bits (flags)** that indicate CPU status or the result of an arithmetic operation; each flag is **0 or 1** (details in Section 4).

## The 8086 Instruction Set

Classified into **7 groups**:

1. **Data transfer**
2. **Arithmetic & logical**
3. **Program control transfer**
4. **Machine control**
5. **Shift / rotate**
6. **Flag manipulation**
7. **String**

### Data transfer instructions

They move data with **no computation**:

- memory -> internal register
- internal register -> memory
- internal register -> internal register
- **input port** -> internal register
- internal register -> **output port**

Examples: **`MOV`, `PUSH`, `POP`, `IN`, `OUT`, `XCHG`**.

## The `MOV` Instruction

```text
MOV destination, source
```

`MOV` transfers a **byte or word** between the operand pairs:

1. memory location -> register
2. register -> memory location
3. register -> register
4. immediate value -> memory location
5. immediate value -> register

Rules that are examined:

- **Source and destination must be the same size** — both 8-bit or both 16-bit.
- **`MOV` must have two operands**.
- **`MOV` affects no flags**.

```asm
MOV  CL, [207H]        ; memory byte addressed by 207h -> CL
MOV  [546H], BX        ; BX -> memory word at 546h
MOV  DS, CX            ; segment register destination is legal
MOV  [0011H], 00F3H    ; immediate word -> memory
MOV  AX, 00F3H         ; immediate word -> register
```

> [!WARNING] Two legalities that trip people up
> **Memory-to-memory is illegal** — one operand must be a register or an immediate. And `MOV` **cannot set CS**; `DS`, `ES`, `SS` are legal destinations, as `MOV DS, CX` shows.

## Summary

- **14 registers**, four groups: general purpose, index/pointer, segment, other.
- `AX` accumulator · `BX` base/address · `CX` count · `DX` data; each splits into **H/L bytes**.
- **20-bit** physical address ⇒ **1 MB** (`00000h`–`FFFFFh`) addressed through **CS:DS:SS:ES** segments.
- **`IP`** points at the next instruction; **`FLAGS`** holds 1-bit status flags.
- **7 instruction groups**; data transfer = **MOV, PUSH, POP, IN, OUT, XCHG**.
- `MOV dest, src` needs **equal operand sizes**, **two operands**, and **changes no flags**.

<RecallQuiz :questions="[
  { q: 'Which register is the loop counter?', options: ['CX', 'DX', 'BX'], answer: 0, why: 'CX counts; DX serves multiplication and division; BX can act as an address register.' },
  { q: 'How large is the 8086 physical address space?', options: ['64 KB', '1 MB', '20 bytes'], answer: 1, why: 'A 20-bit physical address spans 2^20 = 1,048,576 bytes, from 00000h to FFFFFh.' },
  { q: 'Which 8086 group does XCHG belong to?', options: ['Machine control', 'Flag manipulation', 'Data transfer'], answer: 2, why: 'XCHG exchanges register or memory contents, so it is grouped with MOV and PUSH/POP.' },
  { q: 'What is wrong with mov [0011H], [0022H]?', options: ['It changes the flags', 'It is memory to memory', 'The operands differ in size'], answer: 1, why: 'Both operands are memory, which the 8086 does not allow; one operand must be a register or immediate.' },
  { q: 'How many registers are accessible to the 8086 programmer?', options: ['8', '14', '16'], answer: 1, why: 'Four general purpose, four index/pointer, four segment, and two other (IP and FLAGS) registers.' }
]" />

_4 min read (source: 5 min)_
