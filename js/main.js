var container;
var scene, camera, renderer;
var sun;
var planets = [];
var earth;
var moon;
var moonOrbit;

var loader = new THREE.TextureLoader();
var clock = new THREE.Clock();
var keyboard = new THREEx.KeyboardState();
var cameraMode = 0;

init();
animate();

function init() {
    container = document.getElementById('container');

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        200
    );
    camera.position.set(0, 25, 35);
    camera.lookAt(new THREE.Vector3(0, 0, 0));

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    createStars();
    createSun();
    createPlanets();

    window.addEventListener('resize', onWindowResize, false);
}

function createStars() {
    var geometry = new THREE.SphereGeometry(80, 32, 32);
    var texture = loader.load('imgs/starmap.jpg');
    texture.minFilter = THREE.LinearFilter;

    var material = new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.BackSide
    });

    var stars = new THREE.Mesh(geometry, material);
    scene.add(stars);
}

function createSun() {
    sun = createSphere(4, 'sunmap.jpg', true);
    scene.add(sun);

    var light = new THREE.PointLight(0xffffff, 1.8, 100);
    light.position.set(0, 0, 0);
    scene.add(light);

    var ambient = new THREE.AmbientLight(0x303030);
    scene.add(ambient);
}

function createPlanets() {
    addPlanet('Меркурий', 0.5, 7, 0.62, 0.03, 'mercurymap.jpg', 0.2);
    addPlanet('Венера', 0.9, 10, 0.24, -0.01, 'venusmap.jpg', 1.5);
    earth = addPlanet('Земля', 1, 14, 0.15, 1.0, 'earthmap1k.jpg', 2.8);
    addPlanet('Марс', 0.55, 18, 0.08, 0.97, 'marsmap1k.jpg', 4.1);

    moon = {
        sphere: createSphere(0.28, 'moonmap1k.jpg', false),
        distance: 1.8,
        angle: 0,
        orbitSpeed: 0.9,
        rotationSpeed: 0.9
    };
    scene.add(moon.sphere);

    moonOrbit = createOrbit(moon.distance, 0x777777);
    moonOrbit.position.copy(earth.sphere.position);
}

function createSphere(radius, textureName, basicMaterial) {
    var geometry = new THREE.SphereGeometry(radius, 32, 32);
    var texture = loader.load('imgs/' + textureName);
    texture.minFilter = THREE.LinearFilter;

    var material;

    if (basicMaterial) {
        material = new THREE.MeshBasicMaterial({
            map: texture
        });
    } else {
        material = new THREE.MeshPhongMaterial({
            map: texture,
            shininess: 5
        });
    }

    return new THREE.Mesh(geometry, material);
}

function addPlanet(name, radius, distance, orbitSpeed, rotationSpeed, textureName, startAngle) {
    var sphere = createSphere(radius, textureName, false);
    scene.add(sphere);

    var planet = {
        name: name,
        sphere: sphere,
        distance: distance,
        orbitSpeed: orbitSpeed,
        rotationSpeed: rotationSpeed,
        angle: startAngle
    };

    planets.push(planet);
    createOrbit(distance, 0x666666);

    sphere.position.set(
        distance * Math.cos(startAngle),
        0,
        distance * Math.sin(startAngle)
    );

    return planet;
}

function createOrbit(radius, color) {
    var geometry = new THREE.Geometry();
    var segments = 128;

    for (var i = 0; i <= segments; i++) {
        var angle = i / segments * Math.PI * 2;
        geometry.vertices.push(new THREE.Vector3(
            radius * Math.cos(angle),
            0,
            radius * Math.sin(angle)
        ));
    }

    var material = new THREE.LineDashedMaterial({
        color: color,
        dashSize: 0.35,
        gapSize: 0.25
    });

    var line = new THREE.Line(geometry, material);
    line.computeLineDistances();
    scene.add(line);

    return line;
}

function moveObjects(delta) {
    sun.rotation.y += 0.05 * delta;

    for (var i = 0; i < planets.length; i++) {
        var planet = planets[i];

        planet.angle += planet.orbitSpeed * delta;
        planet.sphere.rotation.y += planet.rotationSpeed * delta;

        planet.sphere.position.x = planet.distance * Math.cos(planet.angle);
        planet.sphere.position.z = planet.distance * Math.sin(planet.angle);
    }

    moon.angle += moon.orbitSpeed * delta;
    moon.sphere.rotation.y += moon.rotationSpeed * delta;

    moon.sphere.position.x = earth.sphere.position.x + moon.distance * Math.cos(moon.angle);
    moon.sphere.position.y = earth.sphere.position.y;
    moon.sphere.position.z = earth.sphere.position.z + moon.distance * Math.sin(moon.angle);

    moonOrbit.position.copy(earth.sphere.position);
}

function checkKeyboard() {
    if (keyboard.pressed('0')) cameraMode = 0;
    if (keyboard.pressed('1')) cameraMode = 1;
    if (keyboard.pressed('2')) cameraMode = 2;
    if (keyboard.pressed('3')) cameraMode = 3;
    if (keyboard.pressed('4')) cameraMode = 4;
}

function updateCamera() {
    var target;
    var newPosition;

    if (cameraMode === 0) {
        target = new THREE.Vector3(0, 0, 0);
        newPosition = new THREE.Vector3(0, 25, 35);
    } else {
        target = planets[cameraMode - 1].sphere.position;
        newPosition = new THREE.Vector3(
            target.x + 3,
            target.y + 2,
            target.z + 3
        );
    }

    camera.position.lerp(newPosition, 0.08);
    camera.lookAt(target);
}

function animate() {
    requestAnimationFrame(animate);

    var delta = clock.getDelta();

    moveObjects(delta);
    checkKeyboard();
    updateCamera();

    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
