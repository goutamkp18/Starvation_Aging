
# OS Starvation and Aging Simulator

## 📌 Overview
The **OS Starvation and Aging Simulator** is a mini project that demonstrates the concepts of **process starvation** and **aging** in **Operating Systems scheduling algorithms**.  
It shows how low-priority processes may suffer starvation and how **aging technique** helps prevent it by gradually increasing their priority.

This project is useful for:
- OS lab experiments
- Understanding CPU scheduling
- Viva and internal assessments

---

## 🎯 Objectives
- To simulate **process starvation** in priority scheduling
- To demonstrate **aging** as a solution to starvation
- To visualize priority changes over time
- To compare scheduling behavior **with and without aging**

---

## 🧠 Key Concepts
### 🔴 Starvation
Starvation occurs when a process waits indefinitely because higher-priority processes continuously get CPU time.

### 🟢 Aging
Aging is a technique where the priority of waiting processes is **gradually increased** so that they eventually get CPU time.

---

## ⚙️ Features
- Priority-based CPU scheduling simulation
- Starvation scenario demonstration
- Aging mechanism implementation
- Clear output showing:
  - Process execution order
  - Priority changes
  - Waiting time
- Simple and easy-to-understand logic

---

## 🛠️ Technologies Used
- Programming Language: Java script
- Operating System concepts
- Console-based simulation

---

## 📥 Input Details
- Number of processes
- Burst time of each process
- Initial priority of each process
- Aging factor (priority increment)

---

## 📤 Output Details
- Execution order of processes
- Waiting time and turnaround time
- Priority changes due to aging
- Comparison between:
  - Scheduling **without aging**
  - Scheduling **with aging**

---

## 🧪 Example Scenario
- High-priority processes keep arriving
- Low-priority process waits indefinitely → **Starvation**
- Aging increases priority of waiting process
- Process finally gets CPU time → **Starvation resolved**

---

## 📚 Learning Outcomes
- Understand real-world scheduling issues
- Learn why aging is important in OS
- Strengthen concepts of CPU scheduling
- Improve problem-solving skills in OS

---

## 🚀 How to Run
1. Clone the repository:
   ```bash
   git clone https://github.com/goutamkp18/Starvation_Aging.git
