<script lang="ts">
    import { onMount } from 'svelte';

    let canvas: HTMLCanvasElement;

    // React Bits Threads, adapted for the fixed authentication-panel preset.
    const vertex = `#version 300 es
    precision highp float;
    in vec2 aPoint;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uFrame;
    out float vEdge;
    out float vBand;
    out float vDraw;
    out float vAlpha;
    float Perlin2D(vec2 P) {
        vec2 Pi = floor(P);
        vec4 Pf = P.xyxy - vec4(Pi, Pi + 1.0);
        vec4 Pt = vec4(Pi.xy, Pi.xy + 1.0);
        Pt = Pt - floor(Pt * (1.0 / 71.0)) * 71.0;
        Pt += vec2(26.0, 161.0).xyxy;
        Pt *= Pt;
        Pt = Pt.xzxz * Pt.yyww;
        vec4 gx = fract(Pt * (1.0 / 951.135664)) - 0.49999;
        vec4 gy = fract(Pt * (1.0 / 642.949883)) - 0.49999;
        vec4 gradients = inversesqrt(gx * gx + gy * gy) * (gx * Pf.xzxz + gy * Pf.yyww);
        gradients *= 1.4142135623730950;
        vec2 blend = Pf.xy * Pf.xy * Pf.xy * (Pf.xy * (Pf.xy * 6.0 - 15.0) + 10.0);
        vec4 weights = vec4(blend, vec2(1.0 - blend));
        return dot(gradients, weights.zxzx * weights.wwyy);
    }
    void main() {
        float perc = float(gl_InstanceID) / 33.0;
        float x = aPoint.x;
        float pixel = 1.0 / max(uResolution.x, uResolution.y);
        float splitPoint = 0.08 + perc * 0.15;
        float amplitude = smoothstep(splitPoint, max(0.7, splitPoint + 0.2), x) * 0.75;
        float time = uTime / 10.0;
        float blur = smoothstep(splitPoint, splitPoint + 0.05, x) * perc;
        float noise = mix(
            Perlin2D(vec2(time * 2.5 + 80.22, (x * 1.95 + perc) * 2.5)),
            Perlin2D(vec2(time * 3.5 + 80.22, (x * 1.95 + time) * 3.5)) / 1.5,
            x * 0.3
        );
        float y = 0.5 + (perc - 0.5) * 0.25 + noise / 2.0 * amplitude;
        vec2 local = vec2((x - 0.5) * uFrame.x, (y - 0.5) * uFrame.y);
        float width = 7.0 * 0.9 * pixel * (1.0 - perc);
        float band = (width / 2.0 + 9.0 * pixel * blur) * uFrame.y;
        float draw = max(band, 1.0);
        local.y += aPoint.y * draw;
        float c = cos(radians(25.0));
        float s = sin(radians(25.0));
        vec2 turned = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
        gl_Position = vec4(turned / (uResolution * 0.5), 0.0, 1.0);
        vEdge = aPoint.y * draw;
        vBand = band;
        vDraw = draw;
        vAlpha = 1.0 - smoothstep(0.0, 1.0, pow(perc, 0.3)) * 0.6;
    }`;
    const fragment = `#version 300 es
    precision highp float;
    in float vEdge;
    in float vBand;
    in float vDraw;
    in float vAlpha;
    out vec4 outColor;
    void main() {
        float coverage = (1.0 - smoothstep(0.0, vDraw, abs(vEdge))) * (vBand / vDraw) * vAlpha;
        outColor = vec4(vec3(coverage), coverage);
    }`;

    onMount(() => {
        const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
        if (!gl) return;
        const compile = (type: number, source: string) => {
            const shader = gl.createShader(type);
            if (!shader) return null;
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
            gl.deleteShader(shader);
            return null;
        };
        const vs = compile(gl.VERTEX_SHADER, vertex);
        const fs = compile(gl.FRAGMENT_SHADER, fragment);
        if (!vs || !fs) {
            if (vs) gl.deleteShader(vs);
            if (fs) gl.deleteShader(fs);
            return;
        }
        const program = gl.createProgram();
        if (!program) { gl.deleteShader(vs); gl.deleteShader(fs); return; }
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return; }
        const buffer = gl.createBuffer();
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        const point = gl.getAttribLocation(program, 'aPoint');
        gl.enableVertexAttribArray(point);
        gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
        const resolution = gl.getUniformLocation(program, 'uResolution');
        const frame = gl.getUniformLocation(program, 'uFrame');
        const time = gl.getUniformLocation(program, 'uTime');
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let segments = 0;
        let elapsed = 0;
        let previous = 0;
        let raf = 0;
        let visible = true;
        const draw = () => {
            const width = canvas.width;
            const height = canvas.height;
            const c = Math.cos(25 * Math.PI / 180);
            const s = Math.sin(25 * Math.PI / 180);
            gl.viewport(0, 0, width, height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.useProgram(program);
            gl.uniform1f(time, elapsed);
            gl.uniform2f(resolution, width, height);
            gl.uniform2f(frame, Math.abs(width * c) + Math.abs(height * s), Math.abs(width * s) + Math.abs(height * c));
            gl.bindVertexArray(vao);
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (segments + 1) * 2, 33);
        };
        const tick = (now: number) => {
            raf = 0;
            if (!visible || document.hidden) { previous = 0; return; }
            if (!motion.matches) elapsed += (previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60) * 0.25;
            previous = now;
            draw();
            if (!motion.matches) raf = requestAnimationFrame(tick);
        };
        const wake = () => { if (!raf && visible && !document.hidden) { previous = 0; raf = requestAnimationFrame(tick); } };
        const resize = () => {
            const width = Math.max(1, canvas.clientWidth);
            const height = Math.max(1, canvas.clientHeight);
            const dpr = Math.min(window.devicePixelRatio || 1, 2, 1920 / Math.max(width, height));
            canvas.width = Math.max(1, Math.round(width * dpr));
            canvas.height = Math.max(1, Math.round(height * dpr));
            const nextSegments = Math.min(640, Math.max(96, Math.round(width / 3)));
            if (nextSegments !== segments) {
                segments = nextSegments;
                const points = new Float32Array((segments + 1) * 4);
                for (let i = 0; i <= segments; i++) points.set([i / segments, -1, i / segments, 1], i * 4);
                gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
                gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
            }
            wake();
        };
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        const intersection = new IntersectionObserver((entries) => { visible = entries.some((entry) => entry.isIntersecting); if (visible) wake(); });
        intersection.observe(canvas);
        document.addEventListener('visibilitychange', wake);
        motion.addEventListener('change', wake);
        resize();
        return () => {
            cancelAnimationFrame(raf);
            observer.disconnect();
            intersection.disconnect();
            document.removeEventListener('visibilitychange', wake);
            motion.removeEventListener('change', wake);
            gl.deleteBuffer(buffer);
            gl.deleteVertexArray(vao);
            gl.deleteProgram(program);
        };
    });
</script>

<canvas bind:this={canvas} class="absolute inset-0 size-full bg-neutral-950" aria-hidden="true"></canvas>
