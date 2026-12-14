# Vitest mocking
Source: https://vitest.dev/api/vi.html (checked 2026-12-14)
- `vi.mock` is hoisted above imports; use `vi.hoisted` for variables the factory needs.
- Factory may be async and get `importOriginal` for partial mocks; default exports need a `default` key.
- `vi.stubGlobal` / `vi.unstubAllGlobals()`, `vi.stubEnv` / `vi.unstubAllEnvs()` restore cleanly; direct assignment does not.
- `vi.doMock` is not hoisted: only later dynamic `import()` sees it.
- `vi.resetModules()` clears the module cache but not the mock registry.
- Repo gotcha: server.ts caches its Supabase client in a module variable, so mock the package (not `admin()` alone) because internal calls bypass a mocked export.
