# ConsultOS – User Flows

---

## Document Control

| Field         | Value                     |
| ------------- | ------------------------- |
| Document Name | User Flows                |
| Product       | ConsultOS                 |
| Version       | 1.0                       |
| Status        | Draft                     |
| Author        | Sumith Perika             |
| Reviewer      | AI Business Analyst Agent |
| Last Updated  | 1 July 2026               |

---

# Purpose

This document defines the primary user flows for ConsultOS. These flows describe how users interact with the platform from onboarding to generating implementation-ready software consulting deliverables.

The user flows serve as the foundation for:

- User Experience Design
- Functional Requirements
- User Stories
- Wireframes
- API Design
- Backend Development
- Testing
- AI Agent Workflows

---

# Master User Flow

```text
Landing Page
      │
      ▼
Authentication
      │
      ▼
Dashboard
      │
      ▼
Create Project
      │
      ▼
Project Workspace
      │
      ▼
Discovery Session
      │
      ▼
Requirement Analysis
      │
      ▼
Business Rules
      │
      ▼
Solution Design
      │
      ▼
Documentation Generation
      │
      ▼
Review & Approval
      │
      ▼
Export Deliverables
      │
      ▼
Archive Project
```

---

# User Flow Catalogue

| Flow ID | User Flow                | Priority | Status |
| ------- | ------------------------ | -------- | ------ |
| UF-001  | User Authentication      | High     | Draft  |
| UF-002  | Dashboard                | High     | Draft  |
| UF-003  | Create Project           | High     | Draft  |
| UF-004  | Project Workspace        | High     | Draft  |
| UF-005  | Discovery Session        | High     | Draft  |
| UF-006  | Requirement Engineering  | High     | Draft  |
| UF-007  | Solution Design          | High     | Draft  |
| UF-008  | Documentation Generation | High     | Draft  |
| UF-009  | Knowledge Base Search    | Medium   | Draft  |
| UF-010  | AI Agent Collaboration   | Medium   | Draft  |
| UF-011  | Export Deliverables      | High     | Draft  |
| UF-012  | Project Settings         | Low      | Draft  |

---

# UF-001 – User Authentication

## Objective

Allow users to securely sign in and access the ConsultOS platform.

### Preconditions

- User has a registered account.

### Main Flow

```text
START

↓

Open Landing Page

↓

Click "Get Started"

↓

Login Screen

↓

Enter Credentials

↓

Authenticate

↓

Success?

├── Yes → Dashboard
└── No → Show Error Message

↓

END
```

### Alternate Flows

- Invalid credentials
- Forgot password
- OAuth login (Google/Microsoft)

### Postconditions

- User session created.
- Dashboard loaded.

---

# UF-002 – Dashboard

## Objective

Provide an overview of projects, recent activities, AI recommendations, and quick actions.

### Main Flow

```text
START

↓

User Login

↓

Dashboard Loads

↓

Display

• Recent Projects

• AI Recommendations

• Recent Documents

• Notifications

↓

User Selects Project

↓

Open Project Workspace

↓

END
```

---

# UF-003 – Create Project

## Objective

Allow users to create a new software consulting project.

### Main Flow

```text
START

↓

Dashboard

↓

Click "New Project"

↓

Enter Project Name

↓

Select Industry

↓

Select Project Type

↓

Upload Existing Documents?

├── Yes
│      ↓
│   AI analyzes uploaded files
│
└── No

↓

Create Project

↓

Initialize AI Context

↓

Open Project Workspace

↓

END
```

### Alternate Flows

- Duplicate project name
- Missing required fields
- Upload failure

---

# UF-004 – Project Workspace

## Objective

Provide a centralized workspace for managing project activities, documentation, and AI collaboration.

### Main Flow

```text
START

↓

Select Project

↓

Load Project Workspace

↓

Display

• Project Health

• Requirements

• Open Questions

• Recent Documents

• AI Agents

• Activity Timeline

↓

User selects module

↓

Continue Project Work

↓

END
```

---

# UF-005 – Discovery Session

## Objective

Capture business requirements through AI-assisted stakeholder interviews.

### Main Flow

```text
START

↓

Start Discovery Session

↓

AI asks structured questions

↓

Capture Stakeholder Responses

↓

Extract Requirements

↓

Identify Business Rules

↓

Detect Missing Information

↓

Generate Discovery Summary

↓

Save to Knowledge Base

↓

END
```

---

# UF-006 – Requirement Engineering

## Objective

Transform discovery insights into structured business requirements.

### Main Flow

```text
START

↓

Discovery Completed

↓

Generate Functional Requirements

↓

Generate Non-Functional Requirements

↓

Generate User Stories

↓

Generate Acceptance Criteria

↓

Review Requirements

↓

Approve

↓

Save

↓

END
```

---

# UF-007 – Solution Design

## Objective

Generate a technical solution based on approved requirements.

### Main Flow

```text
START

↓

Requirements Approved

↓

Generate Solution Architecture

↓

Suggest Database Design

↓

Generate API Specifications

↓

Suggest Technology Stack

↓

Review Architecture

↓

Approve

↓

END
```

---

# UF-008 – Documentation Generation

## Objective

Automatically generate consulting deliverables.

### Main Flow

```text
START

↓

Select Deliverable

↓

Choose Document Type

↓

AI Generates Document

↓

Review

↓

Edit (if required)

↓

Approve

↓

Save to Project

↓

END
```

Supported Deliverables

- BRD
- FRD
- SOW
- User Stories
- Functional Specifications
- Technical Specifications
- API Documentation
- Test Cases
- Proposal
- Presentation

---

# UF-009 – Knowledge Base Search

## Objective

Allow users to retrieve historical project information using semantic search.

### Main Flow

```text
START

↓

Open Knowledge Base

↓

Enter Search Query

↓

Semantic Search

↓

Display Matching Results

↓

Open Selected Document

↓

END
```

---

# UF-010 – AI Agent Collaboration

## Objective

Coordinate specialist AI agents to perform consulting tasks collaboratively.

### Participating Agents

- Chief AI Agent
- Business Analyst Agent
- Solution Architect Agent
- Project Manager Agent
- Research Agent
- Documentation Agent
- Knowledge Base Agent

### Flow

```text
User Request

↓

Chief AI Agent

↓

Assign Task

↓

Specialist Agent

↓

Generate Output

↓

Chief AI Review

↓

Present Results

↓

Save to Knowledge Base
```

---

# UF-011 – Export Deliverables

## Objective

Export project deliverables in various formats.

Supported Formats

- PDF
- DOCX
- PPTX
- XLSX

### Main Flow

```text
START

↓

Select Documents

↓

Choose Export Format

↓

Generate Export Package

↓

Download

↓

END
```

---

# UF-012 – Project Settings

## Objective

Manage project configuration and access.

Users can:

- Rename project
- Archive project
- Invite collaborators
- Manage permissions
- Configure AI preferences
- Delete project

---

# Related Documents

- Vision.md
- Product_Goals.md
- User_Journey.md
- Functional_Requirements.md
- Information_Architecture.md
- System_Architecture.md

---

# Revision History

| Version | Date         | Author     | Description   |
| ------- | ------------ | ---------- | ------------- |
| 1.0     | 10 June 2026 | Sumith Bob | Initial draft |
