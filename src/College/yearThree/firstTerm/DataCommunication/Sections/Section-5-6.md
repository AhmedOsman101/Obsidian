---
title: Section 5~6
prev:
  text: "Section 4"
  link: "/College/yearThree/firstTerm/DataCommunication/Sections/Section-4"
next: false
---

# Data Communication - Sections 5~6: Signal Encoding and Modulation (Chapter 5 in depth)

<script setup>
import LineCodeViz from '@viz/LineCodeViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

**Where it sits:** Lectures 1–2 = the communication model, analog vs. digital, impairments, capacity. Lecture 3 = serial interfaces (SPI, UART, RS-232, RS-485). **This deck = the rules that turn bits into waveforms and analog sound into bits** (Stallings Chapter 5, in depth with extra worked examples).

| Part  | Topic                                                                            |
| ----- | -------------------------------------------------------------------------------- |
| **A** | Fundamentals: carrier, baseband, the four data/signal combinations               |
| **B** | Digital data -> digital signal: NRZ, RZ, Manchester, AMI, MLT-3, modulation rate |
| **C** | Digital data -> analog signal: ASK, FSK, PSK, QPSK, QAM, bandwidth               |
| **D** | Analog data -> digital signal: codec, sampling theorem, quantizing, PCM          |

**Learning objectives:** define data rate vs. modulation rate and why they differ; explain and _encode_ with NRZ, NRZ-I, Manchester, Differential Manchester, AMI, Pseudoternary, MLT-3; compute bit rate, modulation rate and bandwidth; compare schemes on bandwidth, synchronization, noise immunity; compute PCM rate and justify the sampling rate.

## Part A — Fundamentals

**Four terms that must stay separate:**

| Term             | Definition                                                                          |
| ---------------- | ----------------------------------------------------------------------------------- |
| **Data**         | entities that convey information: text, voice, image                                |
| **Signal**       | the electric/electromagnetic representation of data — what actually travels         |
| **Signaling**    | propagating the signal along the medium                                             |
| **Transmission** | the whole end-to-end process of communicating by propagating and processing signals |

- A microphone's varying voltage is the **signal**; the sound is the **data**.
- **Digital data need not use a digital signal** — modulation carries it on an analog carrier.

**Three problems every encoding rule must solve:**

1. **Bit boundaries** — a run of identical bits is one constant level; the receiver needs edges.
2. **Staying in step** — clocks drift, so some codes embed timing (self-clocking).
3. **Signal vs. noise** — distinguishable levels/transitions make errors easier to spot.

**Encoding vs. modulation (Stallings Fig. 5.1):**

|          | Encoding                  | Modulation                                   |
| -------- | ------------------------- | -------------------------------------------- |
| Output   | **digital** signal        | **analog** signal, on a **carrier** $f_c(t)$ |
| Devices  | encoder/decoder, codec    | modulator/demodulator (modem)                |
| Used in  | Part B and D              | Part C                                       |
| Examples | NRZ, Manchester, AMI, PCM | ASK, FSK, PSK, QAM                           |

_Rule of thumb: hear "carrier frequency" -> modulation._

**Four combinations and why each is used:**

| Choice                           | Why                                                           | Device    | Use                                                |
| -------------------------------- | ------------------------------------------------------------- | --------- | -------------------------------------------------- |
| **Digital data, digital signal** | simpler/cheaper than D->A modulation                          | DSU       | twisted pair, coax, fiber; LANs                    |
| **Analog data, digital signal**  | digital form allows modern digital transmission and switching | codec     | digitized voice/video (PCM)                        |
| **Digital data, analog signal**  | some media (optical fiber, unguided) only propagate analog    | modem     | voice-grade lines, radio, dial-up, Wi-Fi, cellular |
| **Analog data, analog signal**   | analog data is easy and cheap as baseband                     | modulator | voice lines, AM/FM radio — _not covered_           |

- **Analog transmission** carries only analog signals whatever the content, and fights attenuation with **amplifiers**.
- **Digital transmission** carries analog _or_ digital data and uses **repeaters**.

**Modulation rides data on a carrier** — a steady sine wave — by varying one of three **independent** parameters:

| Parameter     | Keying | Radio equivalent |
| ------------- | ------ | ---------------- |
| **Amplitude** | ASK    | AM               |
| **Frequency** | FSK    | FM               |
| **Phase**     | PSK    | PM               |

_Extra:_ an AM station at 1000 kHz sends a 1 MHz carrier whose amplitude follows a few-kHz voice signal; wavelength $\lambda = c/f = 3\times10^8 / 10^6 = 300$ m.

**The trade-off every encoding balances:** reliability (noise immunity, synchronization) against bandwidth/spectral efficiency — more robust codes usually cost more bandwidth for the same data rate.

## Part B — Digital data -> digital signal

### Level families

| Family       | Levels                                   | Examples                 |
| ------------ | ---------------------------------------- | ------------------------ |
| **Unipolar** | 0 and +V (one side of the axis)          | plain NRZ                |
| **Polar**    | +V and −V (opposite sides)               | NRZ-L, NRZ-I, Manchester |
| **Bipolar**  | +V, 0, −V (three levels incl. true zero) | AMI, Pseudoternary       |

_Here "bipolar" always means the three-level sense; count the levels and the answer is unambiguous._

**Rates:**

- **Data rate** $R$ = bits per second; **bit duration** $T_b = 1/R$.
- **Modulation rate** $D$ = signal elements per second (**baud**): $D = R / L$, where $L$ = bits per signal element.

| $R$                | $T_b = 1/R$ |
| ------------------ | ----------- |
| 64,000 bps (voice) | 15.625 µs   |
| 1 Mbps             | 1 µs        |
| 10 Mbps (Ethernet) | 100 ns      |
| 100 Mbps           | 10 ns       |

**What decides success:** higher data rate -> higher BER; higher SNR -> lower BER; more bandwidth -> higher possible rate; plus the encoding scheme itself.

**Five comparison criteria:** ① signal spectrum (few high-frequency components -> less bandwidth; **no DC** is desirable) ② clocking ③ error detection ④ noise immunity ⑤ cost & complexity.

### NRZ and NRZ-L

- **NRZ (unipolar):** 1 -> +V, 0 -> 0 V. **NRZ-L (polar):** 1 -> −V, 0 -> +V. _Conventions differ between books — check before decoding._
- The level is held for the whole bit; there is **no return to zero**.

### NRZ-I (differential NRZ)

- **1 -> change level, 0 -> no change** (start LOW). The bit is carried by the _transition_, not the absolute level, so it survives polarity inversion.
- Changes exactly once per **1** after the first bit — hence sensitive to long runs of 0s, not 1s.

> [!WARNING] The problem with NRZ: long runs and clock drift
> Ten 1s look like one long pulse: no edges to lock onto. Clock error of **1%** -> **100** identical bits before 1 bit of drift; **0.1%** -> 1000 bits; **100 ppm** -> 10,000 bits. At 1 Mbps that is 0.10 ms / 1.00 ms / 10.00 ms. _Half a bit of drift already misreads, so real limits are about half these._

### RZ (return-to-zero)

- **1 -> +V then 0 V; 0 -> −V then 0 V.** The mid-bit return gives a timing edge in **every** bit.
- **Cost:** greater bandwidth, three levels, more complexity — **not used today**.

### Biphase: Manchester and Differential Manchester

| Code                        | Rule                                                                                            | Self-clocking                               |
| --------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------- |
| **Manchester**              | 1 -> **low-to-high** at mid-bit; 0 -> **high-to-low** at mid-bit                                | mid-bit transition carries clock _and_ data |
| **Differential Manchester** | **mid-bit always transitions** (clock only); **start-of-bit transition = 0, no transition = 1** | always, and polarity-insensitive            |

- Manchester is used in **10 Mbps Ethernet**; Differential Manchester in **Token Ring** (4/16 Mbps).
- **Bandwidth:** minimum **2× NRZ**, since the level can change twice per bit.
- **Error detection:** a bit cell with **no mid-bit transition is impossible**, so the receiver flags it.
- _In Differential Manchester the bit is in the boundary, not the mid-bit._

**Transition-counting formula (Manchester):** transitions = **bits + adjacent equal pairs**. All-0s or all-1s gives the maximum **2.0/bit**; `0101…` gives the minimum **1.0/bit**. For `010011`: 6 mid-bit + 2 equal pairs (`0-0`, `1-1`) = **8**.

### Bipolar: AMI and Pseudoternary

- **AMI:** 0 -> 0 V; **1s alternate** +V / −V. **Pseudoternary:** the mirror image — 1 -> 0 V; **0s alternate**.
- **Bipolar violation:** two consecutive pulses of the same polarity = a transmission error. The receiver checks alternation for free -> **built-in error detection with no extra bits**. _Two errors of opposite sign can cancel and go undetected (like parity)._
- **Weakness:** long zero runs give no edges. **T1** uses AMI plus **B8ZS**, which inserts deliberate violations so zeros still carry timing.

### Multilevel binary

| Code        | Meaning                   | Data -> elements                  | Used in                     |
| ----------- | ------------------------- | --------------------------------- | --------------------------- |
| **2B1Q**    | 2 Binary, 1 Quaternary    | 2 bits -> 1 element with 4 levels | ISDN basic-rate access      |
| **8B6T**    | 8 Binary, 6 Ternary       | 8 bits -> 6 elements, 3 levels    | 100BASE-4T Ethernet         |
| **4D-PAM5** | 4-dimensional 5-level PAM | 4 wires at once, 5 levels each    | 1000BASE-T Gigabit Ethernet |

- With 2B1Q, $L = \log_2 4 = 2$ bits per element: a **160 kbps** ISDN line runs at **80 kbaud** — half the modulation rate of NRZ.
- _Example mapping sampled in the deck:_ 10 = +3, 11 = +1, 01 = −1, 00 = −3.

### MLT-3

- **0 -> hold the level; 1 -> next step in the cycle 0 -> + -> 0 -> − -> 0.**
- A full cycle takes **four 1s**, so the maximum signal frequency is only **¼ of the bit rate** — cheap copper cable (100BASE-TX uses **4B5B + MLT-3**, 125 Mbaud for 100 Mbps).
- _Cost:_ long runs of 0 hold the level indefinitely, so real systems scramble the data first (4B5B).

### Worked 16-bit block: `1011 0011 0100 1110`

| Code                    | Transitions                     | Per bit | Modulation rate at 1 Mbps |
| ----------------------- | ------------------------------- | ------- | ------------------------- |
| **NRZ-L**               | 9                               | 0.563   | 562,500 baud              |
| **NRZ-I**               | 8                               | 0.500   | 500,000 baud              |
| **Bipolar AMI**         | 13                              | 0.813   | 812,500 baud              |
| **Manchester**          | 22 (16 mid-bit + 6 equal pairs) | 1.375   | 1,375,000 baud            |
| Differential Manchester | 23                              | 1.438   | 1,437,500 baud            |
| Pseudoternary           | 11                              | 0.688   | 687,500 baud              |
| MLT-3                   | 8                               | 0.500   | 500,000 baud              |

**Read-out:** at the _same_ 1 Mbps, Manchester needs **1.375 Mbaud** (2.75× NRZ-I's 0.5 Mbaud) — a higher modulation rate for the same data rate needs more bandwidth, which is exactly why Manchester costs 2× NRZ.

<LineCodeViz />

**Modulation-rate ranges (Stallings Table 5.3, one element per bit):**

| Code                                | Min transitions/bit | Max transitions/bit |
| ----------------------------------- | ------------------- | ------------------- |
| NRZ-L, NRZ-I                        | 0                   | 1.0 (`1010…`)       |
| Bipolar AMI, Pseudoternary          | 0                   | 1.0                 |
| Manchester, Differential Manchester | 1.0                 | 2.0                 |

Maximum rate for Manchester is $D_{max} = 2/T_b$: at 1 Mbps -> **2 Mbaud**; at 10 Mbps -> **20 Mbaud**.

**Line codes in real networks:**

| Technology        | Code                    | Rate                      | Why                                    |
| ----------------- | ----------------------- | ------------------------- | -------------------------------------- |
| 10BASE-T Ethernet | Manchester              | 10 Mbps (≤ 20 Mbaud)      | self-clocking, simple                  |
| Token Ring        | Differential Manchester | 4 / 16 Mbps               | self-clocking, polarity-insensitive    |
| T1                | Bipolar AMI (+ B8ZS)    | 1.544 Mbps                | no DC, violation-based error detection |
| 100BASE-TX        | 4B5B + MLT-3            | 100 Mbps (125 Mbaud)      | low maximum frequency on copper        |
| USB 1.x/2.0       | NRZI + bit stuffing     | 1.5 / 12 / 480 Mbps       | simple; stuffing forces transitions    |
| ISDN basic rate   | 2B1Q                    | 160 kbps (80 kbaud)       | 2 bits per element halves the baud     |
| 1000BASE-T        | 4D-PAM5                 | 1000 Mbps (4 × 125 Mbaud) | more bits per element, all 4 pairs     |

**Fixing clocking without Manchester:** a separate clock line (SPI) costs a wire; **bit stuffing** (USB: a transition after six 1s) costs slight overhead; **scrambling / 4B5B** remaps data so long runs cannot occur, at the cost of circuitry.

**Retrieve-and-re-encode drill, `10011001`:** NRZ-L 4 transitions, Manchester 11, RZ 15 level changes (a return to 0 in every bit). _Re-derive from the rule, never from the shape._

## Part C — Digital data -> analog signal

Terms: **modulation** (digital -> analog), **demodulation** (analog -> digital), **carrier** (constant-frequency wave that is modulated). Worked examples use `0 1 1 0 0`.

### ASK, FSK, PSK

| Scheme   | Rule                                                                | Noise                           | Bandwidth                             | Speed on voice lines     |
| -------- | ------------------------------------------------------------------- | ------------------------------- | ------------------------------------- | ------------------------ |
| **ASK**  | 1 -> full-amplitude carrier, 0 -> low/near-zero; **same frequency** | **low** — amplitude is the data | **lowest**                            | ~1200 bps                |
| **BFSK** | 1 -> higher frequency, 0 -> lower, amplitude constant               | higher than ASK                 | **higher** (two frequencies must fit) | ~1200 bps                |
| **BPSK** | 0 -> phase 0°, 1 -> phase 180°                                      | higher than ASK                 | lower than BFSK                       | higher with PSK variants |

- **ASK is the most fragile** because telephone-line gain variation distorts exactly what carries the data. _Optical note:_ on–off keying of a laser is ASK with one amplitude = 0.
- **FSK** leaves amplitude untouched; **BPSK** leaves amplitude and frequency untouched.
- **DPSK** encodes the bit in a **change of phase relative to the previous bit** (no absolute reference needed): the same bits produce different absolute phases but identical differences.

### Multilevel PSK and QAM

- **QPSK:** four phases (45°, 135°, 225°, 315°) -> 4 phases = $L = \log_2 4 = 2$ bits per element -> baud rate is **half** the bit rate (9600 bps -> **4800 baud**). _Phase is the only parameter QPSK varies._
- **QAM: varies amplitude AND phase** — two independent dimensions, so more usable points fit for the same noise margin.
- **16-QAM:** 16 points = 4 bits per element; the lecture's 9600 bps modem -> 9600/4 = **2400 baud**.
- **Cost:** more points -> smaller gaps -> more errors at the same noise. Modern Wi-Fi (802.11ax) reaches 1024-QAM only on very clean signals.

### Bits per element, baud rate and bandwidth

$L = \log_2 M$, $D = R/L$, ask/PSK bandwidth $B_T = (1+r)R/L$:

| Scheme     | $M$ | $L$ | Baud rate at 9600 bps | $B_T$ (r = 0.5) |
| ---------- | --- | --- | --------------------- | --------------- |
| ASK / BPSK | 2   | 1   | 9,600                 | 14,400 Hz       |
| QPSK       | 4   | 2   | 4,800                 | 7,200 Hz        |
| 8-PSK      | 8   | 3   | 3,200                 | 4,800 Hz        |
| 16-QAM     | 16  | 4   | 2,400                 | 3,600 Hz        |
| 64-QAM     | 64  | 6   | 1,600                 | 2,400 Hz        |
| 256-QAM    | 256 | 8   | 1,200                 | 1,800 Hz        |

**Bandwidth formulas** ($R$ bit rate, $r$ filter roll-off $0<r<1$, $L=\log_2 M$):

| Scheme         | $B_T$                           | Behaviour                                        |
| -------------- | ------------------------------- | ------------------------------------------------ |
| **ASK**        | $ (1+r)R $                      | proportional to the bit rate                     |
| **MPSK / QAM** | $ \dfrac{1+r}{\log_2 M} R $     | more bits per element -> **less** bandwidth      |
| **MFSK**       | $ \dfrac{(1+r) M}{\log_2 M} R $ | more frequencies -> bandwidth **grows** with $M$ |

**Worked example (R = 9600 bps, r = 0.5):** ASK $B_T = 1.5 \times 9600 = 14{,}400$ Hz; QPSK $= (1.5/2)\times 9600 = 7{,}200$ Hz (**exactly half**); 8-PSK = 4,800 Hz; 4-FSK $= (1.5 \times 4/2)\times 9600 = 28{,}800$ Hz.

**Telephone modems** (same 3.1 kHz voice channel):

| Standard | Bit rate         | Baud rate   | Bits/baud |
| -------- | ---------------- | ----------- | --------- |
| V.32     | 9,600 bps        | 2,400       | 4 (QAM)   |
| V.32bis  | 14,400 bps       | 2,400       | 6         |
| V.34     | up to 33,600 bps | up to 3,429 | ≈ 9.8     |

## Part D — Analog data -> digital signal

A **codec** (coder/decoder) sits at each end of the digital line; repeaters regenerate instead of amplifying, so there is no cumulative noise.

**Why digitize:** repeaters instead of amplifiers, no cumulative noise, digital transmission and switching can be used, error checking, easy noise filtering, many services on one line, compression.

**PCM in three steps:** ① **sample** at more than twice $f_{max}$ -> ② **quantize** each sample to one of $2^n$ levels -> ③ **encode** each level as an $n$-bit code.

### Sampling theorem and aliasing

$$f_s > 2 f_{max}$$

| $f_{max}$ | Min $f_s$ | Comment                                       |
| --------- | --------- | --------------------------------------------- |
| 3,000 Hz  | 6,000/s   | lecture's sensor example                      |
| 4,000 Hz  | 8,000/s   | telephone voice                               |
| 15,000 Hz | 30,000/s  | FM-radio music channel                        |
| 20,000 Hz | 40,000/s  | full audio band (CD uses 44.1 kHz for margin) |

**Aliasing at $f_s = 8$ kHz:** 1,000 / 3,000 / 3,900 Hz pass through intact; **4,100 Hz appears as 3,900 Hz**, 5,000 Hz as 3,000 Hz, 7,000 Hz as 1,000 Hz. _Telephone systems filter everything above 4 kHz before sampling — 8000 samples/s is already the bare Nyquist minimum._

### Quantizing and PCM rate

- With **$n$ bits -> $2^n$ levels**: 3 bits -> 8, 8 bits -> 256, 12 bits -> 4,096, 16 bits -> 65,536.
- **Quantizing error** is the gap between the real sample and the reconstructed level; _each extra bit halves the step and buys ≈ 6 dB of signal-to-quantizing-noise ratio (≈ 50 dB at 8 bits, 98 dB at 16)._
- **PCM bit rate:** $R = f_s \times n_b$.

| Source           | $f_{max}$ | $f_s$    | bits/sample | PCM bit rate  |
| ---------------- | --------- | -------- | ----------- | ------------- |
| Telephone voice  | 4,000 Hz  | 8,000/s  | 8           | **64 kbps**   |
| FM music channel | 15,000 Hz | 30,000/s | 12          | 360 kbps      |
| Television       | 4.6 MHz   | 9.2 M/s  | 10          | 92 Mbps       |
| CD audio, stereo | 20,000 Hz | 44,100/s | 16          | 1,411,200 bps |

_T1 check:_ 24 × 64 kbps = 1.536 Mbps + 8 kbps framing = **1.544 Mbps**.

**Modem vs. codec:**

|          | Modem                                   | Codec                                       |
| -------- | --------------------------------------- | ------------------------------------------- |
| Name     | MOdulator–DEModulator                   | COder–DECoder                               |
| Converts | digital data <-> analog signal (Part C) | analog signal <-> digital data (Part D)     |
| Example  | dial-up PC on a phone line              | digital telephone exchange; phone/MP3 codec |

_The same bits can ride a digital line code (Part B) or a modulated carrier (Part C)._

## Formula sheet

| Quantity             | Formula                            |
| -------------------- | ---------------------------------- |
| Bit duration         | $T_b = 1/R$                        |
| Modulation rate      | $D = R/L$, $L = \log_2 M$          |
| Manchester maximum   | $D_{max} = 2/T_b$                  |
| ASK bandwidth        | $B_T = (1+r)R$                     |
| MPSK / QAM bandwidth | $B_T = \dfrac{1+r}{\log_2 M} R$    |
| MFSK bandwidth       | $B_T = \dfrac{(1+r)M}{\log_2 M} R$ |
| Sampling theorem     | $f_s > 2 f_{max}$                  |
| Quantization levels  | $2^n$ for $n$ bits                 |
| PCM bit rate         | $R = f_s \times n_b$               |

> [!WARNING] Numbers the deck re-checked — the lecture slides are off by a few
> Manchester for `010011`: the slide says 6 transitions ("no extra boundary edges"), the recount gives **8** (0-0 and 1-1 add 2 boundary edges). Practice `10011001`: slides say NRZ-L 5, Manchester 8; the recount gives **NRZ-L 4, Manchester 11**. Cumulative quiz `01001110`: slides say 5 and 5; the recount gives **4 and 4**. NRZ-L polarity is stated both ways ("negative = 1" and "1 = high") — counts do not depend on it. The **16-bit block figures (9, 8, 13, 22) are correct**; use the formula _transitions = bits + equal pairs_ and you will always match.

<RecallQuiz :questions="[
  { q: 'Which code carries the bit in a transition at the START of the bit cell, with a mandatory mid-bit transition for clocking?', options: ['Manchester', 'Differential Manchester', 'NRZ-I'], answer: 1, why: 'Differential Manchester always transitions mid-bit for clock; a boundary transition means 0 and no boundary transition means 1.' },
  { q: 'A 2B1Q line carries 160 kbps. What is the baud rate?', options: ['160,000 baud', '80,000 baud', '40,000 baud'], answer: 1, why: 'L = log2 4 = 2 bits per element, so D = R/L = 160,000/2 = 80,000 baud.' },
  { q: 'R = 2.4 Mbps, 8-PSK, r = 0.25. Required bandwidth?', options: ['1 MHz', '3 MHz', '600 kHz'], answer: 0, why: 'BT = ((1+0.25)/log2 8) x 2.4e6 = (1.25/3) x 2.4e6 = 1 MHz.' },
  { q: 'Which scheme leaves BOTH amplitude and frequency untouched?', options: ['BFSK', 'BPSK', 'ASK'], answer: 1, why: 'BPSK varies only phase; BFSK varies frequency and ASK varies amplitude.' },
  { q: 'Why do telephone systems filter above 4 kHz before sampling at 8000 samples/s?', options: ['To cut the bit rate in half', 'To prevent components above Nyquist aliasing into the band', 'To reduce quantizing noise'], answer: 1, why: 'fs = 8000/s only supports fmax = 4000 Hz; any higher component folds back as an alias.' }
]" />

_20 min read (source: 49 min)_
