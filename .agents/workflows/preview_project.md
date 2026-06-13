---
description: How to preview the project locally
---

# Preview Project

This workflow starts the development server for local testing.

## Steps

1. **Load Node.js Environment** (Required if using nvm)
// turbo
```bash
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 24
```

2. **Start Dev Server**
// turbo
```bash
npm run dev
```
