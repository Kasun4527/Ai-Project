# LeXora-AI
Your Personal Legal Care Companion...

---

## 📌 Overview

AI Business Legal Intelligence System is a Multi-Agent Retrieval-Augmented Generation (RAG) platform designed to assist entrepreneurs, startups, and small businesses in navigating legal and regulatory requirements.

The system leverages:

- 🤖 Multi-Agent AI (CrewAI)
- 🧠 DeepSeek LLM
- 📚 Retrieval-Augmented Generation (RAG)
- 🔎 Pinecone Vector Database
- 📄 Legal Document Analysis
- ⚖️ Business Compliance Intelligence

The platform provides business-focused legal guidance by retrieving information from Sri Lankan legal documents, company regulations, business registration guidelines, labor laws, and contract templates.

---

# 🎯 Project Objectives

The primary objective of this project is to develop an intelligent legal-business assistant capable of:

- Analyzing company policies for compliance issues
- Generating and reviewing legal contracts
- Assisting with company registration processes
- Evaluating startup ideas against legal requirements
- Generating Articles of Association (AoA)
- Providing explainable legal recommendations using retrieved evidence

---

# 🏗️ System Architecture

```text
User
 │
 ▼
Streamlit Web Interface
 │
 ▼
Intent Classification Agent
 │
 ▼
CrewAI Orchestrator
 │
 ├── Compliance Agent
 ├── Contract Agent
 ├── Registration Agent
 ├── Startup Validation Agent
 ├── AoA Generation Agent
 └── Critic Agent
 │
 ▼
RAG Retrieval Agent
 │
 ▼
Pinecone Vector Database
 │
 ▼
DeepSeek LLM
 │
 ▼
Final Response
```

---

# 🚀 Core Features

## 1️⃣ AI Business Legal Compliance Advisor

Analyze company policies and detect legal compliance issues.

### Capabilities

- HR Policy Review
- Employee Rights Validation
- Working Hours Compliance
- Leave Policy Analysis
- Labor Law Violation Detection

### Example

Input:

```text
Employees work 12 hours daily.
```

Output:

```text
⚠ Potential labor law violation detected.

Relevant Law:
Shop and Office Employees Act

Recommendation:
Reduce working hours according to legal limits.
```

---

## 2️⃣ AI Contract Generator & Risk Analyzer

Generate legal contracts and analyze uploaded contracts.

### Supported Contracts

- Freelancer Agreements
- Employment Contracts
- Non-Disclosure Agreements (NDA)
- Partnership Agreements
- Service Agreements

### Features

- Contract Drafting
- Clause Analysis
- Risk Identification
- Missing Clause Detection
- Compliance Recommendations

---

## 3️⃣ Business Registration Assistant

Provides guidance for legally registering businesses.

### Supported Business Types

- Sole Proprietorship
- Partnership
- Private Limited Company
- Startup Businesses

### Outputs

- Required Documents
- Registration Steps
- Government Requirements
- Licensing Information

---

## 4️⃣ Startup Idea Legal Validator

Evaluates startup ideas and identifies legal requirements.

### Example

Input:

```text
Food delivery platform for home chefs
```

Output:

```text
Required Licenses:
✔ Food Safety Registration

Potential Risks:
⚠ Consumer Protection Compliance
⚠ Food Handling Regulations

Recommendations:
✔ Register as Private Limited Company
```

---

## 5️⃣ Articles of Association (AoA) Generator

Generates company Articles of Association using Sri Lankan company law.

### Includes

- Shareholder Rights
- Director Responsibilities
- Voting Rules
- Governance Structure
- Dividend Policies

---

## 6️⃣ Legal Compliance Review Agent

Validates generated outputs and legal recommendations.

### Responsibilities

- Hallucination Reduction
- Legal Consistency Checks
- Missing Clause Detection
- Regulation Verification

---

# 🤖 Multi-Agent Architecture

The system uses CrewAI to coordinate specialized agents.

---

## 🎯 Intent Classification Agent

Responsible for:

- Understanding user requests
- Selecting the appropriate workflow

---

## ⚖️ Compliance Agent

Responsible for:

- Policy Analysis
- Labor Law Validation
- Compliance Recommendations

---

## 🧾 Contract Agent

Responsible for:

- Contract Generation
- Contract Review
- Risk Detection

---

## 🏢 Registration Agent

Responsible for:

- Business Registration Guidance
- Licensing Information
- Regulatory Requirements

---

## 🚀 Startup Validation Agent

Responsible for:

- Startup Feasibility Analysis
- Regulatory Requirement Discovery
- Business Risk Assessment

---

## 📜 AoA Generation Agent

Responsible for:

- Generating Articles of Association
- Governance Structure Creation
- Shareholder Framework Generation

---

## 🧪 Critic Agent

Responsible for:

- Output Verification
- Legal Consistency
- Accuracy Review

---

# 🛠️ Technology Stack

| Component | Technology |
|------------|------------|
| Frontend | Streamlit |
| Multi-Agent Framework | CrewAI |
| LLM | DeepSeek |
| Vector Database | Pinecone |
| Embeddings | Sentence Transformers |
| Document Processing | PyPDF |
| Backend | Python |
| Retrieval | RAG |
| Prompt Engineering | Custom Prompt Templates |

---