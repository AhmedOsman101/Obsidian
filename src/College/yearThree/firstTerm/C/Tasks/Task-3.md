---
title: Task 3
prev:
  text: "Task 2"
  link: "/College/yearThree/firstTerm/C/Tasks/Task-2"
next: false
---

# Advanced C - Task 3: Structures, Unions and Enums

Write a C program for each problem.

## Part 1: Structures

**1. Top Student.** `struct Student { name, ID, GPA }`. Read N students and print the one with the highest GPA.

```text
Input:  3
        Ali 1 3.2
        Sara 2 3.9
        Omar 3 3.5
Output: Sara 2 3.9
```

**2. Library Search.** `struct Date { day, month, year }` nested in `struct Book { title, publish date }`. Read N books and a date; print titles published after it.

```text
Input:  3
        CBasics 1 5 2010
        Pointers 20 3 2018
        Structs 15 8 2022
        1 1 2015
Output: Pointers
        Structs
```

## Part 2: Unions

**3. Int or Float.** `union Number { int i; float f; }`. Read a choice (1 = int, 2 = float), the value, store and print.

```text
Input:  1
        25
Output: Integer: 25
```

**4. Student or Guest.** A union of `int studentID` or `char guestName[20]`. Read N people: type (1 = student, 2 = guest) then the ID or name; store in an array and print each.

```text
Input:  3
        1 2024
        2 Ali
        1 2025
Output: Student ID: 2024
        Guest name: Ali
        Student ID: 2025
```

## Part 3: Enumerations

**5. Days of the Week.** `enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }`. Read a day number 0–6. One function returns the next day (after SUN comes MON), another tells if it is a weekend (SAT, SUN).

```text
Input: 6        Input: 2
Output: Next day: MON    Output: Next day: THU
        Weekend: True           Weekend: False
```

**6. Error Codes.** `enum { SUCCESS = 0, FILE_NOT_FOUND = 100, PERMISSION_DENIED = 200, OUT_OF_MEMORY = 300 }`. Read a code and print its message with `switch`.

```text
Input:  100
Output: File not found
```

## Part 4: Combined

**7. Variant Data.** A struct with an enum tag (`INT`, `FLOAT`, `CHAR`) and a union value. Read N values with types (0 = INT, 1 = FLOAT, 2 = CHAR), store them in an array, and print each with a function that switches on the tag.

```text
Input:  3
        0 5
        1 3.14
        2 A
Output: INT: 5
        FLOAT: 3.14
        CHAR: A
```

**8. Shape Manager.** An enum for shape type (CIRCLE, RECTANGLE, TRIANGLE), a union of dimensions, and a struct combining both. Menu: 1) add circle (radius), 2) add rectangle (width, height), 3) add triangle (base, height), 4) print all shapes with each area and the total.

$\pi = 3.14$; triangle area $= 0.5 \times base \times height$.

```text
Input:  1 2
        2 3 4
        3 6 5
        4
Output: Circle area = 12.56
        Rectangle area = 12.00
        Triangle area = 15.00
        Total area = 39.56
```

---

## Solution

Full program for all 8 problems (`task-3.c`):

```c
#include <stdio.h>
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

// From lecture 5
#define __STRINGIFY__(x) #x
#define STRINGIFY(x) __STRINGIFY__(x)

#define NAME_LENGTH 24
typedef struct {
  int id;
  float gpa;
  char name[NAME_LENGTH + 1];
} Student;

void topStudent(Student students[], int length) {
  Student bestStudent = {-1, -1, "null"}; // placeholder student
  for (int i = 0; i < length; i++) {
    if (students[i].gpa > bestStudent.gpa) {
      bestStudent = students[i];
    }
  }

  printf("id: %d, name: %s, gpa: %.2f\n", bestStudent.id, bestStudent.name, bestStudent.gpa);
}

#define BUFFER_SIZE 254
typedef struct {
  char title[BUFFER_SIZE];
  struct Date {
    unsigned int year;
    unsigned int month;
    unsigned int day;
  } date;
} Book;

void librarySearch(Book books[], int length, struct Date date) {
  for (int i = 0; i < length; i++) {
    Book book = books[i];
    if (
      // 2025 > 2024
      (book.date.year > date.year) ||
      // 2024-5 > 2024-3
      ((book.date.year == date.year) && (book.date.month > date.month)) ||
      // 2024-3-25 > 2024-3-19
      ((book.date.year == date.year) && (book.date.month == date.month) && (book.date.day > date.day))
    ) {
      printf("%s\n", book.title);
    }
  }
}

typedef union {
  int x;
  float y;
} Number;

void intOrFloat(int choice) {
  Number number;
  if (choice == 1) {
    scanf("%d", &number.x);
    printf("Integer: %d\n", number.x);
  } else if (choice == 2) {
    scanf("%f", &number.y);
    printf("Float: %.2f\n", number.y);
  } else {
    fprintf(stderr, "Invalid choice '%d'. Valid choices are: 1,2\n", choice);
    exit(2); // Exit code 2: Usage error
  }
}

typedef struct {
  unsigned int type;
  union {
    unsigned int studentId;
    char guestName[NAME_LENGTH + 1];
  } info;
} Person;

void studentOrGuest(Person *person) {
  if (person->type == 1) {
    scanf("%d", &person->info.studentId);
    printf("Student ID: %d\n", person->info.studentId);
  } else if (person->type == 2) {
    scanf("%" STRINGIFY(NAME_LENGTH) "s", person->info.guestName);
    printf("Guest name: %s\n", person->info.guestName);
  } else {
    fprintf(stderr, "Invalid choice '%d'. Valid choices are: 1,2\n", person->type);
    exit(2); // Exit code 2: Usage error
  }
}

typedef enum { MON, TUE, WED, THU, FRI, SAT, SUN } Day;

char *nextDay(Day day) {
  switch (day) {
    case MON: return "TUE";
    case TUE: return "WED";
    case WED: return "THU";
    case THU: return "FRI";
    case FRI: return "SAT";
    case SAT: return "SUN";
    case SUN: return "MON";
    default:
      fprintf(stderr, "Invalid day\n");
      exit(2);
  }
}

bool isWeekend(Day day) {
  switch (day) {
    case SAT:
    case SUN:
      return true;
    default: return false;
  }
}

typedef enum {
  SUCCESS = 0,
  FILE_NOT_FOUND = 100,
  PERMISSION_DENIED = 200,
  OUT_OF_MEMORY = 300
} ErrorCode;

char *errorCode2msg(ErrorCode code) {
  switch (code) {
    case SUCCESS: return "Success";
    case FILE_NOT_FOUND: return "File not found";
    case PERMISSION_DENIED: return "Permission Denied";
    case OUT_OF_MEMORY: return "Out of memory";
    default:
      fprintf(stderr, "Invalid error code\n");
      exit(2);
  }
}

typedef struct {
  enum {
    INT,
    FLOAT,
    CHAR
  } type;
  union {
    int x;
    float y;
    char z;
  } value;
} VariableData;

void readVariant(VariableData *data) {
  scanf("%d", &data->type);
  switch (data->type) {
    case INT:
      scanf("%d", &data->value.x);
      break;
    case FLOAT:
      scanf("%f", &data->value.y);
      break;
    case CHAR:
      scanf(" %c", &data->value.z);
      break;
    default:
      fprintf(stderr, "Invalid type\n");
      exit(2);
  }
}

void printVariant(VariableData data) {
  switch (data.type) {
    case INT:
      printf("INT: %d\n", data.value.x);
      break;
    case FLOAT:
      printf("FLOAT: %.2f\n", data.value.y);
      break;
    case CHAR:
      printf("CHAR: %c\n", data.value.z);
      break;
  }
}

typedef struct {
  enum ShapeType { CIRCLE, RECTANGLE, TRIANGLE } type;
  union {
    // NOTE: I can't declare height twice because I'm using an unnamed struct.
    // I prefixed all dimensions to make it more clear which belongs to which
    struct {
      int c_radius;
    };
    struct {
      int r_width;
      int r_height; // rectangle height
    };
    struct {
      int t_base;
      int t_height; // triangle height
    };
  };
} Shape;

void readShape(Shape *shape) {
  switch (shape->type) {
    case CIRCLE:
      scanf("%d", &shape->c_radius);
      break;
    case RECTANGLE:
      scanf("%d %d", &shape->r_width, &shape->r_height);
      break;
    case TRIANGLE:
      scanf("%d %d", &shape->t_base, &shape->t_height);
      break;
    default:
      fprintf(stderr, "Invalid type\n");
      exit(2);
  }
}

float shapeArea(Shape shape) {
  float area;
  switch (shape.type) {
    case CIRCLE:
      area = 3.14 * shape.c_radius * shape.c_radius;
      return area;
    case RECTANGLE:
      area = shape.r_width * shape.r_height;
      return area;
    case TRIANGLE:
      area = 0.5 * shape.t_base * shape.t_height;
      return area;
    default:
      fprintf(stderr, "Invalid type\n");
      exit(2);
  }
}

int main(int argc, char **argv) {
  printf("===== Top Student =====\n");
  int studentsLength; scanf("%d", &studentsLength);
  Student students[studentsLength];
  for (int i = 0; i < studentsLength; i++) {
    // Read NAME_LENGTH bytes only, avoids overflow.
    // The string expands to "%24s %d %f" at compilation time.
    scanf(
      "%" STRINGIFY(NAME_LENGTH) "s %d %f",
      students[i].name,
      &students[i].id,
      &students[i].gpa
    );
  }
  topStudent(students, studentsLength);

  printf("\n===== Library Search =====\n");
  int booksLength; scanf("%d", &booksLength);
  Book books[booksLength]; struct Date date;
  for (int i = 0; i < booksLength; i++) {
    // Read NAME_LENGTH bytes only, avoids overflow.
    // The string expands to "%24s %d %f" at compilation time.
    scanf(
      "%" STRINGIFY(BUFFER_SIZE) "s %d %d %d",
      books[i].title,
      &books[i].date.day,
      &books[i].date.month,
      &books[i].date.year
    );
  }
  scanf("%d %d %d", &date.day, &date.month, &date.year);
  librarySearch(books, booksLength, date);

  printf("\n===== Int or Float =====\n");
  int choice; scanf("%d", &choice);
  intOrFloat(choice);

  printf("\n===== Student or Guest =====\n");
  int peopleLength; scanf("%d", &peopleLength);
  Person people[peopleLength];
  for (int i = 0; i < peopleLength; i++) {
    scanf("%d", &people[i].type);
    studentOrGuest(&people[i]);
  }

  printf("\n===== Days of the Week =====\n");
  Day day; scanf("%d", &day);
  printf("Next day: %s\n", nextDay(day));
  printf("Weekend: %s\n", isWeekend(day) ? "True" : "False");

  printf("\n===== Error Codes =====\n");
  ErrorCode code; scanf("%d", &code);
  printf("%s\n", errorCode2msg(code));

  printf("\n===== Variant Data =====\n");
  int varsLength; scanf("%d", &varsLength);
  VariableData vars[varsLength];
  for (int i = 0; i < varsLength; i++) {
    readVariant(&vars[i]);
    printVariant(vars[i]);
  }

  printf("\n===== Shape Manager =====\n");
  float areaTotal = 0.0; char output[4096] = "";
  while (true) {
    printf(
      "\n1) Add circle (radius)\n"
      "2) Add rectangle (width, height)\n"
      "3) Add triangle (base, height)\n"
      "4) Print all shapes and exit\n"
    );
    int choice; scanf("%d", &choice);
    switch (choice) {
      case 1: {
          Shape shape = { .type = CIRCLE };
          readShape(&shape);
          float area = shapeArea(shape);
          areaTotal += area;
          sprintf(output + strlen(output), "\nCircle area = %.2f", area);
          break;
        }
      case 2: {
          Shape shape = { .type = RECTANGLE };
          readShape(&shape);
          float area = shapeArea(shape);
          areaTotal += area;
          sprintf(output + strlen(output), "\nRectangle area = %.2f", area);
          break;
        }
      case 3: {
          Shape shape = { .type = TRIANGLE };
          readShape(&shape);
          float area = shapeArea(shape);
          areaTotal += area;
          sprintf(output + strlen(output), "\nTriangle area = %.2f", area);
          break;
        }
      case 4:
        printf("%s\nTotal area = %.2f\n", output, areaTotal);
        exit(0);
      default:
        fprintf(stderr, "Invalid choice '%d'. Valid choices are: 1-4\n", choice);
        exit(2); // Exit code 2: Usage error
    }
  }

  return 0;
}
```

Verified output (input in `task-3.txt`):

````text
===== Top Student =====
id: 2, name: Sara, gpa: 3.90

===== Library Search =====
Pointers
Structs

===== Int or Float =====
Integer: 25

===== Student or Guest =====
Student ID: 2024
Guest name: Ali
Student ID: 2025

===== Days of the Week =====
Next day: MON
Weekend: True

===== Error Codes =====
File not found

===== Variant Data =====
INT: 5
FLOAT: 3.14
CHAR: A

===== Shape Manager =====
... (menu repeated after each choice)
Circle area = 12.56
Rectangle area = 12.00
Triangle area = 15.00
Total area = 39.56```

### Two corrections from the original file

| Where | Original | Fixed | Why |
| --- | --- | --- | --- |
| `nextDay` | `case MON: return "SUN";` | `return "TUE";` | Monday's next day is Tuesday |
| `readVariant` (CHAR) | `scanf("%1s", &data->value.z);` | `scanf(" %c", &data->value.z);` | `%1s` writes the character **and** a `'\0'`, overflowing the one-byte member |

Minor notes: `%d` with an `enum` or `unsigned int *` is a type mismatch (`%u` / a cast is cleaner), and the unused `argc`/`argv` parameters can be dropped.

---

_11 min read (source: 4 min)_
````
