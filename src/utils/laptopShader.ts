export const LAPTOP_SHADER_CONFIG = {
  matteMinExcess: 0.018,
  matteMaxExcess: 0.056,
  silverContrast: 1.05,
  silverOffset: -0.005,
} as const;

export const LAPTOP_VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_texCoord;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texCoord = vec2((a_position.x + 1.0) * 0.5, 1.0 - (a_position.y + 1.0) * 0.5);
}
`;

export const LAPTOP_FRAGMENT_SHADER = `
precision mediump float;

uniform sampler2D u_video;
varying vec2 v_texCoord;

void main() {
  vec4 tex = texture2D(u_video, v_texCoord);

  // Measure green studio dominance relative to red/blue neutrality
  float greenExcess = tex.g - 0.5 * (tex.r + tex.b);
  float alpha = 1.0 - smoothstep(${LAPTOP_SHADER_CONFIG.matteMinExcess.toFixed(3)}, ${LAPTOP_SHADER_CONFIG.matteMaxExcess.toFixed(3)}, greenExcess);

  if (alpha <= 0.004) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // Despill subtle mint reflection along brushed aluminum bevels
  float despillG = min(tex.g, max(tex.r, tex.b));
  float luminance = 0.25 * tex.r + 0.60 * despillG + 0.15 * tex.b;
  float silver = clamp(luminance * ${LAPTOP_SHADER_CONFIG.silverContrast.toFixed(2)} + (${LAPTOP_SHADER_CONFIG.silverOffset.toFixed(3)}), 0.0, 1.0);

  // Output premultiplied RGBA for fringe-free compositing over #F5F5F7
  gl_FragColor = vec4(vec3(silver) * alpha, alpha);
}
`;

export interface LaptopVideoRenderer {
  drawFrame: (video: HTMLVideoElement) => boolean;
  dispose: () => void;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createLaptopVideoRenderer(
  canvas: HTMLCanvasElement,
): LaptopVideoRenderer | null {
  const gl = (canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  }) ||
    canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    })) as WebGLRenderingContext | null;

  if (!gl) return null;

  const vert = compileShader(gl, gl.VERTEX_SHADER, LAPTOP_VERTEX_SHADER);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, LAPTOP_FRAGMENT_SHADER);
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  const positionBuffer = gl.createBuffer();
  const texture = gl.createTexture();
  if (!positionBuffer || !texture) {
    if (positionBuffer) gl.deleteBuffer(positionBuffer);
    if (texture) gl.deleteTexture(texture);
    gl.deleteProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const posLocation = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(posLocation);
  gl.vertexAttribPointer(posLocation, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const texLocation = gl.getUniformLocation(program, 'u_video');
  if (texLocation) {
    gl.uniform1i(texLocation, 0);
  }

  gl.clearColor(0, 0, 0, 0);

  return {
    drawFrame(video: HTMLVideoElement): boolean {
      if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
        return false;
      }
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return true;
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    },
  };
}
