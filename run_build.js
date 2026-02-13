const { execSync } = require("child_process");
const fs = require("fs");

try {
    const output = execSync("npx next build", {
        cwd: __dirname,
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "pipe"],
        timeout: 120000,
    });
    fs.writeFileSync(__dirname + "/build_log.txt", "BUILD SUCCESS:\n" + output);
} catch (err) {
    const msg = `BUILD FAILED:\nstdout: ${err.stdout || ""}\nstderr: ${err.stderr || ""}\nmessage: ${err.message || ""}`;
    fs.writeFileSync(__dirname + "/build_log.txt", msg);
}
