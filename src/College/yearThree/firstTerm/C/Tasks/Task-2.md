---
title: Task 2
prev:
  text: "Tasks"
  link: "/College/yearThree/firstTerm/C/Tasks/index"
next:
  text: "Task 3"
  link: "/College/yearThree/firstTerm/C/Tasks/Task-3"
---

# Advanced C - Task 2: Pointers Problem Set

Write each program using **functions and pointers**. Where a problem says "pointer notation", use `*(p + i)` instead of `p[i]`.

## Part 1: Pointer Basics and Call by Reference

| #   | Problem                        | Requirement                                                                                     | Example            |
| --- | ------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------ |
| 1   | **Swap Two Numbers**           | `swap` takes two `int *` and exchanges the values; read and print in `main`                     | `3 7` -> `7 3`     |
| 2   | **Number Square**              | function receives `int *` and replaces the value with its square                                | `5` -> `25`        |
| 3   | **Temperature Converter**      | takes Celsius and a `float *`; stores Fahrenheit, returns nothing. $T°F = \frac{9}{5} T°C + 32$ | `25` -> `77`       |
| 4   | **Integer and Fraction Parts** | `decompose(double x, long *ip, double *fp)` splits `x`                                          | `7.25` -> `7 0.25` |
| 5   | **Larger of Two**              | `int *larger(int *a, int *b)` returns the address of the larger                                 | `12 8` -> `12`     |

> [!WARNING]
> Never return the address of a local variable.

## Part 2: Pointers and Arrays

| #   | Problem                               | Requirement                                                                   | Example                                                 |
| --- | ------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------- |
| 6   | **Max and Min**                       | array + size + two pointers; stores max and min, returns nothing              | `4 9 1 7 3` -> Max = 9, Min = 1                         |
| 7   | **Count Positive, Negative and Zero** | array + size + three pointers with the counts                                 | `3 -1 0 5 -7 0` -> Positive = 2, Negative = 2, Zero = 2 |
| 8   | **Reverse an Array**                  | in place with two pointers moving toward each other, swapping until they meet | `1 2 3 4 5` -> `5 4 3 2 1`                              |
| 9   | **Predict the Output**                | pointer arithmetic on `int arr[] = {10,20,30,40,50}; int *p = arr;`           | `10 30 12 40 50`                                        |
| 10  | **Predict the Output**                | `*p++` and relatives on `int arr[] = {5,10,15}; int *p = arr;`                | `5 10 10 11`                                            |

Problem 9 code:

```c
printf("%d\n", *p);       // 10
printf("%d\n", *(p + 2)); // 30
printf("%d\n", *p + 2);   // 12  (dereference first, then add)
printf("%d\n", p[3]);     // 40
printf("%d\n", *(p + 4)); // 50
```

Problem 10 code:

```c
printf("%d\n", *p++);   // 5   prints *p, then moves p
printf("%d\n", *p);     // 10
printf("%d\n", (*p)++); // 10  prints value, then increments the element
printf("%d\n", *p);     // 11
```

## Part 3: Pointer to Pointer and 2D Arrays

| #   | Problem                | Requirement                                                                                          | Example                                |
| --- | ---------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------- |
| 11  | **Pointer to Pointer** | `x = 10`, `p = &x`, `pp = &p`; `void setValue(int **pp, int v)` changes `x`; print `x`, `*p`, `**pp` | `25` -> `25 25 25`                     |
| 12  | **Sum of Each Row**    | with `int (*p)[3]` over a 2x3 array, print each row sum                                              | `1 2 3 4 5 6` -> Row 0 = 6, Row 1 = 15 |
| 13  | **Zero a Column**      | takes a 2x3 array and a column number; sets that column to 0 using a row pointer                     | `1 2 3 4 5 6`, col 1 -> `1 0 3 4 0 6`  |

> [!NOTE]
> `(*p)[i]` is element `i` of the row, but `*p[i]` means something different: `p[i]` is row `i`, so `*p[i]` is its first element.

---

## Solution

Full program for all 13 problems (`task-2.c`):

```c
#include <stdio.h>
#include <stdbool.h>

void swap(int *x, int *y) {
  int temp = *x;
  *x = *y;
  *y = temp;
}

// cool trick that I learned
void xorSwap(int *x, int *y) {
  *x ^= *y; // x = x ^ y
  *y ^= *x; // y = y ^ x = y ^ x ^ y = x (y is cancelled out)
  *x ^= *y; // x = x ^ y = x ^ y ^ x = y (x is cancelled out)
}

void square(int *x) {
  *x = (*x) * (*x);
}

void celsius2Fahrenheit(double c, double *f) {
  *f = (1.8 * c) + 32; // 9/5 = 1.8
}

void decompose(double num, long *integer, double *decimal) {
  *integer = (int)num;
  *decimal = num - (*integer);
}

int *larger(int *a, int *b) {
  return *a > *b ? a : b;
}

void bubbleSort(int arr[], const int length, int *min, int *max) {
  int result[length];
  // copy the original array into the result array to prevent modification.
  for (int i = 0; i < length; i++) result[i] = arr[i];

  for (int i = 0; i < length; i++) {
    bool isSorted = true;
    for (int j = 0; j < length - i - 1; j++) {
      if (result[j] > result[j + 1]) {
        int temp = result[j];
        result[j] = result[j + 1];
        result[j + 1] = temp;
        isSorted = false;
      }
    }
    // if we didn't swap anything, then the array is already sorted.
    if (isSorted) break;
  }
  *min = result[0];
  *max = result[length - 1];
}

void classifyNumbers(int arr[], const int length, int *zeros, int *negatives, int *positives) {
  *zeros = *negatives = *positives = 0;

  for (int i = 0; i < length; i++) {
    if (arr[i] < 0) *negatives += 1;
    if (arr[i] == 0) *zeros += 1;
    if (arr[i] > 0) *positives += 1;
  }
}

void reverse(int arr[], const int length) {
  int *start = arr;
  int *end = arr + length - 1;
  int count = length % 2 == 0 ? length / 2 : (length - 1) / 2;

  for (int i = 0; i < count; i++) {
    xorSwap(start, end); // swap the values
    start++;
    end--;
  }
}

/* Does that really need its own question and function???????? */
void setValue(int **ptrPtr, int v) {
  **ptrPtr = v;
}

void sumRow(int arr[2][3]) {
  int (*row)[3] = arr;

  for (int i = 0; i < 2; i++) {
    int sum = 0;
    printf("sum for row %d: ", i + 1);
    for (int j = 0; j < 3; j++) sum += (*row + (i == 0 ? 0 : 3))[j];
    printf("%d\n", sum);
  }
}

void zeroColumn(int arr[2][3], int target) {
  int (*row)[3] = arr;

  for (int i = 0; i < 2; i++) {
    for (int j = 0; j < 3; j++) {
      if (j == target) {
        (*row + (i == 0 ? 0 : 3))[j] = 0;
      }
    }
  }
}

int main(int argc, char **argv) {

  printf("===== Swap =====\n");
  int x = 2;
  int y = 4;
  printf("x: %d, y: %d (origin)\n", x, y);
  swap(&x, &y);
  printf("x: %d, y: %d (temp swap)\n", x, y);
  xorSwap(&x, &y);
  printf("x: %d, y: %d (xor swap)\n", x, y);


  printf("===== Square =====\n");
  printf("y = %d", y);
  square(&y);
  printf(", y^2 = %d\n", y);


  printf("===== Celsius to Fahrenheit =====\n");
  double c = 20, f;
  celsius2Fahrenheit(c, &f);
  printf("c: %.1f, f: %.1f\n", c, f);


  printf("===== Decompose =====\n");
  double z = 5.89, decimal;
  long integer;
  decompose(z, &integer, &decimal);
  printf("z: %.3f, integer: %ld, decimal: %.3f\n", z, integer, decimal);


  printf("===== Larger =====\n");
  int *bigger = larger(&x, &y);
  printf("x: %d, y: %d, larger: %d\n", x, y, *bigger);


  printf("===== Sort =====\n");
  int min, max, numbers[] = {4, 8, 9, 7, 5, 2, 1, 6, 3, 0};
  bubbleSort(numbers, 10, &min, &max);
  printf("min: %d, max: %d\n", min, max);


  printf("===== Count zeros, negatives, and positives =====\n");
  int zeros, negatives, positives, mixedNumbers[] = {2, 0, -3, -5, 4, -2, 3, -1, 1, -4, 5};
  classifyNumbers(mixedNumbers, 11, &zeros, &negatives, &positives);
  printf("negatives: %d, zeros: %d, positives: %d\n", negatives, zeros, positives);


  printf("===== Reverse =====\n");
  for (int i = 0; i < 10; i++) printf("%d ", numbers[i]);
  printf("\n");
  reverse(numbers, 10);
  for (int i = 0; i < 10; i++) printf("%d ", numbers[i]);
  printf("\n");


  printf("===== Ptr to Ptr =====\n");
  int a = 10;
  int *ptr = &a;
  int **ptrPtr = &ptr;
  setValue(ptrPtr, 25);
  printf("a: %d, ptr: %d, ptrPtr: %d\n", a, *ptr, **ptrPtr);


  printf("===== Row Sum =====\n");
  int matrix[2][3] = {
    {1, 2, 3},
    {4, 5, 6}
  };
  sumRow(matrix);


  printf("===== Column Zero =====\n");
  zeroColumn(matrix, 1);
  for (int i = 0; i < 2; i++) {
    for (int j = 0; j < 3; j++) printf("%d ", matrix[i][j]);
    printf("\n");
  }
}
```

Verified output:

```text
===== Swap =====
x: 2, y: 4 (origin)
x: 4, y: 2 (temp swap)
x: 2, y: 4 (xor swap)
===== Square =====
y = 4, y^2 = 16
===== Celsius to Fahrenheit =====
c: 20.0, f: 68.0
===== Decompose =====
z: 5.890, integer: 5, decimal: 0.890
===== Larger =====
x: 2, y: 16, larger: 16
===== Sort =====
min: 0, max: 9
===== Count zeros, negatives, and positives =====
negatives: 5, zeros: 1, positives: 5
===== Reverse =====
4 8 9 7 5 2 1 6 3 0
0 3 6 1 2 5 7 9 8 4
===== Ptr to Ptr =====
a: 25, ptr: 25, ptrPtr: 25
===== Row Sum =====
sum for row 1: 6
sum for row 2: 15
===== Column Zero =====
1 0 3
4 0 6
```

Notes:

- `xorSwap` is a neat trick but fails when both pointers are the same address (it zeroes the value), which is why it is never applied to the middle element.
- `reverse` uses `length / 2` pairs; for odd lengths the middle element stays untouched.
- `decompose` casts with `(int)`; use `(long)` when values may not fit in `int`.

---

_10 min read (source: 6 min)_
