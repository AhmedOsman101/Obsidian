---
title: Section 3
prev:
  text: "Section 2"
  link: "/College/yearThree/firstTerm/C/Sections/Section-2"
next:
  text: "Section 4"
  link: "/College/yearThree/firstTerm/C/Sections/Section-4"
---

# Advanced C - Section 3: Structures, Unions and Enumerations

## Why Structures

To store an employee table (name, age, salary) without structures you either need one variable per field per row (12 variables for 4 rows) or one array per column. An array holds only **one type**, so columns mean more arrays as fields grow.

A **structure** groups different types into one **record**: columns are **fields (members)**, a row is one record.

## Declaring a Structure

```c
struct employee {   // keyword + tag
  char name[20];    // members
  int age;
  float salary;
};                  // semicolon!
struct employee e1, e2;   // variables
```

- The declaration is only a **blueprint**: no memory is allocated yet.
- Each variable (`e1`, `e2`) gets its **own copy** of every member.
- A structure is a **user-defined (aggregate) data type**.

## Assigning Values

```c
struct employee e1;
e1.age = 23;                  // one member at a time
strcpy(e1.name, "Ali");
e1.salary = 4000.50;

struct employee e2 = {"Sara", 27, 5000.00};   // initializer list
printf("%s %d %f\n", e2.name, e2.age, e2.salary);
```

Output: `Sara 27 5000.000000`

> [!WARNING]
> An initializer list must follow declaration order and works **only when creating** the variable. A `char` array member cannot be assigned with `=`; use `strcpy`.

## Two Declaration Styles

| Style                       | Code                                               | Use                    |
| --------------------------- | -------------------------------------------------- | ---------------------- |
| **Separate** (tag required) | `struct employee {...};` then `struct employee e;` | many variables         |
| **Combined** (tag optional) | `struct {...} e = {...};`                          | only that one variable |

## `typedef`

`typedef` lets you drop the `struct` keyword:

```c
typedef struct {
  int x, y, z;
} Point3D;

Point3D p1;
p1.x = 0; p1.y = 0; p1.z = 0;
Point3D p2 = {.x = 1, .y = 2, .z = 3};   // designated initializer: order-free
```

Output: `p1 = (0,0,0) and p2 = (1,2,3)`

## Structures and Memory

```c
struct employee { char name; int age; float salary; };
struct employee e1 = {'A', 23, 4000.50};
```

```text
addresses: 6422036 6422040 6422044
sizes:           1       4       4
sizeof(e1): 12
```

The member sizes add to 9, but `sizeof` gives **12** because of **padding**.

### Padding

The compiler aligns `int` and `float` to 4 bytes: `1 + 3 padding + 4 + 4 = 12`.

| Setting           | `sizeof` | Padding |
| ----------------- | -------- | ------- |
| default           | 12       | 3 bytes |
| `#pragma pack(1)` | 9        | none    |
| `#pragma pack(2)` | 10       | 1 byte  |

```c
#pragma pack(1)   // every member starts at a multiple of 1
struct sample { char name; int age; float salary; };
```

Addresses become one byte apart (`name` at 6422039, `age` at 6422040). `#pragma pack` with no number restores the default.

## Copying a Structure

```c
e2 = e1;              // copies every member, cannot forget one
strcpy(e2.name, e1.name);   // member by member (arrays need strcpy)
e2.age = e1.age;           // easy to leave a member out
```

## Nested Structures

```c
struct date { int day, month, year; };
struct employee { char name[30]; struct date hired; };   // inner declared first

struct employee e = {"Sara", {1, 9, 2015}};
printf("%d/%d/%d", e.hired.day, e.hired.month, e.hired.year);   // 1/9/2015
```

Access by **chaining dots**: `e.hired.year`.

## Structures Containing Arrays

```c
typedef struct { int a, b; double myVector[5]; } myStruct;
myStruct s1;
s1.a = 10; s1.b = 20;
for (int i = 0; i < 5; i++) s1.myVector[i] = i;
```

Dot picks the member, brackets pick the element: `s1.myVector[i]`.

## Array of Structures

```c
struct employee e[] = {{'A', 23, 4000.50}, {'X', 27, 5000.00}, {'Y', 28, 6000.75}};
for (int i = 0; i <= 2; i++)
  printf("%c %d %f\n", e[i].name, e[i].age, e[i].salary);
```

Output: `A 23 4000.500000` / `X 27 5000.000000` / `Y 28 6000.750000`

`e[i].age` picks the element first, then the member.

### Memory Map

Each element is 12 bytes (`name` 1 + padding 3 + `age` 4 + `salary` 4), so `e[0]` starts at 100, `e[1]` at 112, `e[2]` at 124.

## Passing Structures to Functions

| Method               | Call               | Function receives             |
| -------------------- | ------------------ | ----------------------------- |
| Members by value     | `f(b.nop, b.pr)`   | copies of the values          |
| Members by reference | `f(&b.nop, &b.pr)` | addresses (pointers)          |
| Whole structure      | `f(b)`             | a copy of the whole structure |

```c
struct rect { float w, h; };
float area(struct rect r) { return r.w * r.h; }
struct rect r = {4.0, 5.0};
printf("%.1f", area(r));   // 20.0
```

## Unions

A **union** has members of different types like a structure, but the difference is **memory**:

| Aspect       | Structure                      | Union                               |
| ------------ | ------------------------------ | ----------------------------------- |
| Memory       | every member gets its own      | only the largest member's size      |
| Size         | sum of all members             | size of the largest member          |
| Addresses    | members at different addresses | members overlap at the same address |
| Valid values | all members at once            | one member at a time                |
| Assigning    | changes only that member       | changes the others                  |

A union stores _either one member or the other, not both_.

```c
union { int i; double d; } u;    // 8 bytes
struct { int i; double d; } s;   // 12 bytes (16 with padding)
```

`i` is the first 4 bytes of `d`; both have the same address.

```c
u.i = 82;    // store in i
u.d = 74.8;  // overwrites the bytes of i: u.i is now meaningless
```

### Initializing a Union

```c
union { int i; double d; } u = {0};        // first member
union { int i; double d; } u = {.d = 10.0}; // C99 designated initializer
```

Rules: only **one** member can be initialized, braces are required, and without a designator the first member is set. Unions can be copied with `=`, passed to and returned from functions, like structures.

### Use 1: Saving Space

A catalog selling books, mugs and shirts: each shares stock number and price but has different details.

```c
struct catalog_item {
  int stock_number;
  double price;
  int item_type;   // BOOK, MUG, SHIRT
  union {
    struct { char title[..]; char author[..]; int num_pages; } book;
    struct { char design[..]; } mug;
    struct { char design[..]; int colors, sizes; } shirt;
  } item;
};
```

An item uses only the part it needs. Access: `c.item.book.title`. Special case: `mug` and `shirt` both start with `design`, so writing one also changes the other.

### Use 2: A Mixed Array

Array elements must share one type, so make that type a union:

```c
typedef union { int i; double d; } Number;
Number number_array[1000];
number_array[0].i = 5;
number_array[1].d = 8.395;
```

Problem: nothing records which member was stored last, so a **tag** field is needed to print an element correctly.

## Enumerations

A suit has only four values. Options to store it:

| Approach          | Code                                           | Problem                                                                 |
| ----------------- | ---------------------------------------------- | ----------------------------------------------------------------------- |
| **Magic numbers** | `int s; s = 2;`                                | nobody knows 2 means hearts                                             |
| **Macros**        | `#define HEARTS 2; s = HEARTS;`                | readable, but not a real type; names vanish before debugging            |
| **`enum`**        | `enum suit {CLUBS, DIAMONDS, HEARTS, SPADES};` | programmer lists and names values; names stay available while debugging |

### Declaring

```c
enum {CLUBS, DIAMONDS, HEARTS, SPADES} s1, s2;          // plain
enum suit {CLUBS, DIAMONDS, HEARTS, SPADES};            // with a tag
enum suit s1, s2;
typedef enum {CLUBS, DIAMONDS, HEARTS, SPADES} Suit;    // with typedef
Suit s1, s2;
typedef enum {FALSE, TRUE} Bool;                        // C89 boolean
```

> [!NOTE]
> Constant names must differ from other identifiers in the same scope. Unlike `#define`, enums follow scope rules. C99 has a built-in Boolean type.

### Enums Are Integers

```text
CLUBS 0  DIAMONDS 1  HEARTS 2  SPADES 3
```

```c
enum suit {CLUBS=1, DIAMONDS=2, HEARTS=3, SPADES=4};
enum dept {RESEARCH=20, PRODUCTION=10, SALES=25};
enum EGA_colors {BLACK, LT_GRAY=7, DK_GRAY, WHITE=15};
// BLACK=0, LT_GRAY=7, DK_GRAY=8, WHITE=15
```

- Default values are `0, 1, 2, ...` in order.
- Any integers can be chosen, even repeated ones.
- With no value given, a constant is the previous one plus 1.

### Mixing with Integers

```c
int i;
enum {CLUBS, DIAMONDS, HEARTS, SPADES} s;
i = DIAMONDS;   // i = 1
s = 0;          // CLUBS
s++;            // DIAMONDS
i = s + 2;      // 3
```

> [!WARNING]
> C allows this, but `s = 4` is legal and matches no suit. Prefer constants over raw numbers.

Tag fields are a perfect use: `enum {INT_KIND, DOUBLE_KIND} kind;` replaces two macros.

## Summary

|             | `struct`           | `union`                  | `enum`               |
| ----------- | ------------------ | ------------------------ | -------------------- |
| **Memory**  | sum of members     | largest member           | one integer          |
| **Members** | all valid together | one valid at a time      | named constants      |
| **Use for** | records            | saving space, mixed data | small sets of values |

## Try Exercises

### Points

Define `struct Point` with `x`, `y`; create (3,5), (4,6), (5,7); print as `(3, 5)`.

```c
typedef struct { int x, y; } Point;
Point pts[3] = {{3, 5}, {4, 6}, {5, 7}};
for (int i = 0; i < 3; i++)
  printf("(%d, %d)\n", pts[i].x, pts[i].y);
```

### Longest-Serving Employee

`Date {day, month, year}`, `Employee {name, Date hired}`; read 3 and print the earliest hire (compare years).

```c
int oldest = 0;                        // index of the earliest
for (int i = 1; i < 3; i++)
  if (emp[i].hired.year < emp[oldest].hired.year) oldest = i;
printf("Longest-serving: %s (hired %d/%d/%d)\n", emp[oldest].name,
       emp[oldest].hired.day, emp[oldest].hired.month, emp[oldest].hired.year);
```

### Compare Two Dates

Return `0` if equal, `1` if different, `-1` if invalid.

Validity: day `0..31`, month `0..12`, year `1000..9999`.

```c
int compareDates(Date d1, Date d2) {
  if (d1.day < 0 || d1.day > 31 || d1.month < 0 || d1.month > 12 ||
      d1.year < 1000 || d1.year > 9999) return -1;
  if (d2.day < 0 || d2.day > 31 || d2.month < 0 || d2.month > 12 ||
      d2.year < 1000 || d2.year > 9999) return -1;
  if (d1.day == d2.day && d1.month == d2.month && d1.year == d2.year) return 0;
  return 1;
}
```

### Shape Area

Circle (radius) or rectangle (width, height), never both: use a tag + union.

```c
typedef enum { CIRCLE, RECTANGLE } ShapeType;
typedef struct {
  ShapeType tag;
  union { float radius; struct { float w, h; } rect; } dims;
} Shape;

float area(Shape s) {
  if (s.tag == CIRCLE) return 3.14f * s.dims.radius * s.dims.radius;
  return s.dims.rect.w * s.dims.rect.h;
}
```

### Week Days

Read a day, print whether it is a workday or weekend (switch + enum).

```c
typedef enum {SUN, MON, TUE, WED, THU, FRI, SAT} Day;
Day d = ...;
switch (d) {
  case SAT: case SUN: printf("Weekend\n"); break;
  default:            printf("Workday\n"); break;
}
```

---

_11 min read (source: 14 min)_
