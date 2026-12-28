---
title: Lecture 8
prev:
  text: "Lecture 7"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Lectures/Lecture-7"
next: false
---

# Computer Architecture - Lecture 8: Symbolic Constants and Data-Related Directives

<script setup>
import AlignLayoutViz from '@viz/AlignLayoutViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Symbolic Constants

A **symbolic constant** is just a **name** used in an assembly program. The assembler processes it by **pure text substitution** — it **does not allocate memory** for it. Two advantages: **readability** and **maintenance** (a change is made in one place).

Three directives define them: **`=`**, **`EQU`**, **`TEXTEQU`**.

### The `=` directive

```asm
COUNT = 500          ; NOT a variable (NO memory allocation)
mov  eax, COUNT      ; assembler substitutes -> mov eax, 500
COUNT = 600          ; allowed: the name CAN be redefined
mov  ebx, COUNT      ; assembler substitutes -> mov ebx, 600
```

`Name = Expression`, where the expression is an **integer constant expression**. The value can be **redefined** later in the program.

### The `EQU` directive

Three formats:

| Format                | Meaning                         |
| --------------------- | ------------------------------- |
| `Name EQU Expression` | integer constant expression     |
| `Name EQU Symbol`     | an existing symbol name         |
| `Name EQU <text>`     | any text, inside angle brackets |

```asm
SIZE     EQU 10*10                    ; integer constant expression
PI       EQU <3.1416>                 ; real symbolic constant
PressKey EQU <"Press any key to continue...",0>
.DATA
prompt BYTE PressKey
```

**No redefinition:** a name defined with `EQU` cannot be redefined with `EQU`.

### The `TEXTEQU` directive

Creates a **text macro**:

| Format                    | Meaning                       |
| ------------------------- | ----------------------------- |
| `Name TEXTEQU <text>`     | assign any text to the name   |
| `Name TEXTEQU textmacro`  | assign an existing text macro |
| `Name TEXTEQU %constExpr` | a constant integer expression |

```asm
ROWSIZE = 5
COUNT   TEXTEQU %(ROWSIZE * 2)   ; evaluates to 10
MOVAL   TEXTEQU <mov al,COUNT>
ContMsg TEXTEQU <"Do you wish to continue (Y/N)?">
.DATA
prompt BYTE ContMsg
.CODE
MOVAL                            ; generates: mov al,10
```

`TEXTEQU` names **can** be redefined at any time, unlike `EQU`.

| Directive | Memory allocated? | Redefinable? | Accepts                        |
| --------- | ----------------- | ------------ | ------------------------------ |
| `=`       | no                | **yes**      | integer expression             |
| `EQU`     | no                | **no**       | expression, symbol, `<text>`   |
| `TEXTEQU` | no                | **yes**      | text, text macro, `%constExpr` |

## OFFSET Operator

`OFFSET` returns the **address of a variable within its segment**. In **FLAT** memory one address space covers code and data, so `OFFSET` is the **linear 32-bit address**.

```asm
.DATA
bVal  BYTE ?      ; assume bVal is at 00404000h
wVal  WORD ?
dVal  DWORD ?
dVal2 DWORD ?

.CODE
mov esi, OFFSET bVal    ; ESI = 00404000h
mov esi, OFFSET wVal    ; ESI = 00404001h
mov esi, OFFSET dVal    ; ESI = 00404003h
mov esi, OFFSET dVal2   ; ESI = 00404007h
```

> [!WARNING] `OFFSET` is an address, not the value
> `mov esi, OFFSET bVal` puts the **address** in ESI; `mov esi, bVal` would try to load the **contents** (and is a type error for a single BYTE into a 32-bit register without `PTR`). Same rule as in Lecture 7's `AddSub2`.

## ALIGN Directive

```text
ALIGN bound
```

`bound` may be **1, 2, 4, or 16**. The **address of the following variable must be a multiple of the bound**, and the assembler **inserts empty bytes** to enforce it.

<AlignLayoutViz />

## TYPE Operator

`TYPE` gives the **size in bytes of a single element** of a declaration:

```asm
var1 BYTE ?   ; TYPE = 1
var2 WORD ?   ; TYPE = 2
var3 DWORD ?  ; TYPE = 4
var4 QWORD ?  ; TYPE = 8
```

## LENGTHOF Operator

`LENGTHOF` counts the **number of elements** in a single declaration:

```asm
array1   WORD  30 DUP(?),0,0     ; LENGTHOF = 32
array2   WORD  5 DUP(3 DUP(?))   ; LENGTHOF = 15
array3   DWORD 1,2,3,4           ; LENGTHOF = 4
digitStr BYTE  "12345678",0      ; LENGTHOF = 9
```

## SIZEOF Operator

`SIZEOF` counts the **number of bytes** in a declaration — **LENGTHOF × TYPE**:

```asm
array1   ; SIZEOF = 64   (32 words x 2 bytes)
array2   ; SIZEOF = 30   (15 words x 2 bytes)
array3   ; SIZEOF = 16   (4 dwords x 4 bytes)
digitStr ; SIZEOF = 9    (9 bytes x 1 byte)
```

### Multiple-line declarations change both answers

A declaration spans multiple lines **only if each line except the last ends with a comma**:

```asm
; ONE declaration: LENGTHOF includes every line
array WORD 10,20,
           30,40,
           50,60
; LENGTHOF array = 6, SIZEOF array = 12

; THREE separate declarations: the name sticks to the first line only
array WORD 10,20
      WORD 30,40
      WORD 50,60
; LENGTHOF array = 2, SIZEOF array = 4
```

> [!WARNING] The classic exam trap
> A missing trailing comma turns one array into **three variables**, of which only the first is named. `LENGTHOF` then reports **2**, not 6. Same symbols, same bytes, different operator answers.

## PTR Operator

`PTR` **overrides the default type** of a variable, so you can access **part** of it, or combine smaller elements. Syntax: `Type PTR operand`.

```asm
dval  DWORD 12345678h
array BYTE 00h,10h,20h,30h

mov al, dval              ; error - BYTE destination, DWORD source
mov al, BYTE PTR dval     ; al = 78h
mov ax, dval              ; error - 16-bit destination, 32-bit source
mov ax, WORD PTR dval     ; ax = 5678h
mov eax, array            ; error - 32-bit destination, BYTE source
mov eax, DWORD PTR array  ; eax = 30201000h
```

Memory for the two variables (little endian, addresses increase left to right):

```text
dval:   78 56 34 12
array:  00 10 20 30
```

- `BYTE PTR dval` reads the **first byte** stored at `dval` -> `78h`.
- `WORD PTR dval` reads the **first two bytes, low byte first** -> `5678h`.
- `DWORD PTR array` reads all four `array` bytes, low byte first -> `30201000h`.

## LABEL Directive

`LABEL` assigns **an alternate name and type to a memory location**. It allocates **no storage of its own** and **removes the need for the PTR operator**. Format: `Name LABEL Type`.

```asm
.DATA
dval  LABEL DWORD        ; dval
wval  LABEL WORD         ; wval
blist BYTE 00h,10h,00h,20h

.CODE
mov eax, dval            ; no PTR needed: dval is a DWORD name for the same bytes
mov cx, wval             ; WORD name
mov dl, blist            ; BYTE name
```

All three names point at the **same address**; only the **type** (and therefore the width of the access) differs.

## Lecture Summary

- **Symbolic constants** are text substitutions with **no memory**: `=` (integer, redefinable), `EQU` (not redefinable), `TEXTEQU` (text macro, redefinable).
- **`OFFSET`** = linear address of a variable in FLAT memory.
- **`ALIGN bound`** (`1`, `2`, `4`, `16`) pads so the next address is a **multiple of the bound**.
- **`TYPE`** = bytes per element, **`LENGTHOF`** = element count, **`SIZEOF`** = bytes = LENGTHOF × TYPE.
- **Multi-line declarations** only continue when lines end in a **comma**.
- **`PTR`** overrides a variable's type to resize an access; **`LABEL`** gives a second name+type to the same address with no PTR.

The lecture closes with the **Assignment 2** brief (emu8086 smart automatic door: sensor input, card/PIN validation, stepper motor, door lockout after three failures, in-memory event log, 8255 PPI mapping).

<RecallQuiz :questions="[
  { q: 'Which directive creates a symbolic constant that CAN be redefined?', options: ['EQU', 'TEXTEQU', 'OFFSET'], answer: 1, why: 'TEXTEQU and = can both be redefined; EQU cannot.' },
  { q: 'array WORD 30 DUP(?),0,0. What does SIZEOF array return?', options: ['32', '64', '30'], answer: 1, why: 'LENGTHOF is 32 elements and TYPE is 2 bytes, so SIZEOF = 64.' },
  { q: 'dval DWORD 12345678h. What is ax after mov ax, WORD PTR dval?', options: ['1234h', '5678h', '3456h'], answer: 1, why: 'Little endian: the first two bytes at dval are 78 56, read low byte first as 5678h.' },
  { q: 'An ALIGN 2 before a WORD skips how many bytes at most?', options: ['One byte', 'Two bytes', 'Four bytes'], answer: 0, why: 'The assembler pads only until the address is already a multiple of 2, so at most one byte is inserted.' },
  { q: 'What is LENGTHOF array when the array is declared on three lines ending in commas?', options: ['6', '2', '12'], answer: 0, why: 'The trailing commas continue a single declaration, so all six elements belong to array.' }
]" />

_9 min read (source: 9 min)_
