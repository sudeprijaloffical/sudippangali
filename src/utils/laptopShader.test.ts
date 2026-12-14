import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createLaptopVideoRenderer,
  LAPTOP_FRAGMENT_SHADER,
  LAPTOP_SHADER_CONFIG,
  LAPTOP_VERTEX_SHADER,
} from './laptopShader';

test('GLSL shaders declare required attributes, uniforms, and chroma-key bounds', () => {
  assert.ok(LAPTOP_VERTEX_SHADER.includes('attribute vec2 a_position'));
  assert.ok(LAPTOP_VERTEX_SHADER.includes('varying vec2 v_texCoord'));
  assert.ok(LAPTOP_FRAGMENT_SHADER.includes('uniform sampler2D u_video'));
  assert.ok(LAPTOP_FRAGMENT_SHADER.includes('smoothstep'));
  assert.ok(LAPTOP_FRAGMENT_SHADER.includes('despillG'));
  assert.ok(
    LAPTOP_SHADER_CONFIG.matteMinExcess > 0 &&
      LAPTOP_SHADER_CONFIG.matteMaxExcess > LAPTOP_SHADER_CONFIG.matteMinExcess,
  );
});

test('createLaptopVideoRenderer returns null gracefully when WebGL context is unavailable', () => {
  const mockCanvas = {
    getContext: () => null,
  } as unknown as HTMLCanvasElement;

  const renderer = createLaptopVideoRenderer(mockCanvas);
  assert.equal(renderer, null);
});
