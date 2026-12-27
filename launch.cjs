const fs = require("fs"),
  path = require("path"),
  cp = require("child_process");
const local = path.resolve("runtime", "node.exe");
const node =
  process.platform === "win32" && fs.existsSync(local)
    ? local
    : process.execPath;
const args = process.argv.slice(2);
if (args[0] === "dev" && !args.includes("-H"))
  args.push("-H", "127.0.0.1", "-p", "3100");
const result = cp.spawnSync(
  node,
  [require.resolve("next/dist/bin/next"), ...args],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      PATH: path.dirname(node) + path.delimiter + process.env.PATH,
    },
  },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
