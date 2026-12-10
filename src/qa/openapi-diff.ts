/**
 * OpenAPI 3.0 Breaking-Change Diff Engine
 * =======================================
 * Compares a baseline OpenAPI spec snapshot against the live spec and reports:
 *   - BREAKING changes (removed path, removed method, new required request field, removed response field)
 *   - NON-BREAKING additions (new path, new method)
 */

export interface OpenApiDiffResult {
  breakingChanges: string[];
  nonBreakingChanges: string[];
}

export function diffOpenApiSpecs(baseline: any, current: any): OpenApiDiffResult {
  const breakingChanges: string[] = [];
  const nonBreakingChanges: string[] = [];

  const basePaths = baseline?.paths || {};
  const currPaths = current?.paths || {};

  // Check for removed paths or methods, or tighter request/looser response contracts
  for (const [p, baseMethods] of Object.entries<any>(basePaths)) {
    if (!currPaths[p]) {
      breakingChanges.push(`REMOVED_PATH: ${p}`);
      continue;
    }
    const currMethods = currPaths[p];

    for (const [method, baseOp] of Object.entries<any>(baseMethods)) {
      if (!currMethods[method]) {
        breakingChanges.push(`REMOVED_METHOD: ${method.toUpperCase()} ${p}`);
        continue;
      }
      const currOp = currMethods[method];

      // New required requestBody fields are breaking for existing clients
      const baseReq: string[] = baseOp?.requestBody?.content?.['application/json']?.schema?.required || [];
      const currReq: string[] = currOp?.requestBody?.content?.['application/json']?.schema?.required || [];
      for (const reqField of currReq) {
        if (!baseReq.includes(reqField)) {
          breakingChanges.push(`NEW_REQUIRED_REQUEST_FIELD: ${method.toUpperCase()} ${p} -> "${reqField}"`);
        }
      }

      // Removed response properties on 200 / 201 are breaking for consumers
      for (const code of ['200', '201']) {
        const baseProps = Object.keys(baseOp?.responses?.[code]?.content?.['application/json']?.schema?.properties || {});
        const currProps = Object.keys(currOp?.responses?.[code]?.content?.['application/json']?.schema?.properties || {});
        for (const prop of baseProps) {
          if (!currProps.includes(prop)) {
            breakingChanges.push(`REMOVED_RESPONSE_FIELD: ${method.toUpperCase()} ${p} (${code}) -> "${prop}"`);
          }
        }
      }
    }
  }

  // Detect non-breaking additions
  for (const [p, currMethods] of Object.entries<any>(currPaths)) {
    if (!basePaths[p]) {
      nonBreakingChanges.push(`ADDED_PATH: ${p}`);
      continue;
    }
    for (const method of Object.keys(currMethods)) {
      if (!basePaths[p][method]) {
        nonBreakingChanges.push(`ADDED_METHOD: ${method.toUpperCase()} ${p}`);
      }
    }
  }

  return { breakingChanges, nonBreakingChanges };
}
