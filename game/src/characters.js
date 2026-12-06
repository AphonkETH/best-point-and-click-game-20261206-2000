// The people of Pulau Sari, drawn in code: Nara the apprentice, old Pak Darma,
// and Mochi the lighthouse cat. Each reads by silhouette — Nara by her red scarf,
// Darma by his white beard and cap, Mochi by her curled orange tail.
import { GROUND_Y } from './scene.js';

/** Nara, standing or mid-stride. `phase` advances with each step; `facing` is -1 or 1. */
export function drawNara(ctx, x, y, facing, phase, walking) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const bob = walking ? Math.abs(Math.sin(phase)) * 3 : Math.sin(phase * 0.2) * 1;
  const swing = walking ? Math.sin(phase) * 14 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.ellipse(0, 2, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, -bob);
  // Legs: dark trousers, alternating stride.
  ctx.strokeStyle = '#2a2438'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-2, -34); ctx.lineTo(-4 + swing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -34); ctx.lineTo(4 - swing, -2); ctx.stroke();
  // Teal tunic with a woven sash.
  ctx.fillStyle = '#2e7d7a';
  ctx.beginPath();
  ctx.moveTo(-11, -66); ctx.quadraticCurveTo(0, -72, 11, -66);
  ctx.lineTo(13, -32); ctx.quadraticCurveTo(0, -28, -13, -32);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffcf6e'; ctx.fillRect(-12, -44, 24, 4);
  // Arms.
  ctx.strokeStyle = '#2e7d7a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-10, -60); ctx.lineTo(-16, -42 + swing * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(16, -42 - swing * 0.4); ctx.stroke();
  // Head, hair bun, warm skin.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -76, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a2018';
  ctx.beginPath(); ctx.arc(0, -79, 11, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -89, 5, 0, Math.PI * 2); ctx.fill();
  // The red scarf — Nara's silhouette.
  ctx.fillStyle = '#d64545';
  const flutter = walking ? Math.sin(phase * 1.3) * 4 : Math.sin(phase * 0.4) * 2;
  ctx.beginPath();
  ctx.moveTo(-10, -68); ctx.quadraticCurveTo(0, -64, 10, -68);
  ctx.lineTo(12, -60); ctx.quadraticCurveTo(0, -56, -12, -60);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, -62); ctx.quadraticCurveTo(-14, -54 + flutter, -20, -48 + flutter);
  ctx.lineTo(-14, -44 + flutter); ctx.quadraticCurveTo(-8, -52, -2, -60);
  ctx.closePath(); ctx.fill();
  // Satchel on her back.
  ctx.fillStyle = '#8a6a40';
  ctx.fillRect(-16, -58, 7, 12);
  ctx.restore();
}

/** Pak Darma, seated on his stool by the door, beard and cap, stick in hand. */
export function drawDarma(ctx, x, y, time, talking) {
  ctx.save();
  ctx.translate(x, y);
  const breathe = Math.sin(time * 1.1) * 1.5;
  // Stool.
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(-18, -26, 36, 8);
  ctx.fillRect(-14, -18, 5, 20);
  ctx.fillRect(9, -18, 5, 20);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.ellipse(0, 2, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Seated body: striped shirt, sarong.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-16, -66); ctx.quadraticCurveTo(0, -72 + breathe, 16, -66);
  ctx.lineTo(18, -26); ctx.lineTo(-18, -26); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b98a4a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-15, -56); ctx.lineTo(15, -56); ctx.moveTo(-16, -46); ctx.lineTo(16, -46); ctx.stroke();
  ctx.fillStyle = '#6b4a5a';
  ctx.beginPath(); ctx.moveTo(-18, -28); ctx.lineTo(18, -28); ctx.lineTo(14, -4); ctx.lineTo(-14, -4); ctx.closePath(); ctx.fill();
  // Legs folded under the sarong.
  ctx.fillStyle = '#6b4a5a';
  ctx.beginPath(); ctx.ellipse(-8, -4, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9, -4, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Arms: one resting, one on the walking stick.
  ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -60); ctx.lineTo(-20, -34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -60); ctx.lineTo(24, -40); ctx.stroke();
  ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(26, -78); ctx.lineTo(30, 0); ctx.stroke();
  // Head, white beard, kopiah cap.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -78, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4f0e4';
  ctx.beginPath();
  ctx.moveTo(-11, -74); ctx.quadraticCurveTo(0, -52, 11, -74);
  ctx.quadraticCurveTo(6, -62, 0, -62); ctx.quadraticCurveTo(-6, -62, -11, -74);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2f28';
  ctx.beginPath(); ctx.arc(0, -86, 12, Math.PI, 0); ctx.fill();
  ctx.fillRect(-12, -88, 24, 4);
  // Eyes — spectacles appear once Nara returns them.
  ctx.fillStyle = '#2a2018';
  ctx.beginPath(); ctx.arc(-4.5, -79, 1.4, 0, Math.PI * 2); ctx.arc(4.5, -79, 1.4, 0, Math.PI * 2); ctx.fill();
  if (talking) {
    ctx.fillStyle = '#3a2f28';
    ctx.beginPath(); ctx.ellipse(0, -68, 3.4, 2.4 + Math.sin(time * 9) * 1.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Draw Darma's spectacles on his face once he has them back. */
export function drawDarmaSpectacles(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#d8a84a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-4.5, -79, 4, 0, Math.PI * 2); ctx.arc(4.5, -79, 4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.5, -79); ctx.lineTo(0.5, -79); ctx.stroke();
  ctx.restore();
}

/** Mochi the cat: curled by the crate, or trotting after Nara once petted. */
export function drawMochi(ctx, x, y, time, following, walkPhase) {
  ctx.save();
  ctx.translate(x, y);
  const tail = Math.sin(time * 1.8) * 0.5;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 1, following ? 12 : 20, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8863a';
  if (!following) {
    // Curled up asleep: a round loaf with ears and a tail wrapped round.
    ctx.beginPath(); ctx.ellipse(0, -8, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -16, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -23); ctx.lineTo(10, -30); ctx.lineTo(14, -23); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(17, -24); ctx.lineTo(20, -30); ctx.lineTo(22, -22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c96a28'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, -4); ctx.quadraticCurveTo(-26, -12, -16, -16 + tail * 6); ctx.stroke();
  } else {
    // Sitting upright, tail swishing, watching Nara.
    const bob = Math.abs(Math.sin(walkPhase)) * 2;
    ctx.translate(0, -bob);
    ctx.beginPath(); ctx.ellipse(0, -10, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -26, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-7, -32); ctx.lineTo(-5, -40); ctx.lineTo(-1, -33); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1, -33); ctx.lineTo(5, -40); ctx.lineTo(7, -32); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c96a28'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(10, -2); ctx.quadraticCurveTo(20, -8, 14 + tail * 6, -20); ctx.stroke();
    ctx.fillStyle = '#2a2018';
    ctx.beginPath(); ctx.arc(-3, -27, 1.3, 0, Math.PI * 2); ctx.arc(3, -27, 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export { GROUND_Y };
