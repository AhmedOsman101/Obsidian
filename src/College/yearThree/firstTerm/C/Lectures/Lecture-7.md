---
title: Lecture 7
prev:
  text: "Lecture 6"
  link: "/College/yearThree/firstTerm/C/Lectures/Lecture-6"
next:
  text: "Lecture 8"
  link: "/College/yearThree/firstTerm/C/Lectures/Lecture-8"
---

# Advanced C - Lecture 7: Threading

## What Is a Thread

A **thread** is a single sequence stream within a process. Threads share many properties with processes, so they are sometimes called **lightweight processes**.

A process contains at least one thread; a multithreaded process contains several execution paths that run concurrently inside the same address space.

## Process vs. Thread

**Threads are not independent of each other, unlike processes.** Threads of one process share:

- the **code section**
- the **data section**
- OS resources such as **open files and signals**

Each thread still has its own:

- **program counter (PC)**
- **register set**
- **stack space**

| Resource             | Process              | Thread                      |
| -------------------- | -------------------- | --------------------------- |
| Code / data          | separate per process | shared with sibling threads |
| Open files, signals  | separate             | shared                      |
| PC, registers, stack | own                  | own                         |

## Why Multithreading

Threads improve applications through **parallelism**. A browser can run each tab as a thread; MS Word uses one thread to format text and another to process input.

Threads operate faster than processes because:

1. Thread creation is much faster.
2. Context switching between threads is much faster.
3. Threads can be terminated easily.
4. Communication between threads is faster.

## Multithreading

**Multithreading** is a specialized form of multitasking. **Multitasking** lets a computer run two or more programs concurrently, in two flavors:

- **Process-based multitasking** handles concurrent execution of _programs_.
- **Thread-based multitasking** handles concurrent execution of _pieces of the same program_.

A **multithreaded program** contains two or more parts that can run concurrently; each part is a thread with its own path of execution.

## POSIX Threads (Pthreads)

C has **no built-in support** for multithreading in the language standard; it relies on the operating system. **POSIX Threads (Pthreads)** is the POSIX standard API, available on Unix-like systems (Linux, macOS, FreeBSD, Solaris) and provided by the `gcc` toolchain.

> [!NOTE]
> Programs using threads may compile only when linked with the pthread library, e.g. `gcc prog.c -o prog -pthread`.

### Creating a Thread

```c
#include <pthread.h>

int pthread_create(pthread_t *thread, const pthread_attr_t *attr,
                   void *(*start_routine)(void *), void *arg);
```

- **thread**: pointer to a `pthread_t` filled by the call.
- **attr**: thread attributes; `NULL` means defaults.
- **start_routine**: the function the thread executes.
- **arg**: argument passed to that function.

`pthread_create` makes a new thread executable and can be called any number of times, from anywhere. The maximum number of threads is implementation dependent. Once created, **threads are peers** with no implied hierarchy: a thread may create more threads.

### Terminating a Thread

```c
void pthread_exit(void *status);
```

`pthread_exit` explicitly ends the calling thread, typically after it finishes its work. If `main()` finishes first but exits via `pthread_exit()`, the other threads keep running; otherwise they are terminated automatically when `main()` returns.

## Example

```c
#include <stdio.h>
#include <pthread.h>

void *myThreadFun(void *arg) {
  printf("Hello from the thread\n");
  return NULL;
}

int main() {
  pthread_t thread_id;                       // identifies the thread
  pthread_create(&thread_id, NULL, myThreadFun, NULL);
  pthread_join(thread_id, NULL);              // wait for it to finish
  printf("Hello from main\n");
  return 0;
}
```

- `pthread_t thread_id` is the integer-style identifier of the thread in the system.
- **`pthread_join()`** is the thread equivalent of `wait()` for processes: it blocks the caller until the thread with that identifier terminates.

```mermaid
flowchart LR
  M["main()"] -->|pthread_create| T["thread: myThreadFun"]
  T -->|finishes| E["thread exits"]
  M -->|pthread_join blocks| W["wait"]
  W --> E
  E --> C["main() continues"]
```

---

_4 min read (source: 6 min)_
