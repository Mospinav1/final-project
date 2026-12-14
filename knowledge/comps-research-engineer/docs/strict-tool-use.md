# Strict tool use (checked 2026-12-14)
Source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use (schema subset: https://platform.claude.com/docs/en/build-with-claude/structured-outputs#json-schema-limitations)

- Set `strict: true` at the top level of the tool (beside name, description, input_schema). Grammar-constrained sampling then guarantees `input` matches the schema and `name` is valid.
- Use `additionalProperties: false` and list every property in `required` (nullable via `type: ["string","null"]`), as AeroPrice does.
- Only a subset of JSON Schema is supported; check the structured-outputs page before adding minimum/maximum/pattern etc.
- Schemas are cached up to 24 h; no PHI in schemas. Computer/browser toolsets reject `strict`.
- Not covered in the docs read: behaviour when output is cut off by `max_tokens`. Our rule: discard a report when `stop_reason == "max_tokens"`; still validate with zod.
