---
title: Lecture 5
prev:
  text: "Lecture 4"
  link: "/College/yearThree/firstTerm/DataCommunication/Lectures/Lecture-4"
next:
  text: "Lecture 6"
  link: "/College/yearThree/firstTerm/DataCommunication/Lectures/Lecture-6"
---

# Data Communication - Lecture 5: Error Detection and Error Control

<script setup>
import ParityGridViz from '@viz/ParityGridViz.vue'
import ChecksumViz from '@viz/ChecksumViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

Lecture 4 turned bits into signals. This lecture handles what the channel does to those bits, and the first two jobs of a **data link control** protocol: **flow control** and **error control**. Lecture 6 repeats this ground with full worked examples and adds Hamming-distance theory; this note carries the detection codes and the overview.

## Errors: Single-Bit vs. Burst

An **error** occurs when a bit is altered between transmission and reception (1 sent, 0 received or the reverse).

| Type           | Definition                                                                                                             | Cause                                  | Notes                                                             |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------- |
| **Single-bit** | Isolated error altering one bit, not nearby bits                                                                       | **White noise** (slight SNR drop)      | Rare and easy to handle                                           |
| **Burst**      | Contiguous sequence of **B** bits where the **first and last** bits, and any number of intermediate bits, are in error | **Impulse noise** or fading (wireless) | More common, harder to handle, and **worse at higher data rates** |

> [!NOTE] Burst length scales with data rate
> A 1 µs impulse-noise or fading event (Stallings Example 6.1) damages $10^6 \times 1\,\mu s = \mathbf{10}$ bits at **10 Mbps**, and **100 bits** at **100 Mbps**. The same noise event is a longer burst on a faster link.

## Error Detection

Errors are unavoidable, so the receiver checks each **frame** for damage. The transmitter adds an **error-detecting code** (the **check bits**); the receiver **recomputes** it and compares. There is always some chance of an **undetected error**.

### Parity Check

- One **parity bit** makes the number of 1s **even** (even parity) or **odd** (odd parity).
- **Even parity** is used in **synchronous** transmission; **odd parity** in **asynchronous** transmission.
- Any **even number of bit errors** goes undetected — two flips cancel.
- Weakness: noise impulses are often long enough to destroy more than one bit, especially at high data rates.

### Two-Dimensional Parity Check

Arrange the data bits in a **two-dimensional array**; append an **even parity bit $r_i$ to each row $i$** and an **even parity bit $c_j$ to each column $j$**, plus an **overall parity bit** completing the matrix. The code is therefore **$i + j + 1$ parity bits**.

<ParityGridViz />

- A single damaged bit makes **exactly one row check and one column check fail**, so their intersection **identifies the bit** — this scheme not only detects a single-bit error, it **corrects** it.
- Patterns that leave every row and column even (for example four bits at the corners of a rectangle) are **undetected**.

### The Internet Checksum

An error-detecting code using **ones-complement addition**. Used in many Internet standards: **IP, TCP, UDP**.

- Sender: sum the data in **16-bit words**, **fold every carry back into the low 16 bits**, then take the **ones complement** of the result — that is the checksum, placed in the checksum field.
- Receiver: sums the same words **plus the checksum**; a result of **all ones (`FFFF`)** means no error was detected.

<ChecksumViz />

Worked example (Stallings Example 6.2): the 10-octet header `00 01 F2 03 F4 F5 F6 F7 00 00` gives partial sums `0001 -> F204 -> E6FA -> DDF2`, whose ones complement is the checksum **`220D`**; adding it makes the total **`FFFF`**.

Properties of the checksum:

| Point                 | Why it matters                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| Stronger than parity  | Detects many multi-bit damage patterns a single parity bit misses                                       |
| Weaker than **CRC**   | Far less effective than the cyclic redundancy check                                                     |
| Chosen for efficiency | Simple addition and comparison -> very little processing overhead                                       |
| End-to-end role       | A strong link-level code such as CRC is assumed below it; the checksum is an extra **end-to-end** check |

### Cyclic Redundancy Check (CRC)

- One of the **most common and powerful** checks.
- For a block of **$k$ bits**, the transmitter generates an **$n$-bit frame** by adding an **$(n-k)$-bit frame check sequence (FCS)**.
- The transmitted **$n$ bits are exactly divisible** by some predetermined number; the receiver **divides the frame by that number** — **no remainder ⇒ assume no error**.
- The procedure is described in **three equivalent ways**: **modulo-2 arithmetic**, **polynomials**, and **digital logic**.

| Scheme    | Redundancy             | Detects                        | Corrects     | Typical use                 |
| --------- | ---------------------- | ------------------------------ | ------------ | --------------------------- |
| Parity    | 1 bit per character    | single bit (misses pairs)      | nothing      | simple serial links         |
| 2D parity | $i+j+1$ bits per block | burst-ish patterns, single bit | a single bit | teaching / simple blocks    |
| Checksum  | 16 bits per message    | most random damage, cheaply    | nothing      | IP, TCP, UDP (end to end)   |
| **CRC**   | $(n-k)$ bits per block | bursts, most random patterns   | nothing      | link layer (strongest here) |

## Forward Error Correction (FEC)

Retransmission is the usual repair: resend the frame in error plus all subsequent frames. On a **long data link** a single damaged frame forces many retransmissions. On **wireless** links this is inadequate for two reasons:

1. **BER can be quite high** -> a large number of retransmissions.
2. **Propagation delay is very long** compared with the transmission time of one frame (especially **satellite** links) -> a very inefficient system.

**FEC** makes the receiver **correct errors from the received bits alone**, with no retransmission. The codeword passes through an FEC decoder with **four possible outcomes**:

| Outcome                            | Meaning                                                                |
| ---------------------------------- | ---------------------------------------------------------------------- |
| **No errors**                      | Input equals the original codeword -> original data block output       |
| **Detectable, correctable errors** | Error pattern is detected and corrected                                |
| **Detectable, not correctable**    | Error detected, but the decoder can only report an uncorrectable error |
| **Undetectable errors**            | Rare pattern slips through and maps to a _different_ $k$-bit block     |

Lecture 6 gives the machinery that sets those limits — **Hamming distance**, $d_{min}$, and the detect/correct formulas.

## Data Link Control (DLC)

A **layer of logic above the physical layer** that turns raw signals into controlled data transfer. When such a protocol is used, the transmission medium between the systems is called a **data link**.

Requirements for effective data communication:

1. **Frame synchronization** — data travel in frames; each frame's beginning and end must be recognizable.
2. **Flow control** — the sender must not send faster than the receiver can absorb.
3. **Error control** — bit errors must be corrected.
4. **Addressing** — on a shared link (LAN) the two stations must be identifiable.
5. **Control and data on the same link** — the receiver must distinguish control information from data.
6. **Link management** — procedures for managing the exchange between stations.

## Flow Control

**Flow control** ensures a transmitting entity does not overwhelm a receiving entity.

- The receiver allocates a **buffer** of some maximum length; each frame needs **processing** before it is passed to higher layers.
- Without control, the buffer fills, **overflows**, and incoming frames are lost.

Two delays underpin every formula:

| Delay                 | Definition                                                     | Depends on                 |
| --------------------- | -------------------------------------------------------------- | -------------------------- |
| **Transmission time** | Time to emit all bits of a frame = $L / R$ (frame bits ÷ rate) | frame length and data rate |
| **Propagation time**  | Time for one bit to traverse the link = $d / v$                | distance and medium only   |

### 1. Stop-and-Wait

- Source transmits **one frame**, then waits for an **acknowledgment**; the next frame may only be sent after the ACK arrives.
- The destination can stop the flow simply by **withholding** the acknowledgment.
- Works with **small blocks**: a large block is split so it travels as many frames.

**Bit length of a link** — how many bits are "in flight" at any instant:

$$B = R \times \frac{d}{v}$$

where $B$ = link length in bits, $R$ = data rate (bps), $d$ = distance (m), $v$ = velocity of propagation (m/s).

**Normalized propagation delay:**

$$a = \frac{B}{L}$$

where $L$ = frame length in bits.

- **$a < 1$**: propagation time is **less** than transmission time — the first bits arrive while the sender is still transmitting.
- **$a > 1$**: propagation time is **greater** than transmission time — the sender finishes the whole frame before the leading bits arrive (satellite links).

### 2. Sliding-Window

Instead of one frame in flight, a **window** allows multiple unacknowledged frames to be outstanding at once, so the link is not idle during round trips. Full mechanics, sequence-number states, and utilization formulas are worked through in Lecture 6.

## Error Control and ARQ

**Error control** means mechanisms to detect and correct errors occurring in the transmission of frames. Two failure modes:

- **Lost frame** — never arrives, or arrives too errored to use.
- **Damaged frame** — bits are in error but the frame is still recognizable.

Techniques: **error detection** (e.g. CRC), **positive acknowledgement** if error-free, **retransmission after timeout** if no ACK arrives, and **negative acknowledgement plus retransmission**.

**ARQ (Automatic Repeat reQuest)** is the collective name for these techniques — they make a potentially unreliable link reliable. Three versions:

| Version                  | How an error is handled                                                                                                                                                 | Notes                                                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Stop-and-Wait ARQ**    | One frame at a time; damaged frame is discarded; sender's **timeout** triggers retransmission                                                                           | **Simplistic but inefficient**                                                                                                     |
| **Go-Back-N ARQ**        | Built on a sliding window; receiver replies **REJ**, discards that frame and all later ones; sender goes back and retransmits the bad frame **and everything after it** | **Most commonly used** error control                                                                                               |
| **Selective-Reject ARQ** | Only the **rejected frame** is retransmitted; later frames are accepted and **buffered**                                                                                | Minimizes retransmission, needs a large receiver buffer and complex sender logic -> less widely used; good for **satellite** links |

> [!WARNING] A damaged ACK makes a duplicate
> In Stop-and-Wait ARQ, if the **ACK** is damaged the sender never recognizes it, retransmits after timeout, and the receiver gets the **same frame twice**. The fix is **alternate frame numbering** and **ACK0 / ACK1** (one bit): the receiver compares the arriving label with the last one accepted and discards the duplicate.

<RecallQuiz :questions="[
  { q: 'A 1 µs noise burst hits a 100 Mbps link. How many bits are in the error burst?', options: ['10', '100', '1000'], answer: 1, why: '100 × 10⁶ bps × 1 × 10⁻⁶ s = 100 bits; the same event is 10 bits at 10 Mbps.' },
  { q: 'In the Internet checksum, the receiver declares no error when the folded sum including the checksum equals…', options: ['0000', 'FFFF', '8000'], answer: 1, why: 'Checksum is the ones complement of the data sum, so data + checksum folds to all ones (FFFFh).' },
  { q: 'Which error-detecting code is strongest?', options: ['Single parity bit', 'Internet checksum', 'CRC'], answer: 2, why: 'CRC arrives from a divisible-by-N construction and is explicitly stronger than the checksum, which itself beats parity.' },
  { q: 'A link has a = 0.125. What does that say?', options: ['Propagation time is 1/8 of transmission time', 'Propagation time is 8× transmission time', 'Error rate is 12.5%'], answer: 0, why: 'a = B/L = propagation time / transmission time, so 0.125 means bits arrive long before the frame is fully sent.' },
  { q: 'Which ARQ variant buffers correctly received frames that arrive out of order?', options: ['Stop-and-Wait ARQ', 'Go-Back-N ARQ', 'Selective-Reject ARQ'], answer: 2, why: 'Selective-Reject keeps later good frames and requests only the missing one; Go-Back-N discards them.' }
]" />

_12 min read (source: 16 min)_
