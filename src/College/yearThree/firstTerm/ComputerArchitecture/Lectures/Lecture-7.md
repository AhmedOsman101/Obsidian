---
title: Lecture 7
prev:
  text: "Lecture 6"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Lectures/Lecture-6"
next:
  text: "Lecture 8"
  link: "/College/yearThree/firstTerm/ComputerArchitecture/Lectures/Lecture-8"
---

# Computer Architecture - Lecture 7: Assemble, Link, Debug — and Defining Data

<script setup>
import EndianViz from '@viz/EndianViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## The Assemble-Link-Debug Cycle

A MASM program passes through four tools in a fixed order. Each tool has one input and one output — know which file each step produces.

| Step            | Tool                        | Input -> output                                                          |
| --------------- | --------------------------- | ------------------------------------------------------------------------ |
| **Edit**        | editor                      | write or change `prog.asm`                                               |
| **Assemble**    | **`ML.exe`**                | `.asm` -> **`.obj`** (machine language), optionally **`.lst`** (listing) |
| **Link**        | **`LINK32.exe`**            | `.obj` + **link library `.lib`** -> **`.exe`**, optionally **`.map`**    |
| **Debug / Run** | **`WINDBG.exe`** (debugger) | trace the `.exe` step-by-step or with **breakpoints**                    |

```mermaid
flowchart LR
  A[prog.asm] -->|ML.exe assemble| B[prog.obj]
  B -->|LINK32.exe link| C[prog.exe]
  L[library.lib] --> B
  A -.->|optional| LST[prog.lst]
  C -.->|optional| MAP[prog.map]
  C -->|WINDBG.exe| D[trace, breakpoints, inspect]
```

- **`MAKE32.bat`** is a batch command file that performs **assemble + link in one step**.
- In the debugger you can **view** the source (`.asm`) code, the **registers**, and **memory both by name and by address**, and **modify** register and memory contents to find bugs and go back to the editor.

## The Listing File

The `.lst` file shows **how the assembler translated the program**: source code beside its object code beside the relative addresses.

```text
00000000              .code
00000000              main PROC
00000000  B8 00060000 mov eax, 60000h
00000005  05 00080000 add eax, 80000h
0000000A  2D 00020000 sub eax, 20000h
0000000F  6A 00       push 0
00000011  E8 00000000 E call ExitProcess
00000016              main ENDP
                      END main
```

> [!NOTE] Why the addresses jump 0 -> 5 -> 0A -> 0F -> 11 -> 16
> Each left-hand column is the **relative address** (hex) of that instruction, so the gap between rows is the **length of the instruction above it**. `mov eax, 60000h` is 5 bytes (`B8` + a 32-bit immediate); `push 0` is 2 bytes (`6A 00`); `call` is 5 bytes (`E8` + a 32-bit relative target). The `E` after the `call`'s displacement marks the **relocation**, because the final target is fixed only at link time.

The listing also carries **segment names** and **symbols** — variables, procedures, and constants.

## Intrinsic Data Types

| Directive         | Meaning                               | Directives | Meaning                              |
| ----------------- | ------------------------------------- | ---------- | ------------------------------------ |
| **BYTE, SBYTE**   | 8-bit unsigned / 8-bit signed integer | **REAL4**  | IEEE single-precision float, 4 bytes |
| **WORD, SWORD**   | 16-bit unsigned / signed integer      | **REAL8**  | IEEE double-precision, 8 bytes       |
| **DWORD, SDWORD** | 32-bit unsigned / signed integer      | **REAL10** | IEEE extended-precision, 10 bytes    |
| **QWORD, TBYTE**  | 64-bit integer / 80-bit integer       |            |                                      |

The `S` prefix is the **signed** twin: `SBYTE` is signed, `BYTE` is unsigned. The signedness is not stored in memory — it is interpretation.

## Data Definition Statement

```text
[name] directive initializer [, initializer] . . .
```

- Sets aside **storage in memory** for a variable and **optionally names** it.
- **All initializers become binary data** in memory — `'A'` is stored as its ASCII code, not as a character.

### BYTE and SBYTE

```asm
value1 BYTE 'A'       ; character constant
value2 BYTE 0         ; smallest unsigned byte
value3 BYTE 255       ; largest unsigned byte
value4 SBYTE -128     ; smallest signed byte
value5 SBYTE +127     ; largest signed byte
value6 BYTE ?         ; uninitialized byte
```

- MASM **allows** a negative value with `BYTE`, but it is poor style.
- A `SBYTE` is displayed **in decimal with a leading sign** by the debugger.

### Arrays and strings

```asm
list1 BYTE 10,20,30,40              ; 4 bytes
list2 BYTE 10,20,30,40              ; continuation: comma at end of line
      BYTE 50,60,70,80
      BYTE 81,82,83,84              ; list2 = 12 bytes total
list3 BYTE ?,32,41h,00100010b       ; four different radices in one line
list4 BYTE 0Ah,20h,'A',22h          ; mixed numeric and character
```

- A **string** is just a character array, usually quoted and **terminated by a NULL byte (value 0)**.
- To continue one string across lines, **end each line with a comma** — the assembler joins them into one declaration.

```asm
str1     BYTE "Enter your name", 0
str2     BYTE 'Error: halting program', 0
str3     BYTE 'A','E','I','O','U'      ; no terminator: it is a list, not a message
greeting BYTE "Welcome to the Encryption "
         BYTE "Demo Program", 0

menu BYTE "Checking Account",0dh,0ah,0dh,0ah,
    "1. Create a new account",0dh,0ah,
    "5. Exit",0ah,0ah,
    "Choice> ",0
```

- End-of-line sequence: **`0Dh` = 13 = carriage return (CR)**, **`0Ah` = 10 = line feed (LF)**. Emit CR then LF to start a new line.
- Define all strings in **one area of the data segment**.

### The DUP operator

```text
counter DUP ( argument )
```

Both `counter` and `argument` must be **constant expressions**; DUP may be **nested**.

```asm
var1 BYTE 20 DUP(0)                       ; 20 bytes, all zero
var2 BYTE 20 DUP(?)                       ; 20 uninitialized bytes
var3 BYTE 4 DUP("STACK")                  ; 20 bytes: STACKSTACKSTACKSTACK
var4 BYTE 10,3 DUP(0),20                  ; 5 bytes: 10,0,0,0,20
var5 BYTE 2 DUP(5 DUP('*'), 5 DUP('!'))   ; 20 bytes: *****!!!!!*****!!!!!
```

### 16-, 32-, 64-, and 80-bit data

```asm
word1  WORD    65535        ; largest unsigned 16-bit value
word2  SWORD   -32768       ; smallest signed 16-bit value
word3  WORD    "AB"         ; two characters fit in one WORD
array1 WORD    1,2,3,4,5    ; array of 5 unsigned words
array2 SWORD   5 DUP(?)     ; array of 5 signed words
dword1 DWORD   0ffffffffh   ; largest unsigned 32-bit value
dword2 SDWORD  -2147483648  ; smallest signed 32-bit value
array4 SDWORD  -3,-2,-1,0,1 ; 5 signed double words

quad1  QWORD   1234567812345678h
val1   TBYTE   1000000000123456789Ah
rVal1  REAL4   -2.1
rVal2  REAL8   3.2E-260
rVal3  REAL10  4.6E+4096
array  REAL4   20 DUP(0.0)
```

## Symbol Table

The assembler builds a **symbol table** so you can refer to storage **by name**: it keeps each name and its **offset**, where the offset is **relative to the address of the first variable**.

```asm
.DATA
value WORD 0                  ; offset 0,   2 bytes
sum   DWORD 0                 ; offset 2,   4 bytes
marks WORD 10 DUP (?)         ; offset 6,  20 bytes
msg   BYTE 'The grade is:',0  ; offset 26, 14 bytes (13 chars + NULL)
char1 BYTE ?                  ; offset 40,  1 byte
```

| Name  | Offset |
| ----- | ------ |
| value | 0      |
| sum   | 2      |
| marks | 6      |
| msg   | 26     |
| char1 | 40     |

> [!NOTE] Offsets are cumulative sizes
> Each variable's offset is the sum of the sizes above it. `value` = 2 bytes, so `sum` starts at 2; `sum` = 4 bytes, so `marks` starts at 6; `marks` = 10 × 2 = 20 bytes, so `msg` starts at 26. A wrong "number of initializers versus bytes" answer is nearly always **element size** forgotten.

## Byte Ordering and Endianness

A multi-byte value in memory has two possible conventions:

| Convention        | Memory address of the value =             | Used by                       |
| ----------------- | ----------------------------------------- | ----------------------------- |
| **Little endian** | address of the **least significant byte** | **Intel 80x86**               |
| **Big endian**    | address of the **most significant byte**  | **MIPS, Motorola 68k, SPARC** |

<EndianViz initial="12345678" />

The register diagram in the slides: a 32-bit register holds `Byte 3 | Byte 2 | Byte 1 | Byte 0` (MSB -> LSB). Little endian lays them into `a, a+1, a+2, a+3` as **Byte 0, Byte 1, Byte 2, Byte 3**; big endian as **Byte 3, Byte 2, Byte 1, Byte 0**.

## Adding Variables to AddSub

```asm
; AddSub2.asm - same arithmetic as before, now with named variables
TITLE Add and Subtract, Version 2
.686
.MODEL FLAT, STDCALL
.STACK
INCLUDE Irvine32.inc

.DATA
val1   DWORD 10000h
val2   DWORD 40000h
val3   DWORD 20000h
result DWORD ?

.CODE
main PROC
    mov  eax,val1      ; EAX = 10000h  (load a named variable, not a literal)
    add  eax,val2      ; EAX = 50000h
    sub  eax,val3      ; EAX = 30000h
    mov  result,eax    ; store the result where the variable lives
    call DumpRegs      ; display the registers
    exit
main ENDP
END main
```

Naming the operands does not change the instructions — `mov eax,val1` still assembles to a load of the **value** stored at `val1`. Only the `OFFSET` operator of Lecture 8 loads the **address** instead.

## Lecture Summary

- **Instruction** ⇒ executed at runtime; **directive** ⇒ interpreted by the assembler.
- `.STACK`, `.DATA`, `.CODE` define the three sections of a program.
- **Edit -> Assemble -> Link -> Debug** cycle: `ML.exe` makes `.obj` (+ `.lst`), `LINK32.exe` makes `.exe` (+ `.map`), `WINDBG.exe` traces.
- A **listing file** interleaves source, object code, and relative addresses; a **symbol table** maps names to offsets.
- **Data definition:** `BYTE/WORD/DWORD/QWORD/TBYTE`, signed twins `SBYTE/SWORD/SDWORD`, floats `REAL4/REAL8/REAL10`, and the **DUP** operator.
- **Strings** are NULL-terminated character arrays; continuation lines end in a comma; CR = `0Dh`, LF = `0Ah`.
- **Little endian** puts the least significant byte at the lowest address (Intel 80x86); **big endian** puts the most significant byte there.

<RecallQuiz :questions="[
{ q: 'Which tool produces prog.obj from prog.asm?', options: ['The linker LINK32.exe', 'The assembler ML.exe', 'The debugger WINDBG.exe'], answer: 1, why: 'ML.exe is the assembler; LINK32.exe then merges object files with the link library.' },
{ q: 'value WORD, sum DWORD, marks WORD 10 DUP(?). What is the offset of marks?', options: ['6', '4', '14'], answer: 0, why: 'WORD is 2 bytes and DWORD is 4 bytes, so marks starts at 2 + 4 = 6.' },
{ q: 'In little endian, the byte stored at the lowest address is…', options: ['the least significant byte', 'the most significant byte', 'always the zero byte'], answer: 0, why: 'Little endian = address of the least significant byte; Intel 80x86 uses it. Big endian is the opposite.' },
{ q: 'What does a string usually carry at its end in this MASM code?', options: ['A carriage return byte', 'A NULL byte of value 0', 'A dollar sign byte'], answer: 1, why: 'MASM strings are terminated by a byte equal to 0; the $ terminator is a DOS service 09h rule, not a MASM rule.' },
{ q: 'Which line makes 20 bytes of uninitialized storage?', options: ['var2 BYTE 20 DUP(?)', 'var1 BYTE 20 DUP(0)', 'var3 BYTE 4 DUP(&quot;STACK&quot;)'], answer: 0, why: 'DUP(?) leaves the 20 bytes uninitialized; the others initialize them.' }
]" />

_8 min read (source: 9 min)_
