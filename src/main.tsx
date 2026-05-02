import { StrictMode, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Check, Clipboard, Download, FileCode2, Hammer, Play, TerminalSquare } from "lucide-react";
import { generateWorkflow, WorkflowMode, WorkflowOptions } from "./generateWorkflow";
import "./styles.css";

const allOses = ["ubuntu-latest", "windows-latest", "macos-latest"];

function App() {
  const [mode, setMode] = useState<WorkflowMode>("command");
  const [version, setVersion] = useState("latest");
  const [cache, setCache] = useState(true);
  const [licenseToken, setLicenseToken] = useState(true);
  const [oses, setOses] = useState(["ubuntu-latest"]);
  const [command, setCommand] = useState("disp('hello from Baltamatica')");
  const [script, setScript] = useState("ci/check.m");
  const [tasks, setTasks] = useState("test package");
  const [junit, setJunit] = useState(true);
  const [coverage, setCoverage] = useState(true);
  const [report, setReport] = useState(false);
  const [copied, setCopied] = useState(false);

  const options: WorkflowOptions = {
    name: "Baltamatica CI",
    mode,
    version,
    oses,
    cache,
    licenseToken,
    command,
    script,
    tasks,
    junit,
    coverage,
    report
  };

  const yaml = useMemo(() => generateWorkflow(options), [mode, version, oses, cache, licenseToken, command, script, tasks, junit, coverage, report]);

  const toggleOs = (os: string) => {
    setOses((current) => {
      const next = current.includes(os) ? current.filter((item) => item !== os) : [...current, os];
      return next.length ? next : ["ubuntu-latest"];
    });
  };

  const copyYaml = async () => {
    await navigator.clipboard.writeText(yaml);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const downloadYaml = () => {
    const blob = new Blob([yaml], { type: "text/yaml" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = "baltamatica-ci.yml";
    link.click();
    URL.revokeObjectURL(href);
  };

  return (
    <main className="app-shell">
      <section className="workspace" aria-label="Workflow generator">
        <div className="toolbar">
          <div>
            <h1>Baltamatica Workflow Generator</h1>
            <p>Build a GitHub Actions workflow for commands, tests, or project builds.</p>
          </div>
          <div className="actions">
            <button type="button" onClick={copyYaml} title="Copy YAML">
              {copied ? <Check size={18} /> : <Clipboard size={18} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <button type="button" onClick={downloadYaml} title="Download workflow">
              <Download size={18} />
              <span>Download</span>
            </button>
          </div>
        </div>

        <div className="layout">
          <form className="panel controls">
            <fieldset>
              <legend>Action</legend>
              <div className="segmented">
                <button type="button" aria-pressed={mode === "command"} onClick={() => setMode("command")}>
                  <TerminalSquare size={17} />
                  <span>Command</span>
                </button>
                <button type="button" aria-pressed={mode === "script"} onClick={() => setMode("script")}>
                  <FileCode2 size={17} />
                  <span>Script</span>
                </button>
                <button type="button" aria-pressed={mode === "tests"} onClick={() => setMode("tests")}>
                  <Play size={17} />
                  <span>Tests</span>
                </button>
                <button type="button" aria-pressed={mode === "build"} onClick={() => setMode("build")}>
                  <Hammer size={17} />
                  <span>Build</span>
                </button>
              </div>
            </fieldset>

            <label>
              <span>Version</span>
              <input value={version} onChange={(event) => setVersion(event.target.value)} />
            </label>

            <fieldset>
              <legend>Runner</legend>
              <div className="checks">
                {allOses.map((os) => (
                  <label key={os}>
                    <input type="checkbox" checked={oses.includes(os)} onChange={() => toggleOs(os)} />
                    <span>{os}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="switches">
              <label>
                <input type="checkbox" checked={cache} onChange={(event) => setCache(event.target.checked)} />
                <span>Cache installation</span>
              </label>
              <label>
                <input type="checkbox" checked={licenseToken} onChange={(event) => setLicenseToken(event.target.checked)} />
                <span>Use license secret</span>
              </label>
            </div>

            {mode === "command" && (
              <label>
                <span>Command</span>
                <input value={command} onChange={(event) => setCommand(event.target.value)} />
              </label>
            )}
            {mode === "script" && (
              <label>
                <span>Script</span>
                <input value={script} onChange={(event) => setScript(event.target.value)} />
              </label>
            )}
            {mode === "build" && (
              <label>
                <span>Tasks</span>
                <input value={tasks} onChange={(event) => setTasks(event.target.value)} />
              </label>
            )}
            {mode === "tests" && (
              <fieldset>
                <legend>Reports</legend>
                <div className="checks">
                  <label>
                    <input type="checkbox" checked={junit} onChange={(event) => setJunit(event.target.checked)} />
                    <span>JUnit XML</span>
                  </label>
                  <label>
                    <input type="checkbox" checked={coverage} onChange={(event) => setCoverage(event.target.checked)} />
                    <span>Cobertura</span>
                  </label>
                  <label>
                    <input type="checkbox" checked={report} onChange={(event) => setReport(event.target.checked)} />
                    <span>HTML report</span>
                  </label>
                </div>
              </fieldset>
            )}
          </form>

          <section className="panel preview" aria-label="Generated workflow YAML">
            <pre>{yaml}</pre>
          </section>
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
