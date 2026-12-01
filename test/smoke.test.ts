import { describe, it, expect } from 'vitest';
import { CORE_VERSION } from '../src/core/index.js';
import { UI_VERSION } from '../src/ui/index.js';

describe('scaffold', () => {
  it('core and ui modules load', () => {
    expect(CORE_VERSION).toBe('0.1.0');
    expect(UI_VERSION).toBe('0.1.0');
  });
});
