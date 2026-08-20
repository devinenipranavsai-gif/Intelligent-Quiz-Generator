export interface SampleMaterial {
  id: string;
  title: string;
  category: string;
  description: string;
  content: string;
  suggestedQuestions: number;
  difficulty: "Easy" | "Medium" | "Hard";
}

export const SAMPLE_MATERIALS: SampleMaterial[] = [
  {
    id: "computer-arch",
    title: "Computer Architecture & Memory Hierarchy",
    category: "Computer Science",
    description: "Core concepts of CPU vs GPU, Cache (L1/L2/L3), Registers, RAM, and von Neumann architecture.",
    suggestedQuestions: 5,
    difficulty: "Medium",
    content: `Computer Architecture: CPU, Memory Hierarchy, and Execution Pipelines

The central processing unit (CPU) is the electronic circuitry that executes instructions comprising a computer program. The CPU performs basic arithmetic, logic, controlling, and input/output (I/O) operations specified by the instructions. The primary components of a modern CPU include the Arithmetic Logic Unit (ALU), which performs arithmetic and bitwise logic operations; Processor Registers, which supply operands to the ALU and store the results of ALU operations; and a Control Unit (CU), which orchestrates the fetching, decoding, and execution of instructions.

In contrast to CPUs, which are optimized for low-latency execution of single-threaded sequential code with large caches and sophisticated branch prediction, Graphics Processing Units (GPUs) are massively parallel processors designed for high-throughput arithmetic over thousands of simultaneous threads. While CPUs have a small number of complex cores, GPUs feature thousands of simpler cores engineered for matrix operations and SIMD (Single Instruction, Multiple Data) workloads.

Memory Hierarchy and Cache Organization:
Modern computing systems rely on a hierarchical memory structure to bridge the performance gap between fast processors and slower primary storage:
1. Registers: Located directly within the CPU core, offering sub-nanosecond access latency with the lowest capacity (typically a few kilobytes).
2. L1 Cache: Split into L1 Instruction and L1 Data caches per core, providing 1-4 cycle latency.
3. L2 Cache: Larger dedicated cache per core, typically 512KB to 1MB, offering 10-15 cycle latency.
4. L3 Cache (LLC - Last Level Cache): Shared among all processor cores on the die, ranging from 16MB to 128MB+, with 30-50 cycle latency.
5. Main Memory (DRAM): High-capacity volatile storage accessible via the memory controller with latencies around 50-100 nanoseconds.
6. Secondary Storage (NVMe SSDs / HDDs): Non-volatile block storage operating at microsecond to millisecond latency scales.

The Von Neumann Architecture is characterized by storing both program instructions and data in the same read-write memory space, sharing a common physical bus. This design leads to the 'Von Neumann Bottleneck', where throughput is constrained because the CPU cannot simultaneously read an instruction and read or write data. In contrast, the Harvard Architecture uses separate physical buses and memory modules for instructions and data, allowing concurrent instruction fetch and data operand retrieval.`,
  },
  {
    id: "cloud-distributed",
    title: "Distributed Systems & CAP Theorem",
    category: "Software Engineering",
    description: "Consistency, Availability, Partition Tolerance, consensus protocols (Raft/Paxos), and ACID vs BASE.",
    suggestedQuestions: 5,
    difficulty: "Hard",
    content: `Distributed Systems Architecture, CAP Theorem, and Consensus Protocols

A distributed system is a collection of autonomous computing entities that communicate over a network and coordinate their actions by passing messages to achieve a unified objective. Distributed systems introduce fundamental challenges regarding partial failures, concurrency, network partitions, and data consistency.

The CAP Theorem (Brewer's Theorem):
Formulated by Eric Brewer and later proved by Seth Gilbert and Nancy Lynch, the CAP theorem states that any distributed data store can simultaneously provide at most two of the following three guarantees in the presence of a network partition:
1. Consistency (Linearizability): Every read receives the most recent write or an error. All nodes see the exact same data at the same logical time.
2. Availability: Every non-failing node returns a non-error response for every request, without guarantee that it contains the most recent write.
3. Partition Tolerance: The system continues to operate despite an arbitrary number of messages being dropped or delayed by the network between nodes.

Because network partitions (P) are an inevitable physical reality of distributed infrastructure (due to fiber cuts, switch failures, or high packet drops), distributed systems must trade off between Consistency (CP) and Availability (AP) during partitions.
- CP Systems (e.g., Google Spanner, Apache HBase, ZooKeeper): Prioritize absolute consistency by rejecting writes or blocking reads on isolated partitions until network convergence is restored.
- AP Systems (e.g., Amazon DynamoDB in eventual consistency mode, Apache Cassandra, Couchbase): Prioritize high availability by accepting writes on all partitions, resolving conflicting state updates later through techniques like Vector Clocks, CRDTs (Conflict-free Replicated Data Types), or Last-Write-Wins (LWW).

Consensus Algorithms:
Distributed state machine replication requires consensus among nodes. The Raft consensus algorithm decomposes consensus into three independent subproblems: Leader Election, Log Replication, and Safety. Raft maintains a strong leader that accepts client requests, appends log entries, and replicates them to a quorum (majority: (N/2) + 1) of follower nodes before committing and applying them to the state machine.`,
  },
  {
    id: "cellular-biology",
    title: "Cellular Respiration & Bioenergetics",
    category: "Biological Sciences",
    description: "Glycolysis, Krebs Cycle, Electron Transport Chain, ATP synthesis, and aerobic vs anaerobic metabolism.",
    suggestedQuestions: 5,
    difficulty: "Easy",
    content: `Cellular Respiration and ATP Synthesis in Eukaryotes

Cellular respiration is the metabolic pathway through which biological cells convert biochemical energy from nutrients (primarily glucose) into adenosine triphosphate (ATP), releasing carbon dioxide and water as metabolic waste products. The complete aerobic catabolism of one glucose molecule (C6H12O6) yields approximately 30 to 32 ATP molecules through four sequential metabolic stages:

1. Glycolysis:
Occurs in the cytosol (cytoplasm) of the cell. It is an anaerobic process (requiring no oxygen). Glucose (a 6-carbon sugar) is converted through a series of ten enzymatic steps into two molecules of pyruvate (a 3-carbon compound). Glycolysis produces a net yield of 2 ATP (via substrate-level phosphorylation) and 2 NADH molecules per glucose molecule.

2. Pyruvate Decarboxylation (Link Reaction):
Pyruvate is actively transported from the cytoplasm into the mitochondrial matrix. The pyruvate dehydrogenase complex removes a carboxyl group (releasing CO2) and attaches the remaining acetyl group to Coenzyme A, forming Acetyl-CoA while reducing NAD+ to NADH.

3. The Citric Acid Cycle (Krebs Cycle):
Occurs inside the mitochondrial matrix. Acetyl-CoA combines with oxaloacetate (4-carbon) to form citrate (6-carbon). Through a cyclical series of redox reactions, citrate is oxidized back into oxaloacetate. Per turn (two turns per glucose), the Krebs cycle generates 2 CO2, 3 NADH, 1 FADH2, and 1 GTP/ATP.

4. Oxidative Phosphorylation and the Electron Transport Chain (ETC):
Located on the inner mitochondrial cristae membrane. High-energy electrons donated by NADH and FADH2 are transferred through a series of multi-protein complexes (Complexes I, II, III, and IV). As electrons move down the electrochemical gradient, protons (H+) are pumped from the mitochondrial matrix into the intermembrane space, generating a steep proton-motive force. Oxygen serves as the terminal electron acceptor, combining with protons to form water (H2O). Finally, ATP Synthase utilizes the chemiosmotic flow of protons back into the matrix to synthesize ATP from ADP and inorganic phosphate.`,
  },
];
