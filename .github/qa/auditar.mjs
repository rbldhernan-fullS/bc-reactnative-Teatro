import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const file of process.argv.slice(2)) {
  const report = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  assert.ok(!report.error && report.metadata?.vulnerabilities, 'Informe de auditoría incompleto');
  const advisories = Object.values(report.advisories ?? {});
  const counts = Object.values(report.metadata.vulnerabilities);
  assert.ok(
    counts.every(Number.isInteger) && counts.reduce((sum, n) => sum + n, 0) === advisories.length,
    'Las cantidades del informe no coinciden con los avisos',
  );
  for (const notice of advisories) {
    // Expo SDK 57 requiere minimatch ^10.2.6. Revisar al actualizar @expo/fingerprint.
    const known =
      notice.github_advisory_id === 'GHSA-g3hv-75wg-m249' &&
      notice.module_name === 'minimatch' &&
      notice.severity === 'moderate' &&
      notice.findings?.length > 0 &&
      notice.findings.every(
        (finding) =>
          finding.version === '10.2.6' &&
          finding.paths?.length > 0 &&
          finding.paths.every((path) => path.endsWith('>@expo/fingerprint>minimatch')),
      );
    assert.ok(known, `Aviso sin resolver: ${notice.url ?? notice.title}`);
    console.log(`${file}: ${notice.github_advisory_id}, excepción documentada de Expo SDK 57`);
  }
}
