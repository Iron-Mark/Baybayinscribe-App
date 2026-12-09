import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { transformSync } from 'esbuild';

function fixture() {
  const counts = { loads: 0, warmups: 0, inputsDisposed: 0, outputsDisposed: 0, modelsDisposed: 0 };
  const fail = { load: false, warmup: false };
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const tf = {
    ready: () => gate, setBackend: async () => true,
    ones: () => ({ dispose: () => { counts.inputsDisposed++; } }),
    loadGraphModel: async () => {
      counts.loads++;
      if (fail.load) throw new Error('synthetic network failure');
      return { inputs: [{ shape: [1, 4, 4, 3] }],
        dispose: () => { counts.modelsDisposed++; },
        executeAsync: async () => {
          counts.warmups++;
          if (fail.warmup) throw new Error('synthetic warmup failure');
          return [{ dispose: () => { counts.outputsDisposed++; } }];
        },
      };
    },
  };
  const holder = { exports: {} as {
    createGraphSession: (modelTf: typeof tf) => { status: number; init: () => Promise<void> };
    InferenceStatus: { READY: number; ERROR: number; LOADING: number };
  } };
  runInNewContext(transformSync(readFileSync('lib/recognition-runtime.ts', 'utf8'), { loader: 'ts', format: 'cjs' }).code, {
    module: holder, exports: holder.exports, console: { log() {}, warn() {}, error() {} },
    require: (name: string) => { throw new Error(`Unexpected model dependency: ${name}`); },
  });
  const session = holder.exports.createGraphSession(tf);
  return { session, InferenceStatus: holder.exports.InferenceStatus, counts, fail, release };
}

test('the page store does not load TensorFlow on the page thread', () => {
  const source = readFileSync('app/store/store.inference.ts', 'utf8');
  assert.doesNotMatch(source, /import\s+[^;]*@tensorflow\/tfjs/);
  assert.doesNotMatch(source, /import\s+[^;]*inferencejs/);
  assert.match(source, /import\("inferencejs"\)/);
});

test('real model store shares concurrent initialization and reuses a ready model', async () => {
  const f = fixture();
  const init = () => f.session.init();
  const first = init();
  assert.equal(f.session.status, f.InferenceStatus.LOADING);
  assert.strictEqual(init(), first);
  f.release();
  await first;
  await init();
  assert.equal(f.session.status, f.InferenceStatus.READY);
  assert.equal(f.counts.loads, 1);
  assert.equal(f.counts.warmups, 1);
  assert.equal(f.counts.inputsDisposed, 1);
  assert.equal(f.counts.outputsDisposed, 1);
});

test('failed warmup frees its resources and can be retried', async () => {
  const f = fixture();
  f.fail.warmup = true;
  f.release();
  await f.session.init();
  assert.equal(f.session.status, f.InferenceStatus.ERROR);
  assert.equal(f.counts.inputsDisposed, 1);
  assert.equal(f.counts.modelsDisposed, 1);
  f.fail.warmup = false;
  await f.session.init();
  assert.equal(f.session.status, f.InferenceStatus.READY);
  assert.equal(f.counts.loads, 2);
});

test('failed model download clears the shared attempt so retry can succeed', async () => {
  const f = fixture();
  f.fail.load = true;
  f.release();
  await f.session.init();
  assert.equal(f.session.status, f.InferenceStatus.ERROR);
  f.fail.load = false;
  await f.session.init();
  assert.equal(f.session.status, f.InferenceStatus.READY);
  assert.equal(f.counts.loads, 2);
});
