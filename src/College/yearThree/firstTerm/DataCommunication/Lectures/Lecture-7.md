---
title: Lecture 7
prev:
  text: "Lecture 6"
  link: "/College/yearThree/firstTerm/DataCommunication/Lectures/Lecture-6"
next: false
---

# Data Communication - Lecture 7: Multiplexing, Switching and Routing

<script setup>
import MultiplexViz from '@viz/MultiplexViz.vue'
import RouteCostViz from '@viz/RouteCostViz.vue'
import RecallQuiz from '@viz/RecallQuiz.vue'
</script>

## Multiplexing

**Multiplexing** = several data sources sharing one link, each with its **own channel**. Line sharing cuts cost; it is standard on long-haul, high-capacity links.

| Term        | Meaning                                                                               |
| ----------- | ------------------------------------------------------------------------------------- |
| **MUX**     | sending-end device that combines several inputs onto the one shared link              |
| **DEMUX**   | receiving-end device that splits the link back into the original signals              |
| **Channel** | the logical path assigned to one signal (a frequency band in FDM, a time slot in TDM) |

### Frequency Division Multiplexing (FDM)

- Requires **analog** signaling and transmission; each input is **modulated onto its own frequency band**.
- **Bandwidth = sum of the input bands + guard bands.**
- **Guard band:** unused slice of spectrum between channels so neighbors do not overlap.

**Worked example:** 3 voice channels × 4 kHz, 0.35 kHz guard band between adjacent channels -> 12 kHz + (2 × 0.35) = **12.7 kHz**.

Channels land at 0–4, 4.35–8.35, 8.7–12.7 kHz.

**ADSL (Asymmetric Digital Subscriber Line)** — FDM over a 1 MHz phone line:

- lowest **25 kHz** reserved for voice;
- two data bands (small upstream, large downstream), separated either by **echo cancellation** or by FDM;
- **discrete multitone**: FDM _inside_ each band splits the bit stream into multiple parallel bit streams;
- range up to **5.5 km**.

### Synchronous TDM

- **Digital** transmission; signals **take turns**; slices of data are grouped into **frames**.
- **Time slot:** fixed, short interval reserved for one input's turn.
- **Frame:** one complete round in which every input gets exactly one slot.
- The medium's data rate must **exceed the sum of the input rates**, because every slot is reserved even when a source has nothing to send.

<MultiplexViz />

| Aspect          | FDM                                           | Synchronous TDM                     |
| --------------- | --------------------------------------------- | ----------------------------------- |
| Domain shared   | **frequency** (each signal gets a band)       | **time** (each signal gets a slot)  |
| Signal type     | analog signaling                              | digital signaling                   |
| Overhead        | guard bands                                   | framing bits / empty slots          |
| Classic example | radio & TV broadcast, analog telephone trunks | digital telephone system (T-1 / E1) |

> [!NOTE] The one-sentence distinction
> FDM gives every signal **all the time, part of the frequency**; TDM gives every signal **all the frequency, part of the time**.

**Statistical TDM** assigns slots dynamically, only to sources that need them (used by cable modems).

### Synchronous TDM and the PSTN

US/Canada/Japan use **DS-1 (T-1)**, DS-3 (T-3), …; Europe uses **E1**, E3, …

**DS-1 = 1.544 Mbps.** PCM digitizes voice at 8000 samples/s × 8 bits = **64 kbps per channel**:

- 24 channels × 8 bits + 1 framing bit = **193 bits per frame**
- 193 × 8000 frames/s = **1 544 000 bps = 1.544 Mbps**

**Cable modem spectrum** — two dedicated data channels, one per direction, each shared by subscribers via statistical TDM:

| Range       | Use                               |
| ----------- | --------------------------------- |
| 5–40 MHz    | user-to-network data (upstream)   |
| 50–550 MHz  | television delivery (downstream)  |
| 550–750 MHz | network-to-user data (downstream) |

## Switching

**Switching** = moving data through a network of interconnected nodes when source and destination are not directly linked. A **switching node** only forwards data from an incoming link to the correct outgoing link; it does not care about content. The two technologies differ **only in how a node moves data from one link to the next**.

### Circuit switching

- A **dedicated communications path** is established through one or more intermediate nodes before any data flows; it is the dominant technology for voice (**PSTN**).
- **Inefficient:** 100% dedication even at 0% utilization.

Three stages: **① circuit establishment -> ② data transfer -> ③ circuit disconnect** (resources released).

**PSTN components:** subscribers, **local loop** (subscriber -> network), **exchanges** (switching centers; end office attaches to subscribers), **trunks** (branches between exchanges, using FDM or synchronous TDM).

A **circuit-switching node / digital switch** provides a transparent path between any pair of attached devices — it looks like a direct connection, and is typically **full-duplex**.

### Packet switching

- Designed for **data** (circuit switching was designed for voice). A long message is broken into **packets**, each carrying user data plus **control information (header) with routing/addressing**.
- **Store-and-forward:** every node receives a whole packet, **buffers** it, then forwards it — it never passes on a partial packet.

| Advantages                                        | Disadvantages                                         |
| ------------------------------------------------- | ----------------------------------------------------- |
| line shared by many -> better **line efficiency** | **transmission delay** in node buffers and processing |
| data rates adjusted per device                    | variable delay -> **jitter**                          |
| **prioritization** of high-priority packets       | overhead for address and network-status info          |

**Two techniques:**

- **Datagram** — every packet is treated **independently**, may take a different route; no setup, but packets can arrive **out of order**.
- **Virtual circuit** — a preplanned route is established **before** any packet is sent; every packet follows it, so packets arrive **in order**, at the price of a setup phase.

**Circuit vs. datagram vs. virtual circuit:**

| Aspect                | Circuit switching                               | Datagram                                    | Virtual circuit                                     |
| --------------------- | ----------------------------------------------- | ------------------------------------------- | --------------------------------------------------- |
| Path                  | dedicated, end to end                           | no dedicated path, chosen per packet        | no dedicated path, fixed for the whole conversation |
| Transmission          | continuous                                      | packets                                     | packets                                             |
| Stored?               | no                                              | packets may be stored until delivered       | packets stored until delivered                      |
| Call setup delay      | yes; then negligible transmission delay         | none; packet transmission delay only        | yes; plus packet transmission delay                 |
| Busy destination      | busy signal                                     | sender may be notified packet not delivered | sender notified of connection denial                |
| Overload              | may block call setup; no delay once established | increases packet delay                      | may block call setup; increases packet delay        |
| Nodes                 | electromechanical or computerized               | small                                       | small                                               |
| Loss protection       | user responsible                                | network responsible for individual packets  | network responsible for packet sequences            |
| Speed/code conversion | usually none                                    | provided                                    | provided                                            |
| Bandwidth             | fixed                                           | dynamic                                     | dynamic                                             |
| Overhead              | none after the call is set up                   | bits in every packet                        | bits in every packet                                |

**Worked example:** two offices exchanging short bursts with minutes of idle in between -> **packet switching**, because circuit switching would reserve (waste) the path through every idle period while packet switching only consumes capacity during a burst.

## Routing techniques

**Routing** = moving packets from source to destination, performed by a **router**. Vocabulary: **hop** (one link between adjacent nodes), **next hop**, **routing table** (destination -> next hop), **link cost** (a number expressing how "expensive" a link is, e.g. delay or inverse of rate).

**Routing function requirements:** correctness, simplicity, robustness, stability (do not overload other areas to fix a failure), fairness, optimality, efficiency.

### Performance criteria

- **Minimum-hop routing:** fewest nodes crossed — the simplest criterion.
- **Least-cost routing:** lowest total of link costs — more flexible, therefore **more common**.

**Worked example (Fig. 12.1):** routes N1->N6 are N1-N3-N6 (2 hops, cost 5 + 5 = **10**) and N1-N4-N5-N6 (3 hops, cost 1 + 1 + 2 = **4**).

<RouteCostViz />

> [!WARNING] Fewer hops != cheaper
> The minimum-hop path can have the **higher** total cost. Least-cost routing totals the costs along the path; hop count is only a coarse special case (every link cost 1).

### Fixed routing

- One **permanent route** per source-destination pair, computed by a **least-cost algorithm**, based on expected traffic/capacity.
- Changes only when the **topology** changes.
- **Advantage:** simplicity (no updates). **Disadvantage:** no flexibility — ignores failures and congestion; alternative routes can be pre-stored.

**Reading a routing table:** Node 1's directory is 2->2, 3->4, 4->4, 5->4, 6->4. To find the route to 6, follow next hops: N1 -> 4, N4 -> 6 (via 5), N5 -> 6, giving **1-4-5-6** — the least-cost path, stored in advance so nodes do not recompute per packet.

### Adaptive routing

- Used by **almost all packet-switching networks**; decisions change as failures or congestion occur.
- **Disadvantages:** more complex decisions; a **tradeoff** between the quality of network information and the overhead of exchanging it; reacting **too quickly -> oscillation**, **too slowly -> stale information**.
- **Advantages:** better user-view performance, and a tool for **congestion control** (balancing load, delaying severe congestion); benefits depend on the validity of the design and the load pattern.
- On a link failure (A->B down), nodes exchange updates and traffic reroutes via A->C->D with no manual reconfiguration.

**Classes** (by information source):

| Class                | Information used                                                                      |
| -------------------- | ------------------------------------------------------------------------------------- |
| **Local (isolated)** | route to the shortest outgoing queue, optionally biased per destination — rarely used |
| **Adjacent nodes**   | delay and outage data from neighbors; distributed or centralized                      |
| **All nodes**        | like adjacent but over all nodes; usually centralized                                 |

| Aspect              | Fixed                        | Adaptive                                    |
| ------------------- | ---------------------------- | ------------------------------------------- |
| Route selection     | one permanent route per pair | can change with conditions                  |
| Reaction to changes | none                         | reacts to failure and congestion            |
| Flexibility         | low                          | high                                        |
| Advantage           | simple, no update overhead   | better performance, aids congestion control |
| Disadvantage        | lacks flexibility            | complex decisions, update overhead          |

> [!NOTE] Problem 12.9 — several least-cost paths?
> Tie-break on factors such as hop count, delay, capacity/bandwidth, congestion level, and reliability; pick the cheaper or shorter among the ties, and store alternatives.

**Update timing:** fixed routing never updates its information; adaptive routing updates **regularly**, and those updates themselves consume network resources.

## The 5 differences examiners ask for

1. **FDM vs. TDM** — FDM splits the frequency band; TDM splits time into slots.
2. **Circuit vs. packet switching** — circuit reserves a dedicated path for the session; packet switching shares the link and sends independent packets.
3. **Datagram vs. virtual circuit** — datagram packets may each take a different path; virtual-circuit packets all follow one preplanned path.
4. **Minimum-hop vs. least-cost** — hop count counts links; least-cost adds up the link costs.
5. **Fixed vs. adaptive** — fixed routes never change; adaptive routes respond to network conditions.

<RecallQuiz :questions="[
  { q: 'Three 4 kHz channels with a 0.35 kHz guard band between neighbors need how much bandwidth?', options: ['12 kHz', '12.7 kHz', '13.05 kHz'], answer: 1, why: '12 kHz of channels plus 2 guard bands x 0.35 kHz = 12.7 kHz (no guard band at the edges).' },
  { q: 'How is the DS-1 rate of 1.544 Mbps built up?', options: ['193 bits/frame x 8000 frames/s', '24 channels x 64 kbps', '193 bits/frame x 8000 slots/s'], answer: 0, why: '(24 x 8) + 1 framing bit = 193 bits per frame, times 8000 frames/s = 1 544 000 bps.' },
  { q: 'In synchronous TDM a source has nothing to send in its turn. Its slot is…', options: ['reassigned to another source', 'still transmitted, empty', 'dropped, shortening the frame'], answer: 1, why: 'Slots are fixed and pre-assigned; the empty slot still goes out, which is why the link rate must exceed the sum of input rates.' },
  { q: 'Which technique needs no setup but may deliver packets out of order?', options: ['Virtual circuit', 'Datagram', 'Circuit switching'], answer: 1, why: 'Each datagram is routed independently, so order is not guaranteed; virtual circuits set up a route and keep order.' },
  { q: 'A packet-switched network link fails. Which routing strategy reroutes traffic without manual reconfiguration?', options: ['Fixed routing', 'Adaptive routing', 'Minimum-hop routing'], answer: 1, why: 'Adaptive routing updates routes from network information; fixed routing is recomputed only when topology changes.' }
]" />

_14 min read (source: 30 min)_
