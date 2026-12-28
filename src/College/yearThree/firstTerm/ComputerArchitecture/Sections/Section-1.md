---
title: Section 1
prev:
  text: "Computer Architecture"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/index"
next:
  text: "Section 2"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Sections/Section-2"
---

# Computer Architecture - Section 1: Requirements for Coding in Assembly Language

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Assembly Language Features

Five building blocks: **program comments**, **reserved words**, **identifiers**, **statements**, **directives**.

### Program comments

- The **semicolon `;`** begins the comment field; the **assembler ignores everything after it**.
- An **entire line** may be a comment.
- Comment **almost every line** — an assembly program is unintelligible without them.

```asm
MOV CX, 0        ; CX counts terms, initially 0
```

### Reserved words

| Kind                   | Examples                                      |
| ---------------------- | --------------------------------------------- |
| **Instructions**       | `MOV`, `ADD`                                  |
| **Directives**         | `END` (information for the assembler)         |
| **Operators**          | `DUP`, `OFFSET`, …                            |
| **Predefined symbols** | `@Data` (returns information during assembly) |

### Identifiers

Two kinds:

- **Name** — refers to the **address of a data item**: `COUNTER`, `SUM`, `ID`.
- **Label** — refers to the **address of an instruction, procedure, or segment**: `MAIN`.

Rules: **1 to 31 characters**, **not case sensitive**, made of letters, digits, and `? . @ _ $ %` — **no embedded blanks**, **may not begin with a digit**, and **if a dot is used it must be the first character**.

| Identifier  | Verdict                       |
| ----------- | ----------------------------- |
| `COUNTER1`  | legal                         |
| `STD_NUM`   | legal                         |
| `.TEST`     | legal (dot first)             |
| `2abc`      | illegal — begins with a digit |
| `A45.28`    | illegal — dot not first       |
| `TWO WORDS` | illegal — contains a blank    |
| `YOU&ME`    | illegal — `&` is not allowed  |

### Statements

Both instructions and directives have **up to four fields**, always in this order, separated by **at least one blank or tab**:

```text
[identifier]   operation   [operand(s)]   [comment]
```

```asm
START:  MOV  CX,5       ; initialize counter   <- instruction
MAIN    PROC                                 <- directive
```

Fields need not align in columns, but they must keep this order.

### Directives

- **`SEGMENT`** — declares a **data**, **stack**, or **code** segment.
- **`END`** — ends the entire program and stands as the **last statement**.
- **`ENDP`** — ends a **procedure**.

## Program Structure

### Memory models (`MODEL`)

The **size of code and data** a program may have is set by `.MODEL memory_model`, which must come **before** the segment definitions. **SMALL is the usual choice** unless there is a lot of code or data. One **segment = 2^16 = 64 KB**.

| Model       | Code                | Data                | Extra                      |
| ----------- | ------------------- | ------------------- | -------------------------- |
| **SMALL**   | 1 segment           | 1 segment           | default choice             |
| **MEDIUM**  | more than 1 segment | 1 segment           |                            |
| **COMPACT** | 1 segment           | more than 1 segment |                            |
| **LARGE**   | more than 1 segment | more than 1 segment | no array larger than 64 KB |
| **HUGE**    | more than 1 segment | more than 1 segment | arrays may exceed 64 KB    |

### Stack segment

`.STACK size` sets aside a block for the stack; the size must fit the stack at its **maximum**. `.STACK 100H` reserves `100H` bytes — a reasonable size for most programs. **If size is omitted, 1 KB is set aside.**

### Data segment

`.DATA` holds all **variable definitions**; **constant definitions** are usually made here too (they may sit anywhere, since no memory is allocated for them).

```asm
.DATA
WORD1  DW 2
MSG    DB 'this is a message'
```

### Code segment

`.CODE [name]` holds the instructions, organized as **procedures**:

```asm
.CODE
MAIN PROC
  ; main procedure instructions
MAIN ENDP
  ; other procedures go here
```

`PROC` and `ENDP` are **pseudo-ops** that bracket a procedure; the name is optional in a SMALL program but the assembler expects the definition.

### General form of a SMALL-model program

```asm
.MODEL  SMALL
.STACK  100H
.DATA
; data definitions go here
.CODE
MAIN    PROC
; instructions go here
MAIN    ENDP
; other procedures go here
END     MAIN
```

## Defining Types of Data

```text
[name]  Dn  expression
```

- `name` — lets the program refer to the item **by name**.
- `Dn` — the **directive** that defines the data item.
- `expression` — an **initialized constant value**, or **`?`** for an **uninitialized** value.

| Pseudo-op | Stands for        | Bytes |
| --------- | ----------------- | ----- |
| `DB`      | Define Byte       | 1     |
| `DW`      | Define Word       | 2     |
| `DD`      | Define Doubleword | 4     |
| `DQ`      | Define Quadword   | 8     |
| `DT`      | Define Tenbytes   | 10    |

```asm
ALPHA DB 4        ; a byte named ALPHA, initialized to 4
BYT   DB ?        ; a byte named BYT, uninitialized
WRD   DW -2       ; a word named WRD, initialized to -2
```

**Decimal ranges for a byte:** unsigned **0 to 255**, signed **-128 to 127**.

### Arrays

An array is a sequence of memory bytes or words; consecutive elements sit at consecutive addresses and the **directive size is the address step**.

```asm
B_ARRAY DB 10H,20H,30H      ; B_ARRAY=200H -> 10H, B_ARRAY+1=201H -> 20H, B_ARRAY+2=202H -> 30H
W_ARRAY DW 1000,40,29887,329 ; 0300H, 0302H, 0304H, 0306H  (step 2)
```

### The `DUP` operator

```text
[name]  Dn  Repeat-count (exp)
```

```asm
DELTA DB 212 DUP (?)   ; 212 uninitialized bytes
GAMMA DW 100 DUP (0)   ; 100 words, each initialized to 0
```

### High and low bytes of a word

```asm
WORD1 DW 1234H
; WORD1   = low byte  (34H)
; WORD1+1 = high byte (12H)
```

The **low byte is at the lower address** — the 8086 is a **little-endian** machine (see Lecture 7).

### Character strings

ASCII codes can be initialized with a **string in single or double quotes**; the assembler **distinguishes upper and lower case** inside a string.

```asm
LETTERS DB 'ABC'          ; identical to:
LETTERS DB 41H,42H,43H

MSG     DB 'HELLO',0AH,0DH,'$'   ; text and control codes in one definition
```

### Numeric constants

| Form            | Rule                                                    |
| --------------- | ------------------------------------------------------- |
| **Binary**      | bit string ending in **`B`** or `b`                     |
| **Decimal**     | digits with an **optional `D`** or `d`                  |
| **Hexadecimal** | **starts with a decimal digit**, ends in **`H`** or `h` |
| **Real**        | ends with **`R`**; the assembler converts the constant  |

Any number may carry an **optional leading sign**.

| Number    | Verdict                                                    |
| --------- | ---------------------------------------------------------- |
| `11011`   | decimal                                                    |
| `1101B`   | binary                                                     |
| `64223`   | decimal                                                    |
| `-21843D` | decimal                                                    |
| `1,234`   | **illegal** — commas are not allowed                       |
| `1B4DH`   | hex                                                        |
| `1B4D`    | **illegal** — no `H` suffix, and `B` only valid at the end |

> [!WARNING] Hex that starts with a letter needs a leading zero
> `1B4DH` is legal because it **starts with a digit**. To write `FFh` you must write `0FFh`, otherwise the assembler reads the token as an identifier. The same rule reappears in the coursework assembler (Lecture 6).

### Named constants with `EQU`

```asm
LF     EQU 0AH          ; now MOV DL,0AH may be written MOV DL,LF
PROMPT EQU 'Any Thing'  ; MSG DB PROMPT  is the same as  MSG DB 'Any Thing'
```

`name EQU constant` attaches a name to a constant; the name expands to the text, so the assembler knows nothing else about it. (`=` and `TEXTEQU` take the same idea further — Lecture 8.)

## Summary

- A source line is `[identifier] operation [operands] [comment]`; **`;`** starts a comment.
- **Identifier** rules: ≤ 31 chars, `? . @ _ $ %` allowed, no blanks, no leading digit, dot only first.
- **`.MODEL`** (SMALL/MEDIUM/COMPACT/LARGE/HUGE) -> **`.STACK`** -> **`.DATA`** -> **`.CODE`**, ending with **`END MAIN`**.
- `DB/DW/DD/DQ/DT` define 1/2/4/8/10-byte items; **`?`** means uninitialized; **`DUP`** repeats.
- A byte holds **0–255** unsigned or **-128–127** signed; a word's **low byte is at the lower address**.
- Number suffixes: `B`, `D`, `H`, `R`; hex must **start with a digit**; commas are illegal.

<RecallQuiz :questions="[
  { q: 'Which identifier is illegal?', options: ['@CHARACTER', '.TEST', '2abc'], answer: 2, why: 'Names may not begin with a digit; a dot is allowed only as the first character and @ is a legal character.' },
  { q: 'Which model allows code and data in several segments but no array over 64 KB?', options: ['LARGE', 'HUGE', 'COMPACT'], answer: 0, why: 'HUGE permits arrays larger than 64 KB; LARGE allows many segments with the 64 KB array limit; COMPACT is a single code segment.' },
  { q: 'How many bytes does DT reserve?', options: ['8', '10', '2'], answer: 1, why: 'DT is Define Tenbytes: 10 bytes. DQ is 8, DW is 2.' },
  { q: 'In WORD1 DW 1234H, where is the high byte stored?', options: ['At WORD1', 'At WORD1+1', 'At WORD1+2'], answer: 1, why: 'The 8086 is little endian, so the low byte 34H sits at WORD1 and the high byte 12H at WORD1+1.' },
  { q: 'Why is 1B4D rejected as a constant?', options: ['It starts with a digit', 'It lacks an H suffix', 'It contains an illegal letter'], answer: 1, why: 'Hex constants must end in H; 1B4D has no suffix, and B is only a valid suffix at the end.' }
]" />

_10 min read (source: 10 min)_
