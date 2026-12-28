---
title: Section 6
prev:
  text: "Section 5"
  link: "/College/yearThree/firstTerm/Java/Sections/Section-5"
next: false
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Java II - Section 6: Overloading, Overriding, Polymorphism and Abstraction

## Method Overloading

**Overloading** is re-writing a method with a name already defined for another method inside the same class or a parent, but with a changed **parameter section**:

- changing parameter **types**,
- changing parameter **order**,
- changing parameter **count**.

> [!WARNING]
>
> Changing only the **return type** is **not** overloading and gives a compilation error. **Attributes cannot be overloaded.**

```java
public void draw(String s) { }
public void draw(int i) { }
public void draw(double f) { }
public void draw(int i, double f) { }
public int draw(int i, double f) { return 5; }   // compile error: same parameter list
```

### Can We Overload `main()`?

Yes, technically, but the overloaded version is **not the entry point**: the JVM expects exactly `public static void main(String[] args)`. Any other `main()` is a regular method and is not invoked by the JVM.

```java
class TestOverloading4 {
  public static void main(String[] args) { System.out.println("main with String[]"); }
  public static void main(String args) { System.out.println("main with String"); }
  public static void main() { System.out.println("main without args"); }
}
// Output: main with String[]
```

### Overload Resolution — Outputs

```java
class OverloadingCalculation1 {
  void sum(int a, long b) { System.out.println(a + b); }
  void sum(int a, int b, int c) { System.out.println(a + b + c); }
  public static void main(String[] args) {
    OverloadingCalculation1 obj = new OverloadingCalculation1();
    obj.sum(20, 20);        // widens 20 to long: 40
    obj.sum(20, 20, 20);    // 60
  }
}
// Output: 40 then 60
```

```java
class OverloadingCalculation2 {
  void sum(int a, int b) { System.out.println("int arg method invoked"); }
  void sum(long a, long b) { System.out.println("long arg method invoked"); }
  public static void main(String[] args) { new OverloadingCalculation2().sum(20, 20); }
}
// Output: int arg method invoked   (exact match beats widening)
```

```java
class OverloadingCalculation3 {
  void sum(int a, long b) { System.out.println("a method invoked"); }
  void sum(long a, int b) { System.out.println("b method invoked"); }
  public static void main(String[] args) { new OverloadingCalculation3().sum(20, 20); }
}
// Output: Compile Time Error   (ambiguous: neither is more specific)
```

## Method Overriding

**Method overriding** occurs when a subclass declares the same method as its parent class, providing the subclass-specific implementation. It enables **runtime polymorphism** and **dynamic method dispatch**: the executed implementation is chosen at runtime from the object's type, not the reference's type. It lets subclasses reuse and extend superclass behavior, reduce redundancy, and tailor methods to specialized needs.

### Rules for Overriding

1. **Same method name.**
2. **Same parameters** — same number and types; signature compatibility.
3. **IS-A relationship** — the subclass must inherit (directly or indirectly) from the superclass.
4. **Same return type or covariant return type** — a subtype of the superclass return type.
5. **Access modifier** — same or less restrictive: `public -> public`; `protected -> protected/public`; `default -> default/protected/public`. `private` methods are not inherited, so they cannot be overridden.
6. **No final methods** — a `final` superclass method cannot be overridden.
7. **No static methods** — static methods are resolved at compile time; redefining one is **method hiding**, not overriding.

### Can We Override a Static Method?

**No.** A subclass static method with the same signature **hides** the superclass method (method hiding). The invoked method is determined at **compile time** from the reference type, not at runtime from the object type, so static methods do **not** exhibit polymorphic behavior like instance methods.

### Overloading vs. Overriding

| Aspect       | Method Overloading                                   | Method Overriding                                      |
| ------------ | ---------------------------------------------------- | ------------------------------------------------------ |
| Purpose      | Increase readability of the program                  | Provide specific implementation of a superclass method |
| Relationship | Performed within a class                             | Two classes with an IS-A relationship                  |
| Parameters   | Must be different                                    | Must be the same                                       |
| Polymorphism | Compile-time polymorphism                            | Runtime polymorphism                                   |
| Return type  | Can be same or different, but parameters must change | Same or covariant return type                          |

## Polymorphism

**Polymorphism** is performing a single action in different ways (Greek: _poly_ = many, _morphs_ = forms). Java has two types:

| Type                          | Also called                 | Achieved by                                                                                                                                      |
| ----------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Compile-time polymorphism** | Static binding              | Method **overloading** — the compiler chooses using the amount and kind of arguments at compile time                                             |
| **Runtime polymorphism**      | **Dynamic Method Dispatch** | Method **overriding** — the overridden method is called through a superclass reference and resolved from the object being referred to at runtime |

**Upcasting:** the parent reference refers to a child object: `A a = new B();` where `class B extends A {}`.

```java
class Bike {
  void run() { System.out.println("running"); }
}
class Splendor extends Bike {
  void run() { System.out.println("running safely with 60km"); }
  public static void main(String[] args) {
    Bike b = new Splendor();   // upcasting
    b.run();
  }
}
// Output: running safely with 60km
```

```java
Shape s;
s = new Rectangle(); s.draw();   // drawing rectangle...
s = new Circle();    s.draw();   // drawing circle...
s = new Triangle();  s.draw();   // drawing triangle...
```

```java
Animal a;
a = new Dog();  a.eat();   // eating bread...
a = new Cat();  a.eat();   // eating rat...
a = new Lion(); a.eat();   // eating meat...
```

## Interfaces

An **interface** is a blueprint of a class: it declares **what** a class must do, not **how**. It is declared with the `interface` keyword and used by a class through `implements`; it cannot be instantiated and has no constructors. It achieves **abstraction** and **multiple inheritance of type**.

**Why use interfaces:** expose only the contract and hide implementation (**abstraction**); a class extends one class but implements many interfaces (**multiple inheritance**); code depends on the interface so implementations swap easily (**loose coupling**); unrelated classes share a contract (e.g. `Comparable`, `Runnable`).

### Members and Rules

The compiler adds modifiers automatically:

- **Fields:** `public static final` — constants, must be initialized.
- **Methods:** `public abstract` — no body.

```java
interface Printable {
  int MAX = 10;    // public static final
  void print();    // public abstract
}
```

- All methods are implicitly `public abstract`; all fields are `public static final`.
- A class uses `implements` and must override every abstract method as `public`, or be declared `abstract`.
- You cannot create an object from an interface, but an interface reference can point to an implementing object: `Printable p = new Doc();`
- An interface can `extends` other interfaces, and a class can implement many separated by commas.

```java
class Doc implements Printable {
  public void print() { System.out.println("Hello"); }
  public static void main(String[] args) {
    Printable p = new Doc();
    p.print();
  }
}
// Output: Hello
```

**Multiple inheritance** — a class can implement several interfaces with no ambiguity because the class provides the only implementation:

```java
interface Printable { void print(); }
interface Showable { void show(); }
class A implements Printable, Showable {
  public void print() { System.out.println("Hello"); }
  public void show() { System.out.println("Welcome"); }
  public static void main(String[] args) { A obj = new A(); obj.print(); obj.show(); }
}
// Output: Hello then Welcome
```

**Interface inheritance** — an interface can extend one or more interfaces (never a class) using `extends`; the implementing class must implement all inherited abstract methods.

```java
interface Drawable { void draw(); }
interface Shape extends Drawable { void resize(); }
class Square implements Shape {
  public void draw() { System.out.println("Drawing square"); }
  public void resize() { System.out.println("Resizing square"); }
}
```

### Default, Static, and Private Methods

| Method    | Version | Behavior                                                            |
| --------- | ------- | ------------------------------------------------------------------- |
| `default` | Java 8  | Has a body; inherited by implementing classes and can be overridden |
| `static`  | Java 8  | Belongs to the interface; called as `Vehicle.wheels()`              |
| `private` | Java 9  | Helper methods used only inside the interface                       |

```java
interface Vehicle {
  void start();
  default void honk() { System.out.println("Beep!"); }
  static int wheels() { return 4; }
}
```

### Functional Interface

A **functional interface** has **exactly one abstract method**. It is marked `@FunctionalInterface` and implemented with a **lambda expression**; examples: `Runnable`, `Comparator`, `Callable`.

```java
@FunctionalInterface
interface Calc { int op(int a, int b); }
Calc add = (a, b) -> a + b;
System.out.println(add.op(2, 3));   // Output: 5
```

## Abstraction and Abstract Classes

**Abstraction** hides implementation details and shows only the essential features; it focuses on **what** an object does instead of **how**. Real-life examples: driving a car (steering, pedals) or using an ATM (withdraw) without knowing the internals. Java achieves it with **abstract classes** and **interfaces**: an abstract class gives partial abstraction (0–100%) mixing abstract and concrete methods, fields and constructors, used with `extends`; an interface describes behavior only and is used with `implements`.

- An **abstract class** is declared with `abstract` and cannot be instantiated.
- An **abstract method** has no body and ends with a semicolon: `abstract void draw();`
- A class with an abstract method must be declared `abstract`.
- An abstract class may contain fields, constructors, concrete, static and final methods.

### Rules of Abstract Classes

- A subclass must implement all abstract methods, otherwise it must be abstract too.
- An abstract method cannot be `private`, `final`, or `static`.
- You cannot create an object with `new`, but can use an abstract reference: `Shape s = new Circle();`
- The abstract class constructor runs when a subclass object is created (via `super()`).

```java
abstract class Shape {
  abstract void draw();
  void info() { System.out.println("I am a shape"); }
}
class Circle extends Shape {
  void draw() { System.out.println("Drawing circle"); }
}
class Test {
  public static void main(String[] args) {
    Shape s = new Circle();
    s.draw();   // Drawing circle
    s.info();   // I am a shape
  }
}
```

```java
abstract class Employee {
  Employee() { System.out.println("Constructor called"); }
  abstract double salary();
}
class Manager extends Employee {
  double salary() { return 5000; }
}
class Main {
  public static void main(String[] args) {
    Employee e = new Manager();
    System.out.println(e.salary());
  }
}
// Output: Constructor called then 5000.0
```

```java
abstract class Animal { abstract void sound(); }
class Dog extends Animal { void sound() { System.out.println("Woof"); } }
class Test {
  public static void main(String[] args) {
    Animal a = new Animal();   // Compile Time Error
    a.sound();
  }
}
// Error: Animal is abstract; it cannot be instantiated
```

### Abstract Class vs. Interface

| Feature      | Abstract Class             | Interface                          |
| ------------ | -------------------------- | ---------------------------------- |
| Methods      | Abstract and concrete      | Abstract (+ default/static)        |
| Variables    | Any kind                   | `public static final` only         |
| Constructors | Yes                        | No                                 |
| Inheritance  | `extends` one class        | `implements` many                  |
| Use when     | Related classes share code | Unrelated classes share a contract |

> [!NOTE] Key takeaways
>
> - Interface: a pure contract; a class can implement many; fields are constants.
> - Abstract class: shared state and code plus abstract methods; a class extends only one.
> - Abstraction: program to the abstract type and let runtime polymorphism pick the implementation.
> - Use an interface for **what a class can do**; use an abstract class for **what a class is**.

<RecallQuiz :questions="[
  { q: 'Which change alone does NOT create a valid overload?', options: ['Changing parameter count', 'Changing parameter types', 'Changing return type', 'Changing parameter order'], answer: 2, why: 'Changing only the return type is not overloading and causes a compilation error.' },
  { q: 'Why does new OverloadingCalculation3().sum(20, 20) fail to compile?', options: ['sum takes three arguments', 'Both overloads equally applicable', 'Methods cannot be overloaded', 'int cannot become long'], answer: 1, why: 'sum(int, long) and sum(long, int) are both applicable by widening, so the call is ambiguous.' },
  { q: 'What is redefining a static method with the same signature in a subclass called?', options: ['Method overriding', 'Method hiding', 'Method overloading', 'Dynamic dispatch'], answer: 1, why: 'Static methods bind at compile time; the subclass method hides the superclass one instead of overriding it.' },
  { q: 'What does Shapes s = new Circle(); s.draw(); demonstrate?', options: ['Compile-time dispatch', 'Runtime polymorphism', 'Method hiding', 'Encapsulation principle'], answer: 1, why: 'An overridden instance method called through a superclass reference is dispatched by the object type at runtime.' },
  { q: 'How many abstract methods may a functional interface have?', options: ['Exactly one', 'Exactly two', 'Minimum one', 'Any number'], answer: 0, why: 'A functional interface has exactly one abstract method and can be implemented with a lambda.' }
]" />

_14 min read (source: 16 min)_
