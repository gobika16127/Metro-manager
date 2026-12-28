const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser does not support the 2D canvas context.");
}

let viewportWidth = 0;
let viewportHeight = 0;
let previousFrameTime = 0;
let nextStationId = 3;
let nextPassengerId = 1;
let passengerSpawnTimer = 0;
let deliveredPassengerCount = 0;
const passengerSpawnInterval = 4.5;
const passengerBoardingDelay = 2.2;
const passengerTravelTimePerTrack = 3;
const maxPassengers = 18;
const maxQueuePerStation = 6;
const stations = [
  { id: 1, siteNumber: 1, name: "STATION 01", active: true, queue: [] },
  { id: 2, siteNumber: 2, name: "STATION 02", active: true, queue: [] }
];
const trackConnections = [{ from: 1, to: 2 }];
const passengers = [];
let selectedStationId = null;
let statusMessage = "Passengers are boarding the Northline. Add stations and connect active routes to grow service.";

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
    const activeCount = stations.filter((station) => station.active).length;
    context.fillStyle = activeCount > 0 ? "#66e0bd" : "#84999a";
    context.fill();
    context.fillStyle = "#c3d9d4";
    context.font = "600 9px system-ui, sans-serif";
    context.textAlign = "left";
    const status = compact
      ? `${activeCount} ACTIVE`
      : `${stations.length} STATIONS · ${activeCount} ACTIVE`;
    context.fillText(status, statusX + 25, y + 39);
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

function drawStationSprite(centerX, centerY, active, openSite = false, selected = false) {
  const color = active ? "#77f0d1" : openSite ? "#73999a" : "#bac8c5";
  const glow = selected
    ? "rgba(255, 211, 117, 0.3)"
    : active
      ? "rgba(76, 231, 197, 0.2)"
      : "rgba(106, 153, 154, 0.12)";

  context.beginPath();
  context.arc(centerX, centerY, selected ? 24 : 20, 0, Math.PI * 2);
  context.fillStyle = glow;
  context.fill();
  context.beginPath();
  context.arc(centerX, centerY, 14, 0, Math.PI * 2);
  context.fillStyle = active ? "#103b3d" : "#23383b";
  context.fill();

  context.save();
  if (openSite) {
    context.globalAlpha = 0.72;
    context.setLineDash([3, 2]);
  }
  roundedRect(
    centerX - 15,
    centerY - 11,
    30,
    22,
    6,
    active ? "#155d5a" : "#293f42",
    color
  );
  context.restore();

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = color;
  context.font = "700 12px system-ui, sans-serif";
  context.fillText(openSite ? "+" : "M", centerX, centerY + 1);

  context.beginPath();
  context.arc(centerX + 13, centerY - 10, 4, 0, Math.PI * 2);
  context.fillStyle = active ? "#72f4c9" : openSite ? "#a2c5c0" : "#899c9b";
  context.fill();
  context.strokeStyle = "#14272f";
  context.lineWidth = 1.5;
  context.stroke();
}

function drawMetroZone(x, y, width, height, siteNumber, station) {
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

  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillStyle = "#a7d8d2";
  context.font = "700 7px system-ui, sans-serif";
  context.fillText(`SITE 0${siteNumber}`, x + 7, y + 14);

  const label = station
    ? `${station.name} · ${station.active ? "ACTIVE" : "INACTIVE"}`
    : "OPEN SITE · CLICK TO BUILD";
  const badgeWidth = Math.max(52, Math.min(width - 10, 128));
  const badgeHeight = 20;
  roundedRect(centerX - badgeWidth / 2, y + height - badgeHeight - 6, badgeWidth, badgeHeight, 6, "#0d3037", station && station.active ? "#3bcfc5" : "#466568");
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = station && station.active ? "#c6fff0" : "#b0c6c2";
  context.font = `700 ${Math.max(6, Math.min(8, width / 17))}px system-ui, sans-serif`;
  context.fillText(label, centerX, y + height - badgeHeight / 2 - 6, badgeWidth - 8);
}

function drawBlock(x, y, width, height, row, column, isZone, zoneNumber, station) {
  const seed = row * 37 + column * 101 + 1;
  const inset = Math.min(7, width * 0.07, height * 0.07);
  const blockX = x + inset;
  const blockY = y + inset;
  const blockWidth = width - inset * 2;
  const blockHeight = height - inset * 2;

  if (isZone) {
    drawMetroZone(blockX, blockY, blockWidth, blockHeight, zoneNumber, station);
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

function stationPosition(station, sites) {
  const site = sites.find((item) => item.number === station.siteNumber);
  if (!site) {
    return null;
  }
  return {
    x: site.x + site.width / 2,
    y: site.y + site.height * 0.4
  };
}

function drawTrackConnections(sites) {
  trackConnections.forEach((track) => {
    const fromStation = stations.find((station) => station.id === track.from);
    const toStation = stations.find((station) => station.id === track.to);
    const from = fromStation && stationPosition(fromStation, sites);
    const to = toStation && stationPosition(toStation, sites);
    if (!from || !to) {
      return;
    }

    const active = fromStation.active && toStation.active;
    const bendX = (from.x + to.x) / 2;
    const traceTrack = () => {
      context.beginPath();
      context.moveTo(from.x, from.y);
      if (Math.abs(from.y - to.y) > 1) {
        context.lineTo(bendX, from.y);
        context.lineTo(bendX, to.y);
      }
      context.lineTo(to.x, to.y);
    };

    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = active ? "#123b3d" : "#27383b";
    context.lineWidth = 9;
    traceTrack();
    context.stroke();
    context.strokeStyle = active ? "#43c8b6" : "#728583";
    context.lineWidth = 4;
    context.shadowColor = active ? "#4fe7ce" : "transparent";
    context.shadowBlur = active ? 9 : 0;
    traceTrack();
    context.stroke();
    context.shadowBlur = 0;
    context.strokeStyle = active ? "rgba(203, 255, 237, 0.9)" : "rgba(197, 210, 205, 0.6)";
    context.lineWidth = 1;
    context.setLineDash([2, 8]);
    traceTrack();
    context.stroke();
    context.restore();
  });
}

function drawStationSprites(sites) {
  sites.forEach((site) => {
    const station = stations.find((item) => item.siteNumber === site.number);
    const centerX = site.x + site.width / 2;
    const centerY = site.y + site.height * 0.4;
    drawStationSprite(
      centerX,
      centerY,
      station ? station.active : false,
      !station,
      station && station.id === selectedStationId
    );
  });
}

function getCityLayout() {
  const margin = Math.max(12, Math.min(26, viewportWidth * 0.025));
  const map = {
    x: margin,
    y: 102,
    width: viewportWidth - margin * 2,
    height: viewportHeight - 166
  };
  const city = {
    x: map.x + 12,
    y: map.y + 36,
    width: map.width - 24,
    height: map.height - 48
  };

  const roadWidth = Math.max(32, Math.min(48, city.width * 0.04));
  const columns = Math.max(2, Math.min(5, Math.floor((city.width + roadWidth) / (190 + roadWidth))));
  const rows = Math.max(2, Math.min(4, Math.floor((city.height + roadWidth) / (145 + roadWidth))));
  const blockWidth = (city.width - roadWidth * (columns + 1)) / columns;
  const blockHeight = (city.height - roadWidth * (rows + 1)) / rows;
  const zoneRow = Math.floor(rows / 2);
  const centerColumn = Math.floor(columns / 2);
  const siteCells = [
    { row: zoneRow, column: 0 },
    { row: zoneRow, column: columns - 1 },
    { row: 0, column: centerColumn },
    { row: rows - 1, column: centerColumn }
  ].filter((cell, index, cells) =>
    cells.findIndex((candidate) =>
      candidate.row === cell.row && candidate.column === cell.column
    ) === index
  );
  for (let row = 0; row < rows && siteCells.length < 4; row += 1) {
    for (let column = 0; column < columns && siteCells.length < 4; column += 1) {
      if (!siteCells.some((cell) => cell.row === row && cell.column === column)) {
        siteCells.push({ row, column });
      }
    }
  }
  const sites = siteCells.map((cell, index) => {
    const x = city.x + roadWidth + cell.column * (blockWidth + roadWidth);
    const y = city.y + roadWidth + cell.row * (blockHeight + roadWidth);
    const inset = Math.min(7, blockWidth * 0.07, blockHeight * 0.07);
    return {
      number: index + 1,
      row: cell.row,
      column: cell.column,
      x: x + inset,
      y: y + inset,
      width: blockWidth - inset * 2,
      height: blockHeight - inset * 2
    };
  });

  return { map, city, columns, rows, roadWidth, blockWidth, blockHeight, sites };
}

function drawCityMap() {
  const layout = getCityLayout();
  const { map, city, columns, rows, roadWidth, blockWidth, blockHeight, sites } = layout;

  roundedRect(map.x, map.y, map.width, map.height, 14, "#14272f", "#29434b");
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillStyle = "#dcebe5";
  context.font = "700 11px system-ui, sans-serif";
  context.fillText("NORTHLINE DISTRICT", map.x + 16, map.y + 23);
  context.fillStyle = "#7e9a9d";
  context.font = "500 8px system-ui, sans-serif";
  context.fillText(statusMessage, map.x + 153, map.y + 23, map.width - 170);
  roundedRect(city.x, city.y, city.width, city.height, 8, "#263943");

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const site = sites.find((item) => item.row === row && item.column === column);
      const isZone = Boolean(site);
      const station = site && stations.find((item) => item.siteNumber === site.number);
      const x = city.x + roadWidth + column * (blockWidth + roadWidth);
      const y = city.y + roadWidth + row * (blockHeight + roadWidth);
      drawBlock(x, y, blockWidth, blockHeight, row, column, isZone, site ? site.number : 0, station);
    }
  }

  drawRoads(city, columns, rows, roadWidth, blockWidth, blockHeight);
  drawTrackConnections(sites);
  drawStationSprites(sites);
}

function drawFooter() {
  const margin = Math.max(12, Math.min(26, viewportWidth * 0.025));
  const x = margin;
  const y = viewportHeight - 52;
  const width = viewportWidth - margin * 2;
  roundedRect(x, y, width, 36, 10, "#142631", "#29434d");

  const items = [
    { color: "#3b5961", label: "BUILDINGS", type: "building" },
    { color: "#d4c48b", label: "ROADS", type: "road" },
    { color: "#55e2d1", label: "TRACK", type: "track" },
    { color: "#55e2d1", label: "ACTIVE", type: "active" },
    { color: "#95a7a5", label: "INACTIVE", type: "inactive" }
  ];
  const startX = x + 14;
  const itemGap = (width - 28) / items.length;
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
    } else if (item.type === "track") {
      context.save();
      context.lineCap = "round";
      context.strokeStyle = "#123b3d";
      context.lineWidth = 7;
      context.beginPath();
      context.moveTo(itemX, y + 18);
      context.lineTo(itemX + 15, y + 18);
      context.stroke();
      context.strokeStyle = item.color;
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(itemX, y + 18);
      context.lineTo(itemX + 15, y + 18);
      context.stroke();
      context.restore();
    } else if (item.type === "active" || item.type === "inactive") {
      context.beginPath();
      context.arc(itemX + 8, y + 18, 6, 0, Math.PI * 2);
      context.fillStyle = item.type === "active" ? "#103b3d" : "#293f42";
      context.fill();
      context.strokeStyle = item.color;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(itemX + 8, y + 18, 6, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.arc(itemX + 8, y + 18, 2, 0, Math.PI * 2);
      context.fillStyle = item.color;
      context.fill();
    } else {
      roundedRect(itemX + 1, y + 12, 13, 12, 3, item.color);
    }
    context.fillStyle = "#b5c9c8";
    context.fillText(item.label, itemX + 21, y + 18);
  });
}

function getSiteAtPointer(event) {
  const bounds = canvas.getBoundingClientRect();
  if (bounds.width === 0 || bounds.height === 0) {
    return null;
  }

  const point = {
    x: (event.clientX - bounds.left) * (viewportWidth / bounds.width),
    y: (event.clientY - bounds.top) * (viewportHeight / bounds.height)
  };
  return getCityLayout().sites.find((site) =>
    point.x >= site.x &&
    point.x <= site.x + site.width &&
    point.y >= site.y &&
    point.y <= site.y + site.height
  ) || null;
}

function updateCanvasLabel() {
  const activeCount = stations.filter((station) => station.active).length;
  const openCount = getCityLayout().sites.length - stations.length;
  canvas.setAttribute(
    "aria-label",
    `Metro Manager city map. ${activeCount} active station${activeCount === 1 ? "" : "s"}, ${trackConnections.length} track connection${trackConnections.length === 1 ? "" : "s"}, and ${openCount} open metro site${openCount === 1 ? "" : "s"}. ${statusMessage}`
  );
}

function setStatus(message) {
  statusMessage = message;
  updateCanvasLabel();
}

function handleCanvasClick(event) {
  const site = getSiteAtPointer(event);
  if (!site) {
    if (selectedStationId !== null) {
      setStatus("Choose another active station, or click the selected station to cancel.");
    }
    return;
  }

  const station = stations.find((item) => item.siteNumber === site.number);
  if (!station) {
    const newStation = {
      id: nextStationId,
      siteNumber: site.number,
      name: `STATION ${String(nextStationId).padStart(2, "0")}`,
      active: true
    };
    stations.push(newStation);
    nextStationId += 1;
    const source = stations.find((item) => item.id === selectedStationId);
    setStatus(source
      ? `${newStation.name} placed. Choose it to connect from ${source.name}.`
      : `${newStation.name} placed. Select it and another active station to build track.`);
    return;
  }

  if (event.shiftKey) {
    station.active = !station.active;
    if (!station.active && selectedStationId === station.id) {
      selectedStationId = null;
    }
    setStatus(`${station.name} ${station.active ? "activated" : "deactivated"}.${station.active ? "" : " Its track connections are now inactive."}`);
    return;
  }

  if (!station.active) {
    setStatus(`${station.name} is inactive. Shift-click it to activate before connecting track.`);
    return;
  }

  if (selectedStationId === null) {
    selectedStationId = station.id;
    setStatus(`${station.name} selected. Choose a different active station to connect.`);
    return;
  }

  if (selectedStationId === station.id) {
    selectedStationId = null;
    setStatus("Track selection cancelled.");
    return;
  }

  const existingTrack = trackConnections.some((track) =>
    (track.from === selectedStationId && track.to === station.id) ||
    (track.from === station.id && track.to === selectedStationId)
  );
  if (existingTrack) {
    setStatus("Those stations are already connected. Choose a different station.");
    return;
  }

  const source = stations.find((item) => item.id === selectedStationId);
  if (!source || !source.active) {
    selectedStationId = null;
    setStatus("Track requires two active stations. Select an active station to begin.");
    return;
  }

  trackConnections.push({ from: source.id, to: station.id });
  selectedStationId = null;
  setStatus(`Track built between ${source.name} and ${station.name}.`);
}

function updateCanvasCursor(event) {
  const site = getSiteAtPointer(event);
  canvas.style.cursor = site ? "pointer" : "default";
  if (!site) {
    canvas.title = "";
    return;
  }
  const station = stations.find((item) => item.siteNumber === site.number);
  canvas.title = station
    ? `${station.active ? "Click to select or connect" : "Inactive station"}; Shift-click to toggle service`
    : "Click to place a station";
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

window.addEventListener("resize", () => {
  resizeCanvas();
  updateCanvasLabel();
});
canvas.addEventListener("click", handleCanvasClick);
canvas.addEventListener("pointermove", updateCanvasCursor);
canvas.addEventListener("pointerleave", () => {
  canvas.style.cursor = "default";
  canvas.title = "";
});
resizeCanvas();
updateCanvasLabel();
window.requestAnimationFrame(gameLoop);
