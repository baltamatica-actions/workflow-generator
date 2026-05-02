import { describe, expect, it } from "vitest";
import { generateWorkflow, WorkflowOptions } from "./generateWorkflow";

const base: WorkflowOptions = {
  name: "Baltamatica CI",
  mode: "command",
  version: "latest",
  oses: ["ubuntu-latest"],
  cache: true,
  licenseToken: true,
  command: "version",
  script: "ci/check.m",
  tasks: "test package",
  junit: true,
  coverage: true,
  report: false
};

describe("generateWorkflow", () => {
  it("generates run-command YAML", () => {
    const yaml = generateWorkflow(base);
    expect(yaml).toContain("baltamatica-actions/setup-baltamatica@v1");
    expect(yaml).toContain("command: \"version\"");
    expect(yaml).toContain("BALTAMATICA_LICENSE_TOKEN");
  });

  it("generates matrix YAML", () => {
    const yaml = generateWorkflow({ ...base, oses: ["ubuntu-latest", "windows-latest", "macos-latest"] });
    expect(yaml).toContain("matrix:");
    expect(yaml).toContain("runs-on: ${{ matrix.os }}");
  });

  it("generates test reports", () => {
    const yaml = generateWorkflow({ ...base, mode: "tests" });
    expect(yaml).toContain("test-results-junit");
    expect(yaml).toContain("actions/upload-artifact@v7");
  });

  it("generates script YAML", () => {
    const yaml = generateWorkflow({ ...base, mode: "script", script: "ci/check.m" });
    expect(yaml).toContain("script: \"ci/check.m\"");
  });

  it("generates build YAML", () => {
    const yaml = generateWorkflow({ ...base, mode: "build", tasks: "package" });
    expect(yaml).toContain("baltamatica-actions/run-build@v1");
    expect(yaml).toContain("tasks: \"package\"");
  });
});
