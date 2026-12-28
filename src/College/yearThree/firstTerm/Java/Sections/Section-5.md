---
title: Section 5
prev:
  text: "Section 4"
  link: "/College/yearThree/firstTerm/Java/Sections/Section-4"
next:
  text: "Section 6"
  link: "/College/yearThree/firstTerm/Java/Sections/Section-6"
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Java II - Section 5: Inheritance (IS-A)

## Class Relationships and IS-A

Classes relate in three ways: **Is-A**, **Has-A**, **Uses-A** (search). **Inheritance** is the **IS-A** relationship: a new class builds on an existing class, reusing or **overriding** its methods/fields and adding new ones; implemented with `extends`/`implements`.

**Benefits:** less code; easy maintenance/updates; a realistic class hierarchy.

```text
<modifier> class <name> extends <superclass> { <declaration*> }
```

`extends` increases functionality. The inherited class is the **parent** or **superclass**; the new class is the **child** or **subclass**.

```java
public class Animal {
  private String name;
  private int numOfLegs;
  private float speed;
  public void play() { System.out.println("the animal is playing....."); }
}
public class Dog extends Animal {
  public void woof() { System.out.println("Dog: Woof Woof...."); }
}
```

`Dog` is-a `Animal`: it inherits `play()` and adds `woof()`.

### Types of Inheritance

| Type         | Structure         | Java                      |
| ------------ | ----------------- | ------------------------- |
| Single       | A <- B            | Yes                       |
| Multilevel   | A <- B <- C       | Yes                       |
| Hierarchical | A <- B, C, D      | Yes                       |
| Multiple     | C -> A and C -> B | **Not supported** in Java |
| Hybrid       | Diamond (mix)     | Combined forms            |

### What a Subclass Inherits

A subclass **inherits** the data and methods of the parent but **does not inherit constructors**. Its opportunities: add new data, add new methods, override inherited methods (polymorphism).

> [!NOTE] Constructors, SIB and IIB
>
> Constructors, the **static initialization block (SIB)** and the **instance initialization block (IIB)** of a superclass are **not inherited**, but they **execute** when a subclass object is created.

```java
class A {
  int i;
  static { System.out.println("Class A SIB"); }
  { System.out.println("Class A IIB"); }
  A() { System.out.println("Class A Constructor"); }
}
class B extends A { int j; }
// new B() -> Class A SIB / Class A IIB / Class A Constructor
```

## `super()` Keyword

`super()` calls the superclass constructor explicitly from a subclass constructor. The `super` reference points only to parent accessible members. `this()` calls other constructors of the **same** class, but a superclass constructor **cannot call a subclass constructor**.

### Access Modifiers and `protected`

| Modifier    | Same class | Same package | Subclass | Universe |
| ----------- | ---------- | ------------ | -------- | -------- |
| `private`   | Yes        | —            | —        | —        |
| `default`   | Yes        | Yes          | —        | —        |
| `protected` | Yes        | Yes          | Yes      | —        |
| `public`    | Yes        | Yes          | Yes      | Yes      |

To access parent members without violating encapsulation, mark attributes/methods **`protected`**: accessible to child classes but not the outside world.

```java
public class Animal {
  protected String name;
  protected int numOfLegs;
  protected float speed;
  public void play() { System.out.println("the animal is playing....."); }
}
```

### Invoking Parent Constructors

```java
public class Employee {
  protected String name;
  protected double salary;
  protected Date birthDate;
  public Employee(String name, double salary, Date birthDate) {
    this.name = name; this.salary = salary; this.birthDate = birthDate;
  }
}
public class Manager extends Employee {
  private String department;
  public Manager(String name, double salary, Date birthDate, String department) {
    super(name, salary, birthDate);
    this.department = department;
  }
}
```

## The `Object` Class

**`Object`** is the topmost parent class of all Java classes. A parent reference can refer to a child object (**upcasting**), useful when the type is unknown: `Employee` and `Student` are implicit `Object` children, so either can be stored in an `Object` variable.

| Method                                                       | Description                                                     |
| ------------------------------------------------------------ | --------------------------------------------------------------- |
| `public boolean equals(Object obj)`                          | Compares the given object to this object                        |
| `public String toString()`                                   | Returns the string representation of this object                |
| `protected void finalize() throws Throwable`                 | Invoked by the garbage collector before the object is collected |
| `protected Object clone() throws CloneNotSupportedException` | Creates and returns an exact copy (clone) of this object        |
| `public final Class getClass()`                              | Returns the `Class` object, used to get class metadata          |
| `hashCode()`, `notifyAll()`, `notify()`                      | (search)                                                        |

## Try & Task

**TRY — payroll hierarchy:** `Employee` (firstName, lastName, socialSecurityNumber; constructor; getters/setters; `toString`) <- `CommissionEmployee` (grossSales ≥ 0.0, commissionRate `0.0 <= r < 1.0`; `earnings()`, `toString`) and `BasePlusCommissionEmployee` which **has-a** `CommissionEmployee` and a baseSalary (≥ 0.0); `earnings()` = baseSalary + commission earnings. `BasePlusCommissionEmployeeTest` runs `main`.

**TASK — Circle/Cylinder:** `Circle` (`-radius:double = 1.0`, `-color:String = "red"`; constructors `Circle()`, `Circle(radius)`, `Circle(radius, color)`; getters/setters; `getArea()`; `toString()` returns `"Circle[radius=r,color=c]"`) extended by `Cylinder` (`-height:double = 1.0`; constructors `Cylinder()`, `Cylinder(radius)`, `Cylinder(radius, height)`, `Cylinder(radius, height, color)`; `getHeight()`, `setHeight()`, `getVolume()`).

<RecallQuiz :questions="[
  { q: 'Which inheritance type is NOT supported for classes in Java?', options: ['Single inheritance', 'Multilevel inheritance', 'Hierarchical inheritance', 'Multiple inheritance'], answer: 3, why: 'Multiple inheritance of classes is not supported in Java; a class extends only one class.' },
  { q: 'Which members does a subclass NOT inherit from its superclass?', options: ['Instance methods inherited', 'Constructors never inherited', 'Static methods inherited', 'Instance fields inherited'], answer: 1, why: 'Constructors, SIB and IIB are not inherited, though they execute when a subclass object is created.' },
  { q: 'What is the correct order for new B() when A has SIB, IIB and a constructor?', options: ['IIB, SIB, constructor', 'Constructor, IIB, SIB', 'SIB, IIB, constructor', 'IIB, constructor, SIB'], answer: 2, why: 'Static init runs when the class loads first, then instance init block, then the constructor.' },
  { q: 'Why use protected instead of private for parent fields?', options: ['Protected allows subclass access', 'Protected makes fields public', 'Protected prevents any inheritance', 'Protected shares all instances'], answer: 0, why: 'Protected gives subclasses access while keeping fields hidden from the outside world.' },
  { q: 'What does super(name, salary, birthDate) in Manager do?', options: ['Calls the Manager constructor', 'Calls the Employee constructor', 'Calls Object toString method', 'Creates a new Employee'], answer: 1, why: 'super() explicitly invokes the superclass Employee constructor.' }
]" />

_6 min read (source: 6 min)_
