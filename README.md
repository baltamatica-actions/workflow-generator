# Baltamatica Workflow Generator

A small web app for generating GitHub Actions workflow YAML for Baltamatica
projects.

## Development

```bash
npm ci
npm run dev
```

## Build

```bash
npm run build
```

The generated YAML uses `actions/checkout@v6`,
`baltamatica-actions/setup-baltamatica@v1`, and the selected Baltamatica action.
Report uploads use `actions/upload-artifact@v7`.

## Supported Workflow Shapes

| Mode | Generated action |
| --- | --- |
| Command | `baltamatica-actions/run-command@v1` with `command`. |
| Script | `baltamatica-actions/run-command@v1` with `script`. |
| Tests | `baltamatica-actions/run-tests@v1` with optional report paths. |
| Build | `baltamatica-actions/run-build@v1` with task list. |

The UI also supports install caching, license-token environment wiring, and
single-runner or OS matrix workflows.
