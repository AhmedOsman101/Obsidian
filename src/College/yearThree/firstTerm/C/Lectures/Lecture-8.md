---
title: Lecture 8
prev:
  text: "Lecture 7"
  link: "/College/yearThree/firstTerm/C/Lectures/Lecture-7"
next: false
---

# Advanced C - Lecture 8: Enumeration, Error Handling and Bitwise Operators

## Enumerations (`enum`)

An **enum** is a special type representing a group of named **constants** (unchangeable values). It names a set of related values so code reads as words instead of magic numbers.

```c
enum level { LOW, MEDIUM, HIGH };   // last item needs no comma
```

Upper-case names are not required, but they are good practice. "enum" is short for **enumerations**, meaning the values are specifically listed.

### Why and When

Enums make code easier to read and maintain. Use them for values that never change: weekdays, months, colors, suits in a deck, levels.

### Declaring and Using

```c
enum level { LOW, MEDIUM, HIGH };

int main() {
  enum level myVar;          // create a variable of the enum type
  myVar = MEDIUM;            // assign one of the items
  printf("%d\n", myVar);      // prints 1
  return 0;
}
```

- **By default the first item is 0**, the second 1, and so on.
- Only enum items should be assigned (C does not enforce it, but mixing in raw numbers loses meaning).

### Changing Values

```c
enum level { LOW = 50, MEDIUM, HIGH };   // MEDIUM = 51, HIGH = 52
```

Assigning a value to one item makes the **next items count from it**. Any integer is allowed, even repeats.

### Enum in a `switch`

```c
switch (myVar) {
  case LOW:    printf("Low level\n");    break;
  case MEDIUM: printf("Medium level\n"); break;
  case HIGH:   printf("High level\n");   break;
}
// Output: Medium level
```

### Key Facts

- Enum constants are really **integers**, occupying one integer of memory.
- They follow normal scope rules, unlike `#define` macros.
- Constant names must differ from other identifiers in the same scope.
- A tag field (e.g. `enum { INT_KIND, DOUBLE_KIND } kind;`) is a natural use.

## Error Handling

C provides **no direct support** for error handling. As a system language it exposes errors at a lower level through **return values**:

- Most C and Unix functions return **`-1` or `NULL`** on failure and set an error code in **`errno`**.
- **`errno`** is a global variable set when a call fails; codes are defined in `<errno.h>` (the slides write `<error.h>`).
- Callers check the return value and act accordingly.
- Good practice: set `errno = 0` at program start; 0 means no error.

### `perror()` and `strerror()`

Both turn `errno` into a readable message:

```c
void perror(const char *prefix);       // prints prefix + ": " + message
char *strerror(int errnum);            // returns the message string
```

```c
#include <stdio.h>
#include <errno.h>
#include <string.h>

int main() {
  FILE *fp = fopen("doesnotexist.txt", "r");   // simulate an error
  if (fp == NULL) {
    fprintf(stderr, "Value of errno: %d\n", errno);
    fprintf(stderr, "Error printed by strerror: %s\n", strerror(errno));
    perror("Error opening file");
  }
  return 0;
}
```

Output:

```text
Value of errno: 2
Error printed by strerror: No such file or directory
Error opening file: No such file or directory
```

> [!NOTE]
> Write all error messages to the **`stderr`** stream, not `stdout`.

### Divide by Zero

Division by zero is a runtime error; check the divisor first:

```c
if (divisor == 0) {
  fprintf(stderr, "Division by zero! Exiting...\n");
  return EXIT_FAILURE;
}
quotient = dividend / divisor;
```

Output when divisor is 0: `Division by zero! Exiting...`

### Program Exit Status

- **`EXIT_SUCCESS`** is a macro equal to **0**; return it after a successful run.
- **`EXIT_FAILURE`** is a macro equal to **-1**; return it on error.

```c
#include <stdlib.h>
// ...
return EXIT_SUCCESS;
```

Example output on success: `Value of quotient : 4`

## Bitwise Operators

**Bitwise operators** act on data at the **bit level** (bit-level programming). Operands are treated as binary digits 0 or 1; this is mainly used in numeric computations to make them faster.

### Truth Table

| `a` | `b` | `a & b` | `a \| b` | `a ^ b` | `~a` |
| --- | --- | ------- | -------- | ------- | ---- |
| 0   | 0   | 0       | 0        | 0       | 1    |
| 0   | 1   | 0       | 1        | 1       | 1    |
| 1   | 0   | 0       | 1        | 1       | 0    |
| 1   | 1   | 1       | 1        | 0       | 0    |

### AND `&`

Result bit is **1 only if both** corresponding bits are 1.

```text
  a = 0110
& b = 1110
----------
      0110
```

### OR `|`

Result bit is 1 if **either** operand bit is 1.

### XOR `^`

Result bit is 1 if the bits **differ** (exclusive OR: one is 1, not both).

```text
  a = 00000110
^ b = 00001111
----------
      00001001
```

### Complement `~`

Also called **one's complement**: takes a single operand and flips every bit (0->1, 1->0).

### Shift Operators

| Operator        | Form           | Effect                                |
| --------------- | -------------- | ------------------------------------- |
| **Left shift**  | `operand << n` | moves bits left by `n` (fills with 0) |
| **Right shift** | `operand >> n` | moves bits right by `n`               |

Shifting left by `n` multiplies by $2^n$; shifting right divides by $2^n$ for unsigned values.

## Two's Complement

**Two's complement** is how C represents negative integers. It is built from **one's complement**:

1. Take the one's complement: flip every bit (1->0, 0->1).
2. Add **1**.

In short: $2\text{'s complement} = 1\text{'s complement} + 1$.

```text
  5  = 0000 0101
 ~5  = 1111 1010   (one's complement)
 +1  = 1111 1011   (-5 in two's complement)
```

> [!NOTE]
> The range of a signed 8-bit value is -128 to 127: one bit is the sign, and two's complement removes the -0 duplicate that one's complement has.

---

_6 min read (source: 9 min)_
