import test from 'node:test';
import assert from 'node:assert/strict';
import { destinationPath } from '../public/assets/destination.js';

test('station names and known paths resolve to their corresponding destinations', () => {
  assert.equal(destinationPath(' Archive '), '/archive');
  assert.equal(destinationPath('station master'), '/about');
  assert.equal(destinationPath('/about'), '/about');
  assert.equal(destinationPath('main station'), '/');
});

test('unknown destinations keep their own path, including Unicode and nested routes', () => {
  assert.equal(destinationPath('Platform Nine'), '/Platform%20Nine');
  assert.equal(destinationPath('lost/track'), '/lost/track');
  assert.equal(destinationPath('/missing/शून्य?source=terminal#signal'), '/missing/%E0%A4%B6%E0%A5%82%E0%A4%A8%E0%A5%8D%E0%A4%AF?source=terminal#signal');
});

test('empty inputs, external targets and unsafe forms are rejected', () => {
  for (const input of ['', '  ', '?q=archive', '#archive', 'https://example.com', '//example.com',
    'javascript:alert(1)', 'data:text/html,payload', '/\\example.com', '/a/..//example.com',
    '/a/%2e%2e//example.com', '<img src=x>', 'a\nb']) {
    assert.equal(destinationPath(input), null, input);
  }
});
