// Animated 3D background: a robot coding at a glowing desk while the camera drifts around it.
// Near the end of the page the robot stands up, walks out from behind the desk and waves.
//
// How it stays smooth:
// - One requestAnimationFrame loop drives everything. Every moving value chases a target
//   derived from the scroll position using frame-rate independent damping, so coarse
//   wheel/touch input never makes the scene jump.
// - Layout is measured on resize only; the scroll listener just stores window.scrollY.
// - Canvas textures are painted once. The visor repaints only when its content changes.
// - No shadow maps. Glow comes from unlit materials plus a handful of point lights.
// - Render resolution is capped and drops automatically when frames take too long.

import * as THREE from 'three';

const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;
const TAU = Math.PI * 2;
const SRGB = THREE.SRGBColorSpace;

const FLOOR_Y = -2.05;
const DESK_TOP = 0.09;

const ROBOT = {
    scale: 1.5,
    sitY: -1.09,               // root height that puts the feet on the floor while seated
    standY: -0.25,             // root height when standing
    seat: new THREE.Vector3(0, 0, 2.15),
    walk: new THREE.Vector3(1.75, 0, 1.0), // sidestep out from behind the desk, then forward
};

const CAMERA = {
    fov: 45,
    heroAzimuth: Math.PI / 2 - 0.45, // behind the robot's right shoulder, looking at the screens
    orbitSpeed: 0.04,                // radians per second while idle
    scrollTurn: TAU * 0.6,           // extra orbit added across the scrolled content
    hero: { radius: 10, height: 4.6 },
    content: { radius: 11.5, height: 6.2 },
    intro: { radius: 7.4, height: 1.1, azimuth: Math.PI / 2 - 0.32 },
};

const DEFAULTS = {
    hero: '#home',             // section the scene is framed for at the top of the page
    outro: '#contact',         // section that triggers the robot's greeting
    framing: 0,                // sideways shift of the scene (fraction of width) on wide screens
    contentOpacity: 1,         // canvas opacity while reading the middle of the page
};

export async function initBackground(container, options = {}) {
    if (!container) return null;
    const opts = { ...DEFAULTS, ...options };

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ antialias: (window.devicePixelRatio || 1) < 2, alpha: true });
    } catch (error) {
        console.warn('WebGL unavailable; keeping the static background.', error);
        return null;
    }

    // Canvas text uses the page fonts; give them a moment to arrive before painting.
    await Promise.race([document.fonts?.ready, wait(1500)]);

    const random = mulberry32(20260412);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x05060a, 16, 46);
    const camera = new THREE.PerspectiveCamera(CAMERA.fov, 1, 0.1, 120);
    const lab = buildLab(random);
    scene.add(lab.group);
    const lights = addLights(scene);

    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const state = {
        width: 0,
        height: 0,
        pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
        scrollY: window.scrollY,
        viewport: window.innerHeight,
        heroEnd: window.innerHeight,
        outroTop: Infinity,
        docEnd: 1,
        elapsed: 0,
        orbitTime: 0,
        hero: 1,
        intro: 0,
        stepAmount: 0,
        stepPhase: 0,
        lastWalk: 0,
        opacity: -1,
        offsetX: 0,
        offsetY: 0,
        appliedOffsetX: NaN,
        appliedOffsetY: NaN,
        rig: {
            azimuth: CAMERA.heroAzimuth,
            radius: CAMERA.hero.radius,
            height: CAMERA.hero.height,
            target: new THREE.Vector3(0, 0.55, 0.4),
        },
    };
    const perf = { frames: 0, time: 0, settleUntil: 3 };
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let motion = !motionQuery.matches;
    let rafId = 0;
    let last = 0;

    renderer.setPixelRatio(state.pixelRatio);

    function measure() {
        const scrollTop = window.scrollY;
        const hero = document.querySelector(opts.hero);
        const outro = document.querySelector(opts.outro);
        state.viewport = window.innerHeight;
        state.scrollY = scrollTop;
        state.heroEnd = hero ? hero.getBoundingClientRect().bottom + scrollTop : state.viewport;
        state.outroTop = outro ? outro.getBoundingClientRect().top + scrollTop : Infinity;
        state.docEnd = Math.max(1, document.documentElement.scrollHeight - state.viewport);
    }

    function resize() {
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;
        if (width === state.width && height === state.height) return;
        state.width = width;
        state.height = height;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        state.appliedOffsetX = NaN; // force the projection to be rebuilt
        applyViewOffset();
        if (!motion) renderNow(10);
    }

    function applyViewOffset() {
        const { width, height, offsetX, offsetY } = state;
        if (Math.abs(offsetX - state.appliedOffsetX) < 0.0005 && Math.abs(offsetY - state.appliedOffsetY) < 0.0005) return;
        state.appliedOffsetX = offsetX;
        state.appliedOffsetY = offsetY;
        if (Math.abs(offsetX) < 0.0005 && Math.abs(offsetY) < 0.0005) camera.clearViewOffset();
        else camera.setViewOffset(width, height, -offsetX * width, -offsetY * height, width, height);
        camera.updateProjectionMatrix();
    }

    const focus = new THREE.Vector3();
    const robotFocus = new THREE.Vector3();
    const sceneFocus = new THREE.Vector3(0, 0.55, 0.4);

    // Eases every animated value toward its scroll-derived target. A large dt snaps instantly.
    function update(dt) {
        const wide = state.width >= 1024;
        let heroTarget = 1;
        let progress = 0;
        let introTarget = 0;
        if (motion) {
            const contentEnd = Number.isFinite(state.outroTop) ? state.outroTop : state.docEnd;
            heroTarget = 1 - smoothstep(state.scrollY, 0, Math.max(1, state.heroEnd * 0.85));
            progress = clamp((state.scrollY - state.heroEnd * 0.5) / Math.max(1, contentEnd - state.heroEnd * 0.5), 0, 1);
            introTarget = clamp((state.scrollY + state.viewport - state.outroTop) / (state.viewport * 0.6), 0, 1);
        }

        state.hero = damp(state.hero, heroTarget, 3, dt);
        state.intro = damp(state.intro, introTarget, 2.2, dt);
        const hero = state.hero;
        const intro = easeInOut(state.intro);

        if (motion) state.orbitTime += dt * (1 - intro);
        lab.animate(state.elapsed, dt, motion);
        lights.animate(state.elapsed, motion);
        animateRobot(lab.robot, state, dt, motion);

        // Camera rig: an orbit around the desk that blends into a close-up of the robot.
        lab.robot.chest.getWorldPosition(robotFocus);
        const orbitAzimuth = CAMERA.heroAzimuth + CAMERA.orbitSpeed * state.orbitTime + progress * CAMERA.scrollTurn;
        const azimuth = mixAngle(orbitAzimuth, CAMERA.intro.azimuth, intro);
        const radius = lerp(lerp(CAMERA.content.radius, CAMERA.hero.radius, hero), CAMERA.intro.radius, intro);
        const height = lerp(lerp(CAMERA.content.height, CAMERA.hero.height, hero), CAMERA.intro.height, intro);
        focus.lerpVectors(sceneFocus, robotFocus, intro);

        const rig = state.rig;
        rig.azimuth = dampAngle(rig.azimuth, azimuth, 2.4, dt);
        rig.radius = damp(rig.radius, radius, 2.4, dt);
        rig.height = damp(rig.height, height, 2.4, dt);
        rig.target.set(
            damp(rig.target.x, focus.x, 2.8, dt),
            damp(rig.target.y, focus.y, 2.8, dt),
            damp(rig.target.z, focus.z, 2.8, dt),
        );
        camera.position.set(
            rig.target.x + Math.cos(rig.azimuth) * rig.radius,
            rig.target.y + rig.height,
            rig.target.z + Math.sin(rig.azimuth) * rig.radius,
        );
        camera.lookAt(rig.target);

        // Wide screens: slide the scene beside the hero/contact copy (further on smaller
        // laptops, where the copy takes more of the width). Narrow: drop it lower instead.
        const framing = wide ? opts.framing * lerp(1.3, 1, smoothstep(state.width, 1024, 1440)) : 0;
        state.offsetX = damp(state.offsetX, lerp(framing * hero, framing, intro), 3, dt);
        state.offsetY = damp(state.offsetY, wide ? 0 : 0.14 * hero * (1 - intro), 3, dt);
        applyViewOffset();

        const opacity = motion ? lerp(lerp(opts.contentOpacity, 1, hero), 1, intro) : opts.contentOpacity;
        if (Math.abs(opacity - state.opacity) > 0.004) {
            state.opacity = opacity;
            renderer.domElement.style.opacity = opacity.toFixed(3);
        }
    }

    function renderNow(dt) {
        update(dt);
        renderer.render(scene, camera);
    }

    function frame(now) {
        rafId = requestAnimationFrame(frame);
        const rawDelta = last ? (now - last) / 1000 : 0;
        last = now;
        const dt = Math.min(rawDelta, 0.1);
        state.elapsed += dt;
        try {
            renderNow(dt);
        } catch (error) {
            stop();
            console.error('Background animation stopped:', error);
            return;
        }
        trackPerformance(rawDelta);
    }

    // Lower the render resolution if the device can't keep up.
    function trackPerformance(delta) {
        if (state.elapsed < perf.settleUntil || delta <= 0 || delta > 0.25) return;
        perf.time += delta;
        perf.frames += 1;
        if (perf.time < 2) return;
        const fps = perf.frames / perf.time;
        perf.time = 0;
        perf.frames = 0;
        const floor = state.width < 768 ? 0.75 : 1;
        if (fps < 45 && state.pixelRatio > floor) {
            state.pixelRatio = Math.max(floor, state.pixelRatio - 0.25);
            renderer.setPixelRatio(state.pixelRatio);
            renderer.setSize(state.width, state.height, false);
        }
    }

    function start() {
        if (rafId || !motion || document.hidden) return;
        last = 0;
        rafId = requestAnimationFrame(frame);
    }

    function stop() {
        cancelAnimationFrame(rafId);
        rafId = 0;
    }

    window.addEventListener('scroll', () => { state.scrollY = window.scrollY; }, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('load', measure, { once: true });
    new ResizeObserver(resize).observe(container);
    new ResizeObserver(measure).observe(document.body);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    motionQuery.addEventListener('change', (event) => {
        motion = !event.matches;
        if (motion) start();
        else {
            stop();
            renderNow(10);
        }
    });
    renderer.domElement.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        stop();
    });
    renderer.domElement.addEventListener('webglcontextrestored', start);

    measure();
    resize();
    renderer.compile(scene, camera);
    renderNow(10); // snap to the current scroll position so a mid-page reload doesn't sweep in
    container.classList.add('is-ready');
    start();

    return { start, stop };
}

// ====================================================================== lab

function buildLab(random) {
    const group = new THREE.Group();
    const M = createMaterials();
    const animated = [];

    // Floor grid and drifting particles add depth for very little cost.
    const grid = new THREE.GridHelper(70, 70, 0x1d3b63, 0x101a2b);
    grid.position.y = FLOOR_Y;
    grid.material.transparent = true;
    grid.material.opacity = 0.45;
    grid.material.depthWrite = false;
    group.add(grid);

    const particles = buildParticles(random);
    group.add(particles);
    animated.push((t, dt) => { particles.rotation.y += dt * 0.012; });

    // Desk
    group.add(mesh(new THREE.BoxGeometry(7.6, 0.16, 3.2), M.desk, 0, DESK_TOP - 0.08, 0));
    group.add(mesh(new THREE.BoxGeometry(7.6, 0.025, 0.03), M.stripCyan, 0, DESK_TOP - 0.17, 1.61));
    const legHeight = DESK_TOP - 0.16 - FLOOR_Y;
    for (const [x, z] of [[-3.6, -1.4], [3.6, -1.4], [-3.6, 1.4], [3.6, 1.4]]) {
        group.add(mesh(new THREE.BoxGeometry(0.12, legHeight, 0.12), M.metal, x, FLOOR_Y + legHeight / 2, z));
    }

    // Monitors
    const mainMonitor = buildMonitor(2.9, 1.63, paintTexture(1024, 576, drawMainScreen, random), M);
    mainMonitor.position.set(0, monitorCenterY(1.63), -0.9);
    group.add(mainMonitor);

    const back = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 0.4),
        new THREE.MeshBasicMaterial({ map: paintTexture(512, 128, drawMonitorBack), transparent: true }),
    );
    back.position.set(0, monitorCenterY(1.63) + 0.15, -0.956);
    back.rotation.y = Math.PI;
    group.add(back);

    const terminal = buildMonitor(1.9, 1.1, paintTexture(640, 370, drawTerminalScreen), M);
    terminal.position.set(-2.55, monitorCenterY(1.1), -0.6);
    terminal.rotation.y = 0.42;
    group.add(terminal);

    const graph = buildMonitor(1.9, 1.1, paintTexture(640, 370, drawGraphScreen, random), M);
    graph.position.set(2.55, monitorCenterY(1.1), -0.6);
    graph.rotation.y = -0.42;
    group.add(graph);

    // A soft halo behind the main monitor stands in for bloom.
    const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(6, 3.6),
        new THREE.MeshBasicMaterial({
            map: paintTexture(128, 128, drawRadialGlow),
            color: 0x22b8ee,
            transparent: true,
            opacity: 0.35,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        }),
    );
    halo.position.set(0, monitorCenterY(1.63), -1.05);
    group.add(halo);
    animated.push((t) => { halo.material.opacity = 0.32 + Math.sin(t * 1.3) * 0.05; });

    // Keyboard, mouse and mug
    group.add(mesh(new THREE.BoxGeometry(1.75, 0.05, 0.56), M.metal, -0.15, DESK_TOP + 0.025, 1.0));
    const keys = buildKeys();
    group.add(keys.mesh);
    animated.push((t) => keys.wave(t));

    group.add(mesh(new THREE.BoxGeometry(0.17, 0.07, 0.26), M.bezel, 1.25, DESK_TOP + 0.035, 1.05));
    group.add(mesh(new THREE.BoxGeometry(0.12, 0.012, 0.03), M.stripPink, 1.25, DESK_TOP + 0.075, 1.13));
    group.add(mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.26, 20), M.mug, -1.6, DESK_TOP + 0.13, 0.75));
    group.add(mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 16), M.mug, -1.48, DESK_TOP + 0.13, 0.75));

    // RGB tower
    const tower = buildTower(M);
    tower.group.position.set(3.35, DESK_TOP, -0.35);
    group.add(tower.group);
    animated.push((t, dt) => tower.animate(t, dt));

    // Chair and robot
    const chair = buildChair(M);
    chair.position.set(ROBOT.seat.x, 0, ROBOT.seat.z);
    group.add(chair);

    const robot = buildRobot(M);
    robot.root.scale.setScalar(ROBOT.scale);
    group.add(robot.root);

    animated.push((t) => {
        M.stripCyan.color.setHSL(0.52 + Math.sin(t * 0.25) * 0.05, 0.85, 0.55, SRGB);
        M.stripPink.color.setHSL(0.92 + Math.sin(t * 0.6) * 0.04, 0.9, 0.6, SRGB);
    });

    return {
        group,
        robot,
        animate(t, dt, motion) {
            if (!motion) return;
            for (const step of animated) step(t, dt);
        },
    };
}

function createMaterials() {
    return {
        desk: new THREE.MeshPhongMaterial({ color: 0x171a23, specular: 0x2a3140, shininess: 55 }),
        metal: new THREE.MeshPhongMaterial({ color: 0x1f2432, specular: 0x3a4357, shininess: 70 }),
        bezel: new THREE.MeshPhongMaterial({ color: 0x0b0e15, specular: 0x30384a, shininess: 90 }),
        chair: new THREE.MeshPhongMaterial({ color: 0x13151d, specular: 0x1f2430, shininess: 25 }),
        mug: new THREE.MeshPhongMaterial({ color: 0x243047, specular: 0x445066, shininess: 60 }),
        shell: new THREE.MeshPhongMaterial({ color: 0x3a4152, emissive: 0x0a1630, specular: 0x6d86b5, shininess: 85 }),
        trim: new THREE.MeshPhongMaterial({ color: 0x161b26, emissive: 0x050912, specular: 0x3b4660, shininess: 50 }),
        glowCyan: new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
        glowPink: new THREE.MeshBasicMaterial({ color: 0xfe428e }),
        glowViolet: new THREE.MeshBasicMaterial({ color: 0xa78bfa }),
        stripCyan: new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
        stripPink: new THREE.MeshBasicMaterial({ color: 0xfe428e }),
    };
}

function addLights(scene) {
    scene.add(new THREE.HemisphereLight(0x5b6cff, 0x090b12, 1.1));

    const overhead = new THREE.PointLight(0x60a5fa, 70, 40, 2);
    overhead.position.set(0, 7.5, 3);
    const screen = new THREE.PointLight(0x22d3ee, 9, 9, 2);
    screen.position.set(0, 1.5, -0.25);
    const tower = new THREE.PointLight(0x8b5cf6, 7, 7, 2);
    tower.position.set(2.9, 1.1, 0.7);
    const rimViolet = new THREE.PointLight(0x8b5cf6, 60, 30, 2);
    rimViolet.position.set(-6, 4, -3);
    const rimPink = new THREE.PointLight(0xfe428e, 35, 26, 2);
    rimPink.position.set(6, 3, 5);
    scene.add(overhead, screen, tower, rimViolet, rimPink);

    return {
        animate(t, motion) {
            if (!motion) return;
            tower.color.setHSL(0.76 + Math.sin(t * 0.45) * 0.09, 0.85, 0.62, SRGB);
            screen.intensity = 9 + Math.sin(t * 1.3) * 0.8;
        },
    };
}

function buildMonitor(width, height, texture, M) {
    const monitor = new THREE.Group();
    monitor.add(mesh(new THREE.BoxGeometry(width + 0.12, height + 0.12, 0.1), M.bezel, 0, 0, 0));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
    screen.position.z = 0.052;
    monitor.add(screen);
    monitor.add(mesh(new THREE.BoxGeometry(0.12, 0.6, 0.08), M.bezel, 0, -height / 2 - 0.3, -0.07));
    monitor.add(mesh(new THREE.BoxGeometry(0.7, 0.04, 0.45), M.bezel, 0, -height / 2 - 0.6, -0.05));
    return monitor;
}

function monitorCenterY(height) {
    return DESK_TOP + 0.62 + height / 2;
}

// 56 keys in a single draw call; a slow colour wave runs across them.
function buildKeys() {
    const cols = 14;
    const rows = 4;
    const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.035, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff }), cols * rows);
    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    for (let r = 0, i = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++, i++) {
            matrix.makeTranslation(-0.15 + (c - (cols - 1) / 2) * 0.118, DESK_TOP + 0.068, 1.0 + (r - (rows - 1) / 2) * 0.118);
            keys.setMatrixAt(i, matrix);
            keys.setColorAt(i, color.setHSL(0.55, 0.8, 0.4, SRGB));
        }
    }
    return {
        mesh: keys,
        wave(t) {
            for (let r = 0, i = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++, i++) {
                    const hue = 0.5 + 0.18 * (0.5 + 0.5 * Math.sin(c * 0.45 - t * 1.6 + r * 0.3));
                    keys.setColorAt(i, color.setHSL(hue, 0.85, 0.42, SRGB));
                }
            }
            keys.instanceColor.needsUpdate = true;
        },
    };
}

function buildTower(M) {
    const group = new THREE.Group();
    const width = 0.85;
    const height = 1.75;
    const depth = 1.5;
    group.add(mesh(new THREE.BoxGeometry(width, height, depth), M.bezel, 0, height / 2, 0));

    const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(depth - 0.16, height - 0.2),
        new THREE.MeshBasicMaterial({ map: paintTexture(256, 256, drawTowerWindow) }),
    );
    glass.position.set(width / 2 + 0.002, height / 2, 0);
    glass.rotation.y = Math.PI / 2;
    group.add(glass);

    const fans = [];
    const ringGeometry = new THREE.TorusGeometry(0.2, 0.022, 8, 32);
    const bladeGeometry = new THREE.BoxGeometry(0.05, 0.17, 0.01);
    for (let i = 0; i < 3; i++) {
        const fan = new THREE.Group();
        fan.position.set(0, 0.4 + i * 0.5, depth / 2 + 0.012);
        const ring = new THREE.Mesh(ringGeometry, new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
        const rotor = new THREE.Group();
        for (let b = 0; b < 5; b++) {
            const angle = (b / 5) * TAU;
            const blade = mesh(bladeGeometry, M.metal, Math.sin(angle) * 0.08, Math.cos(angle) * 0.08, 0);
            blade.rotation.z = -angle;
            rotor.add(blade);
        }
        fan.add(ring, rotor);
        group.add(fan);
        fans.push({ ring, rotor });
    }

    return {
        group,
        animate(t, dt) {
            fans.forEach((fan, i) => {
                fan.rotor.rotation.z -= dt * 9;
                fan.ring.material.color.setHSL((0.55 + i * 0.12 + t * 0.05) % 1, 0.85, 0.6, SRGB);
            });
        },
    };
}

function buildChair(M) {
    const chair = new THREE.Group();
    const seatTop = ROBOT.sitY - 0.12 * ROBOT.scale;
    chair.add(mesh(new THREE.BoxGeometry(1.25, 0.14, 1.1), M.chair, 0, seatTop - 0.07, 0.1));
    chair.add(mesh(new THREE.BoxGeometry(1.25, 1.55, 0.14), M.chair, 0, seatTop + 0.75, 0.62));
    chair.add(mesh(new THREE.BoxGeometry(0.08, 1.2, 0.02), M.stripPink, 0, seatTop + 0.75, 0.70));
    const stemBottom = FLOOR_Y + 0.16;
    const stemTop = seatTop - 0.14;
    chair.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, stemTop - stemBottom, 10), M.metal, 0, (stemTop + stemBottom) / 2, 0.1));
    const legGeometry = new THREE.BoxGeometry(0.08, 0.05, 0.6);
    const wheelGeometry = new THREE.SphereGeometry(0.07, 10, 8);
    for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * TAU;
        const leg = mesh(legGeometry, M.metal, Math.sin(angle) * 0.3, FLOOR_Y + 0.15, 0.1 + Math.cos(angle) * 0.3);
        leg.rotation.y = angle;
        chair.add(leg);
        chair.add(mesh(wheelGeometry, M.bezel, Math.sin(angle) * 0.6, FLOOR_Y + 0.07, 0.1 + Math.cos(angle) * 0.6));
    }
    return chair;
}

function buildParticles(random) {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const radius = 4 + random() * 22;
        const angle = random() * TAU;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = FLOOR_Y + random() * 14;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return new THREE.Points(geometry, new THREE.PointsMaterial({
        color: 0x7dd3fc,
        size: 0.09,
        map: paintTexture(64, 64, drawRadialGlow),
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
    }));
}

// ==================================================================== robot

function buildRobot(M) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);
    root.add(mesh(new THREE.BoxGeometry(0.7, 0.22, 0.5), M.trim, 0, 0, 0));

    const torso = mesh(new THREE.CapsuleGeometry(0.42, 0.5, 6, 18), M.shell, 0, 0.72, 0);
    torso.scale.set(1, 1, 0.72);
    body.add(torso);
    body.add(mesh(new THREE.BoxGeometry(0.5, 0.42, 0.04), M.trim, 0, 0.86, 0.3));
    const chestScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.22), new THREE.MeshBasicMaterial({ map: paintTexture(256, 128, drawChest) }));
    chestScreen.position.set(0, 0.9, 0.323);
    body.add(chestScreen);
    const core = mesh(new THREE.SphereGeometry(0.07, 16, 12), M.glowCyan, 0, 0.58, 0.31);
    body.add(core);
    body.add(mesh(new THREE.SphereGeometry(0.025, 8, 6), M.glowPink, -0.17, 0.66, 0.31));
    body.add(mesh(new THREE.SphereGeometry(0.025, 8, 6), M.glowCyan, 0.17, 0.66, 0.31));
    const chest = new THREE.Object3D(); // camera focus point for the greeting
    chest.position.set(0, 1.15, 0);
    body.add(chest);
    body.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.16, 12), M.trim, 0, 1.44, 0));

    // Head pivots at the neck; the curved visor shows eyes or a message.
    const head = new THREE.Group();
    head.position.set(0, 1.5, 0);
    head.add(mesh(new THREE.SphereGeometry(0.36, 28, 20), M.shell, 0, 0.3, 0));
    const visor = createVisor();
    const visorMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.372, 0.372, 0.26, 28, 1, true, -0.95, 1.9),
        new THREE.MeshBasicMaterial({ map: visor.texture }),
    );
    visorMesh.position.y = 0.3;
    head.add(visorMesh);
    for (const side of [-1, 1]) {
        const ear = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 18), M.trim, side * 0.37, 0.3, 0);
        ear.rotation.z = Math.PI / 2;
        const ring = mesh(new THREE.TorusGeometry(0.07, 0.012, 8, 20), M.glowCyan, side * 0.415, 0.3, 0);
        ring.rotation.y = Math.PI / 2;
        const antenna = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), M.metal, side * 0.17, 0.72, -0.04);
        antenna.rotation.z = -side * 0.25;
        head.add(ear, ring, antenna, mesh(new THREE.SphereGeometry(0.035, 10, 8), M.glowPink, side * 0.2, 0.83, -0.04));
    }
    body.add(head);

    const arms = [-1, 1].map((side) => buildArm(side, M));
    arms.forEach((arm) => body.add(arm.shoulder));
    const legs = [-1, 1].map((side) => buildLeg(side, M));
    legs.forEach((leg) => root.add(leg.hip));

    return { root, body, head, chest, core, visor, arms, legs };
}

function buildArm(side, M) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.58 * side, 1.22, 0);
    shoulder.add(mesh(new THREE.SphereGeometry(0.13, 16, 12), M.trim, 0, 0, 0));
    shoulder.add(mesh(new THREE.CapsuleGeometry(0.085, 0.38, 4, 12), M.shell, 0, -0.3, 0));
    const elbow = new THREE.Group();
    elbow.position.y = -0.58;
    elbow.add(mesh(new THREE.SphereGeometry(0.085, 12, 10), M.glowViolet, 0, 0, 0));
    elbow.add(mesh(new THREE.CapsuleGeometry(0.075, 0.34, 4, 12), M.shell, 0, -0.26, 0));
    const hand = new THREE.Group();
    hand.position.y = -0.52;
    hand.add(mesh(new THREE.BoxGeometry(0.15, 0.12, 0.1), M.trim, 0, 0, 0));
    for (let i = 0; i < 3; i++) hand.add(mesh(new THREE.BoxGeometry(0.035, 0.1, 0.035), M.shell, -0.045 + i * 0.045, -0.1, 0.01));
    hand.add(mesh(new THREE.BoxGeometry(0.035, 0.08, 0.035), M.shell, -0.09 * side, -0.05, 0.03));
    elbow.add(hand);
    shoulder.add(elbow);
    return { side, shoulder, elbow, hand };
}

function buildLeg(side, M) {
    const hip = new THREE.Group();
    hip.position.set(0.2 * side, -0.02, 0);
    hip.add(mesh(new THREE.CapsuleGeometry(0.1, 0.36, 4, 12), M.shell, 0, -0.28, 0));
    const knee = new THREE.Group();
    knee.position.y = -0.56;
    knee.add(mesh(new THREE.SphereGeometry(0.09, 12, 10), M.trim, 0, 0, 0));
    knee.add(mesh(new THREE.CapsuleGeometry(0.085, 0.36, 4, 12), M.shell, 0, -0.27, 0));
    knee.add(mesh(new THREE.BoxGeometry(0.18, 0.08, 0.32), M.trim, 0, -0.58, 0.06));
    hip.add(knee);
    return { side, hip, knee };
}

// Poses the robot from the intro progress: seated typing -> stand -> walk out -> wave.
// Every pose is a pure function of the eased progress, so scrolling back up simply rewinds it.
function animateRobot(robot, state, dt, motion) {
    const t = state.elapsed;
    const e = state.intro;
    const live = motion ? 1 : 0;
    const stand = smoothstep(e, 0.0, 0.35);
    const turn = smoothstep(e, 0.15, 0.45);
    const walk = smoothstep(e, 0.4, 0.8);
    const wave = smoothstep(e, 0.75, 0.95);
    const typing = live * (1 - stand);

    // Leg swing follows distance walked, so steps also play backwards when the walk rewinds.
    const walkSpeed = dt > 0 ? Math.abs(walk - state.lastWalk) / dt : 0;
    state.lastWalk = walk;
    state.stepAmount = damp(state.stepAmount, clamp(walkSpeed * 4, 0, 1), 8, dt);
    state.stepPhase += walkSpeed * dt * 14;
    const step = state.stepAmount;

    const root = robot.root;
    root.position.set(
        ROBOT.seat.x + ROBOT.walk.x * smoothstep(walk, 0, 0.6),
        lerp(ROBOT.sitY, ROBOT.standY, stand) + Math.abs(Math.sin(state.stepPhase)) * 0.05 * step,
        ROBOT.seat.z + ROBOT.walk.z * smoothstep(walk, 0.35, 1),
    );
    // Seated it faces the monitors (-z); it turns towards its sidestep, then to the camera.
    const cameraHeading = Math.atan2(Math.cos(CAMERA.intro.azimuth), Math.sin(CAMERA.intro.azimuth));
    root.rotation.y = lerp(lerp(Math.PI, Math.PI / 2, turn), cameraHeading, smoothstep(walk, 0.3, 0.95));

    for (const leg of robot.legs) {
        const swing = Math.sin(state.stepPhase + (leg.side > 0 ? 0 : Math.PI));
        leg.hip.rotation.x = lerp(-Math.PI / 2, 0, stand) + swing * 0.45 * step;
        leg.knee.rotation.x = lerp(Math.PI / 2, 0, stand) + Math.max(0, -swing) * 0.6 * step;
    }

    robot.body.rotation.y = Math.sin(t * 0.4) * 0.04 * typing;
    robot.body.rotation.x = lerp(0.08, -0.03, stand);
    robot.body.position.y = Math.sin(t * 2) * 0.008 * live;
    robot.head.rotation.y = Math.sin(t * 0.35) * 0.14 * typing;
    robot.head.rotation.x = lerp(0, -0.04, stand);
    robot.head.rotation.z = Math.sin(t * 3.4) * 0.07 * wave * live;
    robot.core.scale.setScalar(1 + Math.sin(t * 3) * 0.12 * live);

    for (const arm of robot.arms) {
        const tap = Math.sin(t * 10 + arm.side * 1.7) * 0.05 * typing;
        const swing = Math.sin(state.stepPhase + (arm.side > 0 ? Math.PI : 0)) * 0.3 * step;
        const waving = arm.side > 0 ? wave : 0;
        arm.shoulder.rotation.x = lerp(lerp(-0.9 + tap, 0.05 + swing, stand), -0.2, waving);
        arm.shoulder.rotation.z = lerp(lerp(0.12, 0.16, stand) * arm.side, 2.55, waving);
        arm.elbow.rotation.x = lerp(lerp(-0.6 + tap * 1.4, -0.18, stand), -0.25, waving);
        arm.elbow.rotation.z = Math.sin(t * 7) * 0.5 * waving * live;
        arm.hand.rotation.x = lerp(0.3, 0, stand);
    }

    // Visor: eyes on the screen while working, a greeting once it has walked out.
    let mode = 'eyes';
    if (e > 0.62) mode = 'hello';
    else if (e > 0.06) mode = 'wake';
    const blinking = motion && t % 4.2 < 0.13;
    const look = mode === 'eyes' && motion ? Math.round(Math.sin(t * 0.35) * 1.4) : 0;
    robot.visor.set(mode, blinking, look);
}

function createVisor() {
    const width = 512;
    const height = 192;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = SRGB;
    let drawn = '';

    function draw(mode, blinking, look) {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#04131f');
        bg.addColorStop(1, '#020812');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#5eead4';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (mode === 'hello') {
            ctx.font = '700 64px "Inter", system-ui, sans-serif';
            ctx.fillText('HELLO!', width / 2, height * 0.42);
            ctx.font = `600 26px ${MONO}`;
            ctx.fillStyle = '#f0abfc';
            ctx.shadowColor = '#fe428e';
            ctx.fillText("LET'S CONNECT", width / 2, height * 0.76);
        } else {
            const open = blinking ? 0.12 : mode === 'wake' ? 1.15 : 1;
            const eyeHeight = 62 * open;
            for (const x of [width * 0.36, width * 0.64]) {
                roundRect(ctx, x - 34 + look * 18, height / 2 - eyeHeight / 2, 68, eyeHeight, Math.min(24, eyeHeight / 2));
                ctx.fill();
            }
        }

        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(34, 211, 238, 0.07)';
        for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1);
        texture.needsUpdate = true;
    }

    return {
        texture,
        set(mode, blinking, look) {
            const key = mode === 'hello' ? mode : `${mode}|${blinking}|${look}`;
            if (key === drawn) return;
            drawn = key;
            draw(mode, blinking, look);
        },
    };
}

// ================================================================= textures

const MONO = '"Fira Code", ui-monospace, Menlo, monospace';

function paintTexture(width, height, draw, ...args) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), width, height, ...args);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = SRGB;
    texture.anisotropy = 4;
    return texture;
}

function drawMainScreen(ctx, w, h, random) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0a1222');
    bg.addColorStop(1, '#04070e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0e1829';
    ctx.fillRect(0, 0, w, 40);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(24 + i * 22, 20, 7, 0, TAU);
        ctx.fill();
    });
    ctx.font = `500 17px ${MONO}`;
    ctx.fillStyle = '#7f93b8';
    ctx.fillText('agents/train.py — mukul.ai', 100, 26);

    const code = [
        [['#c792ea', 'from '], ['#e2e8f0', 'agents '], ['#c792ea', 'import '], ['#82aaff', 'Planner, Critic']],
        [['#c792ea', 'from '], ['#e2e8f0', 'graph '], ['#c792ea', 'import '], ['#82aaff', 'HGT, retrieve']],
        [],
        [['#c792ea', 'class '], ['#ffcb6b', 'GraphRAG'], ['#e2e8f0', '(nn.Module):']],
        [['#c792ea', '    def '], ['#82aaff', 'forward'], ['#e2e8f0', '(self, g, query):']],
        [['#e2e8f0', '        h = self.hgt(g.x, g.edge_index)']],
        [['#e2e8f0', '        ctx = retrieve(query, h, k='], ['#f78c6c', '8'], ['#e2e8f0', ')']],
        [['#c792ea', '        return '], ['#e2e8f0', 'self.head(ctx)']],
        [],
        [['#c792ea', 'for '], ['#e2e8f0', 'epoch '], ['#c792ea', 'in '], ['#82aaff', 'range'], ['#e2e8f0', '('], ['#f78c6c', '50'], ['#e2e8f0', '):']],
        [['#e2e8f0', '    loss = trainer.step(batch)']],
        [['#e2e8f0', '    log(epoch, loss, acc)']],
        [],
        [['#5c6b8a', '# deploy → sub-2 s inference']],
    ];
    ctx.font = `400 17px ${MONO}`;
    code.forEach((tokens, i) => {
        const y = 74 + i * 33;
        if (i === 10) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
            ctx.fillRect(0, y - 22, 596, 31);
        }
        ctx.fillStyle = '#34425e';
        ctx.fillText(String(i + 1).padStart(2, ' '), 14, y);
        let x = 52;
        for (const [color, text] of tokens) {
            ctx.fillStyle = color;
            ctx.fillText(text, x, y);
            x += ctx.measureText(text).width;
        }
    });

    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fillRect(600, 40, 2, h - 40);

    // Training curves
    const left = 632;
    const top = 74;
    const chartW = w - left - 28;
    const chartH = 250;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = top + (chartH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + chartW, y);
        ctx.stroke();
    }
    const plot = (fn, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
            const x = left + (chartW / 48) * i;
            const y = top + chartH * (1 - fn(i / 48));
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    };
    plot((x) => 0.1 + 0.8 * Math.exp(-x * 4.2) + (random() - 0.5) * 0.04, '#22d3ee');
    plot((x) => 0.2 + 0.72 * (1 - Math.exp(-x * 3.6)) + (random() - 0.5) * 0.03, '#fe428e');
    ctx.font = `500 16px ${MONO}`;
    ctx.fillStyle = '#22d3ee';
    ctx.fillText('loss 0.081', left, top + chartH + 34);
    ctx.fillStyle = '#fe428e';
    ctx.fillText('acc 94.2%', left + 150, top + chartH + 34);

    ctx.fillStyle = '#7dd3fc';
    ['[planner]   12 tasks queued', '[retriever] top-k 8 · 41 ms', '[critic]    score 0.94 ✓']
        .forEach((line, i) => ctx.fillText(line, left, top + chartH + 82 + i * 28));
}

function drawTerminalScreen(ctx, w, h) {
    ctx.fillStyle = '#04080d';
    ctx.fillRect(0, 0, w, h);
    const lines = [
        ['#34d399', 'mukul@lab:~$ ', '#e2e8f0', 'docker compose up -d'],
        ['#34d399', ' ✔ ', '#94a3b8', 'api          started'],
        ['#34d399', ' ✔ ', '#94a3b8', 'vector-db    started'],
        ['#34d399', ' ✔ ', '#94a3b8', 'agents       started'],
        ['#34d399', 'mukul@lab:~$ ', '#e2e8f0', 'python eval.py --agents 5'],
        ['#7dd3fc', '[planner]  ', '#cbd5e1', 'graph ready · 12 nodes'],
        ['#7dd3fc', '[critic]   ', '#cbd5e1', 'score 0.94 ✓'],
        ['#34d399', 'mukul@lab:~$ ', '#e2e8f0', 'git push origin main'],
        ['#34d399', 'mukul@lab:~$ ', '#e2e8f0', '█'],
    ];
    ctx.font = `500 21px ${MONO}`;
    lines.forEach(([promptColor, prompt, textColor, text], i) => {
        const y = 40 + i * 37;
        ctx.fillStyle = promptColor;
        ctx.fillText(prompt, 18, y);
        ctx.fillStyle = textColor;
        ctx.fillText(text, 18 + ctx.measureText(prompt).width, y);
    });
}

function drawGraphScreen(ctx, w, h, random) {
    ctx.fillStyle = '#060814';
    ctx.fillRect(0, 0, w, h);
    const palette = ['#22d3ee', '#a78bfa', '#fe428e'];
    const nodes = Array.from({ length: 24 }, () => ({
        x: 40 + random() * (w - 80),
        y: 50 + random() * (h - 90),
        r: 4 + random() * 7,
        color: palette[Math.floor(random() * palette.length)],
    }));
    ctx.lineWidth = 1.5;
    nodes.forEach((a, i) => {
        for (const b of nodes.slice(i + 1)) {
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d > 150) continue;
            ctx.strokeStyle = `rgba(125, 211, 252, ${0.35 * (1 - d / 150)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
    });
    for (const node of nodes) {
        ctx.fillStyle = node.color;
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, TAU);
        ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.font = `500 18px ${MONO}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('knowledge-graph · 50K edges', 18, 30);
}

function drawMonitorBack(ctx, w, h) {
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, '#22d3ee');
    gradient.addColorStop(0.55, '#a78bfa');
    gradient.addColorStop(1, '#fe428e');
    ctx.font = '800 68px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#a78bfa';
    ctx.shadowBlur = 16;
    ctx.fillStyle = gradient;
    ctx.fillText('MUKUL.AI', w / 2, h / 2 + 4);
}

function drawChest(ctx, w, h) {
    ctx.fillStyle = '#020a14';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 36px ${MONO}`;
    ctx.fillStyle = '#22d3ee';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 12;
    ctx.fillText('MUKUL', w / 2, h * 0.36);
    ctx.font = `500 26px ${MONO}`;
    ctx.fillStyle = '#f0abfc';
    ctx.shadowColor = '#fe428e';
    ctx.fillText('ROBO', w / 2, h * 0.72);
}

function drawTowerWindow(ctx, w, h) {
    const glow = ctx.createLinearGradient(0, 0, w, h);
    glow.addColorStop(0, '#1b0f3a');
    glow.addColorStop(1, '#3a0d2e');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0b0b14';
    ctx.fillRect(24, 118, w - 48, 46);
    ctx.fillStyle = '#a78bfa';
    ctx.shadowColor = '#a78bfa';
    ctx.shadowBlur = 16;
    ctx.fillRect(24, 160, w - 48, 4);
    ['#22d3ee', '#fe428e'].forEach((color, i) => {
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(80 + i * 96, 60, 30, 0, TAU);
        ctx.stroke();
    });
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(0, 0, w, h * 0.45);
}

function drawRadialGlow(ctx, w, h) {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.45)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
}

// ================================================================== helpers

function mesh(geometry, material, x, y, z) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    return object;
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function easeInOut(x) {
    return x * x * (3 - 2 * x);
}

function dampAngle(current, target, lambda, dt) {
    const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
    return current + delta * (1 - Math.exp(-lambda * dt));
}

function mixAngle(from, to, amount) {
    const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
    return from + delta * amount;
}

function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Small seeded PRNG so the generated screens and particles look the same on every visit.
function mulberry32(seed) {
    let a = seed;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
