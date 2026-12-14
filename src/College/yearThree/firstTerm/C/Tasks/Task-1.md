---
title: Task 1
prev:
  text: "Tasks"
  link: "/College/yearThree/firstTerm/C/Tasks/index"
next:
  text: "Task 2"
  link: "/College/yearThree/firstTerm/C/Tasks/Task-2"
---

# Advanced C - Task 1: Function Exercises

Six problems, each solved with a function.

| #   | Problem                                                  | Example         |
| --- | -------------------------------------------------------- | --------------- |
| 1   | **Number Square**                                        | `2` -> `4`      |
| 2   | **Temperature Converter** ($T_F = \frac{9}{5} T_C + 32$) | `25` -> `77`    |
| 3   | **Is Prime** (1 is not prime)                            | `7` -> `True`   |
| 4   | **Lower to Upper**                                       | `a` -> `A`      |
| 5   | **Binary in Reverse Order**                              | `16` -> `00001` |
| 6   | **GCD**                                                  | `12 8` -> `4`   |

## Solution

```c
#include <stdio.h>
#include <stdbool.h>

int square(int x) {
  return x * x;
}

double celsius2Fahrenheit(double c) {
  return (1.8 * c) + 32; // 9/5 = 1.8
}

bool isPrime(int x) {
  if (x < 2) return false;            // 0, 1 and negatives are not prime
  for (int i = 2; i * i <= x; i++) {   // only up to sqrt(x)
    if (x % i == 0) return false;
  }
  return true;
}

char toUpper(char c) {
  if (c >= 'a' && c <= 'z') return c - 32;   // 'a' -> 'A'
  return c;
}

/** Takes an integer number and prints its binary representation in reverse order */
void printBinaryReversed(unsigned int v) {
  do {
    putchar('0' + (v & 1u));   // print the lowest bit
    v >>= 1;                  // then drop it
  } while (v);
}

unsigned int gcd(unsigned int a, unsigned int b) {
  while (b) {                 // Euclid: gcd(a, b) = gcd(b, a % b)
    unsigned int temp = a % b;
    a = b;
    b = temp;
  }
  return a;
}

int main(void) {
  printf("square(2) = %d\n", square(2));
  printf("celsius2Fahrenheit(25) = %.0f\n", celsius2Fahrenheit(25));
  printf("isPrime(7) = %s\n", isPrime(7) ? "True" : "False");
  printf("isPrime(4) = %s\n", isPrime(4) ? "True" : "False");
  printf("toUpper('a') = %c\n", toUpper('a'));
  printf("binary of 16 reversed: ");
  printBinaryReversed(16);
  putchar('\n');
  printf("gcd(12, 8) = %u\n", gcd(12, 8));
  return 0;
}
```

Output:

```text
square(2) = 4
celsius2Fahrenheit(25) = 77
isPrime(7) = True
isPrime(4) = False
toUpper('a') = A
binary of 16 reversed: 00001
gcd(12, 8) = 4
```

### Two corrections from the original file

| Function  | Original                                 | Fixed                                 | Why                                                   |
| --------- | ---------------------------------------- | ------------------------------------- | ----------------------------------------------------- |
| `isPrime` | loop `i < x / 2`, no handling of `x < 2` | `i * i <= x`, return false if `x < 2` | `4` was reported prime; 0 and 1 were too              |
| `toUpper` | `return c + 32;`                         | `return c - 32;` for lowercase        | `+32` converts upper to lower, the opposite direction |

`printBinaryReversed(16)` prints `00001` because 16 is `10000` in binary and the bits come out least-significant first.

---

_3 min read (source: 2 min)_
