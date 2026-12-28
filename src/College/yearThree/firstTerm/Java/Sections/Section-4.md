---
title: Section 4
prev:
  text: "Section 3"
  link: "/College/yearThree/firstTerm/Java/Sections/Section-3"
next:
  text: "Section 5"
  link: "/College/yearThree/firstTerm/Java/Sections/Section-5"
---

<script setup>
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

# Java II - Section 4: Class relationships in Java

## Three Types of Class Relationships

Relationships explain how to reuse features from one class in another:

| Relationship | Meaning                                                      |
| ------------ | ------------------------------------------------------------ |
| **Is-A**     | Inheritance (covered in Section 5)                           |
| **Has-A**    | An object of one class is a **data member** of another class |
| **Uses-A**   | (search)                                                     |

In a Has-A relationship physical memory space exists inside the containing object; it is also called a **part-of** relationship. The nesting is **Association ⊃ Aggregation ⊃ Composition** — aggregation is a special form of association, composition a special form of aggregation.

## Association

**Association** is a relationship between two objects; it defines the **multiplicity** between objects:

| Multiplicity | Example                                |
| ------------ | -------------------------------------- |
| one-to-one   | A person has only one passport         |
| one-to-many  | A bank has many employees              |
| many-to-one  | Many cities exist in exactly one state |
| many-to-many | (general form)                         |

## Aggregation vs. Composition

**Aggregation** is a Has-A relationship where each object can exist **without** the other — the objects are independent; it is a **weak** association. Example: employee and department — each can stand alone.

**Composition** is a Has-A relationship where both classes **depend** on each other — one object cannot exist without the other; it is a **strong** association. Example: laptop and its processor — a laptop cannot exist without its processor.

Composition is **more restrictive**: in composition the composed object cannot exist without the container; aggregation has no such condition. The **direction** specifies which object contains the other. Example: a library contains students and books — library–student is **aggregation** (a student can exist without a library), library–book is **composition** (a book cannot exist without a library).

| Feature     | Association                    | Aggregation                                  | Composition                    |
| ----------- | ------------------------------ | -------------------------------------------- | ------------------------------ |
| Definition  | General relationship           | Has-A, special association                   | Part-of, special aggregation   |
| Dependency  | Can exist independently        | Contained object can exist without container | Cannot exist without container |
| Lifecycle   | Independent                    | Independent                                  | Dependent                      |
| Ownership   | None implied                   | Shared                                       | Exclusive                      |
| Strength    | Weak                           | Moderate                                     | Strong                         |
| Cardinality | 1-1, 1-many, many-1, many      | 1-1, 1-many, many-1, many                    | 1-1, 1-many                    |
| Example     | Teacher and Student            | Library and Books                            | Car and Engine                 |
| Code        | `Teacher { Student student; }` | `Library { List<Book> books; }`              | `Car { Engine engine; }`       |

> [!NOTE] Universal Has-A example
>
> `System.out` is Has-A: `out` is a `PrintStream` object created as a static data member inside the `System` class.

## Association Example — State and Cities

```java
class CityClass {
  private String cityName;
  public String getCityName() { return cityName; }
  public void setCityName(String cityName) { this.cityName = cityName; }
  @Override public String toString() { return cityName; }
}
class State {
  private String stateName;
  List<CityClass> citys;
  public String getStateName() { return stateName; }
  public void setStateName(String stateName) { this.stateName = stateName; }
  public List<CityClass> getCities() { return citys; }
  public void setState(List<CityClass> citys) { this.citys = citys; }
}
public class AssociationExample {
  public static void main(String[] args) {
    State state = new State();
    state.setStateName("California");
    CityClass city = new CityClass(); city.setCityName("Los Angeles");
    CityClass city2 = new CityClass(); city2.setCityName("San Diego");
    List<CityClass> empList = new ArrayList<CityClass>();
    empList.add(city); empList.add(city2);
    state.setState(empList);
    System.out.println(state.getCities() + " are cities in the state " + state.getStateName());
  }
}
```

```text
[Los Angeles, San Diego] are cities in the state California
```

The `State` object holds a list of `CityClass` references (Has-A); `List.toString()` calls `CityClass.toString()` for each city.

## Try — `Date` and `Employee` (Has-A)

**Class `Date`:** fields `month`, `day`, `year`; constructor takes three ints; `checkMonth` validates the month and throws an exception if out of range; `checkDay` validates the day based on the current month and year — if the day is not correct, determine whether the month is February, the day is 29, and the year is a leap year; `toString` returns the object's String representation.

**Class `Employee`:** fields `firstName`, `lastName` (String references), `birthDate`, `hireDate` (**Date** references); constructor takes `first, last, dateOfBirth, dateOfHire`; `toString` returns the name plus the String forms of both `Date` objects, each obtained with an **implicit call** to `Date.toString()`.

**Class `EmployeeTest`:** creates two `Date` objects (birthday, hire date), creates the `Employee` object, and prints its data.

<RecallQuiz :questions="[
  { q: 'Which relationship exists when a class has a field of another class type?', options: ['Is-A relationship', 'Has-A relationship', 'Uses-A relationship', 'No relationship'], answer: 1, why: 'An object of one class stored as a data member of another class creates a Has-A relationship.' },
  { q: 'In the library example, which pair is composition?', options: ['Library and student', 'Student and book', 'Library and book', 'Book and author'], answer: 2, why: 'A book cannot exist without the library, so library-book is composition; a student can exist without it (aggregation).' },
  { q: 'Which statement distinguishes aggregation from composition?', options: ['Aggregation stronger than composition', 'Aggregation objects exist independently', 'Composition objects exist independently', 'Both lifecycles are dependent'], answer: 1, why: 'Aggregation is weak and independent; composition is strong and the contained object depends on the container.' },
  { q: 'Which is the universal Has-A example named in the slides?', options: ['System.out', 'System.in', 'Math.PI', 'Object.toString'], answer: 0, why: 'System.out is a PrintStream object created as a static data member inside System.' },
  { q: 'Which Date method validates the day in the Has-A task?', options: ['checkDay method', 'toString method', 'setDay method', 'getDay method'], answer: 0, why: 'checkDay validates the day from the month and year, including leap-year February 29.' }
]" />

_6 min read (source: 6 min)_
