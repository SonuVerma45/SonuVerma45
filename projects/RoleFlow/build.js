import { build } from "esbuild";
import fs from "node:fs";
for (const dir of ["dist", "full"]) {
  await build({
    entryPoints: ["app.jsx"],
    bundle: true,
    minify: true,
    outfile: dir + "/app.js",
    define: {
      DEMO: String(dir === "dist"),
      "process.env.NODE_ENV": '"production"',
    },
    legalComments: "inline",
  });
  const html =
    '<!doctype html><html lang="en"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>RoleFlow | Job Tracker</title><style>' +
    fs.readFileSync("style.css", "utf8") +
    '</style><body><div id="root"></div><script>' +
    fs
      .readFileSync(dir + "/app.js", "utf8")
      .replaceAll("</script", "<\\/script") +
    "</script></body></html>";
  fs.writeFileSync(dir + "/index.html", html);
  fs.unlinkSync(dir + "/app.js");
}
