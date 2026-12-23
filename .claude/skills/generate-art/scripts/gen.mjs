// Runs Codex image jobs with limited concurrency. usage: gen.mjs jobs.json outDir workDir concurrency
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawn } from "node:child_process";
const [jobsFile, outDir, workDir, conc = "4"] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, "utf8")); fs.mkdirSync(outDir, { recursive: true });
const pending = jobs.filter((j) => !fs.existsSync(path.join(outDir, j.name + ".png")));
const run = (job) => new Promise((resolve) => {
  const dir = path.join(workDir, job.name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const prompt = `${job.prompt}\n\nGenerate exactly one image with your built-in image_gen tool (transparent_background: ${!job.opaque}), passing the attached image(s) to image_gen as reference image(s). Then copy into the current directory as result.png the exact file path that image_gen returned for THIS call (it is under $CODEX_HOME/generated_images/<this session id>/). Never pick a file by most-recent time and never copy from another session folder or an attached reference. Do not generate more than one image.`;
  const args = ["exec", "--skip-git-repo-check", "--sandbox", "workspace-write", ...(job.images ?? []).map((i) => `--image=${i}`), prompt];
  const p = spawn("codex", args, { cwd: dir, stdio: ["ignore", fs.openSync(path.join(dir, "log.txt"), "w"), "pipe"] });
  let err = ""; p.stderr.on("data", (d) => { err += d; });
  p.on("close", (code) => {
    const res = path.join(dir, "result.png");
    recoverImage(err, res);
    if (fs.existsSync(res)) { fs.copyFileSync(res, path.join(outDir, job.name + ".png")); console.log("ok  ", job.name); } else console.log("FAIL", job.name, "exit", code);
    resolve();
  });
});
/** The session's folder wins over result.png: with jobs in parallel, Codex sometimes copies another job's image, or none. */
function recoverImage(log, res) {
  const id = log.match(/session id:\s*([0-9a-f-]+)/i)?.[1]; if (!id) return;
  const folder = path.join(process.env.CODEX_HOME ?? path.join(os.homedir(), ".codex"), "generated_images", id);
  const images = fs.existsSync(folder) ? fs.readdirSync(folder).filter((f) => f.endsWith(".png")) : [];
  if (images.length === 1) fs.copyFileSync(path.join(folder, images[0]), res);
}
const queue = [...pending]; await Promise.all(Array.from({ length: Number(conc) }, async () => { while (queue.length) await run(queue.shift()); }));
