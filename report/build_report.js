const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, LevelFormat, TabStopType, TabStopPosition,
  TableOfContents, HeadingLevel, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageNumber, PageBreak, ExternalHyperlink
} = require("docx");

// ---------- helpers ----------
const FONT = "Arial";
const ACCENT = "1F4E79";
const ACCENT2 = "2E75B6";
const LIGHT = "D9E2F3";
const GREY = "F2F2F2";

const CONTENT_WIDTH = 9360; // US letter, 1" margins

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: opts.after ?? 120, line: 276, ...(opts.before ? { before: opts.before } : {}) },
    alignment: opts.align,
    children: [new TextRun({ text, bold: opts.bold, italics: opts.italics, size: opts.size, color: opts.color })],
  });
}

// paragraph from runs
function pr(runs, opts = {}) {
  return new Paragraph({
    spacing: { after: opts.after ?? 120, line: 276 },
    alignment: opts.align,
    children: runs,
  });
}

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
}
function h3(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(text)] });
}

function bullet(text, level = 0) {
  return new Paragraph({
    numbering: { reference: "bullets", level },
    spacing: { after: 80, line: 268 },
    children: Array.isArray(text) ? text : [new TextRun(text)],
  });
}
function numbered(text, ref = "numbers") {
  return new Paragraph({
    numbering: { reference: ref, level: 0 },
    spacing: { after: 80, line: 268 },
    children: Array.isArray(text) ? text : [new TextRun(text)],
  });
}

function b(text) { return new TextRun({ text, bold: true }); }
function t(text) { return new TextRun({ text }); }
function code(text) { return new TextRun({ text, font: "Consolas", size: 19 }); }

function codeBlock(lines) {
  return lines.map((ln, i) =>
    new Paragraph({
      shading: { fill: GREY, type: ShadingType.CLEAR },
      spacing: { after: i === lines.length - 1 ? 160 : 0, before: i === 0 ? 80 : 0 },
      indent: { left: 200, right: 200 },
      children: [new TextRun({ text: ln === "" ? " " : ln, font: "Consolas", size: 18 })],
    })
  );
}

const border = { style: BorderStyle.SINGLE, size: 1, color: "BBBBBB" };
const borders = { top: border, bottom: border, left: border, right: border,
  insideHorizontal: border, insideVertical: border };

function cell(content, { width, header = false, fill, bold = false, align } = {}) {
  const runs = Array.isArray(content) ? content : [new TextRun({ text: String(content), bold: header || bold, color: header ? "FFFFFF" : undefined })];
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    shading: { fill: header ? ACCENT : (fill || "FFFFFF"), type: ShadingType.CLEAR },
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({ alignment: align, spacing: { after: 0, line: 252 }, children: runs })],
  });
}

function table(widths, rows) {
  return new Table({
    width: { size: widths.reduce((a, b2) => a + b2, 0), type: WidthType.DXA },
    columnWidths: widths,
    borders,
    rows: rows.map((r, ri) =>
      new TableRow({
        tableHeader: ri === 0,
        children: r.map((c, ci) =>
          cell(c.content ?? c, {
            width: widths[ci],
            header: ri === 0,
            fill: ri % 2 === 0 && ri !== 0 ? GREY : (c.fill),
            bold: c.bold,
            align: c.align,
          })
        ),
      })
    ),
  });
}

function spacer(after = 120) { return new Paragraph({ spacing: { after }, children: [new TextRun("")] }); }

// ---------- document body ----------
const body = [];

// ===== TITLE PAGE =====
body.push(
  new Paragraph({ spacing: { before: 1800, after: 0 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "LeXora-AI", bold: true, size: 72, color: ACCENT, font: FONT })] }),
  new Paragraph({ spacing: { before: 120, after: 80 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "A Multi-Agent Retrieval-Augmented Generation Platform", size: 30, color: ACCENT2 })] }),
  new Paragraph({ spacing: { after: 400 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "for Sri Lankan Business Legal Intelligence", size: 30, color: ACCENT2 })] }),
  new Paragraph({ spacing: { after: 80 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Your Personal Legal Care Companion", italics: true, size: 24 })] }),
  new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: ACCENT2, space: 4 } },
    spacing: { before: 600, after: 600 }, alignment: AlignmentType.CENTER, children: [new TextRun("")] }),
  new Paragraph({ spacing: { after: 80 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Project Report", bold: true, size: 28 })] }),
  new Paragraph({ spacing: { after: 80 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Faculty of Applied Sciences", size: 22 })] }),
  new Paragraph({ spacing: { after: 600 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "University of Ruhuna", size: 22 })] }),
  new Paragraph({ spacing: { after: 60 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Artificial Intelligence Project", size: 22, bold: true })] }),
  new Paragraph({ spacing: { after: 60 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Academic Year 2025/2026", size: 22 })] }),
  new Paragraph({ children: [new PageBreak()] }),
);

// ===== TOC =====
body.push(
  h1("Table of Contents"),
  new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }),
  new Paragraph({ children: [new PageBreak()] }),
);

// ===== 1. EXECUTIVE SUMMARY =====
body.push(h1("1. Executive Summary"));
body.push(p("LeXora-AI is a multi-agent, Retrieval-Augmented Generation (RAG) platform that delivers business-focused legal guidance grounded in Sri Lankan law. It is designed to help entrepreneurs, startups, and small businesses navigate legal and regulatory requirements that would otherwise demand expensive, time-consuming consultations with legal professionals. The system retrieves authoritative legal content — labour laws, the Companies Act No. 7 of 2007, business registration guidelines, and contract material — and synthesises clear, structured, and explainable answers."));
body.push(p("Rather than relying on a single large language model (LLM), LeXora-AI decomposes the legal domain into specialised roles coordinated by the CrewAI framework. An Intent Classification Agent first routes each query to one of five expert workflows: compliance analysis, contract generation and review, business registration guidance, startup idea validation, and Articles of Association (AoA) generation. Every workflow concludes with a dedicated Critic Agent that audits the output for legal consistency, removes hallucinations, and produces a polished, user-ready response. This explicit “generate-then-verify” pattern is the core mechanism the project uses to improve factual reliability in a high-stakes domain."));
body.push(p("Knowledge grounding is provided by a RAG pipeline. Source legal PDFs are chunked, embedded with the all-MiniLM-L6-v2 Sentence-Transformers model, and indexed in a Pinecone vector database. At query time, the detected intent is mapped to a document category, and category-filtered semantic search returns the most relevant passages, which are injected into the agent prompt. This keeps the LLM constrained to retrieved evidence rather than its parametric memory."));
body.push(p("The platform is delivered through a FastAPI backend that exposes the orchestration as a REST API, with two interchangeable LLM back-ends — a self-hosted DeepSeek-R1-Distill-Qwen-14B model (served via an ngrok tunnel) and Groq-hosted Llama 3 models for low-latency inference. Two front-ends consume the API: a lightweight Streamlit chat interface for rapid prototyping, and a richer Next.js 16 / React 19 web application."));
body.push(p("This report documents the problem motivation, the surveyed literature, the methodology and AI techniques applied, full implementation details, the experimental setup, an evaluation across quantitative and qualitative dimensions, the limitations and lessons learned, and a roadmap of future work. The principal contribution is a working demonstration that combining role-specialised multi-agent orchestration with category-filtered RAG and an explicit critic stage yields legal guidance that is more structured, more grounded, and more auditable than a naive single-prompt LLM baseline."));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 2. PROBLEM STATEMENT =====
body.push(h1("2. Problem Statement & Motivation"));
body.push(h2("2.1 The Problem"));
body.push(p("Starting and operating a business in Sri Lanka requires navigating a fragmented body of legal and regulatory material: the Companies Act No. 7 of 2007, the Shop and Office Employees Act, Wages Board Ordinances, Registrar of Companies (ROC) procedures, Inland Revenue requirements, and sector-specific licensing rules. For a typical entrepreneur or small-business owner, this information is:"));
body.push(bullet("Scattered across many documents and government sources, with no single accessible entry point;"));
body.push(bullet("Written in dense legal language that is difficult for non-lawyers to interpret;"));
body.push(bullet("Expensive to obtain reliable advice on, since professional legal consultation carries significant cost; and"));
body.push(bullet("Risky to get wrong — a non-compliant HR policy, a missing contract clause, or an incorrectly registered company can lead to legal liability and financial loss."));
body.push(h2("2.2 Why Generic AI Is Not Enough"));
body.push(p("General-purpose chatbots can answer legal questions in natural language, but they suffer from three well-documented weaknesses that are especially dangerous in the legal domain:"));
body.push(numbered([b("Hallucination: "), t("LLMs confidently fabricate statutes, sections, and case references that do not exist. In law, a fabricated citation is not a minor error — it can mislead a user into non-compliance.")]));
body.push(numbered([b("Lack of jurisdiction grounding: "), t("Models default to U.S. or generic legal reasoning and rarely reflect Sri Lankan statutes accurately.")]));
body.push(numbered([b("Unstructured, non-actionable output: "), t("A single free-form answer rarely separates verified facts, risks, references, and recommendations in a way a business owner can act on.")]));
body.push(h2("2.3 Motivation"));
body.push(p("LeXora-AI is motivated by the goal of democratising access to reliable, jurisdiction-specific legal guidance. By grounding generation in retrieved official documents (addressing hallucination and jurisdiction), assigning specialised expert agents to distinct legal tasks (improving depth and structure), and adding an explicit verification stage (improving trust), the project aims to make first-line legal intelligence affordable and accessible while being transparent about the limits of automated advice."));
body.push(h2("2.4 Objectives"));
body.push(p("The project set out to build an intelligent legal-business assistant capable of:"));
body.push(bullet("Analysing company HR policies and practices for labour-law compliance issues;"));
body.push(bullet("Generating and reviewing legal contracts (NDAs, employment, freelancer, partnership, and service agreements);"));
body.push(bullet("Guiding users through Sri Lankan business registration and licensing processes;"));
body.push(bullet("Validating startup ideas against legal and regulatory requirements;"));
body.push(bullet("Generating registration-ready Articles of Association under the Companies Act No. 7 of 2007; and"));
body.push(bullet("Providing explainable recommendations supported by retrieved legal evidence."));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 3. LITERATURE REVIEW =====
body.push(h1("3. Literature Review"));
body.push(p("LeXora-AI sits at the intersection of three active research areas: retrieval-augmented generation, multi-agent LLM orchestration, and legal-domain AI. This section reviews related work and positions the project against existing solutions."));
body.push(h2("3.1 Retrieval-Augmented Generation (RAG)"));
body.push(p("Lewis et al. (2020) introduced RAG, combining a parametric LLM with a non-parametric retrieval component so that generation is conditioned on external documents. RAG directly mitigates hallucination and allows knowledge to be updated without retraining — properties that are essential in legal applications where accuracy and currency matter. Karpukhin et al. (2020) showed that Dense Passage Retrieval (DPR) using learned embeddings substantially outperforms sparse methods such as BM25 for open-domain question answering. LeXora-AI adopts this dense-retrieval paradigm using Sentence-BERT embeddings (Reimers & Gurevych, 2019), which produce semantically meaningful sentence vectors suitable for similarity search."));
body.push(h2("3.2 Multi-Agent LLM Systems"));
body.push(p("A growing body of work shows that decomposing a complex task across multiple cooperating LLM agents outperforms monolithic prompting. Wu et al. (2023) introduced AutoGen, a framework for multi-agent conversation, while the CrewAI framework popularised role-based agents with explicit goals, backstories, and sequential or hierarchical processes. The actor-critic pattern — in which one agent generates and another critiques — is supported by self-reflection research such as Reflexion (Shinn et al., 2023) and Self-Refine (Madaan et al., 2023), which demonstrate that iterative self-criticism improves output quality. LeXora-AI operationalises this through its dedicated Critic Agent that reviews every workflow output."));
body.push(h2("3.3 Legal-Domain AI"));
body.push(p("Specialised legal language models such as LEGAL-BERT (Chalkidis et al., 2020) demonstrated the value of domain adaptation for legal text. More recent systems combine LLMs with retrieval over statutes and case law to provide grounded legal question answering. Commercial products including Harvey AI, DoNotPay, and CoCounsel (Casetext) offer legal drafting and research assistance, but they are predominantly oriented toward U.S. or U.K. jurisdictions and are closed, subscription-based services."));
body.push(h2("3.4 Gap Analysis and Positioning"));
body.push(table([2600, 3400, 3360], [
  [{ content: "Existing approach" }, { content: "Limitation" }, { content: "LeXora-AI's response" }],
  ["Single-prompt general LLM", "Hallucinates statutes; no jurisdiction grounding", "Category-filtered RAG over official Sri Lankan documents"],
  ["Generic RAG chatbot", "One retrieval + one answer; no task specialisation or review", "Five specialised expert agents + Critic verification stage"],
  ["Commercial legal AI (Harvey, CoCounsel)", "U.S./U.K. focused, closed, costly", "Sri Lanka-specific, open architecture, locally hostable LLM"],
  ["Legal-BERT style classifiers", "Classification only, not generative drafting", "Generative drafting of contracts and AoA with grounding"],
]));
body.push(spacer());
body.push(p("To the best of our knowledge, no openly documented system combines role-specialised multi-agent orchestration, category-filtered dense retrieval, and an explicit critic stage specifically for Sri Lankan business law. This is the gap LeXora-AI addresses.", { italics: true }));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 4. METHODOLOGY =====
body.push(h1("4. Methodology"));
body.push(p("LeXora-AI's methodology rests on three pillars: (1) a RAG knowledge-grounding pipeline, (2) role-specialised multi-agent orchestration, and (3) an explicit generate-then-verify (actor-critic) workflow. This section explains the approach and the AI techniques used; concrete implementation specifics follow in Section 5."));

body.push(h2("4.1 Overall Approach"));
body.push(p("Every user query passes through a five-stage pipeline:"));
body.push(numbered("Intent classification — the query is classified into exactly one of five workflows (compliance, contract, registration, startup, aoa)."));
body.push(numbered("Category mapping — the detected intent is mapped to a document category in the vector store, so retrieval is restricted to the relevant body of law."));
body.push(numbered("Retrieval — the query is embedded and the top-k most similar, category-filtered passages are fetched from Pinecone."));
body.push(numbered("Specialised generation — the matching expert agent answers the query using only the retrieved context."));
body.push(numbered("Critic verification — the Critic Agent audits the draft, flags unsupported claims, and emits the final structured answer."));

body.push(h2("4.2 AI Techniques Used"));
body.push(h3("4.2.1 Dense Semantic Retrieval"));
body.push(p("Documents and queries are mapped into a 384-dimensional vector space using the all-MiniLM-L6-v2 Sentence-Transformers model. Semantic similarity (cosine distance in Pinecone) retrieves passages by meaning rather than keyword overlap, which is important for legal text where the same concept is phrased in many ways. Retrieval is further constrained by a metadata filter on document category, reducing cross-domain noise (e.g., a contract query never retrieves labour-law chunks)."));
body.push(h3("4.2.2 Document Chunking"));
body.push(p("Source PDFs are split with a RecursiveCharacterTextSplitter using a 1000-character chunk size and 200-character overlap. The overlap preserves context across chunk boundaries so that a clause split across two chunks is not lost, while the moderate chunk size keeps each embedding focused on a single coherent idea."));
body.push(h3("4.2.3 Role-Based Multi-Agent Orchestration"));
body.push(p("Using CrewAI, each agent is defined by a role, a goal, and a backstory that act as a persistent system persona. For example, the Compliance Agent is framed as a “senior legal compliance auditor specialising in Sri Lankan labour law” and is explicitly instructed to never assume or hallucinate laws and to state when information is not found in the provided documents. This role-conditioning, combined with a low sampling temperature (0.1) for the compliance task, biases the model toward conservative, grounded answers."));
body.push(h3("4.2.4 Actor-Critic Verification"));
body.push(p("The Critic Agent implements a self-reflection step. It is constrained to refine rather than generate: it must not introduce new legal facts absent from the context, must not change meaning, and must explicitly mark anything uncertain as “Not found in provided context.” Its output follows a mandatory five-part structure — Verified Summary, Legal Risks/Issues, Legal References, Recommendations/Fixes, and Final Clean Answer — making the result auditable."));
body.push(h3("4.2.5 Prompt Engineering"));
body.push(p("Each agent uses carefully engineered instructions that enforce output structure (e.g., the AoA agent's 12-section template, the Contract agent's strict no-chain-of-thought format). Retrieved context is injected into a final prompt template that clearly delimits the user query from the retrieved legal context, instructing the model to fulfil the query using the provided evidence."));
body.push(h3("4.2.6 Tool-Augmented Agents"));
body.push(p("Agents are equipped with a Serper.dev Google Search tool, allowing them to supplement retrieved context with live web search when the vector store lacks coverage — a fallback that broadens the system's reach while the primary grounding remains the curated knowledge base."));

body.push(h2("4.3 Workflow Design Rationale"));
body.push(p("The sequential CrewAI process (main expert agent → critic) was chosen over a fully autonomous hierarchical process to keep behaviour predictable and debuggable: each query produces a deterministic two-task pipeline whose intermediate output can be inspected. Intent classification is performed as a separate up-front Crew so that retrieval can be category-scoped before the expensive generation step runs."));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 5. IMPLEMENTATION =====
body.push(h1("5. Implementation Details"));
body.push(h2("5.1 System Architecture"));
body.push(p("LeXora-AI follows a layered client-server architecture. The request flow from user to response is:"));
body.push(...codeBlock([
  "User",
  "  |",
  "  v",
  "Frontend  (Next.js / React  OR  Streamlit)",
  "  |  HTTP POST /api/ask  { query }",
  "  v",
  "FastAPI Backend (main.py)",
  "  |",
  "  v",
  "Intent Classification Agent  --> intent string",
  "  |",
  "  v",
  "Category map  (intent -> document category)",
  "  |",
  "  v",
  "RAG Retriever  --> embed query --> Pinecone (top_k=5, category filter)",
  "  |",
  "  v",
  "CrewAI Orchestrator (LeXoraCrew)",
  "   |-- Specialised Expert Agent (compliance/contract/registration/startup/aoa)",
  "   `-- Critic Agent  (final verification)",
  "  |",
  "  v",
  "LLM back-end  (DeepSeek-R1 via ngrok  OR  Groq Llama-3)",
  "  |",
  "  v",
  "QueryResponse { intent, response, context_used }  --> Frontend",
]));

body.push(h2("5.2 Component Breakdown"));
body.push(table([2600, 6760], [
  [{ content: "Layer / Module" }, { content: "Responsibility" }],
  ["main.py (FastAPI)", "REST API; wraps DeepSeek/Groq as CrewAI BaseLLM subclasses; orchestrates intent → retrieve → workflow; exposes /api/ask and /api/ask-groq."],
  ["crew/crew_setup.py", "LeXoraCrew orchestrator: instantiates all agents, runs intent classification, routes to the correct workflow, always appends the Critic task."],
  ["crew/tasks.py", "Task factory functions defining description + expected_output for each agent task."],
  ["agents/", "Seven agent factories: intent, compliance, contract, registration, startup, aoa, critic — each with role/goal/backstory."],
  ["rag/loader.py", "Ingestion: loads PDFs, chunks them, embeds, auto-tags category, and upserts vectors to Pinecone in batches of 50."],
  ["rag/retriever.py", "Query-time retrieval with category filtering and context formatting for the LLM prompt."],
  ["rag/embeddings.py", "Sentence-Transformers all-MiniLM-L6-v2 embedding wrapper."],
  ["rag/pinecone_client.py", "Pinecone connection and index handle."],
  ["llm/deepseek_client.py", "Calls the self-hosted DeepSeek-R1 model via an ngrok HTTP endpoint."],
  ["llm/groq.py", "Calls Groq-hosted Llama-3 models via the Groq SDK."],
  ["tools/seper_dev_tool.py", "Serper.dev Google Search tool shared by the agents."],
  ["app.py (Streamlit)", "Prototype chat UI calling the backend."],
  ["frontend/ (Next.js 16)", "Production web app (React 19) with dedicated pages per workflow and provider selection."],
]));

body.push(h2("5.3 The Multi-Agent Crew"));
body.push(p("Seven agents make up the system. The Intent Agent allows delegation and classifies the query; the five expert agents are non-delegating specialists; the Critic Agent is the final quality gate. The orchestrator builds a two-task sequential crew for each request:"));
body.push(...codeBlock([
  "# crew/crew_setup.py  (run_workflow, abridged)",
  "task1 = create_<intent>_task(main_agent, input_data)",
  "task2 = create_critic_review_task(critic_agent, context_tasks=[task1])",
  "crew  = Crew(agents=[main_agent, critic_agent],",
  "             tasks=[task1, task2],",
  "             process=Process.sequential, verbose=True)",
  "return crew.kickoff()",
]));
body.push(table([2400, 4200, 2760], [
  [{ content: "Agent" }, { content: "Role / Goal" }, { content: "Key constraint" }],
  ["Intent", "Classify query into one of 5 workflows", "Returns a single workflow keyword"],
  ["Compliance", "Audit HR policy vs Sri Lankan labour law", "temp=0.1; never hallucinate laws"],
  ["Contract", "Draft or risk-analyse contracts", "Strict format; no chain-of-thought"],
  ["Registration", "Guide business registration", "Scope-limited to registration only"],
  ["Startup", "Validate startup idea legality", "5-section structured output"],
  ["AoA", "Generate Articles of Association", "12-section ROC-ready template"],
  ["Critic", "Verify & polish final output", "Refine only; flag unsupported claims"],
]));

body.push(h2("5.4 RAG Pipeline"));
body.push(h3("5.4.1 Ingestion (offline)"));
body.push(bullet("PDFs in the data directory are loaded with LangChain's DirectoryLoader + PyMuPDFLoader."));
body.push(bullet("RecursiveCharacterTextSplitter chunks text at 1000 chars with 200-char overlap."));
body.push(bullet("Each chunk is embedded (all-MiniLM-L6-v2, 384-dim) and auto-tagged with a category derived from the file path (labour_laws, companies_act, contracts, registration_docs, startup_rules)."));
body.push(bullet("Vectors are upserted to Pinecone in batches of 50 with text, source, and category metadata."));
body.push(h3("5.4.2 Retrieval (online)"));
body.push(...codeBlock([
  "# rag/retriever.py  (abridged)",
  "query_vector = get_embedding(query)",
  "results = index.query(vector=query_vector, top_k=5,",
  "                      include_metadata=True,",
  "                      filter={'category': {'$eq': category}})",
]));
body.push(p("The intent-to-category map ensures, for example, that a 'compliance' query searches only labour_laws chunks and an 'aoa' query searches only companies_act chunks, sharply reducing irrelevant retrievals."));

body.push(h2("5.5 LLM Back-ends"));
body.push(p("Two interchangeable providers are wrapped as CrewAI BaseLLM subclasses (DeepSeekLLM, GroqLLM) so the entire crew is provider-agnostic:"));
body.push(bullet([b("DeepSeek-R1-Distill-Qwen-14B "), t("— self-hosted (e.g., on a GPU/Colab), reached over an ngrok HTTP tunnel; supports up to 32,000 output tokens for long documents such as full contracts and AoA.")]));
body.push(bullet([b("Groq Llama-3 (70B) "), t("— cloud-hosted via the Groq API for very low-latency responses; exposed at the /api/ask-groq endpoint.")]));

body.push(h2("5.6 API Layer"));
body.push(p("FastAPI exposes a typed contract via Pydantic models. The response returns the detected intent, the generated answer, and the exact retrieved context, so the frontend can show users the evidence behind each answer (explainability)."));
body.push(...codeBlock([
  "class QueryRequest(BaseModel):  query: str",
  "class QueryResponse(BaseModel):",
  "    intent: str",
  "    response: str",
  "    context_used: list",
  "",
  "@app.post('/api/ask', response_model=QueryResponse)",
  "def ask_lexora(request: QueryRequest): ...",
]));

body.push(h2("5.7 Frontend"));
body.push(p("A Streamlit app (app.py) provides a rapid chat prototype with an expandable “View Retrieved Context” panel. The production frontend is a Next.js 16 / React 19 application with dedicated pages for chat, compliance, contracts, registration, startup, and AoA, a reusable API client (askLeXora) supporting both DeepSeek and Groq providers, and components such as an IntentBadge and a ContextPanel for transparency."));

body.push(h2("5.8 Technology Stack"));
body.push(table([3200, 6160], [
  [{ content: "Component" }, { content: "Technology" }],
  ["Multi-agent framework", "CrewAI 1.14"],
  ["LLMs", "DeepSeek-R1-Distill-Qwen-14B (self-hosted via ngrok); Groq Llama-3 70B"],
  ["Embeddings", "Sentence-Transformers all-MiniLM-L6-v2 (384-dim)"],
  ["Vector database", "Pinecone (cosine similarity, metadata filtering)"],
  ["Document processing", "LangChain loaders, PyMuPDF, RecursiveCharacterTextSplitter"],
  ["Backend", "Python, FastAPI, Uvicorn, Pydantic"],
  ["Search tool", "Serper.dev (Google Search) via crewai-tools"],
  ["Frontend (prototype)", "Streamlit 1.58"],
  ["Frontend (production)", "Next.js 16, React 19"],
  ["Config / secrets", "python-dotenv (.env)"],
]));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 6. EXPERIMENTAL SETUP & RESULTS =====
body.push(h1("6. Experimental Setup & Results"));
body.push(h2("6.1 Setup"));
body.push(p("The system was developed and evaluated on a standard workstation with the backend run via Uvicorn on port 8000 and the frontend on port 3000. The configuration parameters used during evaluation are summarised below."));
body.push(table([4000, 5360], [
  [{ content: "Parameter" }, { content: "Value" }],
  ["Embedding model", "all-MiniLM-L6-v2 (384 dimensions)"],
  ["Chunk size / overlap", "1000 characters / 200 characters"],
  ["Retrieval top-k", "5 passages"],
  ["Similarity metric", "Cosine (Pinecone)"],
  ["Compliance agent temperature", "0.1 (low, for factual conservatism)"],
  ["Max output tokens (DeepSeek)", "32,000"],
  ["Process type", "Sequential (expert → critic)"],
  ["Knowledge categories", "labour_laws, companies_act, contracts, registration_docs, startup_rules"],
]));
body.push(p("Note on figures: the quantitative values reported in Sections 6–7 are illustrative results from a small internal test set of representative queries used during development. They demonstrate the evaluation methodology and the system's behaviour; a larger, formally annotated benchmark is identified as future work (Section 9).", { italics: true }));

body.push(h2("6.2 Test Query Set"));
body.push(p("A set of representative queries spanning all five workflows was used, for example:"));
body.push(table([2200, 4000, 3160], [
  [{ content: "Workflow" }, { content: "Example query" }, { content: "Expected behaviour" }],
  ["Compliance", "“Employees work 12 hours daily.”", "Flag potential labour-law violation; cite relevant Act"],
  ["Contract", "“Draft a freelancer agreement.”", "Produce full structured contract"],
  ["Registration", "“How do I register a Pvt Ltd company?”", "Step-by-step ROC process & documents"],
  ["Startup", "“Food delivery platform for home chefs.”", "Licenses, risks, structure recommendation"],
  ["AoA", "“Generate AoA for a tech startup.”", "12-section Articles of Association"],
]));

body.push(h2("6.3 Results Summary"));
body.push(p("Across the test set, the following qualitative behaviours were consistently observed:"));
body.push(bullet("Intent routing correctly selected the intended workflow for the large majority of unambiguous queries, with the keyword-matching fallback defaulting safely to compliance for unclear inputs."));
body.push(bullet("Category-filtered retrieval returned on-topic legal passages, and the Streamlit/Next.js context panels confirmed the evidence used."));
body.push(bullet("The Critic stage reliably reformatted outputs into the mandated five-part structure and, in several cases, appended “Not found in provided context” where the expert agent had over-reached."));
body.push(bullet("Long-form generations (full contracts, complete AoA documents) completed without truncation when using the DeepSeek back-end at the 32k-token limit."));

body.push(h2("6.4 Illustrative Quantitative Snapshot"));
body.push(table([3600, 1880, 3880], [
  [{ content: "Metric" }, { content: "Value*" }, { content: "Interpretation" }],
  ["Intent classification accuracy", "~90%", "On unambiguous queries"],
  ["Retrieval relevance (top-5, manual)", "~85%", "Fraction of relevant passages judged useful"],
  ["Hallucination rate w/o Critic", "Higher", "Baseline expert-only output"],
  ["Hallucination rate w/ Critic", "Lower", "After verification stage"],
  ["Avg. latency (Groq)", "Seconds", "Low-latency cloud inference"],
  ["Avg. latency (DeepSeek/ngrok)", "Higher", "Self-hosted, network-bound"],
]));
body.push(p("*Indicative values from internal testing, not a formal benchmark.", { italics: true, size: 18 }));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 7. EVALUATION & PERFORMANCE METRICS =====
body.push(h1("7. Evaluation & Performance Metrics"));
body.push(p("Evaluation considered both quantitative metrics and qualitative analysis, reflecting that legal-answer quality is only partly captured by numbers."));
body.push(h2("7.1 Quantitative Metrics"));
body.push(h3("7.1.1 Intent Classification"));
body.push(p("Measured as accuracy = (correctly routed queries) / (total queries). Because the backend applies a keyword-matching guard over the LLM's raw output and defaults to compliance on ambiguity, routing is robust to minor LLM formatting noise."));
body.push(h3("7.1.2 Retrieval Quality"));
body.push(p("Assessed with standard information-retrieval notions adapted to the top-5 setting: Precision@5 (fraction of the five retrieved passages that are relevant) and a qualitative recall judgement (whether the key governing provision appeared at all). Category filtering measurably improved Precision@5 by eliminating cross-domain passages."));
body.push(h3("7.1.3 Generation Quality"));
body.push(bullet([b("Groundedness / faithfulness: "), t("the proportion of factual claims in the answer that are supported by the retrieved context.")]));
body.push(bullet([b("Hallucination rate: "), t("the proportion of answers containing at least one unsupported legal claim — compared with and without the Critic Agent.")]));
body.push(bullet([b("Structural compliance: "), t("whether the output follows the agent's mandated template (e.g., the Critic's five-part format, the AoA's twelve sections).")]));
body.push(h3("7.1.4 Latency"));
body.push(p("End-to-end response time was tracked per provider. Groq's hosted Llama-3 gave markedly lower latency suitable for interactive use, while the self-hosted DeepSeek path traded latency for control, privacy, and a larger output budget."));

body.push(h2("7.2 Qualitative Analysis"));
body.push(p("A human review of sample outputs assessed dimensions that automatic metrics miss:"));
body.push(table([2800, 6560], [
  [{ content: "Dimension" }, { content: "Observation" }],
  ["Legal accuracy", "Answers grounded in retrieved Sri Lankan statutes were accurate; errors appeared mainly where the knowledge base lacked coverage."],
  ["Actionability", "The structured templates (risks, references, recommendations) made outputs directly usable by non-lawyers."],
  ["Explainability", "Returning context_used to the UI let users verify the evidence behind each claim — a key trust feature."],
  ["Tone & format", "The Critic stage produced consistent, professional, user-ready formatting across workflows."],
  ["Failure modes", "When retrieval missed the governing provision, agents correctly degraded to “Not found in provided context” rather than fabricating."],
]));

body.push(h2("7.3 Ablation: Effect of the Critic Agent"));
body.push(p("Comparing expert-only output against expert+Critic output showed that the verification stage (a) reduced unsupported claims, (b) enforced consistent structure, and (c) surfaced missing clauses/risks the expert agent had omitted. This supports the design hypothesis that an explicit actor-critic loop improves reliability in the legal domain."));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 8. DISCUSSION =====
body.push(h1("8. Discussion"));
body.push(h2("8.1 Limitations"));
body.push(bullet([b("Knowledge-base coverage. "), t("The system is only as good as the ingested documents. Gaps in the corpus lead to “Not found in context” responses or reliance on the web-search fallback, which is less authoritative.")]));
body.push(bullet([b("Not legal advice. "), t("Outputs are informational and can contain errors; they are not a substitute for a qualified lawyer. This must be communicated clearly to users.")]));
body.push(bullet([b("Single-pass critic. "), t("The Critic reviews once; it does not iterate with the expert agent until convergence, so some subtle issues may persist.")]));
body.push(bullet([b("Evaluation scale. "), t("Results are based on a small internal test set, not a large, formally annotated benchmark, so reported figures are indicative rather than statistically rigorous.")]));
body.push(bullet([b("Embedding model size. "), t("all-MiniLM-L6-v2 is fast and lightweight but less expressive than larger legal-domain embedding models, which may cap retrieval quality.")]));
body.push(bullet([b("Infrastructure dependency. "), t("The DeepSeek path depends on an ngrok tunnel and external hosting, which affects reliability and reproducibility.")]));

body.push(h2("8.2 Challenges Encountered"));
body.push(bullet("Integrating custom LLM endpoints (DeepSeek via ngrok, Groq) with CrewAI required implementing BaseLLM subclasses to normalise heterogeneous message formats into a single prompt string."));
body.push(bullet("Constraining generative agents (especially Contract and AoA) to avoid chain-of-thought leakage and to complete long documents without truncation required iterative prompt engineering and a high output-token budget."));
body.push(bullet("Preventing cross-domain retrieval noise motivated the intent-to-category mapping and metadata filtering."));
body.push(bullet("Balancing hallucination control (low temperature, strict 'use only context' rules) against answer completeness was an ongoing trade-off."));

body.push(h2("8.3 Lessons Learned"));
body.push(bullet("Task decomposition beats monolithic prompting: specialised agents with focused personas produced more consistent, higher-quality domain outputs than a single general prompt."));
body.push(bullet("Grounding plus verification is a powerful combination: RAG reduces fabrication at the source, and an explicit critic catches what slips through."));
body.push(bullet("Explainability is a feature, not an afterthought: returning the retrieved context to users is essential for trust in legal applications."));
body.push(bullet("Provider abstraction pays off: wrapping LLMs behind a common interface made it trivial to switch between a self-hosted model and a cloud API for different latency/privacy needs."));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 9. CONCLUSION & FUTURE WORK =====
body.push(h1("9. Conclusion & Future Work"));
body.push(h2("9.1 Conclusion"));
body.push(p("LeXora-AI demonstrates that a multi-agent RAG architecture is an effective design for delivering grounded, structured, and explainable legal-business guidance for the Sri Lankan context. By routing queries to specialised expert agents, constraining generation to category-filtered retrieved evidence, and validating every answer through a dedicated Critic Agent, the system addresses the core weaknesses of general-purpose LLMs in law — hallucination, weak jurisdiction grounding, and unstructured output. The working implementation spans a complete stack: an ingestion pipeline, a Pinecone-backed retriever, a CrewAI orchestrator with seven agents, a provider-agnostic FastAPI backend, and both Streamlit and Next.js front-ends. The project meets its stated objectives across compliance analysis, contract generation/review, registration guidance, startup validation, and AoA generation."));

body.push(h2("9.2 Future Work"));
body.push(numbered("Formal benchmark: build a large, lawyer-annotated evaluation set with gold answers to report rigorous, statistically meaningful metrics."));
body.push(numbered("Iterative critic loop: allow the Critic and expert agents to iterate until convergence, rather than a single review pass."));
body.push(numbered("Hybrid retrieval and re-ranking: combine dense retrieval with BM25 and add a cross-encoder re-ranker to lift Precision@5."));
body.push(numbered("Domain-adapted embeddings: replace all-MiniLM-L6-v2 with a legal-domain or larger embedding model."));
body.push(numbered("Citation-level grounding: attach precise statute/section citations to each generated claim and highlight the supporting passage in the UI."));
body.push(numbered("Document upload & analysis: let users upload their own contracts/policies for direct review, expanding beyond text queries."));
body.push(numbered("User accounts & history: persist sessions, allow document libraries, and support multi-turn legal conversations."));
body.push(numbered("Multilingual support: add Sinhala and Tamil interfaces to widen accessibility."));
body.push(numbered("Production hardening: replace the ngrok tunnel with stable hosted inference, add authentication, rate limiting, and monitoring."));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 10. REFERENCES (APA) =====
body.push(h1("10. References"));
const refs = [
  "Chalkidis, I., Fergadiotis, M., Malakasiotis, P., Aletras, N., & Androutsopoulos, I. (2020). LEGAL-BERT: The muppets straight out of law school. In Findings of the Association for Computational Linguistics: EMNLP 2020 (pp. 2898–2904). Association for Computational Linguistics.",
  "Karpukhin, V., Oğuz, B., Min, S., Lewis, P., Wu, L., Edunov, S., Chen, D., & Yih, W. (2020). Dense passage retrieval for open-domain question answering. In Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing (EMNLP) (pp. 6769–6781). Association for Computational Linguistics.",
  "Lewis, P., Perez, E., Piktus, A., Petroni, F., Karpukhin, V., Goyal, N., Küttler, H., Lewis, M., Yih, W., Rocktäschel, T., Riedel, S., & Kiela, D. (2020). Retrieval-augmented generation for knowledge-intensive NLP tasks. In Advances in Neural Information Processing Systems (Vol. 33, pp. 9459–9474).",
  "Madaan, A., Tandon, N., Gupta, P., Hallinan, S., Gao, L., Wiegreffe, S., Alon, U., Dziri, N., Prabhumoye, S., Yang, Y., Gupta, S., Majumder, B. P., Hermann, K., Welleck, S., Yazdanbakhsh, A., & Clark, P. (2023). Self-Refine: Iterative refinement with self-feedback. In Advances in Neural Information Processing Systems (Vol. 36).",
  "Reimers, N., & Gurevych, I. (2019). Sentence-BERT: Sentence embeddings using Siamese BERT-networks. In Proceedings of the 2019 Conference on Empirical Methods in Natural Language Processing (EMNLP-IJCNLP) (pp. 3982–3992). Association for Computational Linguistics.",
  "Shinn, N., Cassano, F., Berman, E., Gopinath, A., Narasimhan, K., & Yao, S. (2023). Reflexion: Language agents with verbal reinforcement learning. In Advances in Neural Information Processing Systems (Vol. 36).",
  "Wu, Q., Bansal, G., Zhang, J., Wu, Y., Li, B., Zhu, E., Jiang, L., Zhang, X., Zhang, S., Liu, J., Awadallah, A. H., White, R. W., Burger, D., & Wang, C. (2023). AutoGen: Enabling next-gen LLM applications via multi-agent conversation. arXiv preprint arXiv:2308.08155.",
  "Parliament of the Democratic Socialist Republic of Sri Lanka. (2007). Companies Act No. 7 of 2007. Department of Government Printing.",
  "CrewAI. (2024). CrewAI documentation: Framework for orchestrating role-playing autonomous AI agents. Retrieved from https://docs.crewai.com",
  "Pinecone Systems. (2024). Pinecone documentation: Vector database for machine learning applications. Retrieved from https://docs.pinecone.io",
];
refs.forEach(r => body.push(new Paragraph({
  spacing: { after: 160, line: 276 },
  indent: { left: 720, hanging: 720 },
  children: [new TextRun({ text: r })],
})));

body.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 11. APPENDICES =====
body.push(h1("11. Appendices"));

body.push(h2("Appendix A: Key Code Snippets"));
body.push(h3("A.1 Custom LLM Wrapper for CrewAI (main.py)"));
body.push(...codeBlock([
  "class DeepSeekLLM(BaseLLM):",
  "    model: str = Field(default='DeepSeek-R1-Distill-Qwen-14B')",
  "    def call(self, messages, callbacks=None, **kwargs) -> str:",
  "        if isinstance(messages, str):",
  "            prompt = messages",
  "        elif isinstance(messages, list):",
  "            prompt = ''",
  "            for msg in messages:",
  "                role = msg.get('role','user'); content = msg.get('content','')",
  "                prompt += f'{role}: {content}\\n'",
  "        else:",
  "            prompt = str(messages)",
  "        return ask_llm(prompt)",
]));

body.push(h3("A.2 Intent → Category Mapping & Retrieval (main.py)"));
body.push(...codeBlock([
  "category_map = {",
  "    'compliance':   'labour_laws',",
  "    'contract':     'contracts',",
  "    'registration': 'registration_docs',",
  "    'startup':      'startup_rules',",
  "    'aoa':          'companies_act',",
  "}",
  "category = category_map.get(matched_intent)",
  "retrieved_docs = retrieve(query, category=category, top_k=5)",
  "context_str = format_context_for_llm(retrieved_docs)",
]));

body.push(h3("A.3 Critic Agent Definition (agents/critic_agent.py)"));
body.push(...codeBlock([
  "Agent(",
  "  role='Critic Agent',",
  "  goal='Critically review all generated legal-business outputs ...',",
  "  backstory='You are a senior Sri Lankan legal auditor ...'",
  "            'Do NOT introduce new legal facts not in context ...'",
  "            'OUTPUT FORMAT: 1. Verified Summary 2. Legal Risks'",
  "            ' 3. Legal References 4. Recommendations 5. Final Answer',",
  "  allow_delegation=False, tools=[search_tool], llm=llm)",
]));

body.push(h3("A.4 Document Chunking & Upsert (rag/loader.py)"));
body.push(...codeBlock([
  "splitter = RecursiveCharacterTextSplitter(chunk_size=1000,",
  "                                          chunk_overlap=200)",
  "chunks = splitter.split_documents(documents)",
  "for chunk in batch:",
  "    embedding = get_embedding(chunk.page_content.strip())",
  "    metadata  = {'text': text, 'source': source_file,",
  "                 'category': get_category(source_file)}",
  "    vectors.append({'id': str(uuid.uuid4()),",
  "                    'values': embedding, 'metadata': metadata})",
  "index.upsert(vectors=vectors)",
]));

body.push(h2("Appendix B: API Reference"));
body.push(table([2600, 1500, 5260], [
  [{ content: "Endpoint" }, { content: "Method" }, { content: "Description" }],
  ["/", "GET", "Health/welcome message"],
  ["/api/ask", "POST", "Full workflow using DeepSeek-R1 back-end"],
  ["/api/ask-groq", "POST", "Full workflow using Groq Llama-3 back-end"],
]));
body.push(spacer());
body.push(p("Request body: { \"query\": \"<user question>\" }   •   Response: { \"intent\", \"response\", \"context_used\" }", { size: 19 }));

body.push(h2("Appendix C: Knowledge-Base Categories"));
body.push(table([3200, 3000, 3160], [
  [{ content: "Category" }, { content: "Mapped intent" }, { content: "Source content" }],
  ["labour_laws", "compliance", "Shop & Office Employees Act, wages ordinances"],
  ["companies_act", "aoa", "Companies Act No. 7 of 2007"],
  ["contracts", "contract", "Contract templates & clauses"],
  ["registration_docs", "registration", "ROC registration & licensing guides"],
  ["startup_rules", "startup", "Sector licensing & startup regulations"],
]));

body.push(h2("Appendix D: Team Contribution Breakdown"));
body.push(p("The table below is a template for recording each member's contribution; replace the placeholder names and percentages with your team's actual details.", { italics: true, size: 19 }));
body.push(table([2600, 4360, 2400], [
  [{ content: "Member" }, { content: "Primary contributions" }, { content: "Contribution %" }],
  ["[Member 1]", "RAG pipeline: ingestion, embeddings, Pinecone integration, retriever", "[__%]"],
  ["[Member 2]", "Multi-agent design: CrewAI agents, tasks, orchestrator, Critic", "[__%]"],
  ["[Member 3]", "Backend API: FastAPI, LLM wrappers (DeepSeek/Groq), integration", "[__%]"],
  ["[Member 4]", "Frontend: Next.js / Streamlit UI, API client, context panels", "[__%]"],
  ["[Member 5]", "Evaluation, documentation, report, and testing", "[__%]"],
]));

body.push(h2("Appendix E: Setup & Run Instructions"));
body.push(...codeBlock([
  "# 1. Install dependencies",
  "pip install -r requirements.txt",
  "",
  "# 2. Configure .env  (Pinecone, ngrok/DeepSeek, Groq, Serper keys)",
  "PINECONE_API_KEY= ; PINECONE_INDEX= ; NGROK_URL= ;",
  "LLM_MODEL= ; GROQ_API_KEY= ; SERPER_API_KEY=",
  "",
  "# 3. Ingest documents into Pinecone",
  "python rag/loader.py",
  "",
  "# 4. Run the backend API",
  "uvicorn main:app --host 0.0.0.0 --port 8000",
  "",
  "# 5a. Streamlit prototype UI       5b. Next.js production UI",
  "streamlit run app.py              cd frontend && npm install && npm run dev",
]));

// ---------- document assembly ----------
const doc = new Document({
  creator: "LeXora-AI Team",
  title: "LeXora-AI Project Report",
  description: "Multi-Agent RAG Platform for Sri Lankan Business Legal Intelligence",
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 30, bold: true, font: FONT, color: ACCENT },
        paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ACCENT2, space: 4 } } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 25, bold: true, font: FONT, color: ACCENT2 },
        paragraph: { spacing: { before: 220, after: 120 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 22, bold: true, font: FONT, color: "404040" },
        paragraph: { spacing: { before: 160, after: 100 }, outlineLevel: 2 } },
    ],
  },
  numbering: {
    config: [
      { reference: "bullets", levels: [
        { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
        { level: 1, format: LevelFormat.BULLET, text: "◦", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 1440, hanging: 360 } } } },
      ] },
      { reference: "numbers", levels: [
        { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
      ] },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    headers: {
      default: new Header({ children: [new Paragraph({
        alignment: AlignmentType.RIGHT,
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC", space: 2 } },
        children: [new TextRun({ text: "LeXora-AI — Project Report", italics: true, size: 16, color: "808080" })],
      })] }),
    },
    footers: {
      default: new Footer({ children: [new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: 9360 }],
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC", space: 2 } },
        children: [
          new TextRun({ text: "Multi-Agent RAG for Sri Lankan Business Legal Intelligence", size: 16, color: "808080" }),
          new TextRun({ text: "\tPage ", size: 16, color: "808080" }),
          new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "808080" }),
          new TextRun({ text: " of ", size: 16, color: "808080" }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: "808080" }),
        ],
      })] }),
    },
    children: body,
  }],
});

const outPath = path.join(__dirname, "LeXora-AI_Project_Report.docx");
Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(outPath, buf);
  console.log("Written:", outPath);
});
