
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { Octokit } from "@octokit/rest";
import { generateSummariesForFiles, generateTestFromSummary } from "./lib/ai.js";
import { createOrUpdateFilesAndPR, fetchRepoTree, fetchFileContent } from "./lib/github.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));

const PORT = process.env.PORT || 5050;

// Health check
app.get("/api/health", (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// List repo files (code files only) using GitHub API
app.get("/api/repos/:owner/:repo/tree", async (req, res) => {
  try {
    const { owner, repo } = req.params;
    const { branch = "main", token } = req.query;
    const auth = token || process.env.GITHUB_TOKEN;
    const files = await fetchRepoTree({ owner, repo, branch, auth });
    res.json({ files });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Fetch file contents for selected paths
app.post("/api/repos/file-contents", async (req, res) => {
  try {
    const { owner, repo, branch = "main", paths = [], token } = req.body;
    const auth = token || process.env.GITHUB_TOKEN;
    const contents = await Promise.all(paths.map(async (path) => {
      const content = await fetchFileContent({ owner, repo, branch, path, auth });
      return { path, content };
    }));
    res.json({ files: contents });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Generate summaries for selected files
app.post("/api/generate-summaries", async (req, res) => {
  try {
    const { files = [], framework = "auto" } = req.body;
    const summaries = await generateSummariesForFiles(files, framework);
    res.json({ summaries });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Generate full test from selected summary
app.post("/api/generate-test", async (req, res) => {
  try {
    const { summary, framework = "auto" } = req.body;
    const code = await generateTestFromSummary(summary, framework);
    res.json({ code });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// (Bonus) Create PR with generated files
app.post("/api/create-pr", async (req, res) => {
  try {
    const { owner, repo, baseBranch = "main", newBranch = `tests/${Date.now()}`, files = [], title = "Add generated tests", body = "Automated test generation." , token } = req.body;
    const auth = token || process.env.GITHUB_TOKEN;
    const result = await createOrUpdateFilesAndPR({ owner, repo, baseBranch, newBranch, files, title, body, auth });
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
