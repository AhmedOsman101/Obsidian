---
title: Section 4
prev:
  text: "Section 3"
  link: "/College/yearThree/firstTerm/C/Sections/Section-3"
next: false
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Advanced C - Section 4: Preprocessors and Macros

## What the Preprocessor Does

The **preprocessor** is a separate step that runs before compilation. It edits source as plain text and knows nothing about C types.

`main.c` -> **preprocessor** (handles `#` lines) -> **expanded source** (no `#` lines left) -> **compiler** -> **object code** -> **linker** -> **executable**

- **Text substitution only**; no type checking.
- **Directives** start with `#`: one per line, **no semicolon**, usually top of the file before functions.
- It can include files, define constants and macros, compile code conditionally, and give hints to the compiler.

## Preprocessor Directives

| Group                       | Directives                                             | Purpose                                              |
| --------------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| **File inclusion**          | `#include`                                             | Insert the contents of another file (a header).      |
| **Macro substitution**      | `#define`, `#undef`                                    | Create or remove a named constant or piece of code.  |
| **Conditional compilation** | `#if`, `#ifdef`, `#ifndef`, `#elif`, `#else`, `#endif` | Compile a block only when a condition is true.       |
| **Miscellaneous**           | `#error`, `#pragma`, `#line`; operators `#`, `##`      | Report errors and pass instructions to the compiler. |

## #include

| Form                  | Used for                                       | Search order                                  |
| --------------------- | ---------------------------------------------- | --------------------------------------------- |
| `#include <filename>` | Standard library headers (`stdio.h`, `math.h`) | **System include folders**                    |
| `#include "filename"` | Your own header files                          | **Current folder first**, then system folders |

```c
#include <stdio.h>    // system header
#include <math.h>     // sqrt(), pow()
#include "myheader.h" // my own header
```

It replaces the `#include` line with the **full text of the file**, as if you copied and pasted it.

## User-Defined Header Files

Header files hold **"public" information**: type declarations, macros and function prototypes. Include them with quotes.

```c
// guarded header
#ifndef MYMATH_H
#define MYMATH_H
#define PI 3.14159
#define square(x) ((x) * (x))
#endif
```

```c
// local include
#include "mymath.h"
float r = 5;
printf("Area = %.2f\n", PI * square(r));
```

Output: `Area = 78.54`

The `#ifndef` / `#define` / `#endif` lines are an **include guard** (see `#ifndef`).

## #define: Object-like Macros

Syntax: `#define identifier text`. Every identifier is replaced by the text before compilation; mostly used for numeric constants. **No `=` and no `;`**: it is not a variable. Convention: UPPERCASE names.

```c
// object-like macros
#define PI 3.14
#define MAX_SIZE 5
float r = 6.25;
printf("Area = %.2f\n", PI * r * r);
printf("Max = %d\n", MAX_SIZE);
```

Output: `Area = 122.66` and `Max = 5`.

> [!WARNING] Common mistake: `#define PI = 3.14;`
>
> This puts `"= 3.14;"` everywhere `PI` is used, which breaks the code. The macro is text, not an assignment.

## Macros as Operators and Statements

A macro can replace an operator, a condition, or a whole statement.

```c
// operator macros
#define AND &&
#define OR ||
#define IN_RANGE (a > 25 AND a < 50)
#define SHOW printf("Hello World\n")
int a = 30;
if (IN_RANGE) SHOW;
```

After preprocessing: `(a > 25 && a < 50)`; output `Hello World`.

## Function-like Macros

`#define NAME(args) text` looks like a function call, but works like **text substitution**. There is **no space** between the macro name and `(`.

```c
// function-like macros
#define SQUARE(x) ((x) * (x))
#define MAX(x, y) ((x) > (y) ? (x) : (y))
printf("Square of 7 = %d\n", SQUARE(7));
printf("Max of 10 and 20 = %d\n", MAX(10, 20));
```

Output: `Square of 7 = 49` and `Max of 10 and 20 = 20`.

The function version for contrast: `int square(int x) { return x * x; }`.

## Macro Pitfall: Parentheses

| Version     | Definition                  | `SQ(2 + 3)` expands to | Output |
| ----------- | --------------------------- | ---------------------- | ------ |
| **Wrong**   | `#define SQ(x) x * x`       | `2 + 3 * 2 + 3`        | `11`   |
| **Correct** | `#define SQ(x) ((x) * (x))` | `((2 + 3) * (2 + 3))`  | `25`   |

```c
#define SQ(x) x * x                 // wrong: 11
#define SQ(x) ((x) * (x))           // correct: 25
printf("%d\n", SQ(2 + 3));
```

> [!WARNING] Side effects
>
> `SQ(i++)` evaluates `i++` twice. Avoid `++` and `--` inside macro arguments.

## Line Continuation with `\`

A backslash at the end of a line **continues the macro** on the next line. **Nothing may follow the backslash**, not even a space. `do { ... } while (0)` makes the macro behave like **one statement**.

```c
// multi-line macro
#define SWAP(a, b) do { \
  int tmp = (a);        \
  (a) = (b);            \
  (b) = tmp;            \
} while (0)
int x = 5, y = 10;
printf("Before: x=%d y=%d\n", x, y);
SWAP(x, y);
printf("After: x=%d y=%d\n", x, y);
```

Output: `Before: x=5 y=10` and `After: x=10 y=5`.

## Stringize Operator `#`

`#` turns a macro parameter into a **string**.

```c
// stringize
#define message_for(a, b) \
  printf(#a " and " #b ": We love you!\n")
message_for(Carole, Debra);
```

Output: `Carole and Debra: We love you!`

An extra macro level expands the value first:

```c
// two-level stringize
#define STR(x) #x
#define XSTR(x) STR(x)
#define ONE 1
printf("%s\n", STR(ONE));
printf("%s\n", XSTR(ONE));
```

Output: `ONE`, then `1`.

> [!NOTE] Scope of `#`
>
> The `#` operator can only be used inside a macro that has a **parameter list**.

## Token Pasting Operator `##`

`##` **joins two tokens** into one.

```c
// token pasting
#define tokenpaster(n) \
  printf("token" #n " = %d\n", token##n)
int token34 = 40;
tokenpaster(34);
```

Output: `token34 = 40`

```c
// paste names
#define MERGE(x, y) x##y
int ab = 99;
printf("%d\n", MERGE(a, b));
```

Output: `99`

> [!NOTE] Result must be a valid name
>
> `MERGE(a, b)` becomes the single token `ab`, so the pasted result must be a valid identifier.

## Predefined Macros

| Macro      | Expands to                                           |
| ---------- | ---------------------------------------------------- |
| `__FILE__` | Name of the current source file, as a string         |
| `__LINE__` | Current line number, as an integer                   |
| `__DATE__` | Date of compilation, `"Mmm dd yyyy"` (11 characters) |
| `__TIME__` | Time of compilation, `"hh:mm:ss"` (8 characters)     |
| `__STDC__` | `1` when the compiler conforms to standard C         |

Rule: predefined macros are set by the compiler. You **cannot `#define` or `#undef` them**.

```c
// predefined macros
printf("File: %s\n", __FILE__);
printf("Date: %s\n", __DATE__);
printf("Time: %s\n", __TIME__);
printf("Line: %d\n", __LINE__);
printf("ANSI: %d\n", __STDC__);
```

Sample output: `File: main.c`, `Date: Nov 29 2026`, `Time: 14:05:32`, `Line: 7`, `ANSI: 1`.

A simple logging macro:

```c
// logging macro
#define LOG(msg) \
  printf("[%s:%d] %s\n", \
    __FILE__, __LINE__, msg)
LOG("Program started");
LOG("Done");
```

Output: `[main.c:7] Program started` and `[main.c:8] Done`.

## #undef

The macro **stops existing** after `#undef`.

```c
// #undef
#define NUMBER 15
int square = NUMBER * NUMBER;
#undef NUMBER
printf("%d\n", square);
```

Output: `225`

Using a macro after `#undef` is an error: after `#define PI 3.14` and `#undef PI`, `printf("%f", PI);` gives `error: 'PI' undeclared`.

To redefine a macro: `#undef FILE_SIZE` then `#define FILE_SIZE 42`. First remove the old value, then define the new one.

## Conditional Compilation

### #ifdef

```c
// #ifdef
#define NOINPUT
int a = 0;
#ifdef NOINPUT
  a = 2;
#else
  printf("Enter a: ");
  scanf("%d", &a);
#endif
printf("Value of a: %d\n", a);
```

Syntax: `#ifdef MACRO` ... `#else` ... `#endif`. If `MACRO` is defined, the first block is compiled; otherwise the `#else` block is used.

- Output with `NOINPUT` defined: `Value of a: 2`
- Output with `#define NOINPUT` removed: `Enter a: 5`, then `Value of a: 5` (input `5`)

### #ifndef

The opposite of `#ifdef`; most common use is the **include guard**.

```c
// #ifndef
#ifndef MESSAGE
  #define MESSAGE "You wish!"
#endif
printf("%s\n", MESSAGE);
```

Output: `You wish!`

```c
// include guard
#ifndef MYMATH_H
#define MYMATH_H
/* declarations and macros */
#endif
```

Why: if two files include the same header, the guard makes the second copy empty. This avoids "redefinition" errors.

### #if, #elif, #else

```c
// #if / #elif
#define LEVEL 2
#if LEVEL == 1
  printf("Beginner\n");
#elif LEVEL == 2
  printf("Intermediate\n");
#else
  printf("Advanced\n");
#endif
```

Output: `Intermediate`

The `defined()` operator:

```c
#if defined(LEVEL) && LEVEL > 1
  // code
#endif
#if !defined(MESSAGE)
  #define MESSAGE "You wish!"
#endif
```

- `#if` needs an **integer constant expression**, not variables.
- `defined(X)` is true when `X` was defined with `#define`.
- Always close the block with `#endif`.

### #error

`#error` **stops the compilation** and prints the message, catching invalid settings before the build.

```c
// #error
#define BUFFER_SIZE 0
#if BUFFER_SIZE <= 0
#error "BUFFER_SIZE must be greater than 0"
#endif
```

Compile-time output: `error: #error "BUFFER_SIZE must be greater than 0"`. With `BUFFER_SIZE` set to `64` it compiles and runs: `OK`.

### #pragma

| Pragma                   | Effect                                                                                   |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| `#pragma once`           | An include guard in one line. Not in the C standard, but GCC, Clang and MSVC support it. |
| `#pragma pack(n)`        | Aligns structure members to `n` bytes, which removes padding.                            |
| `#pragma message("...")` | Prints a note while compiling (GCC and MSVC).                                            |

```c
// #pragma pack
#pragma pack(1)
struct Data { char c; int i; };
printf("Size = %d\n", (int)sizeof(struct Data));
```

Output: `Size = 5`. Without the pragma the size is usually `8`, because of padding bytes.

### #pragma startup and exit

Turbo C / Borland only:

```c
// Turbo C startup/exit
void func(void);
#pragma startup func
#pragma exit func
void main() { puts("I am in main"); }
void func(void) { puts("I am in func"); }
```

Output: `I am in func`, `I am in main`, `I am in func`.

In GCC, mark `before` with `__attribute__((constructor))` and `after` with `__attribute__((destructor))`. Output: `Before main`, `Inside main`, `After main`.

## Practice Tasks

### Task 1: Circle with Macros

Define `PI`, `AREA(r)` and `CIRC(r)` as macros. Read a radius and print the area and circumference. Hint: `#define AREA(r) (PI * (r) * (r))`.

```c
// Task 1 solution
#define PI 3.14159
#define AREA(r) (PI * (r) * (r))
#define CIRC(r) (2 * PI * (r))
printf("Radius: ");
scanf("%f", &r);
printf("Area = %.2f\n", AREA(r));
printf("Circumference = %.2f\n", CIRC(r));
```

Output for radius `3`: `Radius: 3`, `Area = 28.27`, `Circumference = 18.85`.

### Task 2: Max and Min of Three

Define `MAX(a, b)` and `MIN(a, b)`. Find the largest and smallest of `4`, `9` and `6`. Hint: `MAX(x, MAX(y, z))`.

```c
// Task 2 solution
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define MIN(a, b) ((a) < (b) ? (a) : (b))
int x = 4, y = 9, z = 6;
printf("Max = %d\n", MAX(x, MAX(y, z)));
printf("Min = %d\n", MIN(x, MIN(y, z)));
```

Output: `Max = 9` and `Min = 4`.

### Task 3: Table: Number x 5

Define `FACTOR` as `5` and a macro `MULT(n)`. Print the table for `1` to `9`. Hint: `#define MULT(n) ((n) * FACTOR)`.

```c
// Task 3 solution
#define FACTOR 5
#define MULT(n) ((n) * FACTOR)
for (int i = 1; i <= 9; i++) {
  int r = MULT(i);
  printf("%d x %d = %d\n", i, FACTOR, r);
}
```

Output: `1 x 5 = 5`, `2 x 5 = 10`, ..., `9 x 5 = 45`.

### Task 4: Debug Switch

Read 3 numbers and print their sum. When `DEBUG` is defined, also print each number as it is read. Compile with and without `-DDEBUG`. Hint: `#ifdef DEBUG ... #endif`.

```c
// Task 4 solution
int n, sum = 0;
for (int i = 0; i < 3; i++) {
  scanf("%d", &n);
#ifdef DEBUG
  printf("[DEBUG] read %d\n", n);
#endif
  sum += n;
}
printf("Sum = %d\n", sum);
```

Output with `-DDEBUG` for input `1 2 3`: `Input: 1 2 3`, `[DEBUG] read 1`, `[DEBUG] read 2`, `[DEBUG] read 3`, `Sum = 6`. Without `-DDEBUG`, only `Sum = 6` is printed.

## Summary

- The **preprocessor** runs before the compiler as text substitution; directives start with `#`, one per line, no semicolon.
- `#include <file>` searches system folders; `#include "file"` searches the current folder first; include guards prevent redefinition.
- Parenthesize macro parameters and bodies; `SQ(i++)` evaluates `i++` twice; `#undef` removes a macro.
- `\` continues a line, `#` stringizes, `##` pastes tokens, `do { ... } while (0)` makes one statement, `#error` stops the build, and `#pragma` gives compiler hints.

<RecallQuiz :questions="[
  { q: 'With #define SQ(x) x * x, what does SQ(2 + 3) print?', options: ['11', '25', '13'], answer: 0, why: 'Without parentheses the text expands to 2 + 3 * 2 + 3 = 11; the parenthesized version gives ((2 + 3) * (2 + 3)) = 25.' },
  { q: 'Which include form searches the current folder first?', options: ['Angle brackets, system folders first', 'Double quotes, current folder first', 'Double quotes, system folders first'], answer: 1, why: 'A quoted include searches the current folder before the system include folders; angle brackets go straight to the system folders.' },
  { q: 'Given #define STR(x) #x and #define XSTR(x) STR(x), what does XSTR(ONE) print when ONE is 1?', options: ['ONE', 'STR(ONE)', '1'], answer: 2, why: 'XSTR adds a macro level, so ONE is expanded to 1 before STR applies #; plain STR(ONE) prints ONE.' },
  { q: 'What is sizeof(struct Data) with char c; int i; under #pragma pack(1)?', options: ['5', '8', '12'], answer: 0, why: 'pack(1) aligns every member to 1 byte, so there is no padding and the size is 1 + 4 = 5; without the pragma it is usually 8.' }
]" />

_14 min read (source: 14 min)_
