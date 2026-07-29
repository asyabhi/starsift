import { config } from '../config';
import type { SourceAdapter } from './types';
import { SampleSource } from './sample';
import { HoroscopeApiSource } from './horoscopeApi';

/**
 * The adapters the pipeline pulls from, selected by the SOURCES env var
 * (comma-separated). Defaults to the offline sample wire. To add a real source,
 * implement SourceAdapter and register its name here.
 */
export function getSources(): SourceAdapter[] {
  const adapters: SourceAdapter[] = [];
  for (const name of config.sources) {
    if (name === 'sample') adapters.push(new SampleSource());
    else if (name === 'api') adapters.push(new HoroscopeApiSource());
  }
  // Never run with zero sources.
  if (adapters.length === 0) adapters.push(new SampleSource());
  return adapters;
}

export type { SourceAdapter } from './types';
