import { spawn } from "node:child_process";

const npmCli = process.env["npm_execpath"];
if (!npmCli) {
  console.error("Lancez ce script avec npm run start:local-ai.");
  process.exit(1);
}

const child = spawn(process.execPath, [npmCli, "run", "start:all"], {
  stdio: "inherit",
  env: {
    ...process.env,
    FOODLOOP_AI_ENDPOINT: "http://127.0.0.1:11434/v1/chat/completions",
    FOODLOOP_AI_MODEL: "qwen2.5:3b",
    FOODLOOP_AI_API_KEY: "ollama",
  },
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}

child.on("error", (error) => {
  console.error(
    "Impossible de démarrer FoodLoop avec Ollama local :",
    error.message,
  );
  process.exitCode = 1;
});

child.on("exit", (code, signal) => {
  process.exitCode = signal ? 1 : (code ?? 1);
});
