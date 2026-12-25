// Génère les types de l'API admin de joutio-app depuis son OpenAPI (contrat admin séparé).
//
//   npm run contract                 → openapi-admin.json de la release épinglée (package.json › joutio.app),
//                                      lue par `gh release download` (session gh, dépôt privé joutio/joutio-app)
//   npm run contract -- --file <p>   → un openapi-admin.json local (joutio-app : `mvn test -Dtest=ContractTests`, sous target/)
//
// Écrit src/lib/contract.ts, commité : un écart avec le code casse `npm run typecheck`.
import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import openapiTS, { astToString } from "openapi-typescript"

const root = new URL("..", import.meta.url)
const output = new URL("src/lib/contract.ts", root)
const args = process.argv.slice(2)
const fileIndex = args.indexOf("--file")

let source
let origin
if (fileIndex >= 0) {
  const file = args[fileIndex + 1]
  if (!file) throw new Error("--file attend un chemin vers openapi-admin.json")
  source = readFileSync(file, "utf8")
  origin = `du fichier local ${file}`
} else {
  const { joutio } = JSON.parse(
    readFileSync(new URL("package.json", root), "utf8")
  )
  const version = joutio?.app
  if (!version)
    throw new Error("package.json › joutio.app : version de joutio-app à épingler")
  source = execFileSync(
    "gh",
    [
      "release",
      "download",
      `v${version}`,
      "--repo",
      "joutio/joutio-app",
      "--pattern",
      "openapi-admin.json",
      "--output",
      "-",
    ],
    { encoding: "utf8" }
  )
  origin = `de la release v${version} de joutio/joutio-app`
}

const document = JSON.parse(source)
const ast = await openapiTS(document)
const header = `// Généré par \`npm run contract\` depuis l'OpenAPI admin de joutio-app (${document.info?.version ?? "?"}). Ne pas éditer.\n\n`
writeFileSync(output, header + astToString(ast))
console.log(`contract.ts écrit ${origin} → ${fileURLToPath(output)}`)
