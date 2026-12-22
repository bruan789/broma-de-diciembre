(() => {
  const image = document.getElementById("treeSceneImage");
  if (!image) return;

  const canvas = document.createElement("canvas");
  canvas.id = "treeAnimationCanvas";
  canvas.setAttribute("aria-hidden", "true");
  image.insertAdjacentElement("afterend", canvas);

  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
  });

  if (!gl) {
    console.warn("WebGL is unavailable; showing the saved tree image.");
    canvas.remove();
    return;
  }

  const vertexSource = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec3 aColor;
    attribute float aPhase;
    uniform float uTime;
    uniform float uAspect;
    varying vec3 vColor;

    void main() {
      float angle = uTime * 0.22 + 0.035 * sin(uTime * 0.7);
      float cosine = cos(angle);
      float sine = sin(angle);
      vec3 p = aPosition;
      p.x += 0.035 * sin(uTime * 1.7);
      p.y += 0.025 * sin(uTime * 1.4);
      p.xz = vec2(
        p.x * cosine + p.z * sine,
        -p.x * sine + p.z * cosine
      );

      vec3 n = vec3(
        aNormal.x * cosine + aNormal.z * sine,
        aNormal.y,
        -aNormal.x * sine + aNormal.z * cosine
      );

      vec3 camera = vec3(3.4, 3.15, 6.1);
      vec3 target = vec3(0.0, 1.85, 0.0);
      vec3 forward = normalize(target - camera);
      vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
      vec3 up = cross(right, forward);
      vec3 relative = p - camera;
      float depth = dot(relative, forward);
      float nearPlane = 0.1;
      float farPlane = 40.0;
      float focal = 1.0 / tan(0.349066);
      float z = ((farPlane + nearPlane) / (farPlane - nearPlane)) * depth
        - (2.0 * farPlane * nearPlane) / (farPlane - nearPlane);

      gl_Position = vec4(
        dot(relative, right) * focal / uAspect,
        dot(relative, up) * focal,
        z,
        depth
      );

      float light = 0.45 + 0.55 * max(dot(normalize(n), normalize(vec3(-0.5, 0.85, 0.65))), 0.0);
      float sparkle = 0.82 + 0.18 * sin(uTime * 5.0 + aPhase * 6.2831853);
      vColor = aColor * light * sparkle;
    }
  `;

  const fragmentSource = `
    precision mediump float;
    varying vec3 vColor;
    void main() {
      gl_FragColor = vec4(vColor, 1.0);
    }
  `;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    if (!shader) {
      console.error("Could not create a shader for the tree scene.");
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error("Tree scene shader compilation failed:", gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) {
    canvas.remove();
    return;
  }

  const program = gl.createProgram();
  if (!program) {
    console.error("Could not create a WebGL program for the tree scene.");
    canvas.remove();
    return;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Tree scene program linking failed:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    canvas.remove();
    return;
  }

  const vertices = [];

  function subtract(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }

  function normalize(v) {
    const length = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / length, v[1] / length, v[2] / length];
  }

  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function addVertex(point, normal, color, phase) {
    vertices.push(
      point[0], point[1], point[2],
      normal[0], normal[1], normal[2],
      color[0], color[1], color[2],
      phase
    );
  }

  function triangle(a, b, c, color, phase = 0, outward = null) {
    let normal = normalize(cross(subtract(b, a), subtract(c, a)));
    if (outward && dot(normal, outward) < 0) {
      [b, c] = [c, b];
      normal = [-normal[0], -normal[1], -normal[2]];
    }
    addVertex(a, normal, color, phase);
    addVertex(b, normal, color, phase);
    addVertex(c, normal, color, phase);
  }

  function quad(a, b, c, d, color) {
    triangle(a, b, c, color);
    triangle(a, c, d, color);
  }

  function shade(color, factor) {
    return color.map((component) => Math.min(1, component * factor));
  }

  function addFrustum(bottomY, topY, bottomRadius, topRadius, color, segments = 36) {
    for (let i = 0; i < segments; i += 1) {
      const a = (i / segments) * Math.PI * 2;
      const b = ((i + 1) / segments) * Math.PI * 2;
      const bottomA = [Math.cos(a) * bottomRadius, bottomY, Math.sin(a) * bottomRadius];
      const bottomB = [Math.cos(b) * bottomRadius, bottomY, Math.sin(b) * bottomRadius];
      const topA = [Math.cos(a) * topRadius, topY, Math.sin(a) * topRadius];
      const topB = [Math.cos(b) * topRadius, topY, Math.sin(b) * topRadius];
      const outward = normalize([Math.cos((a + b) / 2), bottomRadius - topRadius, Math.sin((a + b) / 2)]);
      const faceColor = shade(color, 0.88 + 0.12 * ((i % 5) / 4));
      triangle(bottomA, topA, topB, faceColor, 0, outward);
      triangle(bottomA, topB, bottomB, faceColor, 0, outward);
      triangle([0, topY, 0], topB, topA, shade(color, 1.12));
      triangle([0, bottomY, 0], bottomA, bottomB, shade(color, 0.58));
    }
  }

  function addBox(center, size, color) {
    const [x, y, z] = center;
    const [width, height, depth] = size;
    const x0 = x - width / 2;
    const x1 = x + width / 2;
    const y0 = y - height / 2;
    const y1 = y + height / 2;
    const z0 = z - depth / 2;
    const z1 = z + depth / 2;

    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], shade(color, 1.06));
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], shade(color, 0.72));
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], shade(color, 0.84));
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], shade(color, 1.12));
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], shade(color, 1.25));
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], shade(color, 0.58));
  }

  function addSphere(center, radius, color, phase = 0, segments = 10, rings = 7) {
    const point = (latitude, longitude) => [
      center[0] + Math.sin(latitude) * Math.cos(longitude) * radius,
      center[1] + Math.cos(latitude) * radius,
      center[2] + Math.sin(latitude) * Math.sin(longitude) * radius,
    ];
    const normalAt = (latitude, longitude) => normalize([
      Math.sin(latitude) * Math.cos(longitude),
      Math.cos(latitude),
      Math.sin(latitude) * Math.sin(longitude),
    ]);

    for (let ring = 0; ring < rings; ring += 1) {
      const top = (ring / rings) * Math.PI;
      const bottom = ((ring + 1) / rings) * Math.PI;
      for (let segment = 0; segment < segments; segment += 1) {
        const left = (segment / segments) * Math.PI * 2;
        const right = ((segment + 1) / segments) * Math.PI * 2;
        const points = [
          [point(top, left), normalAt(top, left)],
          [point(bottom, left), normalAt(bottom, left)],
          [point(bottom, right), normalAt(bottom, right)],
          [point(top, right), normalAt(top, right)],
        ];
        let a = points[0];
        let b = points[1];
        let c = points[2];
        let face = cross(subtract(b[0], a[0]), subtract(c[0], a[0]));
        const average = [
          a[1][0] + b[1][0] + c[1][0],
          a[1][1] + b[1][1] + c[1][1],
          a[1][2] + b[1][2] + c[1][2],
        ];
        if (dot(face, average) < 0) {
          [b, c] = [c, b];
        }
        addVertex(a[0], a[1], color, phase);
        addVertex(b[0], b[1], color, phase);
        addVertex(c[0], c[1], color, phase);

        a = points[0];
        b = points[2];
        c = points[3];
        face = cross(subtract(b[0], a[0]), subtract(c[0], a[0]));
        const secondAverage = [
          a[1][0] + b[1][0] + c[1][0],
          a[1][1] + b[1][1] + c[1][1],
          a[1][2] + b[1][2] + c[1][2],
        ];
        if (dot(face, secondAverage) < 0) {
          [b, c] = [c, b];
        }
        addVertex(a[0], a[1], color, phase);
        addVertex(b[0], b[1], color, phase);
        addVertex(c[0], c[1], color, phase);
      }
    }
  }

  function addGift(x, z, height, color) {
    const width = height * 1.08;
    const depth = height * 0.9;
    const centerY = 0.27 + height / 2;
    const ribbon = [0.95, 0.73, 0.3];
    addBox([x, centerY, z], [width, height, depth], color);
    addBox([x, centerY, z], [width * 0.13, height + 0.018, depth + 0.018], ribbon);
    addBox([x, centerY + height * 0.47, z], [width + 0.018, height * 0.12, depth + 0.018], ribbon);
    addSphere([x - width * 0.11, centerY + height * 0.61, z], height * 0.15, ribbon, 0.15, 8, 5);
    addSphere([x + width * 0.11, centerY + height * 0.61, z], height * 0.15, ribbon, 0.45, 8, 5);
  }

  addFrustum(0.12, 0.27, 1.55, 1.55, [0.96, 0.97, 0.92], 48);
  addFrustum(0.21, 0.29, 1.56, 1.52, [1, 1, 0.97], 48);
  addFrustum(0.25, 0.72, 0.18, 0.15, [0.29, 0.16, 0.09], 18);

  addFrustum(0.58, 1.78, 1.03, 0.12, [0.55, 0.27, 0.24]);
  addFrustum(1.13, 2.42, 0.84, 0.10, [0.59, 0.29, 0.26]);
  addFrustum(1.8, 3.03, 0.64, 0.08, [0.63, 0.32, 0.28]);
  addFrustum(2.42, 3.68, 0.44, 0.035, [0.68, 0.36, 0.31]);

  const lightColors = [
    [1, 0.72, 0.24],
    [0.98, 0.3, 0.2],
    [0.25, 0.58, 0.94],
    [1, 0.9, 0.58],
  ];
  for (let i = 0; i < 54; i += 1) {
    const progress = i / 53;
    const y = 0.73 + progress * 2.82;
    const radius = 0.91 * (1 - progress) + 0.11;
    const angle = progress * Math.PI * 2 * 5;
    const color = lightColors[i % lightColors.length];
    addSphere(
      [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
      i % 4 === 0 ? 0.064 : 0.043,
      color,
      progress * 8,
      8,
      5
    );
  }

  const ornaments = [
    [-0.62, 0.98, 0.42, [0.86, 0.2, 0.16]],
    [0.58, 1.25, 0.34, [0.98, 0.72, 0.22]],
    [-0.34, 1.57, -0.5, [0.92, 0.25, 0.19]],
    [0.42, 1.88, 0.36, [0.25, 0.56, 0.88]],
    [-0.25, 2.2, 0.21, [0.97, 0.72, 0.2]],
    [0.22, 2.56, -0.25, [0.87, 0.2, 0.15]],
    [-0.14, 2.91, 0.1, [0.22, 0.55, 0.86]],
    [0.1, 3.22, 0.04, [0.99, 0.74, 0.23]],
  ];
  for (const [x, y, z, color] of ornaments) {
    addSphere([x, y, z], 0.105, color, y, 12, 8);
  }

  const starCenter = [0, 3.87, 0];
  const starPoints = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const radius = i % 2 === 0 ? 0.24 : 0.105;
    starPoints.push([
      starCenter[0] + Math.cos(angle) * radius,
      starCenter[1] + Math.sin(angle) * radius,
      0.03,
    ]);
  }
  for (let i = 0; i < starPoints.length; i += 1) {
    triangle(starCenter, starPoints[i], starPoints[(i + 1) % starPoints.length], [1, 0.76, 0.26]);
  }
  addSphere([0, 3.87, 0], 0.09, [1, 0.83, 0.38], 0.3, 10, 7);

  addGift(-0.83, 0.5, 0.43, [0.7, 0.16, 0.13]);
  addGift(0.73, 0.42, 0.35, [0.17, 0.38, 0.28]);
  addGift(0.12, -0.82, 0.32, [0.84, 0.46, 0.17]);

  const vertexBuffer = gl.createBuffer();
  if (!vertexBuffer) {
    console.error("Could not create a vertex buffer for the tree scene.");
    canvas.remove();
    return;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  gl.useProgram(program);

  const stride = 10 * Float32Array.BYTES_PER_ELEMENT;
  const attributes = [
    ["aPosition", 3, 0],
    ["aNormal", 3, 3],
    ["aColor", 3, 6],
    ["aPhase", 1, 9],
  ];
  for (const [name, size, offset] of attributes) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset * Float32Array.BYTES_PER_ELEMENT);
  }

  const timeLocation = gl.getUniformLocation(program, "uTime");
  const aspectLocation = gl.getUniformLocation(program, "uAspect");
  const vertexCount = vertices.length / 10;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  function draw(time = 0) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(rect.width * pixelRatio);
    const height = Math.round(rect.height * pixelRatio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform1f(aspectLocation, rect.width / rect.height);
    }

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(timeLocation, reduceMotion ? 0 : time / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
  }

  image.style.display = "none";
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    image.style.display = "";
    canvas.style.display = "none";
    console.error("The tree scene lost its WebGL context; showing the saved tree image.");
  });
  window.addEventListener("resize", () => draw());

  if (reduceMotion) {
    draw();
  } else {
    const animate = (time) => {
      draw(time);
      window.requestAnimationFrame(animate);
    };
    window.requestAnimationFrame(animate);
  }
})();
