---
title: Lecture 6
prev:
  text: "Lecture 5"
  link: "/College/yearThree/firstTerm/DataCommunication/Lectures/Lecture-5"
next:
  text: "Lecture 7"
  link: "/College/yearThree/firstTerm/DataCommunication/Lectures/Lecture-7"
---

# Data Communication - Lecture 6: Error Correction, Flow Control, and ARQ

Lecture 5 named the tools (parity, checksum, CRC, FEC, stop-and-wait, ARQ). This lecture derives them: **what Hamming distance lets a code correct**, **how much capacity stop-and-wait wastes** (the parameter $a$), and **what each ARQ variant actually resends**. Every worked example below is one the exam can reproduce — the numbers come from **Stallings 8e, Chapters 6–7**.

<script setup>
import HammingViz from '@viz/HammingViz.vue'
import LinkDelayViz from '@viz/LinkDelayViz.vue'
import SlidingWindowViz from '@viz/SlidingWindowViz.vue'
import ArqViz from '@viz/ArqViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Error Correction: Why FEC Exists

An error-detecting code can be turned into a correcting system by **retransmission**, but the usual approach resends **the frame in error plus all subsequent frames**. On a long link that means one bad frame costs many resends. On **wireless** links this is inadequate for two reasons:

1. **BER can be quite high** — many retransmissions.
2. **Propagation delay is very long** compared with the transmission time of a single frame (**satellite** links) — the retransmission round trip is mostly idle time.

**Forward Error Correction (FEC)** lets the receiver **correct errors from the bits of the incoming transmission alone** — no return channel.

### The FEC Model and Its Terms

```
Data (k bits) -> FEC encoder -> Codeword (n bits) -> Channel (noise) -> FEC decoder -> Recovered data (k bits)
```

| Term                     | Meaning                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------- |
| **Data bits** $k$        | The original information bits                                                           |
| **Redundant bits** $n-k$ | Extra bits added so the decoder can detect/correct                                      |
| **Codeword** $n$         | Data plus redundancy — an **$(n, k)$ code**                                             |
| **Code rate** $R = k/n$  | Fraction of the transmission that is real data; lower $R$ = more redundancy, more power |

Example: a **$(7,4)$ code** has $n = 7$, $k = 4$, **3 redundant bits**, and $R = 4/7 \approx 0.57$.

### The Four Decoder Outcomes

| Outcome                         | What the decoder does                                            |
| ------------------------------- | ---------------------------------------------------------------- |
| **No errors**                   | Input equals the codeword -> outputs the original data block     |
| **Detectable, correctable**     | Detects and repairs the error pattern                            |
| **Detectable, not correctable** | Reports an uncorrectable error                                   |
| **Undetectable**                | Rare pattern is missed and maps to a **different** $k$-bit block |

## Detection vs. Correction

|                          | Error detection                    | Error correction (FEC)                                                                                                     |
| ------------------------ | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| What the receiver does   | notices the frame is wrong         | notices **and fixes** the error                                                                                            |
| Needs a return channel?  | **Yes** — sender must resend (ARQ) | **No** — works one-way                                                                                                     |
| Redundancy needed        | less (enough to detect)            | more (enough to locate **and** fix)                                                                                        |
| Typical reason to use it | cheap; wired links                 | no/expensive return path (**deep space**), retransmission delay unacceptable (**real-time voice/video**), high error rates |

Error-detecting codes (e.g. CRC) only prove damage; the repair is retransmission — that is **ARQ (automatic repeat request)**.

## Hamming Distance and Correction Capability

- **Hamming distance** between two codewords of equal length = the number of positions in which they differ.
- **Minimum Hamming distance $d\_{min}$** of a code = the smallest distance between **any two** codewords in its valid set.

<HammingViz />

$$d_{min} \;\Rightarrow\; \text{detects up to } d_{min} - 1 \text{ errors}, \qquad \text{corrects up to } \left\lfloor \frac{d_{min} - 1}{2} \right\rfloor \text{ errors}$$

**Why correction divides by 2:** the decoder picks the valid codeword **closest** to what it received. If two valid codewords were each within $t$ steps of the received word, the decoder could not tell which was intended — so correction capability is always **less than** detection capability for the same code.

Worked example: $A = 1011001$, $B = 1110000$ differ at positions **2, 4, 7** -> $d(A,B) = 3$ -> detects up to **2** errors, corrects up to **1**.

### A Repetition Code

The simplest FEC: send every data bit **three times** — a **$(3,1)$ repetition code**; the decoder takes a **majority vote**.

| Data bit | Codeword | Received (1 bit flipped) | Majority vote | Result    |
| -------- | -------- | ------------------------ | ------------- | --------- |
| 1        | 111      | 101                      | 1             | Corrected |
| 0        | 000      | 001                      | 0             | Corrected |

$$R = 1/3$$ — two-thirds of every transmission is pure overhead. Real systems use smarter block codes.

### Worked Example: $(6,3)$ Block Code (Stallings Ex. 6.9)

An $(n,k) = (6,3)$ code with $d_{min} = 3$, so the decoder corrects $\lfloor(3-1)/2\rfloor = 1$ bit.

| Data | Codeword | Data | Codeword |
| ---- | -------- | ---- | -------- |
| 000  | 000000   | 100  | 100110   |
| 001  | 001011   | 101  | 101101   |
| 010  | 010101   | 110  | 110011   |
| 011  | 011110   | 111  | 111000   |

Send data **101** -> codeword **101101**. If the channel flips **bit 4**: received **101001**. Comparing against all 8 valid codewords, **101101 is at distance 1** and every other codeword is at distance ≥ 2, so the decoder outputs 101101 -> recovered data **101**. _One bit error was detected and corrected with no retransmission._

### FEC vs. ARQ

|                            | FEC                              | ARQ (retransmission)               |
| -------------------------- | -------------------------------- | ---------------------------------- |
| Return channel needed?     | No                               | Yes                                |
| Extra delay on error?      | None — fixed immediately         | Full round-trip delay              |
| Bandwidth overhead         | Constant (every frame)           | Only on errors                     |
| Works at high error rates? | Yes, up to the correction limit  | Degrades — repeated retransmits    |
| Typical use                | deep space, broadcast, real-time | wired/LAN with a cheap return path |

Many real systems **combine both**: FEC fixes the common small errors, ARQ is the safety net for errors too large for the code.

## Data Link Control (DLC)

A layer of logic **above the physical layer** at both ends of the link, so the stations cooperate instead of only transmitting raw bits. When such a protocol is used, the medium between the systems is a **data link**. DLC is responsible for **frame synchronization, flow control, error control, addressing** (on shared links), **separating control information from data**, and **link management** — none of which the physical layer provides.

## Flow Control

**Flow control** stops a transmitting entity from overwhelming a receiving entity. The receiver allocates a **buffer** of limited size and must **process** each frame before passing it up.

> [!WARNING] Flow control is not congestion control
> Flow control protects **one receiver's buffer** (a link-level, end-to-end concern). **Congestion control** protects the **shared network** from being overloaded by many senders at once (a network-wide concern).

| Delay                 | Definition                                       | Depends on                   |
| --------------------- | ------------------------------------------------ | ---------------------------- |
| **Transmission time** | $L/R$ — pushing all $L$ frame bits onto the link | frame length and data rate   |
| **Propagation time**  | $d/v$ — one bit crossing the link                | distance and medium **only** |

_Propagation time does not shrink because the frame is smaller._

### 1. Stop-and-Wait Flow Control

A source sends **one frame**, and may not send the next until the destination returns an **acknowledgment**. The receiver can therefore stop the flow by simply **withholding** the ACK. The five-step timeline is: A transmits Frame 0 -> it propagates to B -> B receives and processes it -> B sends ACK0 -> A receives ACK0 and may send Frame 1.

Only **one frame is ever in transit**, which is why Stop-and-Wait wastes capacity whenever propagation time is large compared with transmission time.

### Bit Length of a Link

$$B = R \times \frac{d}{v}$$

$B$ = link length in **bits** ("bits in flight" — the link's own storage capacity), $R$ = data rate (bps), $d$ = distance (m), $v$ = velocity of propagation (m/s).

_Worked example (Stallings Ex. 7.1):_ 200-m optical fiber at **1 Gbps**, $v = 2 \times 10^8$ m/s -> $B = (10^9 \times 200)/(2 \times 10^8) = \mathbf{1000}$ **bits**.

### Normalized Propagation Delay

$$a = \frac{B}{L} = \frac{t_{prop}}{t_{frame}}$$

$L$ = frame length in bits. **When $a < 1$** the first bits arrive before the sender finishes transmitting; **when $a > 1$** the sender completes the frame before the leading bits arrive.

- Same 200-m fiber, $L = 1000$ octets $= 8000$ bits -> $a = 1000/8000 = \mathbf{0.125}$ -> propagation is only 12.5% of transmission time, so Stop-and-Wait is fine.
- Satellite contrast: **1 Mbps**, 36 000 km -> $B = 240{,}000$ bits; 8000-bit frame -> $a = 240000/8000 = \mathbf{30}$ -> the link is idle ~30× longer than it is busy.

### Stop-and-Wait Utilization

$$U = \frac{1}{1 + 2a}$$

<LinkDelayViz />

_Worked example (Stallings Ex. 7.6, ATM):_ WAN link with **424-bit** ATM cells at **155.52 Mbps** over 1000 km of fiber -> $t_{frame} = 424/(155.52 \times 10^6) \approx \mathbf{2.7\,\mu s}$, $t_{prop} = 10^6/(2 \times 10^8) = \mathbf{5\,ms}$, $a \approx \mathbf{1850}$, $U = 1/(1 + 2 \times 1850) = 1/3701 \approx \mathbf{0.00027}$ — about **0.027%** of the link is used.

_Worked example (Stallings Ex. 7.6, modem):_ **56 kbps**, **1000-bit** frames, **5000 km** -> $a = (56{,}000 \times 5 \times 10^6)/(2 \times 10^8 \times 1000) = \mathbf{1.4}$ -> $U = 1/3.8 \approx \mathbf{0.26}$ (**26%**).

> [!NOTE] Distance drives inefficiency, not just speed
> The same 56 kbps rate over **1000 m** gives $a = 2.8 \times 10^{-4}$ and $U \approx 1.0$. A short link is not automatically efficient.

### 2. Sliding-Window Flow Control

Multiple frames may be **in transit (unacknowledged)** at once; the window **slides** forward as ACKs arrive.

| Term                  | Definition                                                                                                 |
| --------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Sender's window**   | The sequence numbers the sender may transmit without waiting for an ACK                                    |
| **Receiver's window** | The sequence numbers the receiver is prepared to accept                                                    |
| **Window size** $W$   | How many unacknowledged frames may be outstanding; for a $k$-bit sequence field, **$W = 2^k - 1$** maximum |
| **Outstanding frame** | Transmitted but not acknowledged — the sender **buffers a copy** in case it must be resent                 |
| **Sequence number**   | A label $0 \ldots 2^k - 1$, **modulo $2^k$**, so both ends can track what is acknowledged                  |
| **Cumulative ACK**    | Names the **next** frame expected and implicitly acknowledges every earlier one (**RR4** clears F0–F3)     |
| **Window sliding**    | Each transmission shrinks the window by one slot; each ACK grows it again                                  |
| **Wraparound**        | After $2^k - 1$ the numbering restarts at 0                                                                |

<SlidingWindowViz />

_Worked example (Stallings Ex. 7.2), 3-bit field, $W = 7$:_

| State | Event                                                                   | Window                                              |
| ----- | ----------------------------------------------------------------------- | --------------------------------------------------- |
| 1     | Initial window                                                          | {0,1,2,3,4,5,6}                                     |
| 2     | A transmits F0, F1, F2 (outstanding, copies buffered)                   | {3,4,5,6,7,0,1} shifted to start at 3 -> 4 sendable |
| 3     | F0–F2 remain buffered awaiting ACK                                      | —                                                   |
| 4     | B sends **RR3** (received through F2, ready for F3) -> A discards F0–F2 | slides                                              |
| 5     | A has a full window again                                               | {3,4,5,6,7,0,1}                                     |
| 6     | A sends F3–F6; **RR4** arrives -> new window, numbers 0,1,2 **reused**  | {7,0,1,2}                                           |

Position 0 in state 6 is a **brand-new frame**, not the F0 acknowledged back in state 4 — the reason the numbers are described as **modulo $2^k$** and why $W$ must stay below $2^k$.

**How big must the window be?** It depends on **both** the sequence field ($2^k - 1$) and the link's $a$ — a sender stays fully busy when the window covers the round trip, i.e. $2a + 1$ frames (Stallings Ex. 7.3):

| Link                             | $a$   | Window for full efficiency                             |
| -------------------------------- | ----- | ------------------------------------------------------ |
| 200-m fiber, 1 Gbps              | 0.125 | **2 frames**                                           |
| Geosynchronous satellite, 1 Mbps | 30    | **61 frames** (a 3-bit field's max of 7 is not enough) |

## Error Control and ARQ

Error control detects and corrects errors in frame transmission. Two failure modes: a **lost frame** (never arrives or too error-filled) and a **damaged frame** (bits in error but still recognizable). Techniques: **error detection** (CRC), **positive acknowledgement**, **retransmission after timeout**, **negative acknowledgement + retransmission**.

**ARQ (Automatic Repeat reQuest)** is the family of techniques that make an unreliable link reliable. Three versions.

### Stop-and-Wait ARQ

- Source transmits a single frame and waits; no other data until the reply arrives.
- If the frame is **damaged**, the destination discards it; the **transmitter has a timeout** and retransmits if no ACK arrives.
- If the **ACK is damaged**, the transmitter never recognises it and **retransmits after timeout**, so the receiver gets **two copies** of the same frame. Fix: **alternate frame numbering** and **ACK0 / ACK1** (one bit).
- **Pros:** simplistic. **Cons:** inefficient.

_Worked (Stallings Fig. 7.5, lost frame):_ A transmits, starts its timer, and waits; the frame never arrives so B sends nothing — no ACK, no NAK. The **timer expires**, A retransmits the same frame, the copy arrives, B returns the ACK. Frame delivered **exactly once**; B never knew the first copy existed.

_Worked (damaged ACK):_ A's timer expires, A resends the same frame still labelled 1; B already accepted a frame labelled 1, recognises the duplicate **by its label**, **discards** it, and resends ACK1. Without the alternating label B could not tell a new frame from a retransmission.

### Go-Back-N ARQ

- **Most commonly used** error control; built on the sliding window.
- No error -> ACK with the frame number. Error -> reply **REJ**; the destination **discards that frame and all future frames** until the bad one arrives correctly.
- The transmitter **goes back** and retransmits the frame in error **and every frame after it**.
- **Window limit: $W \le 2^k - 1$.** With $k = 3$ that is 7.

<ArqViz />

_Worked (Stallings Ex. 7.4):_ A sends F0–F6; **F4 is damaged**. B discards F4, then discards F5 and F6 (out of order) and sends **REJ 4**. A retransmits **F4, F5 and F6** — three frames resent though only one was damaged.

> [!WARNING] Why $2^k - 1$ and not $2^k$
> ACKs are **cumulative**. If the window reached $2^k$, "all $2^k$ frames arrived" and "all $2^k$ frames were lost, so this is a repeat of an old ACK" would look identical on the wire. Limiting the window to $2^k - 1$ removes the ambiguity.

### Selective-Reject ARQ

Also called **selective retransmission**. Only the **rejected frame** is retransmitted; later frames are **accepted and buffered** by the receiver and the sender asks for the missing one specifically with **SREJ**.

- **Minimizes retransmission**, but the receiver needs a **large enough buffer** and the transmitter needs more complex logic -> **less widely used**.
- Useful for **satellite links** with long propagation delays.

_Worked (Stallings Ex. 7.5):_ same burst, F4 damaged. B **buffers** F5 and F6 and sends **SREJ 4**. A retransmits **only F4** (1 frame instead of 3); B then delivers 4, 5, 6 in order.

> [!WARNING] Selective-Reject has the stricter window limit
> **$W \le 2^{k-1}$** (half the sequence space). Scenario with $k = 3$, $W = 7$: A sends F0–F6, B acknowledges with **RR7**, the RR7 is destroyed, A's timer expires and A **retransmits F0** — but B's window has already advanced to expect 7, 0, 1, … so B accepts the old F0 as a **new** frame. Capping the window at 4 keeps the sender's and receiver's windows from overlapping.

### The Three Variants Side by Side

| Criterion          | Stop-and-Wait                | Go-Back-N                      | Selective-Reject             |
| ------------------ | ---------------------------- | ------------------------------ | ---------------------------- |
| Frames in transit  | 1 at a time                  | Up to window size              | Up to window size            |
| Receiver buffering | None needed                  | None (in-order only)           | **Required** (reorders)      |
| Retransmission     | Resend the 1 frame           | Error frame + **all after it** | **Only** the error frame     |
| Complexity         | Simplest                     | Moderate                       | Highest                      |
| Line efficiency    | Lowest (worst for large $a$) | Good                           | Best                         |
| Typical use        | simple / low-speed links     | **most common (e.g. HDLC)**    | satellite / long-delay links |
| Window limit       | —                            | $2^k - 1$                      | $2^{k-1}$                    |

> [!NOTE] The shared mechanism
> Sliding-window flow control and Go-Back-N / Selective-Reject ARQ use the **same window**: flow control decides **how many** frames may be in flight, ARQ decides **what to do** when one is damaged or lost.

## Lecture Summary

- **FEC** repairs errors at the receiver; its power is set entirely by **$d\_{min}$** (detect $\le d_{min} - 1$; correct $\le \lfloor(d_{min}-1)/2\rfloor$).
- **DLC** adds frame sync, flow control, error control, addressing, control/data separation, and link management above the physical layer.
- Flow control is **speed matching**, governed by $a = t_{prop}/t_{frame}$; $B = R d / v$ and $U = 1/(1+2a)$ follow from it.
- **Stop-and-Wait ARQ** resends one frame, **Go-Back-N** resends from the error onward, **Selective-Reject** resends only the damaged frame at the price of receiver buffering.
- The window limits $2^k - 1$ and $2^{k-1}$ exist for **correctness**, not efficiency.

<RecallQuiz :questions="[
  { q: 'A code has d_min = 4. How many errors can it detect and correct?', options: ['detect 3, correct 1', 'detect 3, correct 2', 'detect 4, correct 2'], answer: 0, why: 'Detection is d_min − 1 = 3; correction is floor((4−1)/2) = 1.' },
  { q: 'A 424-bit ATM cell travels 1000 km at 155.52 Mbps on fiber. Its Stop-and-Wait utilization is about…', options: ['26%', '0.027%', '12.5%'], answer: 1, why: 't_frame ≈ 2.7 µs, t_prop = 5 ms -> a ≈ 1850 -> U = 1/(1+2a) ≈ 0.00027, i.e. 0.027%.' },
  { q: 'For a 4-bit sequence field, the maximum window size is…', options: ['Go-Back-N 15, Selective-Reject 8', 'Go-Back-N 16, Selective-Reject 8', 'Go-Back-N 15, Selective-Reject 15'], answer: 0, why: 'Go-Back-N uses 2^k − 1 = 15; Selective-Reject is capped at 2^(k−1) = 8.' },
  { q: 'B sends REJ 6. Which protocol is this and what does A resend?', options: ['Selective-Reject; only F6', 'Go-Back-N; F6 and every frame after it', 'Stop-and-Wait; F6 only'], answer: 1, why: `REJ is Go-Back-N's negative acknowledgement: the sender goes back and retransmits from the damaged frame onward.` },
  { q: 'Why does Stop-and-Wait ARQ need ACK0/ACK1 labels?', options: ['To number the frames in order', 'To detect a retransmitted duplicate after a damaged ACK', 'To let the receiver reorder frames'], answer: 1, why: 'Alternating labels let the receiver tell a brand-new frame from a duplicate resent after a lost/damaged ACK.' }
]" />

_24 min read (source: 49 min)_
