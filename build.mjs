// build.mjs - trasforma il codice sorgente di src/ nei file compilati di assets/
// Si lancia con:  npm run build   (serve solo dopo aver modificato qualcosa in src/)
import { build, context } from "esbuild";

const options = {
  entryPoints: { app: "src/main.jsx" }, // punto di partenza dell'app
  outdir: "assets",                      // crea assets/app.js e assets/app.css
  bundle: true,                          // mette React + i nostri file + places.json in UN solo file
  format: "iife",                        // script classico: funziona con il doppio clic su index.html
  jsx: "automatic",                      // traduce il JSX in JavaScript normale
  minify: true,                          // rende il file piccolo (e illeggibile, di proposito)
  external: ["*.jpg"],                   // non tocca i percorsi delle immagini (cartella images/)
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "info",
};

if (process.argv.includes("--watch")) {
  const ctx = await context(options);
  await ctx.watch(); // ricompila ogni volta che salvi un file
  console.log("In ascolto su src/ ... premi Ctrl+C per fermare");
} else {
  await build(options);
}
