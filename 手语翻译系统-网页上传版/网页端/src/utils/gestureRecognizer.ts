// 前端本地手势识别引擎 —— 零网络延迟
// 基于 MediaPipe 21 个关键点，纯前端推理

export interface RecognitionResult {
  text: string;
  confidence: number;
}

// ── 关键点索引 ───────────────────────────────────────────────────
const WRIST = 0;
const THUMB_MCP=2, THUMB_IP=3, THUMB_TIP=4;
const INDEX_MCP=5,  INDEX_PIP=6,  INDEX_DIP=7,  INDEX_TIP=8;
const MIDDLE_MCP=9, MIDDLE_PIP=10,MIDDLE_DIP=11,MIDDLE_TIP=12;
const RING_MCP=13,  RING_PIP=14,  RING_DIP=15,  RING_TIP=16;
const PINKY_MCP=17, PINKY_PIP=18, PINKY_DIP=19, PINKY_TIP=20;

type Pt = { x: number; y: number; z: number };

// ── 向量工具 ─────────────────────────────────────────────────────
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x-b.x, y: a.y-b.y, z: a.z-b.z });
const dot = (a: Pt, b: Pt) => a.x*b.x + a.y*b.y + a.z*b.z;
const len = (a: Pt) => Math.sqrt(dot(a, a));
const dist2 = (a: Pt, b: Pt) => Math.hypot(a.x-b.x, a.y-b.y);
const dist3 = (a: Pt, b: Pt) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z);

// 两向量夹角（度）
function angleDeg(a: Pt, b: Pt, c: Pt): number {
  const v1 = sub(a, b);
  const v2 = sub(c, b);
  const cosA = dot(v1, v2) / (len(v1) * len(v2) + 1e-8);
  return Math.acos(Math.max(-1, Math.min(1, cosA))) * (180 / Math.PI);
}

// ── 归一化：手腕为原点，手腕→中指MCP为单位长度 ──────────────────
function normalize(lm: Pt[]): Pt[] {
  const w = lm[WRIST];
  const scale = dist3(lm[MIDDLE_MCP], w) || 1;
  return lm.map(p => ({
    x: (p.x - w.x) / scale,
    y: (p.y - w.y) / scale,
    z: (p.z - w.z) / scale,
  }));
}

// ── 手指伸展判断（双重条件：距离 + 关节角度） ────────────────────
// 角度法：MCP-PIP-TIP 角度 > 150° 认为伸展（弯曲时角度小）
// 距离法：指尖到手腕距离 > MCP到手腕距离 * 1.5
function isExtended(lm: Pt[], tip: number, _dip: number, pip: number, mcp: number): boolean {
  const tipDist = dist3(lm[tip], lm[WRIST]);
  const mcpDist = dist3(lm[mcp], lm[WRIST]);
  const angle = angleDeg(lm[tip], lm[pip], lm[mcp]); // tip-pip-mcp 角度
  // 距离法 OR 角度法，任一满足即认为伸展
  return tipDist > mcpDist * 1.5 || angle > 155;
}

function isThumbExtended(lm: Pt[]): boolean {
  // 大拇指：指尖到食指MCP距离 > 0.28（归一化）
  // 同时检查 CMC-MCP-IP 角度
  const distOk = dist3(lm[THUMB_TIP], lm[INDEX_MCP]) > 0.28;
  const angle = angleDeg(lm[THUMB_TIP], lm[THUMB_IP], lm[THUMB_MCP]);
  return distOk || angle > 150;
}

function isThumbUp(lm: Pt[]): boolean {
  // 大拇指朝上：指尖 y < IP 关节 y（屏幕坐标 y 向下）
  return lm[THUMB_TIP].y < lm[THUMB_IP].y - 0.05;
}

// 手掌法向量 z 分量（正=朝摄像头，负=背对）
function palmNormalZ(lm: Pt[]): number {
  const v1 = sub(lm[INDEX_MCP], lm[WRIST]);
  const v2 = sub(lm[PINKY_MCP], lm[WRIST]);
  return v1.x * v2.y - v1.y * v2.x;
}

// ── 静态手势识别 ─────────────────────────────────────────────────
export function recognizeStatic(raw: Pt[]): RecognitionResult {
  if (raw.length !== 21) return { text: '', confidence: 0 };

  const lm = normalize(raw);

  const T = isThumbExtended(lm);
  const I = isExtended(lm, INDEX_TIP,  INDEX_DIP,  INDEX_PIP,  INDEX_MCP);
  const M = isExtended(lm, MIDDLE_TIP, MIDDLE_DIP, MIDDLE_PIP, MIDDLE_MCP);
  const R = isExtended(lm, RING_TIP,   RING_DIP,   RING_PIP,   RING_MCP);
  const P = isExtended(lm, PINKY_TIP,  PINKY_DIP,  PINKY_PIP,  PINKY_MCP);
  const count = [T, I, M, R, P].filter(Boolean).length;

  const thumbTip  = lm[THUMB_TIP];
  const indexTip  = lm[INDEX_TIP];
  const middleTip = lm[MIDDLE_TIP];

  // 1. OK：拇指+食指相触，其余三指展开
  const tiDist = dist3(thumbTip, indexTip);
  if (tiDist < 0.30 && M && R && P) return { text: 'OK', confidence: 0.92 };

  // 2. ILY爱：拇指+食指+小指展开，中指+无名指弯曲
  if (T && I && !M && !R && P) return { text: '爱', confidence: 0.90 };

  // 3. 电话：拇指+小指展开，其余弯曲
  if (T && !I && !M && !R && P) return { text: '电话', confidence: 0.87 };

  // 4. 握拳
  if (count === 0) return { text: '加油', confidence: 0.90 };

  // 5. 只有拇指
  if (count === 1 && T) {
    return isThumbUp(lm)
      ? { text: '好', confidence: 0.95 }
      : { text: '不好', confidence: 0.92 };
  }

  // 6. 只有食指
  if (count === 1 && I) {
    // z 轴：MediaPipe 中 z 越大越靠近摄像头（相对手腕）
    // 食指指向自己时，指尖 z 比手腕 z 大
    return indexTip.z > 0.20
      ? { text: '我', confidence: 0.85 }
      : { text: '一', confidence: 0.90 };
  }

  // 7. 只有中指
  if (count === 1 && M) return { text: '中', confidence: 0.80 };

  // 8. 只有小指
  if (count === 1 && P) return { text: '小', confidence: 0.83 };

  // 9. 食指+中指（V字 or 二）
  if (count === 2 && I && M) {
    const spread = dist2(indexTip, middleTip);
    return spread > 0.18
      ? { text: '和平', confidence: 0.93 }
      : { text: '二', confidence: 0.93 };
  }

  // 10. 拇指+食指（L形）→ 你
  if (count === 2 && T && I && !M && !R && !P) return { text: '你', confidence: 0.83 };

  // 11. 三指
  if (count === 3) {
    if (T && I && M && !R && !P) return { text: '三', confidence: 0.90 };
    if (!T && I && M && R && !P) return { text: '三', confidence: 0.88 };
    if (T && I && !M && !R && P) return { text: '六', confidence: 0.87 };
  }

  // 12. 四指（不含拇指）→ 四
  if (count === 4 && !T && I && M && R && P) return { text: '四', confidence: 0.90 };

  // 13. 四指（含拇指，不含小指）→ 谢谢
  if (count === 4 && T && I && M && R && !P) return { text: '谢谢', confidence: 0.80 };

  // 14. 五指全展
  if (count === 5) {
    const nz = palmNormalZ(lm);
    return nz > 0
      ? { text: '五', confidence: 0.92 }
      : { text: '再见', confidence: 0.83 };
  }

  // 15. OK手势（拇指+食指圈，其他三指展开）- 增强版
  const tmDist = dist3(thumbTip, middleTip);
  if (tmDist < 0.28 && !I && M && R && P) return { text: 'OK', confidence: 0.90 };

  // 16. 拇指+食指+中指（三）
  if (count === 3 && T && I && M && !R && !P) return { text: '三', confidence: 0.88 };

  // 17. 七（拇指+食指+中指，手掌朝外）
  if (count === 3 && T && I && M) {
    const nz = palmNormalZ(lm);
    return nz < 0 ? { text: '七', confidence: 0.85 } : { text: '三', confidence: 0.85 };
  }

  // 18. 八（拇指+食指分开）
  if (count === 2 && T && I && !M && !R && !P) {
    const tiDist2 = dist3(thumbTip, indexTip);
    return tiDist2 > 0.35 ? { text: '八', confidence: 0.87 } : { text: '你', confidence: 0.83 };
  }

  return { text: '', confidence: 0 };
}

// ── 动态手势识别 ─────────────────────────────────────────────────
export class DynamicRecognizer {
  private buffer: Pt[][] = [];
  private readonly maxLen = 30;

  push(lm: Pt[]) {
    this.buffer.push(lm);
    if (this.buffer.length > this.maxLen) this.buffer.shift();
  }

  clear() { this.buffer = []; }

  recognize(): RecognitionResult {
    if (this.buffer.length < 12) return { text: '', confidence: 0 };

    const wrists = this.buffer.map(f => f[WRIST]);
    const n = wrists.length;

    // 净位移
    const dx = wrists[n-1].x - wrists[0].x;
    const dy = wrists[n-1].y - wrists[0].y;
    const adx = Math.abs(dx), ady = Math.abs(dy);

    // 总路程
    let total = 0;
    for (let i = 1; i < n; i++) total += dist2(wrists[i], wrists[i-1]);

    // 平滑速度序列后再计振荡（减少噪声误计）
    const vx: number[] = [];
    for (let i = 1; i < n; i++) vx.push(wrists[i].x - wrists[i-1].x);
    // 3点移动平均
    const smoothVx = vx.map((v, i) =>
      i === 0 ? v : i === vx.length-1 ? v : (vx[i-1] + v + vx[i+1]) / 3
    );
    let osc = 0;
    for (let i = 1; i < smoothVx.length; i++) {
      if (smoothVx[i-1] * smoothVx[i] < -0.0001) osc++;
    }

    // 水平摆动
    if (adx > 0.10 && adx > ady * 1.2) {
      if (osc >= 4) return { text: '你好', confidence: 0.88 };
      if (osc >= 1) return { text: '再见', confidence: 0.83 };
    }

    // 向上运动
    if (ady > 0.10 && dy < 0 && ady > adx * 1.2) {
      return { text: '早上好', confidence: 0.82 };
    }

    // 向下运动
    if (ady > 0.10 && dy > 0 && ady > adx * 1.2) {
      return { text: '晚上好', confidence: 0.82 };
    }

    // 原地抖动 → 谢谢
    if (total > 0.20 && adx < 0.07 && ady < 0.07) {
      return { text: '谢谢', confidence: 0.80 };
    }

    // 向右快速移动 → 去
    if (adx > 0.15 && dx > 0 && adx > ady * 1.5 && osc < 2) {
      return { text: '去', confidence: 0.78 };
    }

    // 向左快速移动 → 来
    if (adx > 0.15 && dx < 0 && adx > ady * 1.5 && osc < 2) {
      return { text: '来', confidence: 0.78 };
    }

    // 圆周运动 → 对不起
    if (total > 0.25 && osc >= 3 && adx < 0.12 && ady < 0.12) {
      return { text: '对不起', confidence: 0.75 };
    }

    return { text: '', confidence: 0 };
  }
}
