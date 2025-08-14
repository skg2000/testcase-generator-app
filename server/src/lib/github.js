
import { Octokit } from "@octokit/rest";

const CODE_EXTS = [".js",".jsx",".ts",".tsx",".py",".java",".go",".rb",".cs",".php",".cpp",".c",".h",".m",".mm"];

function extOf(path){
  const i = path.lastIndexOf(".");
  return i >= 0 ? path.slice(i) : "";
}

export async function fetchRepoTree({ owner, repo, branch = "main", auth }) {
  const octokit = new Octokit({ auth });
  const { data: ref } = await octokit.git.getRef({ owner, repo, ref: `heads/${branch}` });
  const commitSha = ref.object.sha;
  const { data: commit } = await octokit.git.getCommit({ owner, repo, commit_sha: commitSha });
  const { data: tree } = await octokit.git.getTree({ owner, repo, tree_sha: commit.tree.sha, recursive: "true" });
  const files = tree.tree
    .filter((t) => t.type === "blob")
    .map((t) => ({ path: t.path }))
    .filter((f) => CODE_EXTS.includes(extOf(f.path)));
  return files;
}

export async function fetchFileContent({ owner, repo, branch = "main", path, auth }) {
  const octokit = new Octokit({ auth });
  const { data } = await octokit.repos.getContent({ owner, repo, path, ref: branch });
  const buff = Buffer.from(data.content, "base64");
  return buff.toString("utf-8");
}

export async function createOrUpdateFilesAndPR({ owner, repo, baseBranch, newBranch, files, title, body, auth }) {
  const octokit = new Octokit({ auth });

  // 1. Get base SHA
  const { data: baseRef } = await octokit.git.getRef({ owner, repo, ref: `heads/${baseBranch}` });
  const baseSha = baseRef.object.sha;

  // 2. Create new branch
  await octokit.git.createRef({
    owner, repo,
    ref: `refs/heads/${newBranch}`,
    sha: baseSha
  });

  // 3. For each file, create/update in the new branch
  for (const f of files) {
    const path = f.path;
    const content = Buffer.from(f.content, "utf-8").toString("base64");

    // Try to get existing file SHA (optional)
    let sha = undefined;
    try {
      const { data: existing } = await octokit.repos.getContent({ owner, repo, path, ref: newBranch });
      sha = existing.sha;
    } catch (e) {
      // new file
    }

    await octokit.repos.createOrUpdateFileContents({
      owner, repo, path,
      message: `chore(tests): add ${path}`,
      content,
      branch: newBranch,
      sha
    });
  }

  // 4. Create PR
  const { data: pr } = await octokit.pulls.create({
    owner, repo,
    title, body,
    head: newBranch,
    base: baseBranch
  });

  return { url: pr.html_url, number: pr.number };
}
