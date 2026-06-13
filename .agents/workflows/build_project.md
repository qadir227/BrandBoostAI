---
description: How to install dependencies and build the project
---

# Build Project

This workflow installs dependencies and builds the production version of the project.

## Steps

1. **Load Node.js Environment** (Required if using nvm)
// turbo
```bash
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 24
```

2. **Install Dependencies**
// turbo
```bash
npm install --legacy-peer-deps
```

3. **Compile and Build**
// turbo
```bash
npm run build
```
