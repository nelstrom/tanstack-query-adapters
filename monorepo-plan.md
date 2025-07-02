# Plan for Converting to a pnpm Monorepo

This plan outlines the steps and file contents required to convert the `lit-query` project into a pnpm monorepo with the `lit-query` library and the `demo` as separate packages.

**1. Directory Structure**

```mermaid
graph LR
  root((Project Root))
  packages(packages/) --> lit-query(lit-query/)
  packages --> demo(demo/)
  root --> pnpm-workspace.yaml
  root --> package.json
  lit-query --> package.json
  demo --> package.json
```

**2. Root `package.json`**

```json
{
  "name": "lit-query-monorepo",
  "private": true,
  "version": "1.0.0",
  "description": "A pnpm monorepo for lit-query and its demo",
  "scripts": {
    "build": "pnpm -r build",
    "test": "pnpm -r test",
    "lint": "pnpm -r lint"
  },
  "license": "MIT"
}
```

**3. `pnpm-workspace.yaml`**

```yaml
packages:
  - 'packages/*'
```

**4. `packages/lit-query/package.json`**

Modify the existing `lit-query/package.json` to be located at `packages/lit-query/package.json`. The following changes are needed:

*   Update the `name` field to `@nelstrom/lit-query` (replace `nelstrom` with your organization name or a suitable scope).
*   Adjust the `start` script to work from the new location.

```json
{
  "name": "@nelstrom/lit-query",
  "type": "module",
  "version": "0.0.1",
  "description": "A Tanstack Query adapter for Lit",
  "main": "dist/index.js",
  "module": "dist/index.mjs",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "rollup -c",
    "test": "web-test-runner",
    "start": "wds --config web-dev-server.config.mjs --node-resolve --open ../demo/index.html --watch",
    "start:provider": "wds --node-resolve --open ../demo/index-provider.html --watch"
  },
  "dependencies": {
    "@tanstack/query-core": "^5.51.1",
    "lit": "^3.1.4",
    "@lit/context": "^1.0.0"
  },
  "devDependencies": {
    "@web/dev-server-esbuild": "^1.0.2",
    "@web/dev-server-rollup": "^0.6.1",
    "@rollup/plugin-replace": "^5.0.7",
    "@remcovaes/web-test-runner-vite-plugin": "^1.2.2",
    "@rollup/plugin-typescript": "^12.1.4",
    "@types/chai": "^4.3.11",
    "@types/mocha": "^10.0.10",
    "@web/test-runner": "^0.17.0",
    "chai": "^5.2.0",
    "@open-wc/testing-helpers": "^2.0.0",
    "esm": "^3.2.25",
    "mocha": "^11.7.1",
    "rollup": "^4.18.0",
    "ts-node": "^10.9.2",
    "typescript": "^5.5.3"
  }
}
```

**5. `packages/demo/package.json`**

Create a new `package.json` file at `packages/demo/package.json` with the following contents:

```json
{
  "name": "@nelstrom/lit-query-demo",
  "version": "0.0.0",
  "description": "Demo application for lit-query",
  "private": true,
  "scripts": {
    "start": "wds --node-resolve --open index.html --watch"
  },
  "dependencies": {
    "@nelstrom/lit-query": "workspace:*"
  },
  "devDependencies": {
    "@web/dev-server": "^0.4.1"
  }
}