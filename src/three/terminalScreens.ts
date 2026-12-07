import type {
  ChatApp,
  DashboardApp,
  LogApp,
  PosApp,
  TerminalApp,
} from "../game/terminalApps";

/**
 * Dibuja en el lienzo de la terminal una ventana de aplicación creíble:
 * barra de título, contenido propio de cada app y barra de tareas con el
 * estado de la inspección. Sin dependencias de Three.js.
 */

interface ScreenState {
  hovered: boolean;
  inspected: boolean;
}

interface ScreenContent {
  window?: string;
  app?: TerminalApp;
}

const SANS = "system-ui, 'Segoe UI', Roboto, sans-serif";
const MONO = "ui-monospace, 'Cascadia Mono', Consolas, monospace";
const EMOJI = "'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji'";

const AMBER = "#F59E0B";
const CYAN = "#22D3EE";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function initials(name: string): string {
  return name
    .split("·")[0]
    .trim()
    .split(/\s+/)
    .map((p) => p[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/* ------------------------------ Ventana ------------------------------ */

const WIN = { x: 14, y: 12, w: 996, h: 576 };
const TITLE_H = 34;
const TASKBAR_Y = 598;

function drawChrome(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  title: string,
  state: ScreenState,
) {
  // Escritorio
  const desk = ctx.createLinearGradient(0, 0, width, height);
  desk.addColorStop(0, "#0B1626");
  desk.addColorStop(1, "#13243A");
  ctx.fillStyle = desk;
  ctx.fillRect(0, 0, width, height);

  // Sombra y cuerpo de la ventana
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 18;
  roundRect(ctx, WIN.x, WIN.y, WIN.w, WIN.h, 10);
  ctx.fillStyle = "#1A1D24";
  ctx.fill();
  ctx.restore();

  // Barra de título
  ctx.save();
  roundRect(ctx, WIN.x, WIN.y, WIN.w, WIN.h, 10);
  ctx.clip();
  ctx.fillStyle = "#2A2E37";
  ctx.fillRect(WIN.x, WIN.y, WIN.w, TITLE_H);
  ctx.restore();
  ["#FF5F57", "#FEBC2E", "#28C840"].forEach((color, i) => {
    ctx.beginPath();
    ctx.arc(WIN.x + 20 + i * 20, WIN.y + TITLE_H / 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });
  ctx.fillStyle = "#CBD5E1";
  ctx.font = `600 16px ${SANS}`;
  ctx.textAlign = "center";
  ctx.fillText(title, WIN.x + WIN.w / 2, WIN.y + 22, WIN.w - 160);
  ctx.textAlign = "left";

  // Marco reactivo: cian al apuntar, ámbar al verificar
  if (state.hovered || state.inspected) {
    ctx.strokeStyle = state.inspected ? AMBER : CYAN;
    ctx.lineWidth = state.inspected ? 6 : 4;
    roundRect(ctx, WIN.x - 2, WIN.y - 2, WIN.w + 4, WIN.h + 4, 12);
    ctx.stroke();
  }

  // Barra de tareas con el estado de la inspección
  ctx.fillStyle = "rgba(8, 13, 22, 0.92)";
  ctx.fillRect(0, TASKBAR_Y, width, height - TASKBAR_Y);
  ctx.fillStyle = "#1E293B";
  roundRect(ctx, 12, TASKBAR_Y + 8, 34, 26, 6);
  ctx.fill();
  ctx.fillStyle = "#E2E8F0";
  ctx.font = `700 13px ${SANS}`;
  ctx.fillText("LJ", 20, TASKBAR_Y + 26);
  ctx.fillStyle = state.inspected ? AMBER : state.hovered ? CYAN : "#94A3B8";
  ctx.font = `700 15px ${MONO}`;
  ctx.fillText(
    state.inspected
      ? "● EVIDENCIA VERIFICADA · REGISTRO AMPLIADO"
      : state.hovered
        ? "▸ CLIC O ESPACIO PARA REVISAR"
        : "▸ TERMINAL DE SOPORTE · APUNTA PARA REVISAR",
    58,
    TASKBAR_Y + 26,
  );
}

/* ------------------------------- Chat -------------------------------- */

const DAY_H = 24;

function drawChat(ctx: CanvasRenderingContext2D, app: ChatApp) {
  const top = WIN.y + TITLE_H;
  const bottom = WIN.y + WIN.h;
  const sideW = 214;

  // Barra lateral del espacio de trabajo
  ctx.fillStyle = "#2B1735";
  ctx.fillRect(WIN.x, top, sideW, bottom - top);
  ctx.fillStyle = "#F8FAFC";
  ctx.font = `800 19px ${SANS}`;
  ctx.fillText(app.workspace, WIN.x + 16, top + 34, sideW - 28);
  ctx.fillStyle = "rgba(248,250,252,0.55)";
  ctx.font = `600 13px ${SANS}`;
  ctx.fillText("CANALES", WIN.x + 16, top + 70);
  app.channels.forEach((channel, i) => {
    const y = top + 86 + i * 32;
    const active = channel === app.channel;
    if (active) {
      ctx.fillStyle = "#1164A3";
      roundRect(ctx, WIN.x + 8, y, sideW - 16, 28, 6);
      ctx.fill();
    }
    ctx.fillStyle = active ? "#FFFFFF" : "rgba(248,250,252,0.72)";
    ctx.font = `${active ? 700 : 500} 16px ${SANS}`;
    ctx.fillText(`# ${channel}`, WIN.x + 18, y + 20, sideW - 36);
  });
  const dmTop = top + 96 + app.channels.length * 32 + 14;
  ctx.fillStyle = "rgba(248,250,252,0.55)";
  ctx.font = `600 13px ${SANS}`;
  ctx.fillText("MENSAJES DIRECTOS", WIN.x + 16, dmTop);
  ["Mar", "Inés"].forEach((name, i) => {
    const y = dmTop + 26 + i * 28;
    ctx.beginPath();
    ctx.arc(WIN.x + 22, y - 5, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#2BAC76";
    ctx.fill();
    ctx.fillStyle = "rgba(248,250,252,0.78)";
    ctx.font = `500 16px ${SANS}`;
    ctx.fillText(name, WIN.x + 36, y);
  });

  // Encabezado del canal
  const mainX = WIN.x + sideW;
  const mainW = WIN.w - sideW;
  ctx.fillStyle = "#1A1D21";
  ctx.fillRect(mainX, top, mainW, bottom - top);
  ctx.fillStyle = "#F8FAFC";
  ctx.font = `800 19px ${SANS}`;
  ctx.fillText(`# ${app.channel}`, mainX + 20, top + 30);
  ctx.fillStyle = "#94A3B8";
  ctx.font = `500 14px ${SANS}`;
  ctx.fillText(`👥 ${app.members} miembros`, mainX + mainW - 132, top + 29);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(mainX, top + 44, mainW, 1);

  // Aviso fijado
  ctx.fillStyle = "rgba(245, 158, 11, 0.14)";
  ctx.fillRect(mainX, top + 45, mainW, 26);
  ctx.fillStyle = "#FCD34D";
  ctx.font = `600 14px ${SANS}`;
  ctx.fillText(`📌 ${app.banner}`, mainX + 20, top + 63, mainW - 40);

  // Mensajes anclados abajo, como en un chat real
  const textX = mainX + 74;
  const textW = mainW - 100;
  ctx.font = `400 17px ${SANS}`;
  const blocks = app.messages.map((message) => {
    const lines = wrap(ctx, message.text, textW);
    const height =
      (message.day ? DAY_H : 0) +
      20 +
      lines.length * 21 +
      (message.reactions?.length ? 26 : 0) +
      6;
    return { message, lines, height };
  });
  const areaTop = top + 72;
  const areaBottom = bottom - 50;
  let used = 0;
  let first = blocks.length;
  for (let i = blocks.length - 1; i >= 0; i--) {
    if (used + blocks[i].height > areaBottom - areaTop) break;
    used += blocks[i].height;
    first = i;
  }
  let y = areaBottom - used;
  if (first > 0) {
    ctx.fillStyle = "#64748B";
    ctx.font = `600 13px ${SANS}`;
    ctx.fillText("↑ Mensajes anteriores", mainX + 20, areaTop + 4);
  }
  for (const { message, lines, height } of blocks.slice(first)) {
    if (message.day) {
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fillRect(mainX + 20, y + 12, mainW - 40, 1);
      ctx.font = `700 13px ${SANS}`;
      const label = message.day;
      const lw = ctx.measureText(label).width + 26;
      const lx = mainX + mainW / 2 - lw / 2;
      ctx.fillStyle = "#1A1D21";
      roundRect(ctx, lx, y + 1, lw, 22, 11);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#CBD5E1";
      ctx.fillText(label, lx + 13, y + 17);
      y += DAY_H;
    }
    const blockH = height - (message.day ? DAY_H : 0);
    if (message.highlight) {
      ctx.fillStyle = "rgba(245, 158, 11, 0.13)";
      ctx.fillRect(mainX, y - 4, mainW, blockH);
      ctx.fillStyle = AMBER;
      ctx.fillRect(mainX, y - 4, 4, blockH);
    }
    // Avatar
    roundRect(ctx, mainX + 20, y + 2, 38, 38, 8);
    ctx.fillStyle = message.color;
    ctx.fill();
    ctx.fillStyle = "#0F172A";
    ctx.font = `800 16px ${SANS}`;
    ctx.textAlign = "center";
    ctx.fillText(initials(message.author), mainX + 39, y + 27);
    ctx.textAlign = "left";
    // Autor y hora
    ctx.fillStyle = "#F8FAFC";
    ctx.font = `800 17px ${SANS}`;
    ctx.fillText(message.author, textX, y + 16);
    const aw = ctx.measureText(message.author).width;
    ctx.fillStyle = "#7C8796";
    ctx.font = `500 13px ${SANS}`;
    ctx.fillText(message.time, textX + aw + 10, y + 16);
    // Texto
    ctx.fillStyle = "#D1D5DB";
    ctx.font = `400 17px ${SANS}, ${EMOJI}`;
    lines.forEach((line, i) => {
      ctx.fillText(line, textX, y + 37 + i * 21);
    });
    // Reacciones
    let rx = textX;
    const ry = y + 20 + lines.length * 21 + 4;
    for (const reaction of message.reactions ?? []) {
      ctx.font = `600 14px ${SANS}, ${EMOJI}`;
      const label = `${reaction.emoji} ${reaction.count}`;
      const rw = ctx.measureText(label).width + 20;
      roundRect(ctx, rx, ry, rw, 24, 12);
      ctx.fillStyle = "rgba(29, 155, 209, 0.16)";
      ctx.fill();
      ctx.strokeStyle = "rgba(29, 155, 209, 0.6)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = "#E2E8F0";
      ctx.fillText(label, rx + 10, ry + 17);
      rx += rw + 8;
    }
    y += blockH;
  }

  // Caja de redacción
  roundRect(ctx, mainX + 20, bottom - 44, mainW - 40, 34, 8);
  ctx.fillStyle = "#222529";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#6B7280";
  ctx.font = `400 15px ${SANS}`;
  ctx.fillText(`Escribe en #${app.channel}`, mainX + 34, bottom - 22);
}

/* --------------------------- Punto de venta --------------------------- */

function drawPos(ctx: CanvasRenderingContext2D, app: PosApp) {
  const top = WIN.y + TITLE_H;
  const left = WIN.x;
  const w = WIN.w;
  ctx.fillStyle = "#F1F5F9";
  ctx.fillRect(left, top, w, WIN.h - TITLE_H);

  // Encabezado de la tienda
  ctx.fillStyle = "#0F766E";
  ctx.fillRect(left, top, w, 64);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 22px ${SANS}`;
  ctx.fillText(app.store, left + 22, top + 30);
  ctx.font = `500 15px ${SANS}`;
  ctx.fillText(app.register, left + 22, top + 52);
  ctx.font = `800 20px ${MONO}`;
  ctx.textAlign = "right";
  ctx.fillText(app.folio, left + w - 22, top + 40);
  ctx.textAlign = "left";

  // Tabla de movimientos
  const cols = [22, 110, 360, 520, 680];
  const headY = top + 96;
  ctx.fillStyle = "#475569";
  ctx.font = `700 13px ${SANS}`;
  ["HORA", "MOVIMIENTO", "TARJETA", "IMPORTE", "ESTADO"].forEach((h, i) => {
    ctx.fillText(h, left + cols[i], headY);
  });
  ctx.fillStyle = "#CBD5E1";
  ctx.fillRect(left + 16, headY + 10, w - 32, 1.5);
  app.rows.forEach((row, i) => {
    const y = headY + 22 + i * 50;
    if (row.flag) {
      ctx.fillStyle = "#FEE2E2";
      ctx.fillRect(left + 16, y, w - 32, 44);
      ctx.fillStyle = "#DC2626";
      ctx.fillRect(left + 16, y, 4, 44);
    } else if (i % 2 === 1) {
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(left + 16, y, w - 32, 44);
    }
    ctx.fillStyle = "#0F172A";
    ctx.font = `600 18px ${MONO}`;
    ctx.fillText(row.time, left + cols[0], y + 29);
    ctx.font = `500 18px ${SANS}`;
    ctx.fillText(row.concept, left + cols[1], y + 29, 240);
    ctx.font = `600 18px ${MONO}`;
    ctx.fillText(row.card, left + cols[2], y + 29);
    ctx.fillText(row.amount, left + cols[3], y + 29);
    ctx.fillStyle = row.flag ? "#B91C1C" : "#15803D";
    ctx.font = `700 16px ${SANS}`;
    ctx.fillText(row.status, left + cols[4], y + 29, 280);
  });

  // Resumen
  const sumY = headY + 22 + app.rows.length * 50 + 22;
  app.summary.forEach((item, i) => {
    const x = left + 22 + i * 250;
    roundRect(ctx, x, sumY, 232, 66, 8);
    ctx.fillStyle = item.flag ? "#FEF2F2" : "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = item.flag ? "#DC2626" : "#CBD5E1";
    ctx.lineWidth = item.flag ? 2.5 : 1.2;
    ctx.stroke();
    ctx.fillStyle = "#475569";
    ctx.font = `600 13px ${SANS}`;
    ctx.fillText(item.label.toUpperCase(), x + 14, sumY + 22);
    ctx.fillStyle = item.flag ? "#B91C1C" : "#0F172A";
    ctx.font = `800 24px ${MONO}`;
    ctx.fillText(item.value, x + 14, sumY + 52);
  });

  // Notificación emergente de otra aplicación (dato de un tercero)
  const nw = 420;
  const nh = 104;
  const nx = left + w - nw - 18;
  const ny = WIN.y + WIN.h - nh - 16;
  ctx.save();
  ctx.shadowColor = "rgba(15,23,42,0.45)";
  ctx.shadowBlur = 16;
  roundRect(ctx, nx, ny, nw, nh, 12);
  ctx.fillStyle = "#1E293B";
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  roundRect(ctx, nx, ny, nw, nh, 12);
  ctx.stroke();
  roundRect(ctx, nx + 14, ny + 14, 30, 30, 7);
  ctx.fillStyle = "#F97316";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `16px ${EMOJI}`;
  ctx.fillText("🛵", nx + 19, ny + 35);
  ctx.fillStyle = "#94A3B8";
  ctx.font = `600 13px ${SANS}`;
  ctx.fillText(`${app.notification.app} · ahora`, nx + 54, ny + 26);
  ctx.fillStyle = "#F8FAFC";
  ctx.font = `800 17px ${SANS}`;
  ctx.fillText(app.notification.title, nx + 54, ny + 50, nw - 70);
  ctx.fillStyle = "#CBD5E1";
  ctx.font = `400 15px ${SANS}`;
  wrap(ctx, app.notification.body, nw - 70)
    .slice(0, 2)
    .forEach((line, i) => {
      ctx.fillText(line, nx + 54, ny + 74 + i * 19);
    });
}

/* ------------------------------ Bitácora ------------------------------ */

function drawLog(ctx: CanvasRenderingContext2D, app: LogApp) {
  const top = WIN.y + TITLE_H;
  ctx.fillStyle = "#0D1117";
  ctx.fillRect(WIN.x, top, WIN.w, WIN.h - TITLE_H);

  const paneW = (WIN.w - 60) / 2;
  const levelColor = { info: "#7EE787", warn: "#E3B341", error: "#FF7B72" };
  const highlightY: number[] = [];
  app.panes.forEach((pane, p) => {
    const x = WIN.x + 20 + p * (paneW + 20);
    const y0 = top + 18;
    roundRect(ctx, x, y0, paneW, 360, 8);
    ctx.fillStyle = "#161B22";
    ctx.fill();
    ctx.strokeStyle = "#30363D";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#F0F6FC";
    ctx.font = `700 17px ${SANS}`;
    ctx.fillText(pane.title, x + 16, y0 + 28);
    ctx.fillStyle = "#8B949E";
    ctx.font = `500 13px ${MONO}`;
    ctx.fillText(pane.file, x + 16, y0 + 48);
    ctx.fillStyle = "#30363D";
    ctx.fillRect(x, y0 + 60, paneW, 1);
    // Con más de cuatro filas se compacta el espaciado para que quepan.
    const compact = pane.lines.length > 4;
    const step = compact ? 52 : 62;
    pane.lines.forEach((line, i) => {
      const ly = y0 + (compact ? 88 : 92) + i * step;
      if (line.highlight) {
        ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
        ctx.fillRect(x + 6, ly - 21, paneW - 12, step - 8);
        ctx.strokeStyle = AMBER;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 6, ly - 21, paneW - 12, step - 8);
        highlightY.push(ly);
      }
      ctx.fillStyle = "#79C0FF";
      ctx.font = `700 17px ${MONO}`;
      ctx.fillText(line.time, x + 16, ly);
      ctx.fillStyle = levelColor[line.level];
      ctx.font = `800 13px ${MONO}`;
      ctx.fillText(line.level.toUpperCase(), x + 120, ly);
      ctx.fillStyle = "#E6EDF3";
      ctx.font = `500 16px ${MONO}`;
      ctx.fillText(line.text, x + 16, ly + 22, paneW - 32);
    });
  });

  // Enlace entre las dos líneas del mismo folio
  if (highlightY.length === 2) {
    // Une las dos filas del mismo folio con una línea punteada bajo los paneles.
    const midX = WIN.x + 20 + paneW + 10;
    const yy = top + 18 + 360 + 20;
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(WIN.x + 20 + paneW / 2, highlightY[0] + 30);
    ctx.lineTo(WIN.x + 20 + paneW / 2, yy);
    ctx.lineTo(WIN.x + 40 + paneW * 1.5, yy);
    ctx.lineTo(WIN.x + 40 + paneW * 1.5, highlightY[1] + 30);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = `800 14px ${SANS}`;
    const tw = ctx.measureText(app.link).width + 22;
    roundRect(ctx, midX - tw / 2, yy - 16, tw, 30, 15);
    ctx.fillStyle = AMBER;
    ctx.fill();
    ctx.fillStyle = "#1C1917";
    ctx.textAlign = "center";
    ctx.fillText(app.link, midX, yy + 4);
    ctx.textAlign = "left";
  }

  // Barra de estado
  const sy = top + 418;
  roundRect(ctx, WIN.x + 20, sy, WIN.w - 40, 100, 8);
  ctx.fillStyle = "rgba(245, 158, 11, 0.1)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 158, 11, 0.7)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#FCD34D";
  ctx.font = `800 14px ${MONO}`;
  ctx.fillText("⚠ ANÁLISIS DE CONTINUIDAD", WIN.x + 38, sy + 28);
  ctx.fillStyle = "#F0F6FC";
  ctx.font = `500 18px ${SANS}`;
  wrap(ctx, app.status, WIN.w - 80)
    .slice(0, 2)
    .forEach((line, i) => {
      ctx.fillText(line, WIN.x + 38, sy + 56 + i * 24);
    });
}

/* ------------------------------- Panel -------------------------------- */

function drawDashboard(ctx: CanvasRenderingContext2D, app: DashboardApp) {
  const top = WIN.y + TITLE_H;
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(WIN.x, top, WIN.w, WIN.h - TITLE_H);
  ctx.fillStyle = "#0F172A";
  ctx.font = `800 22px ${SANS}`;
  ctx.fillText(app.title, WIN.x + 24, top + 40);

  // Indicador principal
  const kx = WIN.x + 24;
  const ky = top + 62;
  roundRect(ctx, kx, ky, 300, 200, 12);
  ctx.fillStyle = "#ECFDF5";
  ctx.fill();
  ctx.strokeStyle = "#10B981";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#047857";
  ctx.font = `700 15px ${SANS}`;
  ctx.fillText(app.kpi.label.toUpperCase(), kx + 20, ky + 34);
  ctx.fillStyle = "#065F46";
  ctx.font = `900 76px ${SANS}`;
  ctx.fillText(app.kpi.value, kx + 20, ky + 120);
  ctx.fillStyle = "#64748B";
  ctx.font = `500 15px ${SANS}`;
  ctx.fillText(app.kpi.caption, kx + 20, ky + 168, 260);

  // Desglose por tipo de comprobante
  const bx = kx + 330;
  const bw = WIN.x + WIN.w - bx - 24;
  ctx.fillStyle = "#0F172A";
  ctx.font = `800 17px ${SANS}`;
  ctx.fillText("Rechazos de comprobantes válidos", bx, ky + 18);
  app.rows.forEach((row, i) => {
    const y = ky + 50 + i * 92;
    const rate = row.rejected / row.total;
    const bad = rate >= 0.2;
    ctx.fillStyle = "#334155";
    ctx.font = `600 16px ${SANS}`;
    ctx.fillText(row.label, bx, y + 4, bw);
    roundRect(ctx, bx, y + 16, bw, 30, 6);
    ctx.fillStyle = "#E2E8F0";
    ctx.fill();
    const fill = Math.max(10, bw * rate);
    roundRect(ctx, bx, y + 16, fill, 30, 6);
    ctx.fillStyle = bad ? "#DC2626" : "#10B981";
    ctx.fill();
    ctx.fillStyle = bad ? "#B91C1C" : "#047857";
    ctx.font = `800 18px ${MONO}`;
    ctx.fillText(
      `${row.rejected} de ${row.total} · ${Math.round(rate * 100)} %`,
      bx,
      y + 70,
    );
  });

  // Nota
  const ny = top + 300;
  roundRect(ctx, WIN.x + 24, ny, WIN.w - 48, 92, 10);
  ctx.fillStyle = "#FFFBEB";
  ctx.fill();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#B45309";
  ctx.font = `800 14px ${SANS}`;
  ctx.fillText("NOTA DE LA MUESTRA VERIFICADA", WIN.x + 44, ny + 30);
  ctx.fillStyle = "#1F2937";
  ctx.font = `600 19px ${SANS}`;
  ctx.fillText(app.note, WIN.x + 44, ny + 64, WIN.w - 88);

  // Pie: tabla de muestra
  ctx.fillStyle = "#64748B";
  ctx.font = `500 14px ${SANS}`;
  ctx.fillText(
    "Muestra revisada a mano · solo comprobantes cuya validez ya se verificó",
    WIN.x + 24,
    ny + 130,
  );
}

export function drawTerminalApp(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  content: ScreenContent,
  state: ScreenState,
): void {
  const app = content.app;
  if (!app) return;
  ctx.save();
  ctx.textBaseline = "alphabetic";
  drawChrome(ctx, width, height, content.window ?? "Terminal", state);
  ctx.save();
  roundRect(ctx, WIN.x, WIN.y, WIN.w, WIN.h, 10);
  ctx.clip();
  if (app.kind === "chat") drawChat(ctx, app);
  else if (app.kind === "pos") drawPos(ctx, app);
  else if (app.kind === "log") drawLog(ctx, app);
  else drawDashboard(ctx, app);
  ctx.restore();
  ctx.restore();
}
