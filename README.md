# Agent-Office - 3D Data Analyst Workspace

A 3D pixel animated office environment with multi-agent orchestration for data analysis workflows. Works offline-first with optional online sync.

## Features

- **3D Voxel Office**: Pixel-art style office environment built with Three.js
- **Multi-Agent Orchestration**: Four specialized agents for data analysis
  - `InformationGatherAgent` - Fetches data from uploaded files
  - `DataCleanerAgent` - Cleans and validates data
  - `DesignerAgent` - Creates visual layouts
  - `FormatAgent` - Exports to Excel, CSV, JSON
- **Offline-First**: IndexedDB storage, works without internet
- **Real-time Visualization**: Agents animate as they work

## Agent Workflow

```
┌─────────────────┐
│  File Uploader  │
└────────┬────────┘
         │ files
         ▼
┌─────────────────┐
│ Information     │ ◄──┐
│ Gather Agent    │    │
└────────┬────────┘    │
         │ data        │
         ▼             │
┌─────────────────┐    │
│ Data Cleaner    │    │
│ Agent           │    │
└────────┬────────┘    │
         │ cleaned     │
         ▼             │
┌─────────────────┐    │
│ Designer Agent  │    │
└────────┬────────┘    │
         │ layouts     │
         ▼             │
┌─────────────────┐    │
│ Format Agent    │ ───┘
│ (Excel/CSV)     │
└─────────────────┘
```

## Development

```bash
npm install
npm run dev
```

The app runs at http://localhost:5173

## Architecture

The project follows patterns from the EdgeDash repository:
- State-driven orchestration
- Agent protocol with single goal & stop conditions
- Deterministic storage layer
- Comprehensive cycle logging

## Tech Stack

- **Frontend**: React + TypeScript
- **3D Engine**: Three.js
- **Storage**: IndexedDB
- **Build**: Vite

🤖 Generated with [Claude Code](https://claude.com/claude-code)
