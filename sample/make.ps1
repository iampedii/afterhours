# Builds the sample projects shown in the screenshots. Run from any directory;
# it writes beside this script and replaces the three generated sample folders.
$ErrorActionPreference = "Stop"

$here = $PSScriptRoot
$nightshift = Join-Path $here "nightshift-api"
$recordStore = Join-Path $here "record-store"
$synthLab = Join-Path $here "synth-lab"

foreach ($path in @($nightshift, $recordStore, $synthLab)) {
  if (Test-Path -LiteralPath $path) {
    Remove-Item -LiteralPath $path -Recurse -Force
  }
}

function Write-Utf8File([string]$Path, [string]$Contents) {
  $parent = Split-Path -Parent $Path
  if ($parent) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
  [System.IO.File]::WriteAllText($Path, $Contents, [System.Text.UTF8Encoding]::new($false))
}

function Invoke-SampleGit([string]$Path, [string[]]$GitArgs) {
  & git -C $Path -c user.name="Sample" -c user.email="sample@example.com" @GitArgs
  if ($LASTEXITCODE -ne 0) { throw "git $($GitArgs -join ' ') failed in $Path" }
}

New-Item -ItemType Directory -Force -Path `
  (Join-Path $nightshift "src/routes"), `
  (Join-Path $nightshift "src/lib"), `
  (Join-Path $nightshift "test") | Out-Null

Write-Utf8File (Join-Path $nightshift "README.md") @'
# nightshift-api

A tiny playlist service: queue tracks, vote them up, see what plays next.

    npm start        # listens on :4000
    npm test
'@
Write-Utf8File (Join-Path $nightshift "package.json") @'
{ "name": "nightshift-api", "version": "0.3.0", "type": "module",
  "scripts": { "start": "node src/server.js", "test": "node --test" } }
'@
Write-Utf8File (Join-Path $nightshift "src/server.js") @'
import { createServer } from "node:http";
import { queue } from "./lib/queue.js";
import { tracks } from "./routes/tracks.js";

const routes = { "/tracks": tracks(queue) };

createServer((req, res) => {
  const handler = routes[new URL(req.url, "http://x").pathname];
  if (!handler) return res.writeHead(404).end();
  handler(req, res);
}).listen(4000, () => console.log("nightshift on :4000"));
'@
Write-Utf8File (Join-Path $nightshift "src/lib/queue.js") @'
// Tracks waiting to play, most-voted first; ties keep the order they arrived in.
const items = [];

export const queue = {
  add(track) { items.push({ ...track, votes: 0, at: items.length }); return track; },
  vote(id) { const t = items.find((t) => t.id === id); if (t) t.votes += 1; return t; },
  next() { return [...items].sort((a, b) => b.votes - a.votes || a.at - b.at)[0] ?? null; },
  all() { return items; },
};
'@
Write-Utf8File (Join-Path $nightshift "src/routes/tracks.js") @'
export const tracks = (queue) => (req, res) => {
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ next: queue.next(), queue: queue.all() }));
};
'@
Write-Utf8File (Join-Path $nightshift "test/queue.test.js") @'
import test from "node:test";
import assert from "node:assert/strict";
import { queue } from "../src/lib/queue.js";

test("the most-voted track plays next", () => {
  queue.add({ id: "a", title: "Midnight City" });
  queue.add({ id: "b", title: "Nightcall" });
  queue.vote("b");
  assert.equal(queue.next().id, "b");
});
'@
Invoke-SampleGit $nightshift @("init", "-q", "-b", "main")
Invoke-SampleGit $nightshift @("add", "-A")
Invoke-SampleGit $nightshift @("commit", "-qm", "Queue tracks and pick the next one by votes")
[System.IO.File]::AppendAllText((Join-Path $nightshift "src/lib/queue.js"), "`nexport const skip = (queue) => queue.all().shift();`n", [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::AppendAllText((Join-Path $nightshift "README.md"), "`n- [ ] skip the current track`n", [System.Text.UTF8Encoding]::new($false))

New-Item -ItemType Directory -Force -Path $recordStore, $synthLab | Out-Null
Write-Utf8File (Join-Path $recordStore "README.md") "# record-store`n"
Write-Utf8File (Join-Path $recordStore "crates.py") @'
print("crates")
'@
Invoke-SampleGit $recordStore @("init", "-q", "-b", "main")
Invoke-SampleGit $recordStore @("add", "-A")
Invoke-SampleGit $recordStore @("commit", "-qm", "Crates")

Write-Utf8File (Join-Path $synthLab "README.md") "# synth-lab`n"
Write-Utf8File (Join-Path $synthLab "main.rs") @'
fn main() { println!("saw"); }
'@
Invoke-SampleGit $synthLab @("init", "-q", "-b", "main")
Invoke-SampleGit $synthLab @("add", "-A")
Invoke-SampleGit $synthLab @("commit", "-qm", "Saw wave")

Write-Output "Built nightshift-api, record-store, and synth-lab in $here"
