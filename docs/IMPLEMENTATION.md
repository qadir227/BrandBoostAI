# BrandBoost AI: Implementation & Technology Stack

This document outlines the technical architecture and tools used to build the BrandBoost AI prototype.

## Core Technology Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router) - Leveraging Server Components for performance and Server Actions for AI orchestration.
- **Language**: [TypeScript](https://www.typescriptlang.org/) - Ensuring type safety across AI schemas and UI components.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) - A utility-first CSS framework for rapid, responsive UI development.
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/) - High-quality, accessible components built on Radix UI.
- **Icons**: [Lucide React](https://lucide.dev/) - A clean and consistent icon library.

## Generative AI Integration (Genkit)

The application uses **Firebase Genkit** for advanced AI agent orchestration:

- **Model**: `googleai/gemini-2.5-flash` - Chosen for its high speed and strong multimodal reasoning.
- **Prompt Management**: `ai.definePrompt` - Used to manage structured prompts with Handlebars templating for brand-aware generation.
- **Workflow Orchestration**: `ai.defineFlow` - Encapsulates complex logic, such as the self-feedback loops and brand discovery crawls.
- **Agentic Capabilities**:
  - **Tool Calling**: Used in `brand-voice-analysis.ts` to simulate website crawling and data extraction.
  - **Self-Feedback Loop**: Implemented in `self-feedback-loop.ts`, where the agent critiques and improves its own output (iteration cycles) before presenting it to the user.

## Application Architecture

### 1. Brand DNA Engine
- **Discovery**: Takes URLs (Website, LinkedIn, Instagram) and uses an AI agent to extract Mission, Voice, and Visual Identity.
- **Storage**: Currently managed via local state, ready for Firestore integration.

### 2. Creative Studio
- **Intent to Asset**: Converts a simple user intent into a full social post (Caption + Image Description + Text Overlay).
- **Cross-Platform Optimization**: A platform-agnostic generation logic that ensures content looks native on both LinkedIn and Instagram.
- **Live Feed Preview**: A custom-built React component that simulates a "Social Wall" to give users an authentic preview.

### 3. Integration Management
- **Credential Storage**: Dedicated UI for managing OAuth Redirect URLs, Client IDs, and Access Tokens for social platforms.
- **Simulation**: Posting flows are simulated with realistic latency and feedback to demonstrate the end-to-end user experience.

## Image Handling
- **Placeholder Engine**: Uses a centralized `placeholder-images.json` configuration.
- **Optimization**: Leverages `next/image` with workstation-specific configuration to handle remote assets and dynamic seeds.
