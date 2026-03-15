// 手语动画数据类型
export interface SignAnimation {
  id: string;
  word: string;
  category: string;
  keyframes: KeyFrame[];
  duration: number;  // 毫秒
  description?: string;
}

export interface KeyFrame {
  time: number;  // 相对时间 (0-1)
  landmarks: number[][];  // 21个关键点
  handedness: 'Left' | 'Right' | 'Both';
}

// 基础手部姿态（标准手掌张开）
function getBaseHandPose(): number[][] {
  return [
    [0.5, 0.85, 0],    // 0: 手腕
    [0.42, 0.75, 0],   // 1: 大拇指根部
    [0.36, 0.68, 0],   // 2: 大拇指中间
    [0.30, 0.62, 0],   // 3: 大拇指关节
    [0.25, 0.57, 0],   // 4: 大拇指尖
    [0.45, 0.65, 0],   // 5: 食指根部
    [0.44, 0.52, 0],   // 6: 食指中间
    [0.43, 0.40, 0],   // 7: 食指关节
    [0.42, 0.30, 0],   // 8: 食指尖
    [0.52, 0.63, 0],   // 9: 中指根部
    [0.52, 0.49, 0],   // 10: 中指中间
    [0.52, 0.37, 0],   // 11: 中指关节
    [0.52, 0.27, 0],   // 12: 中指尖
    [0.59, 0.64, 0],   // 13: 无名指根部
    [0.59, 0.51, 0],   // 14: 无名指中间
    [0.59, 0.40, 0],   // 15: 无名指关节
    [0.59, 0.30, 0],   // 16: 无名指尖
    [0.66, 0.67, 0],   // 17: 小指根部
    [0.67, 0.56, 0],   // 18: 小指中间
    [0.68, 0.47, 0],   // 19: 小指关节
    [0.69, 0.39, 0],   // 20: 小指尖
  ];
}

// 握拳姿态
function getFistPose(): number[][] {
  return [
    [0.5, 0.85, 0],
    [0.42, 0.75, 0],
    [0.38, 0.70, 0],
    [0.35, 0.67, 0],
    [0.33, 0.65, 0],
    [0.45, 0.65, 0],
    [0.46, 0.72, 0],
    [0.47, 0.78, 0],
    [0.47, 0.82, 0],
    [0.52, 0.63, 0],
    [0.53, 0.70, 0],
    [0.53, 0.76, 0],
    [0.53, 0.80, 0],
    [0.59, 0.64, 0],
    [0.59, 0.71, 0],
    [0.59, 0.77, 0],
    [0.59, 0.81, 0],
    [0.66, 0.67, 0],
    [0.65, 0.73, 0],
    [0.64, 0.78, 0],
    [0.63, 0.82, 0],
  ];
}

// 只伸出食指
function getPointPose(dx = 0, dy = 0): number[][] {
  const fist = getFistPose();
  const result = fist.map(p => [...p]);
  // 伸直食指
  result[5] = [0.45 + dx, 0.65 + dy, 0];
  result[6] = [0.44 + dx, 0.52 + dy, 0];
  result[7] = [0.43 + dx, 0.40 + dy, 0];
  result[8] = [0.42 + dx, 0.30 + dy, 0];
  return result;
}

// 大拇指朝上
function getThumbUpPose(): number[][] {
  const fist = getFistPose();
  const result = fist.map(p => [...p]);
  result[1] = [0.42, 0.72, 0];
  result[2] = [0.40, 0.63, 0];
  result[3] = [0.38, 0.55, 0];
  result[4] = [0.36, 0.47, 0];
  return result;
}

// 大拇指朝下
function getThumbDownPose(): number[][] {
  const fist = getFistPose();
  const result = fist.map(p => [...p]);
  result[1] = [0.42, 0.78, 0];
  result[2] = [0.40, 0.87, 0];
  result[3] = [0.38, 0.95, 0];
  result[4] = [0.36, 1.03, 0];
  return result;
}

// 伸出食指和中指（V/二）
function getVPose(): number[][] {
  const fist = getFistPose();
  const result = fist.map(p => [...p]);
  result[5] = [0.45, 0.65, 0];
  result[6] = [0.44, 0.52, 0];
  result[7] = [0.43, 0.40, 0];
  result[8] = [0.42, 0.30, 0];
  result[9] = [0.52, 0.63, 0];
  result[10] = [0.52, 0.49, 0];
  result[11] = [0.52, 0.37, 0];
  result[12] = [0.52, 0.27, 0];
  return result;
}

// 伸出三根手指
function getThreePose(): number[][] {
  const v = getVPose();
  const result = v.map(p => [...p]);
  result[13] = [0.59, 0.64, 0];
  result[14] = [0.59, 0.51, 0];
  result[15] = [0.59, 0.40, 0];
  result[16] = [0.59, 0.30, 0];
  return result;
}

// 伸出四根手指
function getFourPose(): number[][] {
  const three = getThreePose();
  const result = three.map(p => [...p]);
  result[17] = [0.66, 0.67, 0];
  result[18] = [0.67, 0.56, 0];
  result[19] = [0.68, 0.47, 0];
  result[20] = [0.69, 0.39, 0];
  return result;
}

// 大拇指+小指（六）
function getSixPose(): number[][] {
  const fist = getFistPose();
  const result = fist.map(p => [...p]);
  result[1] = [0.42, 0.72, 0];
  result[2] = [0.40, 0.63, 0];
  result[3] = [0.38, 0.55, 0];
  result[4] = [0.36, 0.47, 0];
  result[17] = [0.66, 0.67, 0];
  result[18] = [0.67, 0.56, 0];
  result[19] = [0.68, 0.47, 0];
  result[20] = [0.69, 0.39, 0];
  return result;
}

// 食指弯曲（九）
function getNinePose(): number[][] {
  const fist = getFistPose();
  const result = fist.map(p => [...p]);
  result[5] = [0.45, 0.65, 0];
  result[6] = [0.44, 0.58, 0];
  result[7] = [0.46, 0.65, 0];
  result[8] = [0.47, 0.70, 0];
  return result;
}

// 手掌向上平放
function getPalmUpPose(dx = 0, dy = 0): number[][] {
  return getBaseHandPose().map((p, i) => {
    if (i >= 5) return [p[0] + dx, p[1] + 0.1 + dy, p[2]];
    return [p[0] + dx, p[1] + dy, p[2]];
  });
}

// 手掌向外推
function getPushPose(progress: number): number[][] {
  return getBaseHandPose().map(p => [p[0] + progress * 0.15, p[1], p[2] - progress * 0.1]);
}

// 挥手动作
function generateWaveGesture(progress: number): number[][] {
  const base = getBaseHandPose();
  const angle = Math.sin(progress * Math.PI * 4) * 0.08;
  return base.map((p, i) => {
    if (i >= 5) return [p[0] + angle, p[1] - 0.15, p[2]];
    return [p[0], p[1] - 0.05, p[2]];
  });
}

// 谢谢手势
function generateThanksGesture(progress: number): number[][] {
  return getBaseHandPose().map(p => [
    p[0] + progress * 0.12,
    p[1] - 0.05,
    p[2] - progress * 0.08,
  ]);
}

// 再见手势
function generateGoodbyeGesture(progress: number): number[][] {
  const base = getBaseHandPose();
  const wave = Math.sin(progress * Math.PI * 6) * 0.07;
  return base.map((p, i) => {
    if (i >= 5) return [p[0] + wave, p[1] + 0.05, p[2]];
    return [p[0], p[1], p[2]];
  });
}

// 在胸前画圈
function generateCirclePose(progress: number): number[][] {
  const angle = progress * Math.PI * 2;
  const r = 0.06;
  const dx = Math.cos(angle) * r;
  const dy = Math.sin(angle) * r;
  return getFistPose().map(p => [p[0] + dx, p[1] + dy - 0.1, p[2]]);
}

// 向嘴巴移动
function generateToMouthPose(progress: number): number[][] {
  return getBaseHandPose().map((p, i) => {
    if (i >= 5) return [p[0], p[1] - progress * 0.25, p[2]];
    return [p[0], p[1] - progress * 0.1, p[2]];
  });
}

// 双手合拢再打开
function generateBookPose(progress: number): number[][] {
  const open = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
  return getBaseHandPose().map(p => [p[0] - open * 0.1, p[1], p[2]]);
}

// 手在脸前画圈（漂亮）
function generateFacePose(progress: number): number[][] {
  const angle = progress * Math.PI * 2;
  const r = 0.08;
  const dx = Math.cos(angle) * r;
  const dy = Math.sin(angle) * r * 0.5;
  return getBaseHandPose().map(p => [p[0] + dx, p[1] - 0.2 + dy, p[2]]);
}

// 向前指
function generatePointForwardPose(progress: number): number[][] {
  return getPointPose(progress * 0.1, 0);
}

// 招手（来）
function generateBeckPose(progress: number): number[][] {
  const curl = Math.sin(progress * Math.PI * 2) * 0.1;
  return getBaseHandPose().map((p, i) => {
    if (i >= 5) return [p[0], p[1] + curl, p[2]];
    return p;
  });
}

// 上下移动（工作）
function generateWorkPose(progress: number): number[][] {
  const dy = Math.sin(progress * Math.PI * 4) * 0.08;
  return getFistPose().map(p => [p[0], p[1] + dy, p[2]]);
}

// 写字动作（学习）
function generateWritePose(progress: number): number[][] {
  const dx = Math.sin(progress * Math.PI * 6) * 0.05;
  const dy = progress * 0.1;
  return getPointPose(dx, dy);
}

// 手掌摊开（什么）
function generateWhatPose(progress: number): number[][] {
  const spread = Math.sin(progress * Math.PI) * 0.1;
  return getPalmUpPose(spread, 0);
}

// 食指左右摆（谁/哪里）
function generateScanPose(progress: number): number[][] {
  const dx = Math.sin(progress * Math.PI * 4) * 0.1;
  return getPointPose(dx, 0);
}

// 食指在手腕画圈（时间）
function generateTimePose(progress: number): number[][] {
  const angle = progress * Math.PI * 2;
  const dx = Math.cos(angle) * 0.05;
  const dy = Math.sin(angle) * 0.03;
  return getPointPose(dx, dy);
}

// 食指在额头画圈（为什么）
function generateWhyPose(progress: number): number[][] {
  const angle = progress * Math.PI * 2;
  const dx = Math.cos(angle) * 0.04;
  const dy = Math.sin(angle) * 0.04 - 0.25;
  return getPointPose(dx, dy);
}

// 手掌向内抓（要）
function generateGrabPose(progress: number): number[][] {
  const curl = progress * 0.5;
  const base = getBaseHandPose();
  return base.map((p, i) => {
    if (i >= 5) return [p[0], p[1] + curl * 0.15, p[2]];
    return p;
  });
}

// 双手交叉（不可以）
function generateCrossPose(progress: number): number[][] {
  const dx = Math.sin(progress * Math.PI) * 0.05;
  return getFistPose().map(p => [p[0] - dx, p[1], p[2]]);
}

// 食指点头部（明白）
function generateUnderstandPose(progress: number): number[][] {
  const dy = Math.sin(progress * Math.PI * 2) * 0.03;
  return getPointPose(0, -0.2 + dy);
}

// 手在头旁摇晃（不明白）
function generateConfusedPose(progress: number): number[][] {
  const dx = Math.sin(progress * Math.PI * 4) * 0.06;
  return getPointPose(dx, -0.15);
}

// 双手向上挥（高兴）
function generateHappyPose(progress: number): number[][] {
  const dy = Math.sin(progress * Math.PI * 2) * 0.08;
  return getBaseHandPose().map(p => [p[0], p[1] - 0.1 + dy, p[2]]);
}

// 双手向下滑（难过）
function generateSadPose(progress: number): number[][] {
  return getBaseHandPose().map(p => [p[0], p[1] + progress * 0.1, p[2]]);
}

// 敬礼（爸爸）
function generateSalutePose(progress: number): number[][] {
  const dy = Math.sin(progress * Math.PI) * 0.03;
  return getPointPose(0, -0.2 + dy);
}

// 抚摸（妈妈）
function generateCaressPose(progress: number): number[][] {
  const dx = Math.sin(progress * Math.PI * 2) * 0.05;
  return getPalmUpPose(dx, -0.05);
}

// 手在肩膀高度（姐姐/哥哥）
function generateShoulderPose(progress: number, high = false): number[][] {
  const dy = high ? -0.15 : -0.05;
  const wave = Math.sin(progress * Math.PI * 2) * 0.03;
  return getBaseHandPose().map(p => [p[0], p[1] + dy + wave, p[2]]);
}

// 打电话（电话）
function generatePhonePose(progress: number): number[][] {
  const base = getFistPose();
  const result = base.map(p => [...p]);
  // 大拇指和小指伸出
  result[1] = [0.42, 0.72, 0];
  result[2] = [0.40, 0.63, 0];
  result[3] = [0.38, 0.55, 0];
  result[4] = [0.36, 0.47, 0];
  result[17] = [0.66, 0.67, 0];
  result[18] = [0.67, 0.56, 0];
  result[19] = [0.68, 0.47, 0];
  result[20] = [0.69, 0.39, 0];
  const dy = Math.sin(progress * Math.PI) * 0.02;
  return result.map(p => [p[0], p[1] - 0.1 + dy, p[2]]);
}

// 三根手指指向嘴（水）
function generateWaterPose(progress: number): number[][] {
  const three = getThreePose();
  return three.map((p, i) => {
    if (i >= 5 && i <= 12) return [p[0], p[1] - progress * 0.15, p[2]];
    return p;
  });
}

// 辅助：生成简单的静态姿态动画（2帧）
function makeStaticAnim(id: string, word: string, category: string, duration: number,
  description: string, poseA: number[][], poseB: number[][]): SignAnimation {
  return {
    id, word, category, duration, description,
    keyframes: [
      { time: 0, handedness: 'Right', landmarks: poseA },
      { time: 0.5, handedness: 'Right', landmarks: poseB },
      { time: 1, handedness: 'Right', landmarks: poseA },
    ],
  };
}

// 辅助：生成动态动画（用函数生成关键帧）
function makeAnimFromFn(id: string, word: string, category: string, duration: number,
  description: string, fn: (t: number) => number[][], frames = 5): SignAnimation {
  const keyframes: KeyFrame[] = [];
  for (let i = 0; i < frames; i++) {
    const t = i / (frames - 1);
    keyframes.push({ time: t, handedness: 'Right', landmarks: fn(t) });
  }
  return { id, word, category, duration, description, keyframes };
}

// 手语动画数据库
export const signAnimations: SignAnimation[] = [
  // 问候
  makeAnimFromFn('hello', '你好', '问候', 2000, '挥手打招呼', generateWaveGesture),
  makeAnimFromFn('goodbye', '再见', '问候', 2000, '挥手告别', generateGoodbyeGesture),
  makeAnimFromFn('good-morning', '早上好', '问候', 2000, '挥手问好', generateWaveGesture),
  makeStaticAnim('good-night', '晚安', '问候', 1500, '双手合十', getFistPose(), getPalmUpPose()),

  // 礼貌用语
  makeAnimFromFn('thanks', '谢谢', '礼貌用语', 1500, '手放胸前向前推', generateThanksGesture),
  makeAnimFromFn('sorry', '对不起', '礼貌用语', 2000, '握拳在胸前画圈', generateCirclePose),
  makeStaticAnim('please', '请', '礼貌用语', 1200, '手掌向上向前伸', getPalmUpPose(), getPushPose(1)),
  makeAnimFromFn('excuse-me', '不好意思', '礼貌用语', 1500, '手在胸前轻拍', generateThanksGesture),

  // 代词
  makeAnimFromFn('i', '我', '代词', 1000, '食指指向自己', () => getPointPose(-0.08, 0.05)),
  makeAnimFromFn('you', '你', '代词', 1000, '食指指向对方', generatePointForwardPose),
  makeAnimFromFn('he', '他', '代词', 1000, '食指指向第三方', () => getPointPose(0.1, 0)),
  makeAnimFromFn('we', '我们', '代词', 1500, '食指在胸前画圈', generateCirclePose),

  // 动词
  makeAnimFromFn('eat', '吃', '动词', 1500, '手指向嘴巴移动', generateToMouthPose),
  makeAnimFromFn('drink', '喝', '动词', 1500, '手做握杯状向嘴倾斜', generateToMouthPose),
  makeStaticAnim('sleep', '睡觉', '动词', 1500, '双手合十放脸颊旁', getPalmUpPose(), getFistPose()),
  makeAnimFromFn('work', '工作', '动词', 2000, '双手握拳上下交替', generateWorkPose),
  makeAnimFromFn('study', '学习', '动词', 2000, '右手在左手掌写字', generateWritePose),
  makeAnimFromFn('go', '去', '动词', 1000, '食指向前指', generatePointForwardPose),
  makeAnimFromFn('come', '来', '动词', 1500, '手掌向内招手', generateBeckPose),

  // 形容词
  makeStaticAnim('good', '好', '形容词', 1000, '竖起大拇指', getThumbUpPose(), getThumbUpPose()),
  makeStaticAnim('bad', '不好', '形容词', 1000, '大拇指向下', getThumbDownPose(), getThumbDownPose()),
  makeAnimFromFn('happy', '高兴', '形容词', 1500, '双手在胸前向上挥动', generateHappyPose),
  makeAnimFromFn('sad', '难过', '形容词', 1500, '双手在脸前向下滑动', generateSadPose),
  makeAnimFromFn('beautiful', '漂亮', '形容词', 2000, '手在脸前画圈', generateFacePose),

  // 数字
  makeStaticAnim('zero', '零', '数字', 800, '手指做圆圈状', getPalmUpPose(), getPalmUpPose()),
  makeStaticAnim('one', '一', '数字', 800, '伸出食指', getPointPose(), getPointPose()),
  makeStaticAnim('two', '二', '数字', 800, '伸出食指和中指', getVPose(), getVPose()),
  makeStaticAnim('three', '三', '数字', 800, '伸出三根手指', getThreePose(), getThreePose()),
  makeStaticAnim('four', '四', '数字', 800, '伸出四根手指', getFourPose(), getFourPose()),
  makeStaticAnim('five', '五', '数字', 800, '伸出全部五根手指', getBaseHandPose(), getBaseHandPose()),
  makeStaticAnim('six', '六', '数字', 800, '伸出大拇指和小指', getSixPose(), getSixPose()),
  makeStaticAnim('seven', '七', '数字', 800, '伸出大拇指食指中指', getThreePose(), getThreePose()),
  makeStaticAnim('eight', '八', '数字', 800, '伸出大拇指和食指', getVPose(), getVPose()),
  makeStaticAnim('nine', '九', '数字', 800, '食指弯曲成钩状', getNinePose(), getNinePose()),
  makeStaticAnim('ten', '十', '数字', 800, '握拳', getFistPose(), getFistPose()),

  // 家庭
  makeAnimFromFn('father', '爸爸', '家庭', 1500, '右手在额头前敬礼', generateSalutePose),
  makeAnimFromFn('mother', '妈妈', '家庭', 1500, '右手在胸前抚摸', generateCaressPose),
  makeAnimFromFn('brother', '哥哥', '家庭', 1500, '右手在头顶上方', (t) => generateShoulderPose(t, true)),
  makeAnimFromFn('sister', '姐姐', '家庭', 1500, '右手在肩膀高度', (t) => generateShoulderPose(t, false)),

  // 日常
  makeAnimFromFn('water', '水', '日常', 1200, '三根手指指向嘴巴', generateWaterPose),
  makeAnimFromFn('food', '饭', '日常', 1200, '手指并拢向嘴移动', generateToMouthPose),
  makeAnimFromFn('book', '书', '日常', 1500, '双手合拢再打开', generateBookPose),
  makeAnimFromFn('phone', '电话', '日常', 1500, '手做打电话状', generatePhonePose),

  // 疑问
  makeAnimFromFn('what', '什么', '疑问', 1500, '双手手掌向上摊开', generateWhatPose),
  makeAnimFromFn('who', '谁', '疑问', 1500, '食指指向前方左右摆动', generateScanPose),
  makeAnimFromFn('where', '哪里', '疑问', 1500, '食指向前左右摆动', generateScanPose),
  makeAnimFromFn('when', '什么时候', '疑问', 1500, '食指在手腕处画圈', generateTimePose),
  makeAnimFromFn('why', '为什么', '疑问', 1500, '食指在额头前画圈', generateWhyPose),
  makeAnimFromFn('how', '怎么', '疑问', 1500, '双手手掌向上向前推', generateWhatPose),

  // 常用
  makeStaticAnim('yes', '是', '常用', 800, '竖起大拇指', getThumbUpPose(), getThumbUpPose()),
  makeStaticAnim('no', '不是', '常用', 800, '手掌向外推', getPushPose(0), getPushPose(1)),
  makeAnimFromFn('want', '要', '常用', 1200, '手掌向内抓取', generateGrabPose),
  makeStaticAnim('dont-want', '不要', '常用', 1000, '手掌向外推', getPushPose(0), getPushPose(1)),
  makeStaticAnim('can', '可以', '常用', 1000, '双手手掌向上向前推', getPalmUpPose(), getPushPose(1)),
  makeAnimFromFn('cannot', '不可以', '常用', 1200, '双手交叉在胸前', generateCrossPose),
  makeAnimFromFn('understand', '明白', '常用', 1200, '食指点头部', generateUnderstandPose),
  makeAnimFromFn('dont-understand', '不明白', '常用', 1500, '手在头部旁摇晃', generateConfusedPose),

  // 新增常用词汇
  makeStaticAnim('ok', 'OK', '常用', 1000, '拇指和食指圈起', getPalmUpPose(), getBaseHandPose()),
  makeAnimFromFn('love', '爱', '常用', 1500, '双手交叉放胸前', () => {
    const base = getBaseHandPose();
    return base.map(p => [p[0] - 0.05, p[1] - 0.1, p[2]]);
  }),
  makeStaticAnim('help', '帮助', '常用', 1200, '一手托另一手', getPalmUpPose(), getBaseHandPose()),
  makeAnimFromFn('wait', '等', '常用', 1500, '手掌向下按', (t) => {
    const dy = Math.sin(t * Math.PI * 2) * 0.05;
    return getPalmUpPose(0, 0.1 + dy);
  }),
  makeStaticAnim('look', '看', '常用', 1000, '双指指向眼睛再向前', getVPose(), getPointPose()),
  makeAnimFromFn('listen', '听', '常用', 1000, '手指指向耳朵', () => getPointPose(-0.15, -0.15)),
  makeStaticAnim('speak', '说', '常用', 1200, '手指在嘴前开合', getPointPose(), getBaseHandPose()),

  // 时间相关
  makeAnimFromFn('today', '今天', '常用', 1000, '手指向下点', () => getPointPose(0, 0.1)),
  makeAnimFromFn('tomorrow', '明天', '常用', 1200, '手向前推', generatePointForwardPose),
  makeAnimFromFn('yesterday', '昨天', '常用', 1200, '手向后指', () => getPointPose(-0.1, 0)),

  // 情感表达
  makeStaticAnim('like', '喜欢', '形容词', 1200, '手放胸前', getPalmUpPose(), getBaseHandPose()),
  makeStaticAnim('dislike', '不喜欢', '形容词', 1200, '手掌向外推开', getBaseHandPose(), getPushPose(1)),
  makeAnimFromFn('tired', '累', '形容词', 1500, '双手下垂', generateSadPose),
  makeStaticAnim('hungry', '饿', '形容词', 1200, '手在肚子前', getPalmUpPose(0, 0.15), getPalmUpPose(0, 0.15)),

  // 地点
  makeAnimFromFn('home', '家', '日常', 1200, '手做屋顶状', () => {
    const base = getBaseHandPose();
    return base.map((p, i) => i < 5 ? [p[0] - 0.1, p[1] - 0.15, p[2]] : [p[0] + 0.1, p[1] - 0.15, p[2]]);
  }),
  makeStaticAnim('school', '学校', '日常', 1200, '双手做书本状', getBaseHandPose(), getBaseHandPose()),
  makeAnimFromFn('hospital', '医院', '日常', 1200, '手做十字状', () => getPointPose(0, -0.1)),
];

// 根据文字查找手语动画
export function findSignAnimation(word: string): SignAnimation | null {
  return signAnimations.find(anim => anim.word === word) || null;
}

// 插值函数
export function interpolateKeyframes(kf1: KeyFrame, kf2: KeyFrame, progress: number): number[][] {
  return kf1.landmarks.map((p1, i) => {
    const p2 = kf2.landmarks[i];
    return [
      p1[0] + (p2[0] - p1[0]) * progress,
      p1[1] + (p2[1] - p1[1]) * progress,
      p1[2] + (p2[2] - p1[2]) * progress,
    ];
  });
}

// 获取指定时间的手部姿态
export function getHandPoseAtTime(animation: SignAnimation, time: number): number[][] {
  const t = (time % animation.duration) / animation.duration;
  const kfs = animation.keyframes;

  let kf1 = kfs[0];
  let kf2 = kfs[1];
  for (let i = 0; i < kfs.length - 1; i++) {
    if (t >= kfs[i].time && t <= kfs[i + 1].time) {
      kf1 = kfs[i];
      kf2 = kfs[i + 1];
      break;
    }
  }

  const seg = (kf2.time - kf1.time) === 0 ? 0 : (t - kf1.time) / (kf2.time - kf1.time);
  return interpolateKeyframes(kf1, kf2, Math.max(0, Math.min(1, seg)));
}
