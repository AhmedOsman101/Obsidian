---
title: Assignment 2
prev:
  text: "Assignments"
  link: "/College/yearThree/firstTerm/C/Assignments/index"
next: false
---

| Data    | Details                  |
| :------ | :----------------------- |
| Name    | ‎أحمد علي أحمد علي عثمان |
| Code    | 20241807                 |
| Section | 1                        |

# Assignment 2: Advanced Programming in C

## 1.1 Meaning of `enum` and Output

An **enumeration (`enum`)** is a user-defined type that names a list of integer constants. The first constant is 0; each next one is the previous value plus 1 unless a value is written explicitly.

`RED = 0`, `GREEN = 5`, `BLUE = 6` (5 + 1), `YELLOW = 10`, `BLACK = 11` (10 + 1).

![](figure-1.png)

Output:

```
0 5 6 10 11
```

## 1.2 Macro Output

`#define foo(x, y) x / y + x` expands by **text substitution**, so the arguments keep their operators and are not parenthesized:

![](figure-3.png)

Output:

```text
-8
```

## 1.3 Triangle Pattern with Recursion

`printRow` writes one row, adds its stars to `*totalStars`, and calls itself with a smaller width. The base case is a row of one star.

Program:

```c
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

void str_repeat(FILE* file, const char *s, int n) {
  for (int i = 0; i < n; i++) {
    fputs(s, file);
  }
}

void printRow(FILE* file, int width, int depth, int *totalStars) {
  int stars = width - (depth * 2);
  int spaces = (width - stars) / 2;

  if (stars == 0) stars = 1; // stars = 0 means last row

  str_repeat(file, " ", spaces);
  str_repeat(file, "*", stars);
  fputs("\n", file);

  *totalStars += stars;

  if (stars == 1) return;
  printRow(file, width, depth + 1, totalStars);
}

int main(int argc, char **argv) {
  int rows = argc == 2 ? atoi(argv[1]) : 6;
  if (rows <= 0) rows = 6;

  int width = (rows - 1) * 2, totalStars = 0;

  FILE *file = fopen("pattern.txt", "w");
  if (!file) {
    fprintf(stderr, "fopen: %s\n", strerror(errno));
    return 1;
  }

  printRow(file, width, 0, &totalStars);
  fprintf(file, "totalStars = %d\n", totalStars);
  printf("[Task 1.3] Wrote to pattern.txt\n");

  if (fclose(file) != 0) {
    perror("fclose");
    return 1;
  }

  return 0;
}
```

Output:

![](figure-4.png)

The star count is 10 + 8 + 6 + 4 + 2 + 1 = **31**.

## 1.4 Counting Words and Characters

The program reads `test.txt` character by character. A word starts at the first non-separator after a space, newline or tab; every non-`EOF` character is counted.

Program:

```c
#include <errno.h>
#include <stdio.h>
#include <string.h>
#include <stdbool.h>

void count(FILE* file, int *words, int *chars) {
  *words = 0, *chars = 0;
  int current;
  bool inWord = false;

  while ((current = getc(file)) != EOF) {
    if (current == ' ' || current == '\n' || current == '\t') {
      inWord = false; // a separator ends the current word
    } else {
      *chars += 1;
      // first character after a separator
      if (!inWord) {
        *words += 1;
        inWord = true;
      }
    }
  }
}

int main() {
  FILE *file = fopen("test.txt", "r");
  if (!file) {
    fprintf(stderr, "fopen: %s\n", strerror(errno));
    return 1;
  }

  int words, chars;
  count(file, &words, &chars);

  printf("The number of words in the file test.txt are: %d\n", words);
  printf("The number of characters in the file test.txt are: %d\n", chars);

  if (fclose(file) != 0) {
    perror("fclose");
    return 1;
  }

  return 0;
}
```

Output:

![](figure-5.png)

## 1.5 Appending Lines to a Text File

Opening with mode `"a"` keeps the existing content and writes at the end. Mode `"w"` would erase it.

Program:

```c
#include <errno.h>
#include <stdio.h>
#include <string.h>

int main() {
  FILE *file = fopen("q5.txt", "a");

  if (!file) {
    fprintf(stderr, "fopen: %s\n", strerror(errno));
    return 1;
  }

  fputs("line 1\nline 2\nline 3\n", file);
  printf("[Task 1.5] Wrote to q5.txt\n");

  if (fclose(file) != 0) {
    perror("fclose");
    return 1;
  }

  return 0;
}
```

Before and after `q5.txt`:

![](figure-6.png)

## 2.1 Multithreading in C

**Multithreading** runs several threads inside one process. They share code and data but each has its own stack and program counter. C has no built-in threads; it uses the POSIX `pthread` library, linked with `-pthread`.

Program:

```c
#include <pthread.h>
#include <stdio.h>
#include <string.h>

#define THREAD_COUNT 3

// Define a struct for storing input and output
typedef struct {
  int n;
  long result;
} Task;

void *worker(void *arg) {
  Task *task = arg;
  task->result = 1;

  for (int i = 2; i <= task->n; i++) task->result *= i;

  return NULL;
}

int main() {
  pthread_t threads[THREAD_COUNT];
  // threads can finish in random order depending on the scheduler
  // store the results in the array to print them in order
  Task tasks[THREAD_COUNT];

  for (int i = 0; i < THREAD_COUNT; i++) {
    tasks[i].n = 5 + i;
    int err = pthread_create(&threads[i], NULL, worker, &tasks[i]);
    if (err != 0) {
      fprintf(stderr, "pthread_create: %s\n", strerror(err));
      return 1;
    }
  }

  for (int i = 0; i < THREAD_COUNT; i++) {
    pthread_join(threads[i], NULL);
    printf(
      "I am thread %d: Factorial of %d = %ld\n",
      i + 1, tasks[i].n, tasks[i].result
    );
  }

  return 0;
}
```

Output:

![](figure-7.png)

## 2.2 `perror()` and `strerror()`

`errno` is a global error code set when a library call fails (`2` = no such file or directory). `strerror(errno)` returns the message text; `perror(prefix)` prints `prefix: message` to `stderr`.

Output of the given program when `FILE.txt` does not exist:

![](figure-8.png)

## 2.3 Multiprocessing vs. Multithreading

| Aspect                      | Multiprocessing                        | Multithreading                            |
| --------------------------- | -------------------------------------- | ----------------------------------------- |
| Unit                        | several **processes**                  | several **threads** inside one process    |
| Memory                      | each process has its own address space | threads share the process address space   |
| Communication               | IPC (pipes, shared memory, sockets)    | direct access to shared variables         |
| Creation and switching cost | high                                   | low                                       |
| Isolation                   | a crash stays inside its process       | a crash can end the whole process         |
| Synchronization             | rarely needed between processes        | mutexes or semaphores protect shared data |
| Typical use                 | independent, isolated programs         | parallel work inside one program          |

## 2.4 Two's Complement

Two's complement = **one's complement (flip every bit) + 1**. The carry is added from the right; a carry out of the leftmost bit is discarded.

Program:

```c
#include <stdio.h>
#include <string.h>

void onesComplement(char *str, char *out) {
  int len = strlen(str);
  for (int i = 0; i < len; i++) {
    out[i] = str[i] == '0' ? '1' : '0';
  }
  out[len] = '\0';
}

void twosComplement(const char *ones, char *out) {
  int len = strlen(ones);
  int carry = 1;

  // add 1
  strcpy(out, ones);
  for (int i = len - 1; i >= 0 && carry; i--) {
    // 1 + 1 = 10: keep 0, carry 1
    if (out[i] == '1') out[i] = '0';
    else {
      out[i] = '1'; // 0 + 1 = 1: carry stops
      carry = 0;
    }
  }
}

int isValidBinary(const char *str) {
  if (*str == '\0') return 0;
  for (int i = 0; str[i]; i++) {
    if (str[i] != '0' && str[i] != '1') return 0;
  }
  return 1;
}

int main(int argc, char **argv) {
  char input[65];

  if (argc == 2) {
    if (strlen(argv[1]) >= sizeof(input)) {
      printf("Number too long (max 64 bits)\n");
      return 1;
    }

    strcpy(input, argv[1]);
  } else {
    printf("Enter the binary number: ");
    scanf("%64s", input);
  }

  if (!isValidBinary(input)) {
    printf("Not a binary number\n");
    return 1;
  }

  char ones[65], twos[65];
  onesComplement(input, ones);
  twosComplement(ones, twos);

  printf("Binary:           %s\n", input);
  printf("One's complement: %s\n", ones);
  printf("Two's complement: %s\n", twos);

  return 0;
}
```

Output:

![](figure-9.png)

## 2.5 University Staff Billing System

The program keeps staff records in an array of structures and offers a menu to add, view, modify, view payments, search and delete records.

Program:

```c
#include <stdio.h>
#include <string.h>

#define MAX_STAFF 100

typedef struct {
  int id;
  char name[50];
  char department[30];
  double amount; // total amount billed
  double paid; // amount paid so far
} Staff;

Staff records[MAX_STAFF];
int count = 0;

int findIndex(int id) {
  for (int i = 0; i < count; i++) {
    if (records[i].id == id) return i;
  }
  return -1;
}

void printRecord(Staff *s) {
  printf(
    "ID: %d | Name: %s | Dept: %s | Amount: %.2f | Paid: %.2f | Due: %.2f\n",
    s->id, s->name, s->department, s->amount, s->paid, s->amount - s->paid
  );
}

void input(const char *prompt, char *str, int length) {
  printf("%s", prompt);
  fgets(str, length, stdin);
  // Find '\n' and replace it with '\0'
  str[strcspn(str, "\n")] = '\0';
}

void addRecord() {
  if (count >= MAX_STAFF) {
    printf("The records array is full.\n");
    return;
  }

  Staff s;
  printf("Enter ID: ");
  scanf("%d", &s.id);
  getchar(); // clear the newline

  if (findIndex(s.id) != -1) {
    printf("A record with ID %d already exists.\n", s.id);
    return;
  }

  input("Enter name: ", s.name, 49);
  input("Enter department: ", s.department, 29);

  printf("Enter total amount: "); scanf("%lf", &s.amount);
  printf("Enter amount paid:  "); scanf("%lf", &s.paid);

  if (s.paid > s.amount) {
    printf("Error: Paid must be less than total amount.\n");
    return;
  }

  // only store when data is valid
  records[count++] = s;
  printf("Record added.\n");
}

void modifyRecord() {
  int id;
  printf("Enter the ID to modify: ");
  scanf("%d", &id);
  getchar(); // clear the newline

  int idx = findIndex(id);
  if (idx == -1) {
    printf("Record not found.\n");
    return;
  }

  Staff s;
  input("Enter new name: ", s.name, 49);
  input("Enter new department: ", s.department, 29);

  printf("Enter new total amount: "); scanf("%lf", &s.amount);
  printf("Enter new amount paid:  "); scanf("%lf", &s.paid);

  if (s.paid > s.amount) {
    printf("Error: Paid must be less than total amount.\n");
    return;
  }

  // only modify when data is valid
  records[idx] = s;
  printf("Record modified.\n");
}

void viewRecords() {
  if (count == 0) {
    printf("No records.\n");
    return;
  }
  for (int i = 0; i < count; i++) printRecord(&records[i]);
}

void viewPayments() {
  if (count == 0) {
    printf("No records.\n");
    return;
  }

  for (int i = 0; i < count; i++)
    printf(
      "ID: %d | Name: %s | Amount: %.2f | Paid: %.2f | Due: %.2f\n",
      records[i].id, records[i].name, records[i].amount,
      records[i].paid, records[i].amount - records[i].paid
    );
}

void searchRecord() {
  int id;
  printf("Enter the ID to search: ");
  scanf("%d", &id);
  getchar(); // clear the newline

  int idx = findIndex(id);
  if (idx == -1) printf("Record not found.\n");
  else printRecord(&records[idx]);
}

void deleteRecord() {
  int id;
  printf("Enter the ID to delete: ");
  scanf("%d", &id);
  getchar(); // clear the newline

  int idx = findIndex(id);
  if (idx == -1) {
    printf("Record not found.\n");
    return;
  }

  // Shift every later record one place left to close the gap.
  for (int i = idx; i < count - 1; i++) records[i] = records[i + 1];
  count--;

  printf("Record deleted.\n");
}

int main(void) {
  int choice;

  do {
    printf("\n=== University Staff Billing System ===\n");
    printf("1. Add new record\n");
    printf("2. View all records\n");
    printf("3. Modify a record\n");
    printf("4. View payment details\n");
    printf("5. Search a record\n");
    printf("6. Delete a record\n");
    printf("0. Exit\n");
    printf("Enter your choice: ");

    if (scanf("%d", &choice) != 1) break;

    switch (choice) {
      case 1: addRecord(); break;
      case 2: viewRecords(); break;
      case 3: modifyRecord(); break;
      case 4: viewPayments(); break;
      case 5: searchRecord(); break;
      case 6: deleteRecord(); break;
      case 0: printf("Goodbye.\n"); break;
      default: printf("Invalid choice.\n");
    }
  } while (choice != 0);

  return 0;
}
```

Sample session:

```text
=== University Staff Billing System ===
1. Add new record
2. View all records
3. Modify a record
4. View payment details
5. Search a record
6. Delete a record
0. Exit
Enter your choice: 1
Enter ID: 101
Enter name: Ahmed Ali
Enter department: Computer Science
Enter total amount: 5000
Enter amount paid:  2000
Record added.

Enter your choice: 5
Enter the ID to search: 101
ID: 101 | Name: Ahmed Ali | Dept: Computer Science | Amount: 5000.00 | Paid: 2000.00 | Due: 3000.00

Enter your choice: 0
Goodbye.
```
