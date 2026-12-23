
const canvas = document.getElementById('bouquet'),
    ctx = canvas.getContext('2d');

const W = canvas.width,
    H = canvas.height,
    cell = 4,
    cols = Math.ceil(W / cell),
    rows = Math.ceil(H / cell);

const depth = new Float32Array(cols * rows),
    colors = new Uint32Array(cols * rows);

// Responsive canvas sizing
function resizeBouquet() {
    const availableWidth = Math.max(1, window.innerWidth - 32);
    const availableHeight = Math.max(1, window.innerHeight - 110);

    const scale = Math.min(
        availableWidth / W,
        availableHeight / H
    );

    canvas.style.width = `${W * scale}px`;
    canvas.style.height = `${H * scale}px`;
}

window.addEventListener('resize', resizeBouquet);
resizeBouquet();

const clamp = x => Math.max(0, Math.min(1, x));

const ease = x => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
};

const add = (a, b) => a.map((v, i) => v + b[i]);

const mul = (a, s) => a.map(v => v * s);

const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
];

const norm = a => mul(a, 1 / Math.hypot(...a));

const flowers = [
    [-140, -275, -45, .7],
    [0, -350, -65, .85],
    [140, -275, -35, .75],
    [-75, -295, 20, .8],
    [75, -300, 25, .8],
    [-60, -215, 85, .8],
    [65, -220, 90, .85]
];

const meshes = [];

let seed = 42;

const rand = () =>
    ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0)
    / 4294967296;

function mesh(fn, nu, nv, color, group, origin, delay) {
    const vertices = [];

    for (let i = 0; i <= nu; i++) {
        for (let j = 0; j <= nv; j++) {
            vertices.push(fn(i / nu, j / nv));
        }
    }

    const faces = [];

    for (let i = 0; i < nu; i++) {
        for (let j = 0; j < nv; j++) {
            let a = i * (nv + 1) + j,
                b = a + nv + 1;

            faces.push(
                [a, b, a + 1],
                [a + 1, b, b + 1]
            );
        }
    }

    meshes.push({
        vertices,
        faces,
        color,
        group,
        origin,
        delay
    });
}

function tube(fn, r, color, delay = 0) {
    mesh((u, v) => {
        let p = fn(u);

        let tangent = norm(
            add(
                fn(Math.min(1, u + .001)),
                mul(fn(Math.max(0, u - .001)), -1)
            )
        );

        let a = norm(cross(tangent, [0, 0, 1])),
            b = cross(tangent, a),
            t = v * 2 * Math.PI;

        return add(
            p,
            add(
                mul(a, r * Math.cos(t)),
                mul(b, r * Math.sin(t))
            )
        );
    }, 30, 8, color, 'stem', [0, 0, 0], delay);
}

// Generate flowers, stems and leaves
flowers.forEach(([x, y, z, s], i) => {
    const c = [x, y, z];

    const n = norm([
        x * .002,
        -.38,
        z * .003 + .85
    ]);

    const a = norm(cross([0, 1, 0], n)),
        b = cross(n, a);

    const local = (r, t, h) =>
        add(
            c,
            mul(
                add(
                    add(
                        mul(a, r * Math.cos(t)),
                        mul(b, r * Math.sin(t))
                    ),
                    mul(n, h)
                ),
                s
            )
        );

    // Stems
    tube(
        t => [x * t * t, y * t, z * t * t],
        3,
        [73, 141, 80]
    );

    // Curved, double-sided petal surfaces
    const layers = [
        [14, 12, 67, 7, 24, [184, 44, 112]],
        [13, 9, 56, 13, 24, [216, 61, 133]],
        [11, 6, 44, 19, 25, [233, 91, 165]],
        [9, 4, 32, 25, 23, [255, 133, 200]],
        [7, 2, 21, 31, 17, [255, 173, 213]],
        [5, 0, 12, 36, 10, [255, 194, 226]]
    ];

    layers.forEach(
        ([count, inner, outer, h, width, col], k) => {
            for (let j = 0; j < count; j++) {
                const angle =
                    (j + .45 * (k % 2)) *
                    2 * Math.PI / count +
                    (rand() - .5) * .15;

                const variation = .9 + rand() * .2;

                mesh((u, v) => {
                    const q = 2 * v - 1;

                    const w =
                        width *
                        Math.pow(Math.sin(Math.PI * u), .65) *
                        variation;

                    const r =
                        inner +
                        (outer - inner) * u * variation;

                    const t =
                        angle +
                        Math.atan2(q * w, Math.max(1, r));

                    return local(
                        Math.hypot(r, q * w),
                        t,
                        h +
                        u * u * (k < 2 ? 18 : 12) +
                        q * q * 8 * Math.sin(Math.PI * u) +
                        2 * Math.sin(u * 9 + q * 5)
                    );
                }, 9, 6, col, 'flower', c, 3 + i * .23);
            }
        }
    );

    // Sepals underneath each flower
    for (let j = 0; j < 5; j++) {
        let angle = j * 2 * Math.PI / 5;

        mesh(
            (u, v) => local(
                5 + 34 * u,
                angle +
                (v - .5) * .6 * Math.sin(Math.PI * u),
                -5 + 8 * u
            ),
            8,
            4,
            [65, 121, 65],
            'flower',
            c,
            3 + i * .23
        );
    }

    // Leaves
    if (i !== 3 && i !== 4) {
        const root = [
            x * .36,
            y * .6,
            z * .36
        ];

        const side = i % 2 ? 1 : -1;

        mesh(
            (u, v) => add(root, [
                side * 80 * u +
                (v - .5) * 20 * Math.sin(Math.PI * u),

                -45 * u,

                25 * Math.sin(Math.PI * u) +
                (v - .5) * 36 * Math.sin(Math.PI * u)
            ]),
            12,
            6,
            [70, 145, 77],
            'leaf',
            root,
            1.1
        );
    }
});

// Triangle rasterization and depth buffering
function raster(a, b, c, col) {
    const minX = Math.max(
        0,
        Math.floor(Math.min(a[0], b[0], c[0]))
    );

    const maxX = Math.min(
        cols - 1,
        Math.ceil(Math.max(a[0], b[0], c[0]))
    );

    const minY = Math.max(
        0,
        Math.floor(Math.min(a[1], b[1], c[1]))
    );

    const maxY = Math.min(
        rows - 1,
        Math.ceil(Math.max(a[1], b[1], c[1]))
    );

    const den =
        (b[1] - c[1]) * (a[0] - c[0]) +
        (c[0] - b[0]) * (a[1] - c[1]);

    if (Math.abs(den) < .0001) return;

    for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
            let u = (
                (b[1] - c[1]) * (x + .5 - c[0]) +
                (c[0] - b[0]) * (y + .5 - c[1])
            ) / den;

            let v = (
                (c[1] - a[1]) * (x + .5 - c[0]) +
                (a[0] - c[0]) * (y + .5 - c[1])
            ) / den;

            let w = 1 - u - v;

            if (u < 0 || v < 0 || w < 0) continue;

            let z = u * a[2] + v * b[2] + w * c[2],
                i = y * cols + x;

            if (z > depth[i]) {
                depth[i] = z;
                colors[i] = col;
            }
        }
    }
}

// Accessibility and canvas appearance
const reduced = matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;

const message = document.querySelector('message');

canvas.style.border = 'none';
canvas.style.display = 'block';

canvas.setAttribute(
    'aria-label',
    'A rotating three-dimensional ASCII bouquet of seven pink peonies for Arushi'
);

canvas.setAttribute('role', 'img');

// Floating particles
const particles = Array.from(
    { length: 15 },
    (_, i) => [
        rand() * W,
        rand() * H,
        5 + rand() * 7,
        i
    ]
);

let start,
    last = -Infinity;

// Main animation
function frame(now) {
    if (start === undefined) start = now;

    const t = reduced ? 6.2 : (now - start) / 1000;

    if (now - last >= 45 || reduced) {
        last = now;

        const angle =
            Math.max(0, t - 6.2) * 2 * Math.PI / 15;

        const co = Math.cos(angle),
            si = Math.sin(angle);

        depth.fill(-Infinity);
        colors.fill(0);

        for (const m of meshes) {
            let g = ease(
                (t - m.delay) /
                (
                    m.group === 'stem' ? 3 :
                    m.group === 'leaf' ? 1.3 :
                    1.65
                )
            );

            if (g <= 0) continue;

            const world = m.vertices.map(p => {
                let q = m.group === 'stem'
                    ? mul(p, g)
                    : add(
                        m.origin,
                        mul(
                            add(p, mul(m.origin, -1)),
                            g
                        )
                    );

                return [
                    q[0] * co + q[2] * si,
                    q[1],
                    -q[0] * si + q[2] * co
                ];
            });

            const projected = world.map(([x, y, z]) => {
                let p = 750 / (750 - z);

                return [
                    (W / 2 + x * p) / cell,
                    (H * .9 + y * p) / cell,
                    z
                ];
            });

            for (const f of m.faces) {
                let [a, b, c] = f.map(i => world[i]);

                let n = cross(
                    add(b, mul(a, -1)),
                    add(c, mul(a, -1))
                );

                let len = Math.hypot(...n);

                if (len < .00001) continue;

                let light =
                    .48 +
                    .52 *
                    Math.abs(
                        (
                            n[0] * -.35 +
                            n[1] * -.55 +
                            n[2] * .76
                        ) / len
                    );

                let [r, g, bv] = m.color.map(v =>
                    Math.min(
                        255,
                        Math.round(v * light + 22 * light)
                    )
                );

                raster(
                    ...f.map(i => projected[i]),
                    (r << 16) | (g << 8) | bv
                );
            }
        }

        // Render ASCII characters
        ctx.clearRect(0, 0, W, H);

        ctx.font = '7px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const chars = ' .:-=+*#%@';

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                let i = y * cols + x;

                if (depth[i] === -Infinity) continue;

                let c = colors[i],
                    r = c >> 16,
                    g = (c >> 8) & 255,
                    b = c & 255;

                ctx.fillStyle = `rgb(${r},${g},${b})`;

                ctx.fillText(
                    chars[
                        Math.max(
                            1,
                            Math.round(
                                (.299 * r + .587 * g + .114 * b)
                                / 255 * 9
                            )
                        )
                    ],
                    (x + .5) * cell,
                    (y + .5) * cell
                );
            }
        }

        // Animate floating particles
        if (t >= 3 && !reduced) {
            ctx.font = '11px monospace';

            for (const [x, y, s, i] of particles) {
                ctx.fillStyle =
                    `rgba(255,170,215,${.25 + .2 * Math.sin(t + i)})`;

                ctx.fillText(
                    ['+', '*', '.'][i % 3],
                    x + 8 * Math.sin(t + i),
                    ((y - t * s) % H + H) % H
                );
            }
        }

        // Display personalized message
        if (t >= 6.2 && message) {
            message.textContent =
                'For you, Arushi. Flowers that never wilt, for a love that never fades. ♡';
        }
    }

    if (!reduced) requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
