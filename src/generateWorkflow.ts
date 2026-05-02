export type WorkflowMode = "command" | "script" | "tests" | "build";

export interface WorkflowOptions {
  name: string;
  mode: WorkflowMode;
  version: string;
  oses: string[];
  cache: boolean;
  licenseToken: boolean;
  command: string;
  script: string;
  tasks: string;
  junit: boolean;
  coverage: boolean;
  report: boolean;
}

function indent(lines: string[], spaces: number): string[] {
  const prefix = " ".repeat(spaces);
  return lines.map((line) => (line ? `${prefix}${line}` : line));
}

function quote(value: string): string {
  return JSON.stringify(value);
}

function buildRunner(options: WorkflowOptions): string[] {
  if (options.oses.length <= 1) {
    return [`runs-on: ${options.oses[0] ?? "ubuntu-latest"}`];
  }

  return [
    "strategy:",
    "  fail-fast: false",
    "  matrix:",
    `    os: [${options.oses.join(", ")}]`,
    "runs-on: ${{ matrix.os }}"
  ];
}

function buildActionStep(options: WorkflowOptions): string[] {
  if (options.mode === "command") {
    return [
      "- uses: baltamatica-actions/run-command@v1",
      "  with:",
      `    command: ${quote(options.command || "disp('hello from Baltamatica')")}`
    ];
  }

  if (options.mode === "script") {
    return [
      "- uses: baltamatica-actions/run-command@v1",
      "  with:",
      `    script: ${quote(options.script || "ci/check.m")}`
    ];
  }

  if (options.mode === "tests") {
    const lines = ["- uses: baltamatica-actions/run-tests@v1"];
    const inputs: string[] = [];
    if (options.junit) {
      inputs.push("test-results-junit: test-results/results.xml");
    }
    if (options.coverage) {
      inputs.push("code-coverage-cobertura: coverage/coverage.xml");
    }
    if (options.report) {
      inputs.push("report: test-results/report.html");
    }
    if (inputs.length) {
      lines.push("  with:", ...indent(inputs, 4));
    }
    return lines;
  }

  return [
    "- uses: baltamatica-actions/run-build@v1",
    "  with:",
    `    tasks: ${quote(options.tasks || "test package")}`
  ];
}

export function generateWorkflow(options: WorkflowOptions): string {
  const lines: string[] = [
    `name: ${options.name || "Baltamatica CI"}`,
    "",
    "on:",
    "  push:",
    "  pull_request:",
    "",
    "jobs:",
    "  baltamatica:"
  ];

  lines.push(...indent(buildRunner(options), 4));

  if (options.licenseToken) {
    lines.push(
      "    env:",
      "      BALTAMATICA_LICENSE_TOKEN: ${{ secrets.BALTAMATICA_LICENSE_TOKEN }}"
    );
  }

  lines.push(
    "    steps:",
    "      - uses: actions/checkout@v6",
    "      - uses: baltamatica-actions/setup-baltamatica@v1",
    "        with:",
    `          version: ${quote(options.version || "latest")}`,
    `          cache: ${options.cache ? "true" : "false"}`,
    ...indent(buildActionStep(options), 6)
  );

  if (options.mode === "tests" && (options.junit || options.coverage || options.report)) {
    lines.push(
      "      - uses: actions/upload-artifact@v7",
      "        if: always()",
      "        with:",
      "          name: baltamatica-test-results",
      "          path: |",
      "            test-results/",
      "            coverage/"
    );
  }

  return `${lines.join("\n")}\n`;
}
