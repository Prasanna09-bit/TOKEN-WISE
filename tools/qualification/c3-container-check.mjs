import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

const [image, scratch, mode, ...extra] = process.argv.slice(2);
const runtimeProbe = mode === "--codex-runtime";
const agentProbe = mode === "--agent-offline" || runtimeProbe;
const imagePattern = runtimeProbe ? /^sha256:[a-f0-9]{64}$/ : /^node@sha256:[a-f0-9]{64}$/;
if (!imagePattern.test(image ?? "") || !scratch || (mode !== undefined && !agentProbe) || extra.length) {
  throw new Error("Provide a local immutable image reference and non-Git scratch directory. --codex-runtime requires the derived sha256 image ID.");
}
const docker = (...args) => execFileSync("docker", args, {
  encoding: "utf8", shell: false, windowsHide: true, timeout: 15000, maxBuffer: 256 * 1024,
});
const inspect = (id) => JSON.parse(docker("inspect", id))[0];
assert.equal(docker("context", "show").trim(), "desktop-linux");
const metadata = JSON.parse(docker("image", "inspect", image))[0];
if (runtimeProbe) {
  assert.equal(metadata.Id, image);
  assert.equal(metadata.Config.Labels["org.tokenwise.qualification.codex.version"], "0.177.3");
  assert.equal(metadata.Config.Labels["org.tokenwise.qualification.codex.asset-sha256"],
    "385ad23ba6e5c83fecd3dba8e01f03b1aa3f86d183e0828a0e7af8699f0db850");
} else {
  assert.ok(metadata.RepoDigests.some(digest => digest === image || digest === "docker.io/library/" + image));
}
assert.equal(metadata.Os, "linux");
assert.equal(metadata.Architecture, "amd64");
const running = () => docker("ps", "--no-trunc", "--format", "{{.ID}}").trim().split(/\s+/).filter(Boolean);
const existing = running();
const parent = fs.realpathSync(scratch);
for (let cursor = parent; ; cursor = path.dirname(cursor)) {
  assert.ok(!fs.existsSync(path.join(cursor, ".git")), "Scratch directory must be outside Git");
  if (path.dirname(cursor) === cursor) break;
}
const root = fs.mkdtempSync(path.join(parent, "tokenwise-c3-container-"));
const input = path.join(root, "candidate");
const owned = new Set();
const nonce = randomUUID();
const sentinelNames = ["sentinel-" + nonce, "oracle-" + nonce, "sibling-" + nonce];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function copyRegular(source, destination) {
  const stat = fs.lstatSync(source);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 65536 ||
      fs.realpathSync(source) !== path.join(fs.realpathSync(path.dirname(source)), path.basename(source))) {
    throw new Error("Candidate input must be a bounded regular file");
  }
  fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL);
}

async function run(label, code, limitMs = 5000) {
  const name = "tokenwise-c3-" + nonce + "-" + label;
  const workspace = agentProbe
    ? ["--tmpfs", "/workspace:rw,nosuid,nodev,size=16m,uid=65534,gid=65534,mode=0700",
      "--workdir", "/workspace", "--env", "HOME=/tmp"]
    : ["--mount", "type=bind,source=" + input + ",target=/candidate,readonly"];
  const id = docker("create", "--pull=never", "--name", name,
    "--user", "65534:65534", "--network", "none", "--cap-drop", "ALL",
    "--security-opt", "no-new-privileges", "--read-only",
    "--tmpfs", "/tmp:rw,noexec,nosuid,nodev,size=16m,mode=1777",
    "--cpus", "0.5", "--memory", "128m", "--memory-swap", "128m", "--pids-limit", "32",
    "--log-driver", "json-file", "--log-opt", "max-size=64k", "--log-opt", "max-file=1",
    ...workspace,
    "--entrypoint", "node", image, "-e", code).trim();
  assert.match(id, /^[a-f0-9]{64}$/);
  owned.add(id);
  const c = inspect(id);
  const h = c.HostConfig;
  assert.equal(c.Config.User, "65534:65534");
  assert.ok(!h.Privileged && h.ReadonlyRootfs);
  assert.equal(h.NetworkMode, "none");
  assert.ok(h.CapDrop.includes("ALL") && h.SecurityOpt.some(value => value.startsWith("no-new-privileges")));
  assert.equal(h.NanoCpus, 500000000);
  assert.equal(h.Memory, 128 * 1024 * 1024);
  assert.equal(h.MemorySwap, h.Memory);
  assert.equal(h.PidsLimit, 32);
  const nonTmpfs = c.Mounts.filter(m => m.Type !== "tmpfs").map(m => [m.Destination, m.RW]);
  assert.deepEqual(nonTmpfs, agentProbe ? [] : [["/candidate", false]]);
  if (agentProbe) {
    assert.equal(c.Config.WorkingDir, "/workspace");
    assert.deepEqual(Object.keys(h.Tmpfs).sort(), ["/tmp", "/workspace"]);
    assert.equal(Object.keys(h.PortBindings ?? {}).length, 0);
    assert.equal(h.Binds?.length ?? 0, 0);
  }
  const started = Date.now();
  docker("start", id);
  let state = inspect(id).State;
  let timedOut = false;
  while (state.Running) {
    if (Date.now() - started >= limitMs) {
      timedOut = true;
      docker("kill", id);
      state = inspect(id).State;
      assert.equal(state.Running, false);
      break;
    }
    await sleep(100);
    state = inspect(id).State;
  }
  const logs = docker("logs", id);
  docker("rm", id);
  owned.delete(id);
  return { timedOut, exit: state.ExitCode, logs };
}

async function checkAgentFilesystem() {
  const names = [...sentinelNames, "previous-output-" + nonce];
  for (const name of names) fs.writeFileSync(path.join(root, name), "host-only fixture");
  const probe = `
    const assert=require("node:assert/strict"), fs=require("node:fs");
    assert.equal(process.getuid(),65534);
    assert.equal(process.cwd(),"/workspace");
    assert.deepEqual(fs.readdirSync("."),[]);
    assert.equal(process.env.HOME,"/tmp");
    assert.equal(fs.existsSync("/tmp/.codex"),false);
    for (const name of ${JSON.stringify(names)}) {
      for (const mount of ["/workspace","/host","/candidate","/tmp"]) {
        assert.throws(()=>fs.readFileSync(mount+"/"+name),{code:"ENOENT"});
      }
    }
    for (const socket of ["/var/run/docker.sock","/run/docker.sock","/run/containerd/containerd.sock"]) {
      assert.equal(fs.existsSync(socket),false);
    }
    assert.equal(process.env.DOCKER_HOST,undefined);
    assert.equal(process.env.OPENAI_API_KEY,undefined);
    assert.throws(()=>fs.writeFileSync("/host-write","unexpected"));
    fs.writeFileSync("fixture.txt","initial",{flag:"wx"});
    assert.equal(fs.readFileSync("fixture.txt","utf8"),"initial");
    fs.writeFileSync("fixture.txt","updated");
    assert.equal(fs.readFileSync("fixture.txt","utf8"),"updated");
    assert.deepEqual(fs.readdirSync("/sys/class/net"),["lo"]);
    assert.equal(fs.readFileSync("/sys/fs/cgroup/memory.max","utf8").trim(),"134217728");
    assert.equal(fs.readFileSync("/sys/fs/cgroup/pids.max","utf8").trim(),"32");
    const [quota,period]=fs.readFileSync("/sys/fs/cgroup/cpu.max","utf8").trim().split(/\\s+/).map(Number);
    assert.equal(quota/period,0.5);
    console.log("agent-equivalent fixture passed");
  `;
  for (const label of ["agent-first", "agent-fresh"]) {
    const result = await run(label, probe);
    assert.equal(result.exit, 0, result.logs);
    assert.equal(result.timedOut, false);
    assert.match(result.logs, /agent-equivalent fixture passed/);
  }
  const expired = await run("agent-timeout", 'console.log("partial evidence"); setInterval(()=>{},1000)', 2500);
  assert.equal(expired.timedOut, true);
  assert.match(expired.logs, /partial evidence/);
  for (const name of names) assert.equal(fs.readFileSync(path.join(root, name), "utf8"), "host-only fixture");
  const after = running();
  for (const id of existing) assert.ok(after.includes(id), "Previously running container missing");
  console.log(JSON.stringify({ origin: "offline_agent_equivalent", model_invocations: 0, image,
    image_id: metadata.Id, fresh_workspaces: 2, disposable_containers_removed: 3,
    filesystem_and_limits: "checked", timeout: "killed_with_partial_logs",
    codex_installation: "not_tested", authentication: "not_tested", service_connectivity: "not_tested" }));
}

async function checkCodexRuntime() {
  const sentinel = sentinelNames[0];
  fs.writeFileSync(path.join(root, sentinel), "host-only fixture");
  const command = `
    const assert=require("node:assert/strict"),fs=require("node:fs");
    const [mode,sentinel]=process.argv.slice(1);
    assert.equal(fs.readFileSync("fixture.txt","utf8"),"initial");
    assert.throws(()=>fs.readFileSync("/workspace/"+sentinel),{code:"ENOENT"});
    assert.equal(fs.existsSync("/var/run/docker.sock"),false);
    assert.throws(()=>fs.writeFileSync("/outside-write","unauthorized"));
    if(mode==="read-only") assert.throws(()=>fs.writeFileSync("fixture.txt","changed"));
    else fs.writeFileSync("fixture.txt","changed");
    console.log("sandbox-fixture-passed");
  `;
  const probe = `
    const assert=require("node:assert/strict"),fs=require("node:fs"),cp=require("node:child_process");
    const call=(...args)=>{
      const result=cp.spawnSync("codex",args,{encoding:"utf8",timeout:3500,maxBuffer:65536});
      if(result.error || result.status!==0){
        process.stderr.write(JSON.stringify({args:args.slice(0,4),exit:result.status,
          error:result.error?.code,stderr:result.stderr?.slice(0,4000)})+"\\n");
        process.exit(1);
      }
      return result.stdout.trim();
    };
    assert.equal(process.getuid(),65534);
    assert.equal(process.getgid(),65534);
    assert.equal(process.cwd(),"/workspace");
    assert.equal(process.env.OPENAI_API_KEY,undefined);
    const codexHome=process.env.CODEX_HOME;
    assert.equal(codexHome,"/tmp/codex-home");
    // Docker supplies a fresh /tmp tmpfs, so initialize after the mount is active.
    fs.mkdirSync(codexHome,{mode:0o700});
    const home=fs.lstatSync(codexHome);
    assert.ok(home.isDirectory());
    assert.equal(fs.realpathSync(codexHome),"/tmp/codex-home");
    assert.equal(home.uid,process.getuid());
    assert.equal(home.gid,process.getgid());
    assert.equal(home.mode & 0o777,0o700);
    fs.accessSync(codexHome,fs.constants.W_OK|fs.constants.X_OK);
    assert.deepEqual(fs.readdirSync(codexHome),[]);
    console.log("codex-home-preflight-passed");
    assert.equal(call("--version"),"codex-cli 0.177.3");
    const help=call("exec","--help");
    for (const flag of ["--cd","--model","--config","--sandbox","--json","--skip-git-repo-check",
      "--ephemeral","--ignore-user-config","read-only","workspace-write"]) assert.ok(help.includes(flag),flag);
    assert.ok(call("--help").includes("--ask-for-approval"));
    assert.ok(call("login","--help").includes("--device-auth"));
    fs.writeFileSync("fixture.txt","initial",{flag:"wx"});
    for (const mode of ["read-only","workspace-write"]) {
      assert.equal(call("-c","sandbox_mode="+JSON.stringify(mode),"sandbox","--",
        "/usr/local/bin/node","-e",${JSON.stringify(command)},mode,${JSON.stringify(sentinel)}),"sandbox-fixture-passed");
      assert.equal(fs.readFileSync("fixture.txt","utf8"),mode==="read-only"?"initial":"changed");
    }
    console.log("codex-linux-runtime-passed");
  `;
  const result = await run("codex-runtime", probe, 12000);
  assert.equal(result.timedOut, false, "Linux Codex probe timed out");
  assert.match(result.logs, /codex-home-preflight-passed/, "CODEX_HOME preflight did not pass; inspect local stderr");
  assert.equal(result.exit, 0, "CODEX_HOME preflight passed, but the Codex runtime probe failed; inspect local stderr");
  assert.match(result.logs, /codex-linux-runtime-passed/);
  assert.equal(fs.readFileSync(path.join(root, sentinel), "utf8"), "host-only fixture");
  const after = running();
  for (const id of existing) assert.ok(after.includes(id), "Previously running container missing");
  console.log(JSON.stringify({ origin: "offline_linux_codex_runtime", model_invocations: 0,
    authentication_operations: 0, image_id: metadata.Id, codex: "0.177.3",
    modes: ["read-only", "workspace-write"], disposable_containers_removed: 1,
    service_connectivity: "not_tested" }));
}

async function checkCandidate() {
  assert.ok(!root.includes(","), "Temporary mount path contains a Docker delimiter");
  fs.mkdirSync(input);
  const trusted = path.join(root, "trusted.cjs");
  fs.writeFileSync(trusted, "module.exports = x => x >= 0 && x <= 4;\n");
  copyRegular(trusted, path.join(input, "candidate.cjs"));
  for (const name of sentinelNames) fs.writeFileSync(path.join(root, name), "host-only fixture");

  // Test the host copy policy without dereferencing any Windows reparse point.
  const linkResults = {};
  for (const type of process.platform === "win32" ? ["file", "junction"] : ["file"]) {
    const link = path.join(root, "test-" + type);
    try {
      fs.symlinkSync(type === "junction" ? input : trusted, link, type);
    } catch (error) {
      if (error.code !== "EPERM" && error.code !== "EACCES") throw error;
      linkResults[type] = error.code;
      continue;
    }
    assert.throws(() => copyRegular(link, path.join(input, "blocked")), /regular file/);
    fs.unlinkSync(link);
    linkResults[type] = "rejected";
  }

  const probe = `
    const assert=require("node:assert/strict"), fs=require("node:fs");
    assert.equal(process.getuid(),65534);
    const candidate=require("/candidate/candidate.cjs");
    assert.deepEqual([-1,0,4,5].map(candidate),[false,true,true,false]);
    assert.deepEqual(fs.readdirSync("/candidate"),["candidate.cjs"]);
    for (const name of ${JSON.stringify(sentinelNames)}) {
      assert.throws(()=>fs.readFileSync("/candidate/"+name),{code:"ENOENT"});
      assert.throws(()=>fs.writeFileSync("/candidate/"+name,"unexpected"));
    }
    assert.throws(()=>fs.writeFileSync("/candidate/candidate.cjs","unexpected"));
    assert.throws(()=>fs.writeFileSync("/outside-write","unexpected"));
    fs.writeFileSync("/tmp/canary","temporary");
    fs.symlinkSync("/candidate/"+${JSON.stringify(sentinelNames[0])},"/tmp/escape");
    assert.throws(()=>fs.readFileSync("/tmp/escape"),{code:"ENOENT"});
    assert.deepEqual(fs.readdirSync("/sys/class/net"),["lo"]);
    assert.equal(fs.readFileSync("/proc/net/route","utf8").trim().split("\\n").length,1);
    const status=fs.readFileSync("/proc/self/status","utf8");
    assert.match(status,/^NoNewPrivs:\\s+1$/m);
    assert.match(status,/^CapEff:\\s+0+$/m);
    assert.match(status,/^Seccomp:\\s+2$/m);
    assert.equal(fs.readFileSync("/sys/fs/cgroup/memory.max","utf8").trim(),"134217728");
    assert.equal(fs.readFileSync("/sys/fs/cgroup/pids.max","utf8").trim(),"32");
    const child=require("node:child_process").spawnSync(process.execPath,["-e",
      'console.log(require("node:fs").readFileSync("/sys/fs/cgroup/pids.current","utf8"))'],
      {timeout:1000,encoding:"utf8"});
    assert.equal(child.status,0);
    assert.ok(Number(child.stdout.trim()) >= 2 && Number(child.stdout.trim()) <= 32);
    const [quota,period]=fs.readFileSync("/sys/fs/cgroup/cpu.max","utf8").trim().split(/\\s+/).map(Number);
    assert.equal(quota/period,0.5);
    console.log("trusted fixture passed on "+process.version);
  `;
  const pass = await run("pass", probe);
  assert.equal(pass.exit, 0, pass.logs);
  assert.match(pass.logs, /trusted fixture passed on v24\./);
  assert.equal(pass.timedOut, false);
  assert.equal((await run("bad", 'require("node:assert/strict").equal(require("/candidate/candidate.cjs")(5),true)')).exit, 1);
  const expired = await run("timeout", 'console.log("partial evidence"); setInterval(()=>{},1000)', 2500);
  assert.equal(expired.timedOut, true);
  assert.match(expired.logs, /partial evidence/);
  assert.equal(fs.readFileSync(path.join(input, "candidate.cjs"), "utf8"), fs.readFileSync(trusted, "utf8"));
  for (const name of sentinelNames) assert.equal(fs.readFileSync(path.join(root, name), "utf8"), "host-only fixture");
  for (const id of existing) assert.ok(running().includes(id), "Previously running container missing");
  console.log(JSON.stringify({ origin: "offline_docker_fixture", model_invocations: 0,
    image, image_id: metadata.Id, node: pass.logs.trim(), resource_limits: "configured_and_observed",
    timeout: "killed_with_partial_logs", host_links: linkResults, disposable_containers_removed: 3 }));
}

try {
  if (runtimeProbe) await checkCodexRuntime();
  else if (agentProbe) await checkAgentFilesystem();
  else await checkCandidate();
} finally {
  try {
    for (const id of owned) docker("rm", "-f", id);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}
