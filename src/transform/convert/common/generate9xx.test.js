import assert from 'node:assert';

import generateTests from '@natlibfi/fixugen';
import { READERS } from '@natlibfi/fixura';

import { createValueInterface } from '../util/index.js';
import * as fieldGenerator from './generate9xx.js';

// Run tests
generate946();

// Test functions
function generate946() {
  generateTests({
    callback,
    path: [
      import.meta.dirname,
      '..',
      '..',
      '..',
      '..',
      'test-fixtures',
      'transform',
      'convert',
      'common',
      'generate9xx',
      'generate946',
    ],
    recurse: false,
    useMetadataFile: true,
    fixura: {
      reader: READERS.JSON,
      failWhenNotFound: true,
    },
  });

  function callback({ getFixture }) {
    const input = getFixture('input.json');
    const output = getFixture('output.json');

    const valueInterface = createValueInterface(input);

    const result = fieldGenerator.generate946(valueInterface);
    assert.deepStrictEqual(result, output);
  }
}
