
/* =========================================
   FORMA — IMMERSIVE COMMERCE V3
========================================= */

import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';


/* CONFIGURACIÓN GENERAL */

const $ = id => document.getElementById(id);

const reducedMotion = matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;

const money = value => new Intl.NumberFormat(
    'en-US',
    {
        style: 'currency',
        currency: 'USD'
    }
).format(value);


/* BASE DE PRODUCTOS */

const products = [

    {
        id: 0,
        name: 'Matte Clay',
        spanish: 'Cera mate',
        word: 'CONTROL',
        category: 'Hair Styling',
        price: 14.90,
        size: '80 G',
        shape: 'jar',
        theme: '#365139',
        accent: '#b9d995',
        color: '#252e25',
        content: '#a99b78',
        description: 'Define tu estilo con una textura natural y acabado mate.',
        tags: ['Textura', 'Estilo', 'Acabado mate']
    },

    {
        id: 1,
        name: 'Texture Dust',
        spanish: 'Polvo texturizante',
        word: 'VOLUME',
        category: 'Hair Styling',
        price: 12.50,
        size: '20 G',
        shape: 'powder',
        theme: '#414552',
        accent: '#c5ccd8',
        color: '#242730',
        content: '#f0eee5',
        description: 'Una propuesta de volumen y textura para tu estilo diario.',
        tags: ['Volumen', 'Textura', 'Styling']
    },

    {
        id: 2,
        name: 'Daily Wash',
        spanish: 'Shampoo diario',
        word: 'FRESH',
        category: 'Hair Care',
        price: 16.90,
        size: '250 ML',
        shape: 'bottle',
        theme: '#174d69',
        accent: '#90d6f5',
        color: '#142e3d',
        content: '#7ed3e5',
        description: 'Una experiencia de limpieza para tu rutina capilar.',
        tags: ['Limpieza', 'Cabello', 'Rutina']
    },

    {
        id: 3,
        name: 'Golden Elixir',
        spanish: 'Elixir capilar',
        word: 'ESSENCE',
        category: 'Hair Care',
        price: 19.90,
        size: '50 ML',
        shape: 'elixir',
        theme: '#82512a',
        accent: '#ffd08a',
        color: '#80501c',
        content: '#d99d37',
        description: 'El toque final de una rutina de cuidado capilar.',
        tags: ['Elixir', 'Cuidado', 'Acabado']
    },

    {
        id: 4,
        name: 'Pure Skin',
        spanish: 'Limpiador facial',
        word: 'PURITY',
        category: 'Skin Care',
        price: 15.90,
        size: '100 ML',
        shape: 'bottle',
        theme: '#436e63',
        accent: '#b9e7d3',
        color: '#25483e',
        content: '#c0e7d7',
        description: 'El primer paso de una rutina de limpieza facial.',
        tags: ['Rostro', 'Limpieza', 'Skin care']
    },

    {
        id: 5,
        name: 'Body Essence',
        spanish: 'Body lotion',
        word: 'BALANCE',
        category: 'Body Care',
        price: 18.90,
        size: '200 ML',
        shape: 'pump',
        theme: '#775b46',
        accent: '#efd2b1',
        color: '#514336',
        content: '#e7d4ba',
        description: 'Una propuesta de cuidado e hidratación corporal diaria.',
        tags: ['Cuerpo', 'Hidratación', 'Body care']
    }

];


/* ESTADOS */

let active = 0;

let selected = 0;

let quantity = 1;

let currentCategory = 'Todos';

let transitioning = false;

let toastTimer;

let slideAnimation;

let cart = {};

try {

    const stored = JSON.parse(
        localStorage.getItem('forma-v3-cart') || '{}'
    );

    products.forEach(p => {

        if (
            Number.isInteger(stored?.[p.id]) &&
            stored[p.id] > 0
        ) {

            cart[p.id] = Math.min(99, stored[p.id]);

        }

    });

} catch {}


/* INTRO */

function finishIntro() {

    $('intro').classList.add('finished');

}

$('skipIntro').onclick = finishIntro;

setTimeout(
    finishIntro,
    reducedMotion ? 0 : 1700
);


/* =========================================
   MOTOR DE GEOMETRÍA 3D
========================================= */


/* GENERAR ETIQUETAS */

function createLabel(product) {

    const canvas = document.createElement('canvas');

    canvas.width = 1024;

    canvas.height = 1024;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = product.color;

    ctx.fillRect(0, 0, 1024, 1024);

    ctx.textAlign = 'center';

    ctx.fillStyle = product.accent;

    ctx.font = 'bold 145px Arial';

    ctx.fillText('FORMA.', 512, 350);

    ctx.font = 'bold 72px Arial';

    ctx.fillText(
        product.name.toUpperCase(),
        512,
        480
    );

    ctx.font = '34px Arial';

    ctx.fillText(
        'BEYOND ORDINARY CARE',
        512,
        570
    );

    ctx.fillRect(290, 630, 444, 3);

    ctx.font = '42px Arial';

    ctx.fillText(product.size, 512, 720);

    ctx.font = '28px Arial';

    ctx.fillText(
        product.category.toUpperCase(),
        512,
        795
    );

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;

}


/* CREAR MALLAS */

function mesh(geometry, material, y = 0) {

    const object = new THREE.Mesh(
        geometry,
        material
    );

    object.position.y = y;

    return object;

}


/* ENVASES TRIDIMENSIONALES */

function createProduct(product) {

    const group = new THREE.Group();

    const capGroup = new THREE.Group();

    const bodyMaterial = new THREE.MeshStandardMaterial({

        color: product.color,

        metalness: .25,

        roughness: .3

    });

    const capMaterial = new THREE.MeshStandardMaterial({

        color: '#171a17',

        metalness: .5,

        roughness: .28

    });

    const contentMaterial = new THREE.MeshStandardMaterial({

        color: product.content,

        roughness: .55

    });

    const labelMaterial = new THREE.MeshStandardMaterial({

        map: createLabel(product),

        roughness: .65

    });


    let radius;

    let height;

    let capHeight;


    /* DIFERENTES PROPORCIONES */

    if (product.shape === 'jar') {

        radius = .9;

        height = .85;

        capHeight = .3;

    } else if (product.shape === 'powder') {

        radius = .43;

        height = 1.5;

        capHeight = .3;

    } else if (product.shape === 'elixir') {

        radius = .45;

        height = 1.65;

        capHeight = .42;

    } else {

        radius = .55;

        height = 2.15;

        capHeight = .36;

    }


    /* ENVASE HUECO */

    const half = height / 2;

    const profile = [

        new THREE.Vector2(0, -half),

        new THREE.Vector2(radius * .88, -half),

        new THREE.Vector2(radius, -half + .10),

        new THREE.Vector2(radius, half - .08),

        new THREE.Vector2(radius * .94, half),

        new THREE.Vector2(radius * .82, half),

        new THREE.Vector2(radius * .82, -half + .12),

        new THREE.Vector2(0, -half + .12)

    ];

    group.add(

        mesh(
            new THREE.LatheGeometry(profile, 96),
            bodyMaterial
        )

    );


    /* CONTENIDO CONCEPTUAL */

    const contents = mesh(

        new THREE.CylinderGeometry(

            radius * .80,

            radius * .80,

            height * .65,

            64

        ),

        contentMaterial,

        half - height * .35 - .05

    );

    group.add(contents);


    /* ETIQUETA ENVOLVENTE */

    const label = mesh(

        new THREE.CylinderGeometry(

            radius + .004,

            radius + .004,

            height * .72,

            96,

            1,

            true

        ),

        labelMaterial

    );

    group.add(label);


    /* TAPA SEPARABLE */

    const capRadius = product.shape === 'jar'
        ? radius * 1.035
        : radius * .77;

    capGroup.add(

        mesh(

            new THREE.CylinderGeometry(

                capRadius,

                capRadius,

                capHeight,

                64

            ),

            capMaterial

        )

    );


    /* DETALLES ESTRIADOS */

    const ridgeGeometry = new THREE.BoxGeometry(

        .025,

        capHeight * .85,

        .025

    );

    for (let i = 0; i < 48; i++) {

        const angle = i / 48 * Math.PI * 2;

        const ridge = mesh(
            ridgeGeometry,
            capMaterial
        );

        ridge.position.set(

            Math.cos(angle) * capRadius,

            0,

            Math.sin(angle) * capRadius

        );

        capGroup.add(ridge);

    }


    /* PULSADOR PARA LOCIÓN */

    if (product.shape === 'pump') {

        capGroup.add(

            mesh(

                new THREE.CylinderGeometry(
                    .11, .11, .3, 32
                ),

                capMaterial,

                .25

            )

        );

        const pump = mesh(

            new THREE.BoxGeometry(.42, .1, .16),

            capMaterial,

            .43

        );

        pump.position.x = .12;

        capGroup.add(pump);

    }


    /* GOTERO PARA ELIXIR */

    if (product.shape === 'elixir') {

        const dropper = mesh(

            new THREE.CapsuleGeometry(.16, .28, 8, 24),

            capMaterial,

            .37

        );

        capGroup.add(dropper);

    }


    const capBase = half + capHeight / 2 - .02;

    capGroup.position.y = capBase;

    group.add(capGroup);


    return {

        group,

        cap: capGroup,

        capBase

    };

}


/* LIBERAR RECURSOS GPU */

function disposeProduct(model) {

    if (!model) return;

    const geometries = new Set();

    const materials = new Set();

    model.group.traverse(object => {

        if (object.geometry) {

            geometries.add(object.geometry);

        }

        if (object.material) {

            const list = Array.isArray(object.material)
                ? object.material
                : [object.material];

            list.forEach(m => materials.add(m));

        }

    });

    geometries.forEach(g => g.dispose());

    materials.forEach(m => {

        if (m.map) m.map.dispose();

        m.dispose();

    });

}


/* =========================================
   ESCENARIO THREE.JS
========================================= */

class ProductScene {

    constructor(canvas, particles = true) {

        this.canvas = canvas;

        this.scene = new THREE.Scene();

        this.camera = new THREE.PerspectiveCamera(

            35,

            1,

            .1,

            100

        );

        this.camera.position.set(0, .2, 6.7);

        this.renderer = new THREE.WebGLRenderer({

            canvas,

            alpha: true,

            antialias: true

        });

        this.renderer.setPixelRatio(

            Math.min(devicePixelRatio, 1.7)

        );

        this.renderer.outputColorSpace =
            THREE.SRGBColorSpace;

        this.renderer.toneMapping =
            THREE.ACESFilmicToneMapping;

        this.renderer.toneMappingExposure = 1.35;


        /* ILUMINACIÓN */

        const ambient = new THREE.HemisphereLight(

            '#ffffff',

            '#30352b',

            2.3

        );

        this.scene.add(ambient);

        const mainLight = new THREE.DirectionalLight(

            '#ffffff',

            3.3

        );

        mainLight.position.set(-4, 5, 5);

        this.scene.add(mainLight);

        this.rimLight = new THREE.DirectionalLight(

            '#b9d995',

            4

        );

        this.rimLight.position.set(4, 2, -3);

        this.scene.add(this.rimLight);


        /* PARTÍCULAS */

        this.particles = null;

        if (particles) {

            this.createParticles();

        }


        /* ESTADOS DE ANIMACIÓN */

        this.model = null;

        this.zoom = 1;

        this.rotation = 0;

        this.tilt = -.15;

        this.exploded = false;

        this.auto = !reducedMotion;

        this.dragging = false;

        this.visible = true;


        /* CONTROL DE TAMAÑO */

        this.resize();

        this.observer = new ResizeObserver(
            () => this.resize()
        );

        this.observer.observe(canvas.parentElement);

        this.bindControls();

    }


    createParticles() {

        const count = innerWidth < 700 ? 35 : 100;

        const positions = new Float32Array(count * 3);

        for (let i = 0; i < positions.length; i++) {

            positions[i] = (Math.random() - .5) * 7;

        }

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(

            'position',

            new THREE.BufferAttribute(positions, 3)

        );

        const material = new THREE.PointsMaterial({

            color: '#b9d995',

            size: .035,

            transparent: true,

            opacity: .6

        });

        this.particles = new THREE.Points(
            geometry,
            material
        );

        this.scene.add(this.particles);

    }


    setProduct(product) {

        if (this.model) {

            this.scene.remove(this.model.group);

            disposeProduct(this.model);

        }

        this.model = createProduct(product);

        this.scene.add(this.model.group);

        this.rimLight.color.set(product.accent);

        if (this.particles) {

            this.particles.material.color.set(
                product.accent
            );

        }

        this.rotation = 0;

        this.zoom = 1;

        this.exploded = false;

        this.tilt = -.15;

        this.model.group.rotation.z = this.tilt;

    }


    resize() {

        const width = this.canvas.clientWidth;

        const height = this.canvas.clientHeight;

        if (!width || !height) return;

        this.camera.aspect = width / height;

        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height, false);

    }


    bindControls() {

        let lastX = 0;

        let lastY = 0;

        this.canvas.addEventListener(

            'pointerdown',

            event => {

                this.dragging = true;

                lastX = event.clientX;

                lastY = event.clientY;

                this.canvas.setPointerCapture(
                    event.pointerId
                );

            }

        );

        this.canvas.addEventListener(

            'pointermove',

            event => {

                if (!this.dragging) return;

                this.rotation +=
                    (event.clientX - lastX) * .012;

                this.tilt +=
                    (event.clientY - lastY) * .003;

                this.tilt = THREE.MathUtils.clamp(

                    this.tilt,

                    -.6,

                    .6

                );

                lastX = event.clientX;

                lastY = event.clientY;

            }

        );

        ['pointerup', 'pointercancel',
         'lostpointercapture'].forEach(type => {

            this.canvas.addEventListener(type, () => {

                this.dragging = false;

            });

        });

        this.canvas.addEventListener(

            'wheel',

            event => {

                if (this.canvas.id !== 'detailCanvas') {

                    return;

                }

                event.preventDefault();

                this.zoom = THREE.MathUtils.clamp(

                    this.zoom - event.deltaY * .001,

                    .7,

                    1.8

                );

                $('zoomRange').value = this.zoom;

            },

            { passive: false }

        );

    }


    update(time, delta) {

        if (!this.model || !this.visible) return;

        if (this.auto && !this.dragging) {

            this.rotation += delta * .35;

        }

        const g = this.model.group;

        const ease = 1 - Math.exp(-9 * delta);

        g.rotation.y = THREE.MathUtils.lerp(

            g.rotation.y,

            this.rotation,

            ease

        );

        g.rotation.z = THREE.MathUtils.lerp(

            g.rotation.z,

            this.tilt,

            ease

        );

        const floating = reducedMotion
            ? 0
            : Math.sin(time * 1.6) * .10;

        g.position.y = floating;

        g.scale.lerp(

            new THREE.Vector3(
                this.zoom,
                this.zoom,
                this.zoom
            ),

            ease

        );

        const target = this.model.capBase +

            (this.exploded ? .9 : 0);

        this.model.cap.position.y =
            THREE.MathUtils.lerp(

                this.model.cap.position.y,

                target,

                ease

            );

        if (this.particles && !reducedMotion) {

            this.particles.rotation.y = time * .06;

            this.particles.rotation.x = time * .025;

        }

        this.renderer.render(
            this.scene,
            this.camera
        );

    }

}


/* INICIALIZAR ESCENARIOS */

let heroScene;

let detailScene;

try {

    heroScene = new ProductScene(
        $('heroCanvas')
    );

    detailScene = new ProductScene(
        $('detailCanvas'),
        false
    );

    detailScene.visible = false;

} catch (error) {

    console.error('WebGL no disponible:', error);

    $('heroVisual').innerHTML =

        '<p>El explorador 3D requiere WebGL habilitado.</p>';

}


/* =========================================
   MINIATURAS GENERADAS DESDE MODELOS 3D
========================================= */

function createThumbnails() {

    const images = {};

    let renderer;

    try {

        renderer = new THREE.WebGLRenderer({

            alpha: true,

            antialias: true,

            preserveDrawingBuffer: true

        });

        renderer.setSize(420, 460);

        renderer.setPixelRatio(1);

        renderer.outputColorSpace =
            THREE.SRGBColorSpace;

        renderer.toneMapping =
            THREE.ACESFilmicToneMapping;

        renderer.toneMappingExposure = 1.3;


        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(

            35,

            420 / 460,

            .1,

            100

        );

        camera.position.set(0, .4, 5.8);

        camera.lookAt(0, 0, 0);

        const ambient = new THREE.HemisphereLight(

            '#ffffff',

            '#4f534c',

            2.5

        );

        scene.add(ambient);

        const light = new THREE.DirectionalLight(

            '#ffffff',

            4

        );

        light.position.set(-3, 5, 4);

        scene.add(light);

        const back = new THREE.DirectionalLight(

            '#ffffff',

            3

        );

        back.position.set(3, 3, -4);

        scene.add(back);


        products.forEach(product => {

            const model = createProduct(product);

            model.group.rotation.set(
                .06,
                -.3,
                -.12
            );

            scene.add(model.group);

            back.color.set(product.accent);

            renderer.render(scene, camera);

            images[product.id] =
                renderer.domElement.toDataURL('image/png');

            scene.remove(model.group);

            disposeProduct(model);

        });

    } catch (error) {

        console.warn('Miniaturas 3D:', error);

    } finally {

        if (renderer) {

            renderer.dispose();

            renderer.forceContextLoss();

        }

    }

    return images;

}

const thumbnails = createThumbnails();


/* IMAGEN ALTERNATIVA */

function productImage(product) {

    if (thumbnails[product.id]) {

        return thumbnails[product.id];

    }

    const svg = `

        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 240 300">

            <rect x="65" y="55"
                  width="110" height="205"
                  rx="15" fill="${product.color}"/>

            <rect x="85" y="25"
                  width="70" height="40"
                  rx="6" fill="#171917"/>

            <text x="120" y="145"
                  text-anchor="middle"
                  fill="${product.accent}"
                  font-size="22"
                  font-family="Arial"
                  font-weight="bold">
                  FORMA.
            </text>

        </svg>

    `;

    return 'data:image/svg+xml,' +
        encodeURIComponent(svg);

}


/* =========================================
   UNIVERSOS VISUALES
========================================= */

function updateTheme(product) {

    document.documentElement.style.setProperty(

        '--theme',

        product.theme

    );

    document.documentElement.style.setProperty(

        '--accent',

        product.accent

    );

}


function updateHero() {

    const p = products[active];

    updateTheme(p);

    $('heroWord').textContent = p.word;

    $('heroName').textContent = p.name + '.';

    $('heroCategory').textContent =

        String(active + 1).padStart(2, '0') +

        ' / ' + p.category.toUpperCase();

    $('heroDescription').textContent =
        p.description;

    $('heroPrice').textContent =
        money(p.price);

    $('heroSize').textContent = p.size;

    $('heroFeature').textContent = p.spanish;

    $('heroTags').innerHTML = p.tags.map(tag =>

        `<span>${tag}</span>`

    ).join('');

    $('slideNumber').textContent =

        String(active + 1).padStart(2, '0') +

        ' / ' +

        String(products.length).padStart(2, '0');

    $('thumbnails').innerHTML = products.map(item => `

        <button
            class="thumb ${item.id === active ? 'active' : ''}"
            style="--thumb:${item.accent}"
            data-slide="${item.id}"
            aria-label="${item.name}"
            aria-pressed="${item.id === active}">

        </button>

    `).join('');

    heroScene?.setProduct(p);

}


function goTo(index, direction = 1) {

    if (transitioning) return;

    const target =

        (index + products.length) % products.length;

    if (target === active) return;

    if (reducedMotion) {

        active = target;

        updateHero();

        return;

    }

    transitioning = true;

    const hero = $('home');

    const layers = [

        hero.querySelector('.hero-content'),

        hero.querySelector('.hero-visual'),

        hero.querySelector('.hero-word'),

        hero.querySelector('.hero-specs')

    ];

    const animations = layers.map(layer =>

        layer.animate(

            [

                {
                    opacity: 1,
                    translate: '0px 0px'
                },

                {
                    opacity: 0,
                    translate: `${-direction * 90}px 0px`
                }

            ],

            {
                duration: 280,
                easing: 'ease-in',
                fill: 'forwards'
            }

        )

    );

    Promise.all(

        animations.map(a => a.finished)

    ).then(() => {

        active = target;

        updateHero();

        animations.forEach(a => a.cancel());

        slideAnimation = layers.map(layer =>

            layer.animate(

                [

                    {
                        opacity: 0,
                        translate: `${direction * 100}px 0px`
                    },

                    {
                        opacity: 1,
                        translate: '0px 0px'
                    }

                ],

                {
                    duration: 650,
                    easing: 'cubic-bezier(.19,1,.22,1)'
                }

            )

        );

        return Promise.all(

            slideAnimation.map(a => a.finished)

        );

    }).finally(() => {

        transitioning = false;

    });

}

$('next').onclick = () => goTo(active + 1, 1);

$('previous').onclick = () => goTo(active - 1, -1);


/* DESLIZAMIENTO HORIZONTAL */

let swipeStart = null;

$('home').addEventListener('pointerdown', e => {

    if (e.target.closest('button, a, canvas')) {

        return;

    }

    swipeStart = {
        x: e.clientX,
        y: e.clientY
    };

});

window.addEventListener('pointerup', e => {

    if (!swipeStart) return;

    const dx = e.clientX - swipeStart.x;

    const dy = e.clientY - swipeStart.y;

    if (

        Math.abs(dx) > 70 &&

        Math.abs(dx) > Math.abs(dy) * 1.5

    ) {

        const direction = dx < 0 ? 1 : -1;

        goTo(active + direction, direction);

    }

    swipeStart = null;

});

window.addEventListener('pointercancel', () => {

    swipeStart = null;

});


/* =========================================
   CATÁLOGO DE PRODUCTOS
========================================= */

const categories = [

    'Todos',

    ...new Set(products.map(p => p.category))

];


function renderCatalog() {

    $('filters').innerHTML = categories.map(

        category => `

            <button

                class="${category === currentCategory ? 'active' : ''}"

                data-filter="${category}"

                aria-pressed="${category === currentCategory}">

                ${category}

            </button>

        `

    ).join('');


    const query = $('search').value

        .toLowerCase()

        .trim()

        .normalize('NFD')

        .replace(/\p{Diacritic}/gu, '');


    const list = products.filter(p => {

        const text = (

            p.name + ' ' +

            p.spanish + ' ' +

            p.category

        ).toLowerCase()

            .normalize('NFD')

            .replace(/\p{Diacritic}/gu, '');

        return (

            currentCategory === 'Todos' ||

            p.category === currentCategory

        ) && text.includes(query);

    });


    $('productGrid').innerHTML = list.map(p => `

        <article

            class="product-card"

            style="
                --card-bg:${p.theme};
                --card-ink:#ffffff;
            ">

            <div

                class="card-art"

                data-explore="${p.id}"

                role="button"

                tabindex="0"

                aria-label="Explorar ${p.name}">

                <span class="card-word">

                    ${p.word}

                </span>

                <span class="card-number">

                    0${p.id + 1} / FORMA

                </span>

                <div class="card-orbit"></div>

                <img

                    src="${productImage(p)}"

                    alt="Modelo conceptual de ${p.name}"

                    loading="lazy"

                >

            </div>

            <div class="card-copy">

                <small>

                    ${p.category} / ${p.size}

                </small>

                <h3>${p.name}</h3>

                <p>${p.description}</p>

                <strong>${money(p.price)}</strong>

                <div class="card-actions">

                    <button

                        class="explore"

                        data-explore="${p.id}">

                        EXPLORAR UNIVERSO ↗

                    </button>

                    <button

                        class="add"

                        data-add="${p.id}"

                        aria-label="Añadir ${p.name}">

                        +

                    </button>

                </div>

            </div>

        </article>

    `).join('') ||

    '<p>No se encontraron productos.</p>';

}

$('search').addEventListener(

    'input',

    renderCatalog

);


/* =========================================
   EXPLORADOR 3D
========================================= */

function openProduct(id) {

    selected = id;

    quantity = 1;

    const p = products[id];

    updateTheme(p);

    $('labWord').textContent = p.word;

    $('detailCategory').textContent =
        p.category.toUpperCase();

    $('detailName').textContent = p.name + '.';

    $('detailDescription').textContent =
        p.description;

    $('detailSize').textContent =

        p.spanish + ' / ' + p.size;

    $('detailPrice').textContent =
        money(p.price);

    $('detailUsage').textContent =

        'Presentación conceptual de ' +

        p.spanish +

        '. Las instrucciones definitivas se añadirán ' +

        'con la ficha comercial del producto.';

    $('quantity').textContent = quantity;

    $('zoomRange').value = 1;

    $('rotationRange').value = 0;

    $('hotspotInfo').textContent = '';

    $('explode').textContent = 'Abrir envase';

    $('explode').classList.remove('active');

    $('productModal').showModal();

    if (detailScene) {

        detailScene.setProduct(p);

        detailScene.auto = false;

        detailScene.visible = true;

        detailScene.resize();

    } else {

        $('labVisual').style.backgroundImage =

            `url("${productImage(p)}")`;

        $('labVisual').style.backgroundSize = 'contain';

        $('labVisual').style.backgroundRepeat = 'no-repeat';

        $('labVisual').style.backgroundPosition = 'center';

        ['explode', 'autoRotate', 'resetView',

         'zoomRange', 'rotationRange'].forEach(id => {

            $(id).disabled = true;

        });

    }

    $('autoRotate').classList.remove('active');

}


$('closeProduct').onclick = () => {

    $('productModal').close();

};

$('productModal').addEventListener('close', () => {

    if (detailScene) {

        detailScene.visible = false;

    }

    updateTheme(products[active]);

});


/* ZOOM REAL */

$('zoomRange').oninput = e => {

    if (detailScene) {

        detailScene.zoom = +e.target.value;

    }

};


/* ROTACIÓN 360 */

$('rotationRange').oninput = e => {

    if (detailScene) {

        detailScene.auto = false;

        detailScene.rotation =
            +e.target.value * Math.PI / 180;

        $('autoRotate').classList.remove('active');

    }

};


/* EXPLODED VIEW */

$('explode').onclick = () => {

    if (!detailScene) return;

    detailScene.exploded = !detailScene.exploded;

    $('explode').classList.toggle(

        'active',

        detailScene.exploded

    );

    $('explode').textContent =

        detailScene.exploded

            ? 'Cerrar envase'

            : 'Abrir envase';

};


/* GIRO AUTOMÁTICO */

$('autoRotate').onclick = () => {

    if (!detailScene) return;

    detailScene.auto = !detailScene.auto;

    $('autoRotate').classList.toggle(

        'active',

        detailScene.auto

    );

};


/* RESTABLECER VISTA */

$('resetView').onclick = () => {

    if (!detailScene) return;

    detailScene.zoom = 1;

    detailScene.rotation = 0;

    detailScene.tilt = -.15;

    detailScene.exploded = false;

    detailScene.auto = false;

    $('zoomRange').value = 1;

    $('rotationRange').value = 0;

    $('explode').textContent = 'Abrir envase';

    $('explode').classList.remove('active');

    $('autoRotate').classList.remove('active');

};


/* PUNTOS INFORMATIVOS */

const hotspotText = {

    packaging:

        '01 / Envase conceptual con acabado premium.',

    content:

        '02 / Representación visual del contenido. ' +

        'No corresponde a una formulación verificada.',

    label:

        '03 / Identidad visual y presentación del producto.'

};


/* CONTROL DE CANTIDAD */

$('minusQuantity').onclick = () => {

    quantity = Math.max(1, quantity - 1);

    $('quantity').textContent = quantity;

};

$('plusQuantity').onclick = () => {

    quantity = Math.min(99, quantity + 1);

    $('quantity').textContent = quantity;

};


$('heroExplore').onclick = () => {

    openProduct(active);

};

$('experienceOpen').onclick = () => {

    openProduct(active);

};


/* =========================================
   SISTEMA DE CARRITO
========================================= */

function notify(text) {

    $('toast').textContent = text;

    $('toast').classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        $('toast').classList.remove('show');

    }, 2500);

}


function subtotal() {

    return products.reduce(

        (sum, p) => sum +

        Math.round(p.price * 100) *

        (cart[p.id] || 0),

        0

    ) / 100;

}


function addProduct(id, amount = 1) {

    if (!products[id]) return;

    cart[id] = Math.min(

        99,

        (cart[id] || 0) + amount

    );

    renderCart();

    notify('Añadido a tu bolsa');

}


function renderCart() {

    try {

        localStorage.setItem(

            'forma-v3-cart',

            JSON.stringify(cart)

        );

    } catch {}


    $('cartCount').textContent = Object.values(cart)

        .reduce((a, b) => a + b, 0);

    $('subtotal').textContent = money(subtotal());

    $('checkout').disabled = !subtotal();

    $('cartItems').innerHTML = products

        .filter(p => cart[p.id])

        .map(p => `

            <div class="cart-item">

                <img

                    src="${productImage(p)}"

                    alt="${p.name}"

                    style="--item-bg:${p.theme}"

                >

                <div class="cart-info">

                    <strong>${p.name}</strong>

                    <p>${p.size}</p>

                    <p>${money(p.price * cart[p.id])}</p>

                    <div class="cart-controls">

                        <button

                            data-change="${p.id}"

                            data-step="-1"

                            aria-label="Restar">

                            −

                        </button>

                        ${cart[p.id]}

                        <button

                            data-change="${p.id}"

                            data-step="1"

                            aria-label="Añadir">

                            +

                        </button>

                        <button data-remove="${p.id}">

                            Eliminar

                        </button>

                    </div>

                </div>

            </div>

        `).join('') ||

        '<p>Tu bolsa todavía está vacía.</p>';

}


function toggleCart(open) {

    $('cart').hidden = !open;

    $('overlay').hidden = !open;

    document.body.style.overflow =
        open ? 'hidden' : '';

}


$('openCart').onclick = () => toggleCart(true);

$('closeCart').onclick = () => toggleCart(false);

$('overlay').onclick = () => toggleCart(false);

$('heroAdd').onclick = () => addProduct(active);

$('detailAdd').onclick = () => {

    addProduct(selected, quantity);

    $('productModal').close();

    toggleCart(true);

};


/* =========================================
   EVENTOS DINÁMICOS
========================================= */

document.addEventListener('click', event => {

    const target = event.target.closest(

        '[data-slide], ' +

        '[data-explore], ' +

        '[data-filter], ' +

        '[data-add], ' +

        '[data-info], ' +

        '[data-change], ' +

        '[data-remove]'

    );

    if (!target) return;

    const d = target.dataset;


    if ('slide' in d) {

        goTo(

            +d.slide,

            +d.slide > active ? 1 : -1

        );

    } else if ('explore' in d) {

        openProduct(+d.explore);

    } else if ('filter' in d) {

        currentCategory = d.filter;

        renderCatalog();

    } else if ('add' in d) {

        addProduct(+d.add);

    } else if ('info' in d) {

        $('hotspotInfo').textContent =
            hotspotText[d.info];

    } else if ('change' in d) {

        const id = +d.change;

        cart[id] = Math.min(

            99,

            (cart[id] || 0) + +d.step

        );

        if (cart[id] <= 0) {

            delete cart[id];

        }

        renderCart();

    } else if ('remove' in d) {

        delete cart[+d.remove];

        renderCart();

    }

});


/* NAVEGACIÓN POR TECLADO */

document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

        toggleCart(false);

    }

    if (

        ['Enter', ' '].includes(event.key) &&

        event.target.hasAttribute('data-explore') &&

        event.target.tagName !== 'BUTTON'

    ) {

        event.preventDefault();

        openProduct(+event.target.dataset.explore);

    }

    if (

        $('productModal').open ||

        $('checkoutModal').open ||

        !$('cart').hidden ||

        event.target.closest('input, select, textarea')

    ) return;

    if (event.key === 'ArrowRight') {

        goTo(active + 1, 1);

    }

    if (event.key === 'ArrowLeft') {

        goTo(active - 1, -1);

    }

});


/* =========================================
   CHECKOUT DE DEMOSTRACIÓN
========================================= */

$('checkout').onclick = () => {

    if (!subtotal()) return;

    toggleCart(false);

    $('checkoutForm').hidden = false;

    $('orderSuccess').hidden = true;

    $('checkoutTotal').textContent =
        money(subtotal());

    $('checkoutModal').showModal();

};

$('closeCheckout').onclick = () => {

    $('checkoutModal').close();

};

$('checkoutForm').onsubmit = event => {

    event.preventDefault();

    if (!subtotal()) return;

    const amount = money(subtotal());

    cart = {};

    renderCart();

    event.target.reset();

    event.target.hidden = true;

    $('orderSuccess').hidden = false;

    $('orderSuccess').innerHTML = `

        <h2>Gracias.</h2>

        <p>

            Pedido de demostración por ${amount}.

            No se procesó ningún pago.

        </p>

        <button class="primary" id="finishOrder">

            Volver a la colección ↗

        </button>

    `;

    $('finishOrder').onclick = () => {

        $('checkoutModal').close();

    };

};


/* =========================================
   SCROLL REVEAL Y PROGRESO
========================================= */

if (

    !reducedMotion &&

    'IntersectionObserver' in window

) {

    document.documentElement.classList.add('js');

    const observer = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add('visible');

                    observer.unobserve(entry.target);

                }

            });

        },

        { threshold: .12 }

    );

    document.querySelectorAll('.reveal')

        .forEach(element => observer.observe(element));

}


function updateProgress() {

    const max = document.documentElement.scrollHeight

        - innerHeight;

    const progress = max > 0

        ? scrollY / max * 100

        : 0;

    $('progress').style.width =

        Math.min(100, Math.max(0, progress)) + '%';

}


window.addEventListener(

    'scroll',

    updateProgress,

    { passive: true }

);


/* PAUSAR RENDERIZADO FUERA DE PANTALLA */

if ('IntersectionObserver' in window) {

    const sceneObserver = new IntersectionObserver(

        entries => {

            if (heroScene) {

                heroScene.visible =
                    entries[0].isIntersecting;

            }

        }

    );

    sceneObserver.observe($('home'));

}


/* =========================================
   BUCLE DE ANIMACIÓN
========================================= */

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), .05);

    const time = clock.elapsedTime;

    if (document.hidden) return;

    heroScene?.update(time, delta);

    detailScene?.update(time, delta);

}

updateHero();

renderCatalog();

renderCart();

updateProgress();

animate();
