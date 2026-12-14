---
title: Lecture 5
prev:
  text: "Lecture 4"
  link: "/College/yearThree/firstTerm/C/Lectures/Lecture-4"
next:
  text: "Lecture 6"
  link: "/College/yearThree/firstTerm/C/Lectures/Lecture-6"
---

# Advanced C - Lecture 5: Files

## Data Files

A **data file** stores data for an application or system, as opposed to program files (executable code) or configuration files. It holds information used as input or written as output by a program.

Files persist in **secondary storage**, so their contents survive after a program ends or the computer shuts down. Reading copies from storage into memory; writing transfers data from memory to storage.

## Types of Data Files

| Type            | Storage                                     | Readable by     | Notes                                         |
| --------------- | ------------------------------------------- | --------------- | --------------------------------------------- |
| **Text file**   | ASCII characters, one line ending in `'\n'` | any text editor | `.txt`, also holds source code                |
| **Binary file** | raw bytes (0s and 1s), same as in memory    | only a program  | `.bin`, more secure, most compact and fastest |

Binary files are created only from within a program.

## File Handling Basics

C represents an open file with a **`FILE` structure**, defined in `<stdio.h>`. File handling = create, open, read, write, close.

A **file pointer** references a position inside an opened file and drives every operation:

```c
FILE *fptr;   // declare the file pointer
```

### Steps to Process a File

1. Declare a `FILE *` variable.
2. **Open** the file with `fopen`, linking the stream to a file name.
3. Read or write data.
4. **Close** the file with `fclose`.

Order matters: reads and writes need the pointer from `fopen`, and buffered output reaches disk on `fclose`.

## Main File Functions

| Function    | Description                          |
| ----------- | ------------------------------------ |
| `fopen()`   | opens a new or existing file         |
| `fprintf()` | writes formatted data to a file      |
| `fscanf()`  | reads formatted data from a file     |
| `fputc()`   | writes one character                 |
| `fgetc()`   | reads one character                  |
| `fclose()`  | closes the file                      |
| `fseek()`   | moves the file pointer to a position |
| `fputw()`   | writes an integer                    |
| `fgetw()`   | reads an integer                     |
| `ftell()`   | returns the current position         |
| `rewind()`  | moves the pointer to the beginning   |

## Opening a File: `fopen()`

```c
FILE *fopen(const char *filename, const char *mode);
```

- **filename**: name if in the same directory as the source, otherwise the full path.
- **mode**: what operations are allowed.
- **Return**: the file pointer on success, **`NULL`** on failure.

> [!WARNING]
> Always check for `NULL` before using the pointer. Opening a missing file in `r` mode fails; opening with `w` creates it if it does not exist (and truncates it if it does).

```c
#include <stdio.h>
#include <stdlib.h>

int main() {
  FILE *fptr = fopen("file.txt", "w");   // create/truncate
  if (fptr == NULL) {                    // always test
    printf("The file is not opened. Exiting.\n");
    exit(0);
  }
  printf("File created successfully.\n");
  fclose(fptr);
  return 0;
}
```

### Opening Modes

| Mode  | Meaning                                       |
| ----- | --------------------------------------------- |
| `r`   | text file, read                               |
| `w`   | text file, write (creates/truncates)          |
| `a`   | text file, append                             |
| `r+`  | text file, read and write                     |
| `w+`  | text file, read and write (creates/truncates) |
| `a+`  | text file, read and append                    |
| `rb`  | binary file, read                             |
| `wb`  | binary file, write                            |
| `ab`  | binary file, append                           |
| `rb+` | binary file, read and write                   |
| `wb+` | binary file, read and write                   |
| `ab+` | binary file, read and append                  |

## Closing: `fclose()`

```c
int fclose(FILE *stream);
```

Must be called after all operations. It releases the file and flushes buffered output.

## Reading from a File

### `fscanf()`

Reads formatted data from a file stream instead of the keyboard.

```c
int fscanf(FILE *stream, const char *format, ...);
```

Returns the number of items successfully read, or `EOF` on failure/end of file.

### `fgets()`

Reads a line of characters into a string.

```c
char *fgets(char *str, int n, FILE *stream);
```

- **str**: buffer to copy into.
- **n**: maximum characters copied, including the terminating `'\0'`.
- **stream**: input file pointer.

Returns `str`, or `NULL` on failure/EOF.

### `fgetc()`

Reads one character from the stream.

```c
int fgetc(FILE *stream);
```

Returns the character read, or **`EOF`** at end of file or on error.

### `fread()`

Reads a block of binary data. Total bytes read = elements read × element size.

```c
size_t fread(void *buffer, size_t size, size_t count, FILE *stream);
```

- **buffer** destination block, **size** bytes per element, **count** elements, **stream** file pointer.

Returns the number of elements successfully read. A value less than `count` means an error or end of file. If `size` or `count` is zero, it returns 0 and does nothing.

## Writing to a File

### `fprintf()`

Prints formatted content into a file instead of the console.

```c
fprintf(fptr, "Employee: %s, Salary: %.2f\n", name, salary);
```

### `fputs()`

Writes a line of characters into a file.

`fputs(str, stream)` writes a line of characters.

### `fputc()`

Writes a single character.

`fputc(ch, stream)` writes one character.

### `fwrite()`

Writes a block of binary data, e.g. a whole structure, in one call.

```c
size_t fwrite(const void *ptr, size_t size, size_t nmemb, FILE *stream);
```

- **ptr**: block of memory to write.
- **size**: bytes per element.
- **nmemb**: number of elements.
- **stream**: output file pointer.

Returns the number of elements written.

```c
#include <stdio.h>

struct person { int id; char fname[20]; char lname[20]; };

int main() {
  FILE *infile = fopen("person1.dat", "wb+");   // binary read/write
  struct person write_struct = {1, "Rohan", "Sharma"}, read_struct;

  fwrite(&write_struct, sizeof(write_struct), 1, infile);  // write struct
  rewind(infile);                                          // back to start
  fread(&read_struct, sizeof(read_struct), 1, infile);     // read it back

  printf("Name: %s %s\nID: %d\n", read_struct.fname, read_struct.lname, read_struct.id);
  fclose(infile);
  return 0;
}
```

## File Position: Random Access

### `fseek()`

Sets the file position indicator to an offset from an origin.

```c
int fseek(FILE *stream, long offset, int origin);
```

| Origin     | Position          |
| ---------- | ----------------- |
| `SEEK_SET` | beginning of file |
| `SEEK_CUR` | current position  |
| `SEEK_END` | end of file       |

Returns `0` on success, non-zero on error.

### `rewind()`

Moves the pointer back to the beginning of the stream.

```c
void rewind(FILE *stream);
```

Returns nothing.

### `ftell()`

Returns the current position (byte offset) of the stream.

```c
long ftell(FILE *stream);
```

Use `fseek(f, 0, SEEK_END)` then `ftell(f)` to get the total file size.

### `feof()`

Tests whether the end-of-file indicator is set.

```c
int feof(FILE *stream);
```

Returns **non-zero** once the end has been reached, otherwise `0`.

> [!NOTE]
> `feof()` turns true only _after_ a read hits the end; the usual loop is `while ((ch = fgetc(f)) != EOF)`.

---

_7 min read (source: 7 min)_
