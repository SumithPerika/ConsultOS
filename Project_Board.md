# ConsultOS Project Board

## Sprint Information

| Sprint   | Goal                              | Status         |
| -------- | --------------------------------- | -------------- |
| Sprint 1 | Foundation & Architecture         | ✅ Completed   |
| Sprint 2 | Landing Page & Wizard             | ✅ Completed   |
| Sprint 3 | Backend Persistence & Discovery   | ✅ Completed   |
| Sprint 4 | Multi-Agent Deliverables & Deploy | ✅ Completed   |

---

# Backlog

| ID      | Task                                    | Priority | Status  |
| ------- | --------------------------------------- | -------- | ------- |
| COS-001 | Repository & Environment Setup          | High     | ✅ Done |
| COS-002 | Next.js 15 & Tailwind v4 Setup          | High     | ✅ Done |
| COS-003 | Landing Page                            | High     | ✅ Done |
| COS-004 | Product Vision & Architecture Docs      | High     | ✅ Done |
| COS-005 | Project Creation Wizard & Persistence   | High     | ✅ Done |
| COS-006 | Projects Directory & Editable Settings  | High     | ✅ Done |
| COS-007 | Document Upload, Docling & Chunking     | High     | ✅ Done |
| COS-008 | Voice Dictation & Audio Transcription   | High     | ✅ Done |
| COS-009 | Discovery Synthesis & Insights          | High     | ✅ Done |
| COS-010 | Requirements CRUD & AI Epic Generation  | High     | ✅ Done |
| COS-011 | Multi-Agent Orchestration & Status API  | High     | ✅ Done |
| COS-012 | AI Deliverable Generation & .md Export  | High     | ✅ Done |
| COS-013 | JWT Authentication & Project Ownership  | High     | ✅ Done |
| COS-014 | Automated API Tests & Docker Deployment | High     | ✅ Done |
| COS-015 | Object Storage & Background Queue Worker| Medium   | ⏳ Next |

---

# Risks

| Risk                | Impact | Mitigation                                         |
| ------------------- | ------ | -------------------------------------------------- |
| AI Provider Spikes  | Medium | 45s timeout + fallback model in `AIClient`         |
| Ephemeral Disk      | Medium | Configurable `UPLOAD_DIR` + Docker volume mount    |
| Documentation Drift | Low    | Update docs alongside schema and API changes       |
