const canvas = document.getElementById("orbitalCanvas");
const context = canvas.getContext("2d");

const pointer = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
  active: false,
};

const config = {
  stars: [],
  planets: [],
  rings: [],
  centerX: 0,
  centerY: 0,
  lastFrame: 0,
};

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  config.centerX = window.innerWidth > 960 ? window.innerWidth * 0.73 : window.innerWidth * 0.5;
  config.centerY = window.innerHeight > 960 ? window.innerHeight * 0.48 : window.innerHeight * 0.42;
  buildScene();
}

function buildScene() {
  config.stars = Array.from({ length: 160 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.8 + 0.2,
    alpha: Math.random() * 0.7 + 0.15,
    pulse: Math.random() * Math.PI * 2,
  }));

  const palette = ["#ffd18d", "#f7a86d", "#8cc7ff", "#b6f0d1", "#f5e6a9"];
  config.planets = [70, 120, 180, 250].map((orbit, index) => ({
    orbit,
    angle: Math.random() * Math.PI * 2,
    speed: 0.00012 + index * 0.00008,
    radius: 7 + index * 3.5,
    color: palette[index % palette.length],
  }));

  config.rings = [90, 146, 214, 298, 364].map((radius, index) => ({
    radius,
    alpha: 0.03 + index * 0.02,
    tilt: 0.56 + index * 0.01,
  }));
}

function drawStars(time) {
  config.stars.forEach((star) => {
    const flicker = Math.sin(time * 0.0015 + star.pulse) * 0.2;
    context.fillStyle = `rgba(255, 255, 255, ${star.alpha + flicker})`;
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  });
}

function drawSun() {
  const gradient = context.createRadialGradient(
    config.centerX,
    config.centerY,
    10,
    config.centerX,
    config.centerY,
    72
  );

  gradient.addColorStop(0, "rgba(255, 227, 162, 0.95)");
  gradient.addColorStop(0.3, "rgba(111, 214, 255, 0.5)");
  gradient.addColorStop(0.5, "rgba(241, 194, 125, 0.75)");
  gradient.addColorStop(1, "rgba(241, 194, 125, 0)");

  context.fillStyle = gradient;
  context.beginPath();
  context.arc(config.centerX, config.centerY, 72, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#ffe3a2";
  context.beginPath();
  context.arc(config.centerX, config.centerY, 20, 0, Math.PI * 2);
  context.fill();
}

function drawGrid() {
  context.save();
  context.strokeStyle = "rgba(111, 214, 255, 0.05)";
  context.lineWidth = 1;

  for (let x = 0; x <= window.innerWidth; x += 80) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, window.innerHeight);
    context.stroke();
  }

  for (let y = 0; y <= window.innerHeight; y += 80) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(window.innerWidth, y);
    context.stroke();
  }

  context.restore();
}

function drawRings() {
  config.rings.forEach((ring, index) => {
    context.strokeStyle = `rgba(111, 214, 255, ${ring.alpha})`;
    context.lineWidth = index === config.rings.length - 1 ? 2 : 1;
    context.beginPath();
    context.ellipse(
      config.centerX,
      config.centerY,
      ring.radius,
      ring.radius * ring.tilt,
      Math.sin(config.lastFrame * 0.00015) * 0.08,
      0,
      Math.PI * 2
    );
    context.stroke();
  });
}

function drawOrbit(orbit) {
  context.strokeStyle = "rgba(155, 232, 255, 0.12)";
  context.lineWidth = 1;
  context.beginPath();
  context.ellipse(config.centerX, config.centerY, orbit, orbit * 0.58, 0, 0, Math.PI * 2);
  context.stroke();
}

function drawPlanets(delta) {
  const pointerShiftX = (pointer.x - window.innerWidth / 2) * 0.008;
  const pointerShiftY = (pointer.y - window.innerHeight / 2) * 0.008;

  config.planets.forEach((planet, index) => {
    planet.angle += planet.speed * delta;

    const orbitX = planet.orbit;
    const orbitY = planet.orbit * 0.58;
    const x = config.centerX + Math.cos(planet.angle) * orbitX + pointerShiftX * (index + 1);
    const y = config.centerY + Math.sin(planet.angle) * orbitY + pointerShiftY * (index + 1);

    drawOrbit(planet.orbit);

    context.fillStyle = planet.color;
    context.shadowColor = planet.color;
    context.shadowBlur = 22;
    context.beginPath();
    context.arc(x, y, planet.radius, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "rgba(255,255,255,0.18)";
    context.lineWidth = 1;
    context.beginPath();
    context.arc(x, y, planet.radius + 4 + index, 0, Math.PI * 2);
    context.stroke();

    context.shadowBlur = 0;
  });
}

function renderFrame(timestamp) {
  const delta = config.lastFrame ? timestamp - config.lastFrame : 16;
  config.lastFrame = timestamp;

  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  const haze = context.createRadialGradient(
    config.centerX,
    config.centerY,
    80,
    config.centerX,
    config.centerY,
    360
  );
  haze.addColorStop(0, "rgba(30, 76, 119, 0.18)");
  haze.addColorStop(1, "rgba(3, 8, 14, 0)");
  context.fillStyle = haze;
  context.fillRect(0, 0, window.innerWidth, window.innerHeight);

  drawGrid();
  drawStars(timestamp);
  drawRings();
  drawSun();
  drawPlanets(delta);

  window.requestAnimationFrame(renderFrame);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.active = true;
});

window.addEventListener("pointerleave", () => {
  pointer.active = false;
  pointer.x = window.innerWidth / 2;
  pointer.y = window.innerHeight / 2;
});

resizeCanvas();
window.requestAnimationFrame(renderFrame);
