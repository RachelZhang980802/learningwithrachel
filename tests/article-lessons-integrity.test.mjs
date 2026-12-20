import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from './reading-integrity.mjs';
register(['02', '03', '04', '05'], 269, [36, 47, 30, 41], 121, 115);
