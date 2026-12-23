const name = "Arushi";
const flowerType = "Peony";
let flowerCount = 7;
let flowerColor = "#FF4EC1";

const canvas = document.getElementById("bouquet");
const ctx = canvas.getContext("2d");
const asciiChars = " .:-=+*#%@";

function getAsciiChar(red, green, blue) {
    const brightness = 0.299 * red + 0.587 * green + 0.114 * blue;

    const index = Math.floor(
        (brightness / 255) * (asciiChars.length - 1)
    );

    return asciiChars[index];
}

const flowers = [
    { x: 160, y: 175, scale: 0.7 },
    { x: 300, y: 100, scale: 0.85 },
    { x: 440, y: 175, scale: 0.75 },
    { x: 225, y: 155, scale: 0.8 },
    { x: 375, y: 150, scale: 0.8 },
    { x: 240, y: 235, scale: 0.8 },
    { x: 365, y: 230, scale: 0.85 }
];

function randomRange(min, max) {
    return min+Math.random()*(max-min);
}

function drawPetal(x, y, radiusX, radiusY, rotation, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation * Math.PI / 180);

    const gradient = ctx.createRadialGradient(
        0, -radiusY / 3, 0,
        0, 0, Math.max(radiusX, radiusY)
    );

    gradient.addColorStop(0, "#FFE1EF");
    gradient.addColorStop(0.5, color);
    gradient.addColorStop(1, "#8C2459");

    ctx.fillStyle = gradient;
    ctx.beginPath();

    ctx.moveTo(0, radiusY);

    ctx.bezierCurveTo(
        -radiusX * 0.5, radiusY * 0.7,
        -radiusX * 1.2, 0,
        -radiusX, -radiusY * 0.5
    );

    ctx.bezierCurveTo(
        -radiusX, -radiusY * 1.2,
        -radiusX * 0.3, -radiusY * 1.3,
        0, -radiusY * 0.9
    );

    ctx.bezierCurveTo(
        radiusX * 0.3, -radiusY * 1.3,
        radiusX, -radiusY * 1.2,
        radiusX, -radiusY * 0.5
    );

    ctx.bezierCurveTo(
        radiusX * 1.2, 0,
        radiusX * 0.5, radiusY * 0.7,
        0, radiusY
    );

    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawFlower(centerX, centerY, petalCount, distance, radiusX, radiusY, color) {
    let angleStep = 360 / petalCount;

    for (let i = 0; i <= petalCount - 1; i++) {
        let variedRadiusX = radiusX * randomRange(0.8,1.2);
        let variedRadiusY = radiusY * randomRange(0.85,1.15);
        let variedDistance = distance * randomRange(0.9, 1.1);        
        let angle = angleStep * i;
        let variedRotation = (angle + 90) + randomRange(-15,15);

        let angleRad = angle * Math.PI / 180;

        let xCord = centerX + variedDistance*Math.cos(angleRad);

        let yCord = centerY + variedDistance*Math.sin(angleRad);

        drawPetal(xCord, yCord, variedRadiusX, variedRadiusY, variedRotation, color)
    }
}

function drawPeony(x, y, scale) {
    drawFlower(x,y, 14, 42*scale, 30*scale, 40*scale, "#B82C70");
    drawFlower(x,y, 13, 32*scale, 25*scale, 33*scale, "#D83D85");
    drawFlower(x,y, 11, 23*scale, 20*scale, 26*scale, "#E95BA5");
    drawFlower(x,y, 9, 15*scale, 15*scale, 20*scale, "#FF85C8");
    drawFlower(x,y, 7, 8*scale, 10*scale, 13*scale, "#FFADD5");
    drawFlower(x,y, 5, 3*scale, 6*scale, 8*scale, "#FFC2E2");
}

function drawStem(startX, startY, endX, endY) {
    ctx.strokeStyle = "#498D50";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(
        startX, startY + 130,
        endX, endY - 120,
        endX, endY
    );
    ctx.stroke();
}

function drawLeaf(x, y, length, width, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation * Math.PI / 180);

    ctx.fillStyle = "#367C43";
    ctx.beginPath();
    ctx.moveTo(0, 0);

    ctx.bezierCurveTo(
        -width, -length * 0.3,
        -width, -length * 0.7,
        0, -length
    );

    ctx.bezierCurveTo(
        width, -length * 0.7,
        width, -length * 0.3,
        0, 0
    );

    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#83B97C";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -length);
    ctx.stroke();

    ctx.restore();
}

function bezierPoint(p0, p1, p2, p3, t) {
    return Math.pow(1 - t, 3) * p0
        + 3 * Math.pow(1 - t, 2) * t * p1
        + 3 * (1 - t) * Math.pow(t, 2) * p2
        + Math.pow(t, 3) * p3;
}

function drawStemLeaf(startX, startY, endX, endY, t, length, width, rotation) {
    const x = bezierPoint(
        startX, startX, endX, endX, t
    );

    const y = bezierPoint(
        startY, startY + 130,
        endY - 120, endY, t
    );

    drawLeaf(x, y, length, width, rotation);
}

function drawBouquet() {
    for (const flower of flowers) {
        drawStem(flower.x, flower.y, 300, 450);
    }

    drawStemLeaf(160, 175, 300, 450, 0.45, 90, 25, -60);
    drawStemLeaf(440, 175, 300, 450, 0.45, 90, 25, 60);
    drawStemLeaf(160, 175, 300, 450, 0.75, 75, 20, -65);
    drawStemLeaf(440, 175, 300, 450, 0.75, 75, 20, 65);
    drawStemLeaf(300, 100, 300, 450, 0.65, 65, 18, 40);

    for (const flower of flowers) {
        drawPeony(flower.x, flower.y, flower.scale);
    }
}

function testPixels() {
    const imageData = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    );

    console.log(imageData);
    console.log(imageData.data.length);
}



drawBouquet();

console.log(getAsciiChar(0, 0, 0));
console.log(getAsciiChar(255, 255, 255));
console.log(getAsciiChar(128, 128, 128));
console.log(getAsciiChar(255, 78, 193));    