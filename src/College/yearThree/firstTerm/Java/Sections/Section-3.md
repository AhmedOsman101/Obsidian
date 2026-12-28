---
title: Section 3
prev:
  text: "Section 2"
  link: "/College/yearThree/firstTerm/Java/Sections/Section-2"
next:
  text: "Section 4"
  link: "/College/yearThree/firstTerm/Java/Sections/Section-4"
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Java II - Section 3: this keyword

## The `this` Reference

**`this`** is a reference variable that refers to the current object. Class-body attributes/methods are **instance variables**/**methods**. Each object has its own instance attributes; methods are stored once. A method call passes its object's reference implicitly (`this`); using it is not obligatory.

| #   | Usage of `this`                                        |
| --- | ------------------------------------------------------ |
| 1   | Refer the current class **instance variable**          |
| 2   | Invoke the current class **method** (implicitly)       |
| 3   | `this()` invokes the current class **constructor**     |
| 4   | Pass `this` as a **method call** argument (search)     |
| 5   | Pass `this` as a **constructor** argument (search)     |
| 6   | **Return** the current instance from a method (search) |

### Refer the Instance Variable

A parameter with the **same name** as a field shadows it; `this` distinguishes local variable from instance variable.

```java
class Student {
  int rollno; String name; float fee;
  Student(int rollno, String name, float fee) {
    rollno = rollno; name = name; fee = fee;   // BUG -> 0 null 0.0
  }
  void display() { System.out.println(rollno + " " + name + " " + fee); }
}
// Fix inside the constructor:
// this.rollno = rollno; this.name = name; this.fee = fee;
// Output: 111 ankit 5000 / 112 sumit 6000
```

### Invoke a Method

`this.m()` invokes a current-class method; the compiler adds it automatically when omitted.

```java
class A {
  void m() { }
  void n() { this.m(); }   // compiler treats m() as this.m()
}
```

### Invoke a Constructor

**`this()`** calls another constructor of the same class (constructor chaining) and must be the first statement.

```java
class A {
  A() { System.out.println("hello a"); }
  A(int x) { this(); System.out.println(x); }   // A(10) -> hello a / 10
  A(String s) { this(5); System.out.println("hello a"); } // A("x") -> 5 / hello a
}
```

## The `static` Keyword

**`static`** is mainly for memory management; applied to a **variable** (class variable), **method** (class method), **block**, or **nested class**. Static members belong to the **class**, not an instance, so they are accessed without an object.

- **Static variable:** one copy shared by all instances, allocated once when the class loads, before any object; accessible directly in static methods.
- **Static method:** belongs to the class, invoked without an instance; can access and change static data. Rule of thumb: if it makes sense before any object exists (like `Math`), make it static.

> [!WARNING] Restrictions
>
> 1. A static method cannot use a non-static data member or call a non-static method directly.
> 2. `this` and `super` are illegal in a static context.

**Accessing:** `<class name>.<member_name>` is recommended; `<instance_reference>.<member_name>` works but is not recommended.

```java
System.out.println(Product.getCounter());   // 0
Product p = new Product();
System.out.println(Product.getCounter());   // 1
```

**Why `main` is static:** the JVM calls it without creating an instance.

### Case Study — Product Serial Numbers

Each new `Product` gets serial number 1, 2, 3, …

```java
public class Product {
  private int sNumber;
  public static int counter = 0;
  public Product() { counter++; sNumber = counter; }
}
// p1 -> sNumber: 1, p2 -> sNumber: 2; shared counter: 2
```

`counter` is public: outside code can run `Product.counter++`. **Better:** `private static int counter = 0;` + `public static int getCounter() { return counter; }`; the snippet then prints `0` then `1`.

## The `final` Keyword

**`final`** restricts the user; applies to a variable, method, and class.

| Applied to | Effect                                                    |
| ---------- | --------------------------------------------------------- |
| Variable   | Constant, set once (`final int i = 10; i = 30;` -> error) |
| Method     | Cannot be **overridden**                                  |
| Class      | Cannot be **inherited**                                   |

A **blank final variable** is uninitialized at declaration (`final int i; i = 30;`); with overloaded constructors it must be initialized in **all** of them (constructor chaining can do it).

> [!NOTE] Important notes
>
> - Final variables use **UPPERCASE** with underscores.
> - A final method **is inherited** but cannot be overridden.
> - A **final parameter** cannot be reassigned.
> - A constructor **cannot be final** because it is never inherited.

## Try — `Time` Class

`hour [0,23]`, `minute [0,59]`, `second [0,59]` (no validation); constructor, getters/setters, `setTime`; `nextSecond()`/`previousSecond()` change 1 second and **return this**.

<RecallQuiz :questions="[
{ q: 'What does the Student constructor without this print for new Student(111, &quot;ankit&quot;, 5000)?', options: ['111 ankit 5000', '0 null 0.0', '0 ankit 0.0', '111 null 5000'], answer: 1, why: 'rollno = rollno assigns the parameter to itself, leaving fields at defaults.' },
{ q: 'Which two are legal inside a static method?', options: ['this and super', 'instance fields only', 'static members only', 'instance methods only'], answer: 2, why: 'Static methods access only static members directly; this and super are forbidden.' },
{ q: 'What is printed by new A(&quot;x&quot;) when A(String) calls this(5) then prints hello a, and A(int x) prints x?', options: ['hello a then 5', '5 then hello a', 'only hello a shown', 'compile time error here'], answer: 1, why: 'this(5) runs the parameterized constructor first, then resumes A(String).' },
{ q: 'How should a static counter in Product be exposed safely?', options: ['public static counter field', 'public instance counter field', 'private instance counter field', 'private static counter getter'], answer: 3, why: 'A private static field blocks outside writes; a public static getter reads it.' },
{ q: 'Which statement about final is true?', options: ['Final methods not inherited ever', 'Final constructors are always legal', 'Final methods inherited not overridden', 'Final parameters can be reassigned'], answer: 2, why: 'A final method is inherited but cannot be overridden; constructors cannot be final.' }
]" />

_6 min read (source: 6 min)_
