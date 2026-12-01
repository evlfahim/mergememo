#!/usr/bin/env node
import('../dist/src/cli.js').then(m => {
  const code = m.run(process.argv.slice(2));
  Promise.resolve(code).then(c => process.exit(c), err => {
    process.stderr.write(`mergememo: ${err?.message ?? err}\n`);
    process.exit(2);
  });
}).catch(err => {
  process.stderr.write(`mergememo: failed to load CLI: ${err?.message ?? err}\n`);
  process.exit(2);
});
