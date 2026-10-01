// Генерує Postman-колекцію з public/openapi.yaml -> docs/postman-collection.json
// (ТЗ, розділ 23: Postman). Запуск: npm run docs:postman
import { readFileSync, writeFileSync } from "node:fs";
import Converter from "openapi-to-postmanv2";

const spec = readFileSync(new URL("../public/openapi.yaml", import.meta.url), "utf8");

Converter.convert({ type: "string", data: spec }, { folderStrategy: "Tags", requestParametersResolution: "Example" }, (error, result) => {
  if (error || !result.result) {
    console.error("Postman conversion failed:", error?.message ?? result?.reason);
    process.exit(1);
  }
  const collection = result.output[0].data;
  collection.info.name = "Prometheus-клон API";
  writeFileSync(new URL("../docs/postman-collection.json", import.meta.url), JSON.stringify(collection, null, 2) + "\n");
  console.log(`Wrote docs/postman-collection.json (${collection.item.length} folders)`);
});
