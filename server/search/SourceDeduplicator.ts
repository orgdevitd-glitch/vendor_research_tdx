import type { ClassifiedSource } from './SourceClassifier.js';

export class SourceDeduplicator {
  dedupe(sources: ClassifiedSource[]): ClassifiedSource[] {
    const seen = new Set<string>();
    const out: ClassifiedSource[] = [];
    for (const s of sources) {
      const key = s.normalizedUrl.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(s);
    }
    return out;
  }
}
