const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser does not support the 2D canvas context.");
}

let viewportWidth = 0;
let viewportHeight = 0;
let previousFrameTime = 0;

function resizeCanvas() {
  const pixelRatio = window.devicePixelRatio || 1;
  viewportWidth = window.innerWidth;
  viewportHeight = window.innerHeight;
  canvas.width = Math.round(viewportWidth * pixelRatio);
  canvas.height = Math.round(viewportHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function roundedRect(x, y, width, height, radius, fill, stroke) {
  const corner = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + corner, y);
  context.lineTo(x + width - corner, y);
  context.quadraticCurveTo(x + width, y, x + width, y + corner);
  context.lineTo(x + width, y + height - corner);
  context.quadraticCurveTo(x + width, y + height, x + width - corner, y + height);
  context.lineTo(x + corner, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - corner);
  context.lineTo(x, y + corner);
  context.quadraticCurveTo(x, y, x + corner, y);
  context.closePath();
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.stroke();
  }
}

function drawBackground() {
  const background = context.createLinearGradient(0, 0, viewportWidth, viewportHeight);
  background.addColorStop(0, "#0b1722");
  background.addColorStop(1, "#10242c");
  context.fillStyle = background;
  context.fillRect(0, 0, viewportWidth, viewportHeight);

  context.strokeStyle = "rgba(120, 169, 180, 0.045)";
  context.lineWidth = 1;
  for (let x = 0; x < viewportWidth; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, viewportHeight);
    context.stroke();
  }
  for (let y = 0; y < viewportHeight; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(viewportWidth, y);
    context.stroke();
  }
}

function drawHeader() {
  const margin = Math.max(12, Math.min(26, viewportWidth * 0.025));
  const x = margin;
  const y = 16;
  const width = viewportWidth - margin * 2;
  const height = 72;
  const compact = viewportWidth < 540;

  roundedRect(x, y, width, height, 14, "#142631", "#29434d");
  roundedRect(x + 14, y + 14, 44, 44, 12, "#0d3540", "#28606a");

  context.strokeStyle = "#59d8ce";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x + 25, y + 25);
  context.lineTo(x + 47, y + 25);
  context.moveTo(x + 25, y + 37);
  context.lineTo(x + 47, y + 37);
  context.moveTo(x + 25, y + 49);
  context.lineTo(x + 47, y + 49);
  context.stroke();
  for (const dot of [25, 37, 49]) {
    context.beginPath();
    context.arc(x + 36, y + dot, 3, 0, Math.PI * 2);
    context.fillStyle = "#b1fff1";
    context.fill();
  }

  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillStyle = "#82c5c4";
  context.font = "600 9px system-ui, sans-serif";
  context.fillText("TRANSIT AUTHORITY", x + 70, y + 27);
  context.fillStyle = "#f0f6f3";
  context.font = `700 ${compact ? 17 : 20}px system-ui, sans-serif`;
  context.fillText("METRO MANAGER", x + 70, y + 50);

  if (width > 400) {
    const statusWidth = compact ? 108 : 150;
    const statusX = x + width - statusWidth - 14;
    roundedRect(statusX, y + 19, statusWidth, 34, 10, "#1d343b", "#35565a");
    context.beginPath();
    context.arc(statusX + 14, y + 36, 4, 0, Math.PI * 2);
    context.fillStyle = "#66e0bd";
    context.fill();
    context.fillStyle = "#c3d9d4";
    context.font = "600 9px system-ui, sans-serif";
    context.textAlign = "left";
    context.fillText(compact ? "CITY PLANNER" : "CITY EXPANSION", statusX + 25, y + 39);
  }
}

function randomValue(seed) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function drawBuilding(x, y, width, height, seed) {
  const colors = ["#294653", "#31505b", "#3b5158", "#30434f", "#3c5960"];
  const color = colors[Math.floor(randomValue(seed) * colors.length)];

  context.fillStyle = "rgba(2, 10, 17, 0.4)";
  roundedRect(x + 3, y + 4, width, height, 4, context.fillStyle);
  roundedRect(x, y, width, height, 4, color, "rgba(135, 188, 188, 0.17)");

  context.fillStyle = "rgba(178, 224, 216, 0.13)";
  context.fillRect(x + 4, y + 4, Math.max(2, width - 8), 2);

  if (width > 21 && height > 25) {
    const columns = Math.max(1, Math.floor((width - 10) / 11));
    const rows = Math.max(1, Math.floor((height - 15) / 12));
    const gap = 5;
    const windowWidth = Math.min(4, (width - 10 - (columns - 1) * gap) / columns);
    context.fillStyle = "rgba(169, 224, 211, 0.58)";
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        context.globalAlpha = randomValue(seed + row * 7 + column * 13) > 0.28 ? 0.78 : 0.22;
        context.fillRect(x + 5 + column * (windowWidth + gap), y + 10 + row * 12, windowWidth, 3);
      }
    }
    context.globalAlpha = 1;
  }

  if (randomValue(seed + 97) > 0.62) {
    context.strokeStyle = "rgba(173, 222, 216, 0.45)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x + width * 0.72, y);
    context.lineTo(x + width * 0.72, y - 6);
    context.stroke();
  }
}

function drawPark(x, y, width, height, seed) {
  roundedRect(x, y, width, height, 7, "#1c403e", "#315850");
  const treeCount = Math.max(3, Math.floor((width * height) / 2600));
  for (let index = 0; index < treeCount; index += 1) {
    const treeX = x + 12 + randomValue(seed + index * 2) * Math.max(1, width - 24);
    const treeY = y + 12 + randomValue(seed + index * 5 + 1) * Math.max(1, height - 24);
    context.beginPath();
    context.arc(treeX, treeY, 4 + randomValue(seed + index * 3) * 2, 0, Math.PI * 2);
    context.fillStyle = index % 2 ? "#4a8a6e" : "#5b9a76";
    context.fill();
    context.beginPath();
    context.arc(treeX - 1, treeY - 1, 2, 0, Math.PI * 2);
    context.fillStyle = "rgba(198, 235, 184, 0.45)";
    context.fill();
  }
}

function drawMetroZone(x, y, width, height, zoneNumber) {
  roundedRect(x, y, width, height, 7, "rgba(17, 103, 111, 0.38)", "#3bcfc5");

  context.save();
  context.beginPath();
  context.rect(x + 2, y + 2, width - 4, height - 4);
  context.clip();
  context.strokeStyle = "rgba(91, 235, 220, 0.25)";
  context.lineWidth = 1;
  const cellSize = 24;
  for (let gridX = x + 8; gridX < x + width; gridX += cellSize) {
    context.beginPath();
    context.moveTo(gridX, y);
    context.lineTo(gridX, y + height);
    context.stroke();
  }
  for (let gridY = y + 8; gridY < y + height; gridY += cellSize) {
    context.beginPath();
    context.moveTo(x, gridY);
    context.lineTo(x + width, gridY);
    context.stroke();
  }
  context.restore();

  context.save();
  context.setLineDash([5, 4]);
  roundedRect(x + 3, y + 3, width - 6, height - 6, 5, null, "rgba(108, 244, 225, 0.8)");
  context.restore();

  const centerX = x + width / 2;
  const centerY = y + height * 0.42;
  context.beginPath();
  context.arc(centerX, centerY, 16, 0, Math.PI * 2);
  context.fillStyle = "rgba(94, 236, 214, 0.13)";
  context.fill();
  context.beginPath();
  context.arc(centerX, centerY, 10, 0, Math.PI * 2);
  context.fillStyle = "#12343c";
  context.fill();
  context.strokeStyle = "#8effe4";
  context.lineWidth = 2;
  context.stroke();
  roundedRect(centerX - 5, centerY - 4, 10, 8, 2, "#70eee0");
  context.fillStyle = "#164b50";
  context.fillRect(centerX - 3, centerY - 2, 2, 4);
  context.fillRect(centerX + 1, centerY - 2, 2, 4);

  const badgeWidth = Math.max(56, Math.min(width - 10, 116));
  const badgeHeight = 26;
  roundedRect(centerX - badgeWidth / 2, y + height - badgeHeight - 7, badgeWidth, badgeHeight, 6, "#0d3037", "#3bcfc5");
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#c6fff0";
  context.font = `700 ${Math.max(7, Math.min(9, width / 15))}px system-ui, sans-serif`;
  context.fillText(`ZONE 0${zoneNumber} · BUILD`, centerX, y + height - badgeHeight / 2 - 7);
}

function drawBlock(x, y, width, height, row, column, isZone, zoneNumber) {
  const seed = row * 37 + column * 101 + 1;
  const inset = Math.min(7, width * 0.07, height * 0.07);
  const blockX = x + inset;
  const blockY = y + inset;
  const blockWidth = width - inset * 2;
  const blockHeight = height - inset * 2;

  if (isZone) {
    drawMetroZone(blockX, blockY, blockWidth, blockHeight, zoneNumber);
    return;
  }

  const isPark = (row * 5 + column * 3) % 9 === 4 && width > 100;
  if (isPark) {
    drawPark(blockX, blockY, blockWidth, blockHeight, seed);
    return;
  }

  roundedRect(blockX, blockY, blockWidth, blockHeight, 6, "#1b3038", "#2b4248");
  const padding = Math.max(7, Math.min(13, blockWidth * 0.07));
  const contentX = blockX + padding;
  const contentY = blockY + padding;
  const contentWidth = blockWidth - padding * 2;
  const contentHeight = blockHeight - padding * 2;
  const columns = contentWidth < 120 ? 2 : 3;
  const rows = contentHeight < 90 ? 1 : 2;
  const slotWidth = contentWidth / columns;
  const slotHeight = contentHeight / rows;
  const count = width < 130 ? 2 : 3 + Math.floor(randomValue(seed) * 3);

  for (let index = 0; index < count; index += 1) {
    const gridColumn = index % columns;
    const gridRow = Math.floor(index / columns);
    const buildingWidth = Math.max(11, slotWidth * (0.52 + randomValue(seed + index * 11) * 0.22));
    const buildingHeight = Math.max(16, slotHeight * (0.48 + randomValue(seed + index * 17 + 4) * 0.28));
    const buildingX = contentX + gridColumn * slotWidth + (slotWidth - buildingWidth) / 2;
    const buildingY = contentY + gridRow * slotHeight + (slotHeight - buildingHeight) / 2;
    drawBuilding(buildingX, buildingY, buildingWidth, buildingHeight, seed + index * 19);
  }
}

function drawRoads(city, columns, rows, roadWidth, blockWidth, blockHeight) {
  context.fillStyle = "#32434c";
  for (let column = 0; column <= columns; column += 1) {
    const x = city.x + column * (blockWidth + roadWidth);
    context.fillRect(x, city.y, roadWidth, city.height);
    context.fillStyle = "#475b63";
    context.fillRect(x + 5, city.y, 2, city.height);
    context.fillRect(x + roadWidth - 7, city.y, 2, city.height);
    context.fillStyle = "#32434c";
  }
  for (let row = 0; row <= rows; row += 1) {
    const y = city.y + row * (blockHeight + roadWidth);
    context.fillRect(city.x, y, city.width, roadWidth);
    context.fillStyle = "#475b63";
    context.fillRect(city.x, y + 5, city.width, 2);
    context.fillRect(city.x, y + roadWidth - 7, city.width, 2);
    context.fillStyle = "#32434c";
  }

  context.save();
  context.strokeStyle = "rgba(212, 196, 139, 0.55)";
  context.lineWidth = 1;
  context.setLineDash([10, 14]);
  for (let column = 0; column <= columns; column += 1) {
    const x = city.x + column * (blockWidth + roadWidth) + roadWidth / 2;
    context.beginPath();
    context.moveTo(x, city.y + 4);
    context.lineTo(x, city.y + city.height - 4);
    context.stroke();
  }
  for (let row = 0; row <= rows; row += 1) {
    const y = city.y + row * (blockHeight + roadWidth) + roadWidth / 2;
    context.beginPath();
    context.moveTo(city.x + 4, y);
    context.lineTo(city.x + city.width - 4, y);
    context.stroke();
  }
  context.restore();
}

function drawCityMap() {
  const margin = Math.max(12, Math.min(26, viewportWidth * 0.025));
  const map = {
    x: margin,
    y: 102,
    width: viewportWidth - margin * 2,
    height: viewportHeight - 166
  };
  roundedRect(map.x, map.y, map.width, map.height, 14, "#14272f", "#29434b");
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillStyle = "#dcebe5";
  context.font = "700 11px system-ui, sans-serif";
  context.fillText("NORTHLINE DISTRICT", map.x + 16, map.y + 23);
  context.fillStyle = "#7e9a9d";
  context.font = "500 9px system-ui, sans-serif";
  context.fillText("CITY GRID  /  METRO EXPANSION", map.x + 153, map.y + 23);

  const city = {
    x: map.x + 12,
    y: map.y + 36,
    width: map.width - 24,
    height: map.height - 48
  };
  roundedRect(city.x, city.y, city.width, city.height, 8, "#263943");

  const roadWidth = Math.max(32, Math.min(48, city.width * 0.04));
  const columns = Math.max(2, Math.min(5, Math.floor((city.width + roadWidth) / (190 + roadWidth))));
  const rows = Math.max(2, Math.min(4, Math.floor((city.height + roadWidth) / (145 + roadWidth))));
  const blockWidth = (city.width - roadWidth * (columns + 1)) / columns;
  const blockHeight = (city.height - roadWidth * (rows + 1)) / rows;
  const zoneRow = Math.floor(rows / 2);

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const isZone = row === zoneRow && (column === 0 || column === columns - 1);
      const zoneNumber = column === 0 ? 1 : 2;
      const x = city.x + roadWidth + column * (blockWidth + roadWidth);
      const y = city.y + roadWidth + row * (blockHeight + roadWidth);
      drawBlock(x, y, blockWidth, blockHeight, row, column, isZone, zoneNumber);
    }
  }

  drawRoads(city, columns, rows, roadWidth, blockWidth, blockHeight);
}

function drawFooter() {
  const margin = Math.max(12, Math.min(26, viewportWidth * 0.025));
  const x = margin;
  const y = viewportHeight - 52;
  const width = viewportWidth - margin * 2;
  roundedRect(x, y, width, 36, 10, "#142631", "#29434d");

  const items = [
    { color: "#3b5961", label: "CITY BLOCKS", type: "building" },
    { color: "#d4c48b", label: "ROAD GRID", type: "road" },
    { color: "#55e2d1", label: "METRO ZONE", type: "zone" }
  ];
  const startX = x + 14;
  const itemGap = Math.max(80, Math.min(124, (width - 28) / 3));
  context.textBaseline = "middle";
  context.textAlign = "left";
  context.font = "600 8px system-ui, sans-serif";

  items.forEach((item, index) => {
    const itemX = startX + index * itemGap;
    if (item.type === "road") {
      context.strokeStyle = item.color;
      context.lineWidth = 2;
      context.setLineDash([4, 3]);
      context.beginPath();
      context.moveTo(itemX, y + 18);
      context.lineTo(itemX + 15, y + 18);
      context.stroke();
      context.setLineDash([]);
    } else if (item.type === "zone") {
      context.strokeStyle = item.color;
      context.lineWidth = 1.5;
      context.strokeRect(itemX + 1, y + 12, 13, 12);
      context.beginPath();
      context.moveTo(itemX + 7, y + 12);
      context.lineTo(itemX + 7, y + 24);
      context.moveTo(itemX + 1, y + 18);
      context.lineTo(itemX + 14, y + 18);
      context.stroke();
    } else {
      roundedRect(itemX + 1, y + 12, 13, 12, 3, item.color);
    }
    context.fillStyle = "#b5c9c8";
    context.fillText(item.label, itemX + 21, y + 18);
  });
}

function update(deltaTime) {
  // The city is static until construction controls are introduced.
}

function render() {
  drawBackground();
  drawHeader();
  drawCityMap();
  drawFooter();
}

function gameLoop(timestamp) {
  const deltaTime = previousFrameTime === 0 ? 0 : (timestamp - previousFrameTime) / 1000;
  previousFrameTime = timestamp;

  update(deltaTime);
  render();
  window.requestAnimationFrame(gameLoop);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(gameLoop);
