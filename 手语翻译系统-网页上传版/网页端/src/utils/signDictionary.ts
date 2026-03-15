// 手语词汇数据库
export interface SignWord {
  id: string;
  word: string;
  category: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  videoUrl?: string;
  imageUrl?: string;
  relatedWords?: string[];
  usage?: string;
}

// 完整的手语词典
export const signDictionary: SignWord[] = [
  // 问候类
  {
    id: 'hello',
    word: '你好',
    category: '问候',
    description: '右手举起，手掌向外，轻轻摆动',
    difficulty: 'easy',
    usage: '见面时的基本问候语',
    relatedWords: ['早上好', '晚上好'],
  },
  {
    id: 'goodbye',
    word: '再见',
    category: '问候',
    description: '右手举起，手掌向外，左右摆动',
    difficulty: 'easy',
    usage: '告别时使用',
    relatedWords: ['拜拜', '回见'],
  },
  {
    id: 'good-morning',
    word: '早上好',
    category: '问候',
    description: '先做"早上"手势，再做"好"的手势',
    difficulty: 'medium',
    usage: '早晨见面时的问候',
  },
  {
    id: 'good-night',
    word: '晚安',
    category: '问候',
    description: '双手合十放在脸颊旁，表示睡觉',
    difficulty: 'easy',
    usage: '晚上告别时使用',
  },

  // 礼貌用语
  {
    id: 'thanks',
    word: '谢谢',
    category: '礼貌用语',
    description: '右手放在胸前，向前推出',
    difficulty: 'easy',
    usage: '表达感谢',
    relatedWords: ['感谢', '多谢'],
  },
  {
    id: 'sorry',
    word: '对不起',
    category: '礼貌用语',
    description: '右手握拳，在胸前画圈',
    difficulty: 'easy',
    usage: '表达歉意',
    relatedWords: ['抱歉', '不好意思'],
  },
  {
    id: 'please',
    word: '请',
    category: '礼貌用语',
    description: '右手手掌向上，向前伸出',
    difficulty: 'easy',
    usage: '请求或邀请时使用',
  },
  {
    id: 'excuse-me',
    word: '不好意思',
    category: '礼貌用语',
    description: '右手在胸前轻轻拍打',
    difficulty: 'easy',
    usage: '打扰别人或道歉时使用',
  },

  // 代词
  {
    id: 'i',
    word: '我',
    category: '代词',
    description: '食指指向自己',
    difficulty: 'easy',
    usage: '第一人称代词',
    relatedWords: ['我们', '我的'],
  },
  {
    id: 'you',
    word: '你',
    category: '代词',
    description: '食指指向对方',
    difficulty: 'easy',
    usage: '第二人称代词',
    relatedWords: ['你们', '你的'],
  },
  {
    id: 'he',
    word: '他',
    category: '代词',
    description: '食指指向第三方',
    difficulty: 'easy',
    usage: '第三人称代词',
    relatedWords: ['她', '它', '他们'],
  },
  {
    id: 'we',
    word: '我们',
    category: '代词',
    description: '食指在胸前画圈',
    difficulty: 'medium',
    usage: '第一人称复数',
  },

  // 常用动词
  {
    id: 'eat',
    word: '吃',
    category: '动词',
    description: '手指并拢，指尖向嘴巴移动',
    difficulty: 'easy',
    usage: '表示进食',
    relatedWords: ['喝', '吃饭'],
  },
  {
    id: 'drink',
    word: '喝',
    category: '动词',
    description: '手做握杯状，向嘴巴倾斜',
    difficulty: 'easy',
    usage: '表示饮用',
    relatedWords: ['喝水', '喝茶'],
  },
  {
    id: 'sleep',
    word: '睡觉',
    category: '动词',
    description: '双手合十放在脸颊旁',
    difficulty: 'easy',
    usage: '表示休息睡眠',
  },
  {
    id: 'work',
    word: '工作',
    category: '动词',
    description: '双手握拳，上下交替移动',
    difficulty: 'medium',
    usage: '表示劳动或工作',
  },
  {
    id: 'study',
    word: '学习',
    category: '动词',
    description: '右手在左手掌上做写字动作',
    difficulty: 'medium',
    usage: '表示学习或读书',
    relatedWords: ['读书', '上学'],
  },
  {
    id: 'go',
    word: '去',
    category: '动词',
    description: '食指向前指',
    difficulty: 'easy',
    usage: '表示前往',
    relatedWords: ['来', '走'],
  },
  {
    id: 'come',
    word: '来',
    category: '动词',
    description: '手掌向内招手',
    difficulty: 'easy',
    usage: '表示到来',
  },

  // 形容词
  {
    id: 'good',
    word: '好',
    category: '形容词',
    description: '竖起大拇指',
    difficulty: 'easy',
    usage: '表示好、赞同',
    relatedWords: ['很好', '不错'],
  },
  {
    id: 'bad',
    word: '不好',
    category: '形容词',
    description: '大拇指向下',
    difficulty: 'easy',
    usage: '表示不好、反对',
  },
  {
    id: 'happy',
    word: '高兴',
    category: '形容词',
    description: '双手在胸前向上挥动',
    difficulty: 'medium',
    usage: '表示开心、快乐',
    relatedWords: ['开心', '快乐'],
  },
  {
    id: 'sad',
    word: '难过',
    category: '形容词',
    description: '双手在脸前向下滑动',
    difficulty: 'medium',
    usage: '表示悲伤、难过',
    relatedWords: ['伤心', '悲伤'],
  },
  {
    id: 'beautiful',
    word: '漂亮',
    category: '形容词',
    description: '手在脸前画圈',
    difficulty: 'medium',
    usage: '表示美丽、好看',
    relatedWords: ['美丽', '好看'],
  },

  // 数字 (0-10)
  {
    id: 'zero',
    word: '零',
    category: '数字',
    description: '手指做圆圈状',
    difficulty: 'easy',
    usage: '数字0',
  },
  {
    id: 'one',
    word: '一',
    category: '数字',
    description: '伸出食指',
    difficulty: 'easy',
    usage: '数字1',
  },
  {
    id: 'two',
    word: '二',
    category: '数字',
    description: '伸出食指和中指',
    difficulty: 'easy',
    usage: '数字2',
  },
  {
    id: 'three',
    word: '三',
    category: '数字',
    description: '伸出食指、中指和无名指',
    difficulty: 'easy',
    usage: '数字3',
  },
  {
    id: 'four',
    word: '四',
    category: '数字',
    description: '伸出四根手指（除大拇指）',
    difficulty: 'easy',
    usage: '数字4',
  },
  {
    id: 'five',
    word: '五',
    category: '数字',
    description: '伸出全部五根手指',
    difficulty: 'easy',
    usage: '数字5',
  },
  {
    id: 'six',
    word: '六',
    category: '数字',
    description: '伸出大拇指和小指',
    difficulty: 'easy',
    usage: '数字6',
  },
  {
    id: 'seven',
    word: '七',
    category: '数字',
    description: '伸出大拇指、食指和中指',
    difficulty: 'easy',
    usage: '数字7',
  },
  {
    id: 'eight',
    word: '八',
    category: '数字',
    description: '伸出大拇指和食指',
    difficulty: 'easy',
    usage: '数字8',
  },
  {
    id: 'nine',
    word: '九',
    category: '数字',
    description: '食指弯曲成钩状',
    difficulty: 'easy',
    usage: '数字9',
  },
  {
    id: 'ten',
    word: '十',
    category: '数字',
    description: '握拳',
    difficulty: 'easy',
    usage: '数字10',
  },

  // 家庭成员
  {
    id: 'father',
    word: '爸爸',
    category: '家庭',
    description: '右手在额头前做敬礼状',
    difficulty: 'medium',
    usage: '称呼父亲',
    relatedWords: ['父亲'],
  },
  {
    id: 'mother',
    word: '妈妈',
    category: '家庭',
    description: '右手在胸前做抚摸状',
    difficulty: 'medium',
    usage: '称呼母亲',
    relatedWords: ['母亲'],
  },
  {
    id: 'brother',
    word: '哥哥',
    category: '家庭',
    description: '右手在头顶上方',
    difficulty: 'medium',
    usage: '称呼兄长',
    relatedWords: ['弟弟'],
  },
  {
    id: 'sister',
    word: '姐姐',
    category: '家庭',
    description: '右手在肩膀高度',
    difficulty: 'medium',
    usage: '称呼姐姐',
    relatedWords: ['妹妹'],
  },

  // 日常用品
  {
    id: 'water',
    word: '水',
    category: '日常',
    description: '三根手指指向嘴巴',
    difficulty: 'easy',
    usage: '表示水',
    relatedWords: ['喝水'],
  },
  {
    id: 'food',
    word: '饭',
    category: '日常',
    description: '手指并拢向嘴巴移动',
    difficulty: 'easy',
    usage: '表示食物、米饭',
    relatedWords: ['吃饭'],
  },
  {
    id: 'book',
    word: '书',
    category: '日常',
    description: '双手合拢再打开，像翻书',
    difficulty: 'medium',
    usage: '表示书籍',
    relatedWords: ['读书'],
  },
  {
    id: 'phone',
    word: '电话',
    category: '日常',
    description: '手做打电话状放在耳边',
    difficulty: 'easy',
    usage: '表示电话、手机',
    relatedWords: ['手机'],
  },

  // 疑问词
  {
    id: 'what',
    word: '什么',
    category: '疑问',
    description: '双手手掌向上，向两侧摊开',
    difficulty: 'medium',
    usage: '询问事物',
  },
  {
    id: 'who',
    word: '谁',
    category: '疑问',
    description: '食指指向前方，左右摆动',
    difficulty: 'medium',
    usage: '询问人物',
  },
  {
    id: 'where',
    word: '哪里',
    category: '疑问',
    description: '食指向前，左右摆动',
    difficulty: 'medium',
    usage: '询问地点',
  },
  {
    id: 'when',
    word: '什么时候',
    category: '疑问',
    description: '食指在手腕处画圈（表示时间）',
    difficulty: 'medium',
    usage: '询问时间',
  },
  {
    id: 'why',
    word: '为什么',
    category: '疑问',
    description: '食指在额头前画圈',
    difficulty: 'medium',
    usage: '询问原因',
  },
  {
    id: 'how',
    word: '怎么',
    category: '疑问',
    description: '双手手掌向上，向前推',
    difficulty: 'medium',
    usage: '询问方式',
  },

  // 常用词
  {
    id: 'yes',
    word: '是',
    category: '常用',
    description: '点头或竖起大拇指',
    difficulty: 'easy',
    usage: '表示肯定',
    relatedWords: ['对', '好的'],
  },
  {
    id: 'no',
    word: '不是',
    category: '常用',
    description: '摇头或手掌向外推',
    difficulty: 'easy',
    usage: '表示否定',
    relatedWords: ['不', '不对'],
  },
  {
    id: 'want',
    word: '要',
    category: '常用',
    description: '手掌向内抓取',
    difficulty: 'easy',
    usage: '表示需要、想要',
    relatedWords: ['想要', '需要'],
  },
  {
    id: 'dont-want',
    word: '不要',
    category: '常用',
    description: '手掌向外推',
    difficulty: 'easy',
    usage: '表示拒绝',
  },
  {
    id: 'can',
    word: '可以',
    category: '常用',
    description: '双手手掌向上，向前推',
    difficulty: 'medium',
    usage: '表示允许、能够',
    relatedWords: ['能', '会'],
  },
  {
    id: 'cannot',
    word: '不可以',
    category: '常用',
    description: '双手交叉在胸前',
    difficulty: 'medium',
    usage: '表示不允许、不能',
    relatedWords: ['不能', '不会'],
  },
  {
    id: 'understand',
    word: '明白',
    category: '常用',
    description: '食指点头部',
    difficulty: 'medium',
    usage: '表示理解',
    relatedWords: ['懂', '知道'],
  },
  {
    id: 'dont-understand',
    word: '不明白',
    category: '常用',
    description: '手在头部旁摇晃',
    difficulty: 'medium',
    usage: '表示不理解',
    relatedWords: ['不懂', '不知道'],
  },
];

// 按分类获取词汇
export function getWordsByCategory(category: string): SignWord[] {
  if (category === '全部') {
    return signDictionary;
  }
  return signDictionary.filter(word => word.category === category);
}

// 按难度获取词汇
export function getWordsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): SignWord[] {
  return signDictionary.filter(word => word.difficulty === difficulty);
}

// 搜索词汇
export function searchWords(query: string): SignWord[] {
  const lowerQuery = query.toLowerCase();
  return signDictionary.filter(
    word =>
      word.word.includes(query) ||
      word.description.toLowerCase().includes(lowerQuery) ||
      word.category.includes(query)
  );
}

// 获取所有分类
export function getAllCategories(): string[] {
  const categories = new Set(signDictionary.map(word => word.category));
  return ['全部', ...Array.from(categories)];
}

// 获取推荐学习词汇（按难度排序）
export function getRecommendedWords(count: number = 10): SignWord[] {
  return signDictionary
    .filter(word => word.difficulty === 'easy')
    .slice(0, count);
}

// 获取相关词汇
export function getRelatedWords(wordId: string): SignWord[] {
  const word = signDictionary.find(w => w.id === wordId);
  if (!word || !word.relatedWords) return [];

  return signDictionary.filter(w => word.relatedWords?.includes(w.word));
}
