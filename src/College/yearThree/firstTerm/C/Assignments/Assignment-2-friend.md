---
title: Assignment 2 - Friend
prev:
  text: "Assignments"
  link: "/College/yearThree/firstTerm/C/Assignments/index"
next: false
---

| Data    | Details                                                     |
| :------ | :---------------------------------------------------------- |
| Name    | ----------------------------------------------------------- |
| Code    | ----------------------------------------------------------- |
| Section | ----------------------------------------------------------- |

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
#include <string.h>

void str_repeat(FILE* file, char *s, int n) {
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
  fprintf(file, "\n");

  *totalStars += stars;

  if (stars == 1) return;
  printRow(file, width, depth + 1, totalStars);
}

int main() {
  int rows = 6, width = (rows - 1) * 2, totalStars = 0;

  FILE *file = fopen("pattern.txt", "w");
  if (!file) {
    fprintf(stderr, "fopen: %s\n", strerror(errno));
    return 1;
  }

  printRow(file, width, 0, &totalStars);
  printf("totalStars = %d\n", totalStars);

  fclose(file);
  return 0;
}
```

Output:

![](figure-10.png)

The star count is 10 + 8 + 6 + 4 + 2 + 1 = **31**.

## 1.4 Counting Words and Characters

The program reads `test.txt` character by character. A word starts at the first non-separator after a space, newline or tab; every non-EOF character is counted.

Program:

```c
#include <errno.h>
#include <stdio.h>
#include <string.h>

void count(FILE* file) {
  int words = 0, chars = -1;
  char current;

  do {
    current = getc(file);
    if (current == ' ' || current == '\n') words += 1;
    else chars += 1;
  } while (current != EOF);

  printf("The number of words in the file test.txt are: %d\n", words);
  printf("The number of characters in the file test.txt are: %d\n", chars);
}

int main() {
  FILE *file = fopen("test.txt", "r");
  if (!file) {
    fprintf(stderr, "fopen: %s\n", strerror(errno));
    return 1;
  }

  count(file);

  fclose(file);

  return 0;
}
```

Output:

```text
The number of words in the file test.txt are: 12
The number of characters in the file test.txt are: 36
```

## 1.5 Appending Lines to a Text File

Opening with mode `"a"` keeps the existing content and writes at the end. Mode `"w"` would erase it.

Program:

```c
#include <stdio.h>

int main(void) {
  FILE *f = fopen("q5.txt", "a");
  if (!f) return 1;
  fputs("line 1\nline 2\nline 3\n", f);
  fclose(f);
  return 0;
}
```

Before and after `q5.txt`:

![](figure-11.png)

## 2.1 Multithreading in C

**Multithreading** runs several threads inside one process. They share code and data but each has its own stack and program counter. C has no built-in threads; it uses the POSIX `pthread` library, linked with `-pthread`.

Program:

```c
#include <pthread.h>
#include <stdio.h>
#include <stdint.h>

static int nums[] = {5, 6, 7};

static void *work(void *arg) {
  int id = *(int *)arg;
  int n = nums[id];
  long f = 1;
  for (int i = 2; i <= n; i++) f *= i;
  printf("I am thread %d: Factorial of %d = %ld\n", id + 1, n, f);
  return NULL;
}

int main(void) {
  pthread_t t[3];
  int ids[3] = {0, 1, 2};
  for (int i = 0; i < 3; i++) pthread_create(&t[i], NULL, work, &ids[i]);
  for (int i = 0; i < 3; i++) pthread_join(t[i], NULL);
  return 0;
}
```

Output:

```text
I am thread 1: Factorial of 5 = 120
I am thread 2: Factorial of 6 = 720
I am thread 3: Factorial of 7 = 5040
```

## 2.2 `perror()` and `strerror()`

`errno` is a global error code set when a library call fails (`2` = no such file or directory). `strerror(errno)` returns the message text; `perror(prefix)` prints `prefix: message` to `stderr`.

Output of the given program when `FILE.txt` does not exist:

```text
Value of errno: 2
The error message is: No such file or directory
Message from perror: No such file or directory
```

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
int main() {
  int n; // variable declaration
  printf("Enter the number of bits do you want to enter: ");
  scanf("%d", &n);
  char binary[n + 1]; // binary array declaration;
  char onesComplement[n + 1]; // onesComplement array declaration
  char twosComplement[n + 1]; // twosComplement array declaration
  int carry = 1; // variable initialization
  printf("Enter the binary number: ");
  scanf("%s", binary);
  printf("%s\n", binary);

  /* 1s complement: flip bits */
  for (int i = 0; i < n; i++) {
    onesComplement[i] = (binary[i] == '0') ? '1' : '0';
  }
  onesComplement[n] = '\0';
  printf("The one's complement of the binary number is: %s\n", onesComplement);


  // Finding twosComplement in C
  for (int i = n - 1; i >= 0; i--) {
    if (onesComplement[i] == '1' && carry == 1) {
      twosComplement[i] = '0';
    } else if (onesComplement[i] == '0' && carry == 1) {
      twosComplement[i] = '1';
      carry = 0;
    } else {
      twosComplement[i] = onesComplement[i];
    }
  }
  twosComplement[n] = '\0';
  printf("The two's complement of the binary number is: %s\n", twosComplement);
  return 0;
}
```

Output:

![](figure-12.png)

## 2.5 University Staff Billing System

The program keeps staff records in an array of structures and offers a menu to add, view, modify, view payments, search and delete records.

Program:

```c
#include <stdio.h>
#include <string.h>

#define MAX_STAFF 100

typedef struct {
  int id;              /* staff number */
  char name[50];
  char department[30];
  double amount;       /* total amount billed */
  double paid;         /* amount paid so far */
} Staff;

Staff records[MAX_STAFF];
int count = 0;

/* ---------- helpers ---------- */

int findIndex(int id) {
  for (int i = 0; i < count; i++) {
    if (records[i].id == id) return i;
  }
  return -1;
}

void printRecord(const Staff *s) {
  printf("ID: %d | Name: %s | Dept: %s | Amount: %.2f | Paid: %.2f | Due: %.2f\n",
         s->id, s->name, s->department, s->amount, s->paid, s->amount - s->paid);
}

/* ---------- menu operations ---------- */

void addRecord(void) {
  if (count >= MAX_STAFF) {
    printf("The records array is full.\n");
    return;
  }

  Staff s;
  printf("Enter ID: ");
  scanf("%d", &s.id);

  if (findIndex(s.id) != -1) {
    printf("A record with ID %d already exists.\n", s.id);
    return;
  }

  printf("Enter name: ");
  scanf(" %49[^\n]", s.name);
  printf("Enter department: ");
  scanf(" %29[^\n]", s.department);
  printf("Enter total amount: ");
  scanf("%lf", &s.amount);
  printf("Enter amount paid: ");
  scanf("%lf", &s.paid);

  records[count++] = s;           /* copy the whole structure */
  printf("Record added.\n");
}

void viewRecords(void) {
  if (count == 0) {
    printf("No records.\n");
    return;
  }
  for (int i = 0; i < count; i++)
    printRecord(&records[i]);
}

void modifyRecord(void) {
  int id;
  printf("Enter the ID to modify: ");
  scanf("%d", &id);

  int i = findIndex(id);
  if (i == -1) {
    printf("Record not found.\n");
    return;
  }

  printf("Enter new name: ");
  scanf(" %49[^\n]", records[i].name);
  printf("Enter new department: ");
  scanf(" %29[^\n]", records[i].department);
  printf("Enter new total amount: ");
  scanf("%lf", &records[i].amount);
  printf("Enter new amount paid: ");
  scanf("%lf", &records[i].paid);
  printf("Record modified.\n");
}

void viewPayments(void) {
  if (count == 0) {
    printf("No records.\n");
    return;
  }
  for (int i = 0; i < count; i++)
    printf("ID: %d | Name: %s | Amount: %.2f | Paid: %.2f | Due: %.2f\n",
           records[i].id, records[i].name, records[i].amount,
           records[i].paid, records[i].amount - records[i].paid);
}

void searchRecord(void) {
  int id;
  printf("Enter the ID to search: ");
  scanf("%d", &id);

  int i = findIndex(id);
  if (i == -1)
    printf("Record not found.\n");
  else
    printRecord(&records[i]);
}

void deleteRecord(void) {
  int id;
  printf("Enter the ID to delete: ");
  scanf("%d", &id);

  int i = findIndex(id);
  if (i == -1) {
    printf("Record not found.\n");
    return;
  }

  /* Shift every later record one place left to close the gap. */
  for (int j = i; j < count - 1; j++)
    records[j] = records[j + 1];
  count--;

  printf("Record deleted.\n");
}

/* ---------- main ---------- */

int main(void) {
  int choice;

  do {
    printf("\n===== University Staff Billing System =====\n");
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
      case 1: addRecord();    break;
      case 2: viewRecords();  break;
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
===== University Staff Billing System =====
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
