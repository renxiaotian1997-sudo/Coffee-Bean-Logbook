
import { FlavorNode, Language, WheelNode } from './types';

// Hierarchical Data for Selection Wheel

// --- ENGLISH DATA ---

export const ORIGIN_HIERARCHY_EN: WheelNode = {
  name: "World",
  children: [
    {
      name: "Africa",
      children: [
        { 
          name: "Ethiopia", 
          children: [
            { name: "Yirgacheffe" }, 
            { name: "Sidama" }, 
            { name: "Guji" }, 
            { name: "Harrar" },
            { name: "Limu" },
            { name: "Jimma" }
          ] 
        },
        { 
          name: "Kenya", 
          children: [
            { name: "Nyeri" }, 
            { name: "Kirinyaga" }, 
            { name: "Kiambu" },
            { name: "Murang'a" }
          ] 
        },
        { name: "Rwanda", children: [{ name: "Nyamasheke" }, { name: "Huye" }] },
        { name: "Burundi", children: [{ name: "Kayanza" }, { name: "Ngozi" }] }
      ]
    },
    {
      name: "Americas",
      children: [
        { 
          name: "Colombia", 
          children: [
            { name: "Huila" }, 
            { name: "Antioquia" }, 
            { name: "Nariño" }, 
            { name: "Cauca" }
          ] 
        },
        { name: "Brazil", children: [{ name: "Minas Gerais" }, { name: "Cerrado" }, { name: "Sul de Minas" }] },
        { 
          name: "Panama", 
          children: [
            { name: "Boquete" }, 
            { name: "Volcan" }, 
            { name: "Renacimiento" }
          ] 
        },
        { name: "Costa Rica", children: [{ name: "Tarrazú" }, { name: "West Valley" }] },
        { name: "Guatemala", children: [{ name: "Antigua" }, { name: "Huehuetenango" }] }
      ]
    },
    {
      name: "Asia/Pacific",
      children: [
        { name: "Indonesia", children: [{ name: "Sumatra" }, { name: "Java" }, { name: "Sulawesi" }] },
        { name: "Vietnam", children: [{ name: "Da Lat" }] },
        { name: "Yemen", children: [{ name: "Bani Matar" }] }
      ]
    },
    {
        name: "Custom",
        children: [{ name: "Other Origin" }]
    }
  ]
};

export const PROCESS_HIERARCHY_EN: WheelNode = {
  name: "Process",
  children: [
    { 
      name: "Washed", 
      children: [
        { name: "Fully Washed" }, 
        { name: "Double Washed" },
        { name: "White Honey" } 
      ] 
    },
    { 
      name: "Natural", 
      children: [
        { name: "Natural" }, 
        { name: "Dry Process" },
        { name: "Sun Dried" }
      ] 
    },
    { 
      name: "Honey", 
      children: [
        { name: "Yellow Honey" }, 
        { name: "Red Honey" }, 
        { name: "Black Honey" }
      ] 
    },
    { 
      name: "Experimental", 
      children: [
        { name: "Anaerobic" }, 
        { name: "Carbonic Maceration" }, 
        { name: "Lactic Fermentation" },
        { name: "Koji" },
        { name: "Thermal Shock" }
      ] 
    },
    { 
      name: "Traditional", 
      children: [
        { name: "Wet Hulling" }, 
        { name: "Monsoon" }
      ] 
    }
  ]
};

export const ROASTS_EN = [
  "Light", "Medium-Light", "Medium", "Medium-Dark", "Dark"
];

export const FLAVOR_WHEEL_EN: FlavorNode = {
  name: "Flavor",
  color: "#F5F5DC",
  children: [
    {
      name: "Fruity", color: "#E87E80", children: [
        { name: "Berry", children: [{ name: "Blackberry" }, { name: "Raspberry" }, { name: "Blueberry" }, { name: "Strawberry" }] },
        { name: "Dried Fruit", children: [{ name: "Raisin" }, { name: "Prune" }] },
        { name: "Other Fruit", children: [{ name: "Coconut" }, { name: "Cherry" }, { name: "Pomegranate" }, { name: "Pineapple" }, { name: "Grape" }, { name: "Apple" }, { name: "Peach" }, { name: "Pear" }] },
        { name: "Citrus", children: [{ name: "Grapefruit" }, { name: "Orange" }, { name: "Lemon" }, { name: "Lime" }] }
      ]
    },
    {
      name: "Floral", color: "#E08EBD", children: [
        { name: "Black Tea" },
        { name: "Floral", children: [{ name: "Chamomile" }, { name: "Rose" }, { name: "Jasmine" }] }
      ]
    },
    {
      name: "Sweet", color: "#F2A463", children: [
        { name: "Brown Sugar", children: [{ name: "Molasses" }, { name: "Maple Syrup" }, { name: "Caramel" }, { name: "Honey" }] },
        { name: "Vanilla" },
        { name: "Sweet Aromatics" }
      ]
    },
    {
      name: "Nutty/Cocoa", color: "#B39484", children: [
        { name: "Nutty", children: [{ name: "Peanuts" }, { name: "Hazelnut" }, { name: "Almond" }] },
        { name: "Cocoa", children: [{ name: "Chocolate" }, { name: "Dark Chocolate" }] }
      ]
    },
    {
      name: "Spices", color: "#CC7274", children: [
        { name: "Brown Spice", children: [{ name: "Nutmeg" }, { name: "Cinnamon" }, { name: "Clove" }] },
        { name: "Pepper" }
      ]
    },
    {
      name: "Roasted", color: "#91867D", children: [
        { name: "Tobacco" },
        { name: "Pipe Tobacco" },
        { name: "Burnt" },
        { name: "Cereal", children: [{ name: "Grain" }, { name: "Malt" }] }
      ]
    },
    {
        name: "Green/Veg", color: "#8DA873", children: [
            { name: "Olive Oil" },
            { name: "Green" },
            { name: "Peapod" },
            { name: "Herb-like" }
        ]
    }
  ]
};


// --- CHINESE DATA ---

export const ORIGIN_HIERARCHY_ZH: WheelNode = {
  name: "世界",
  children: [
    {
      name: "非洲",
      children: [
        { 
          name: "埃塞俄比亚", 
          children: [
            { name: "耶加雪菲" }, 
            { name: "西达摩" }, 
            { name: "古吉" }, 
            { name: "哈拉尔" },
            { name: "莉姆" },
            { name: "吉马" }
          ] 
        },
        { 
          name: "肯尼亚", 
          children: [
            { name: "涅里" }, 
            { name: "基里尼亚加" }, 
            { name: "基安布" },
            { name: "穆兰加" }
          ] 
        },
        { name: "卢旺达", children: [{ name: "尼亚马谢克" }, { name: "胡耶" }] },
        { name: "布隆迪", children: [{ name: "卡扬扎" }, { name: "恩戈齐" }] }
      ]
    },
    {
      name: "美洲",
      children: [
        { 
          name: "哥伦比亚", 
          children: [
            { name: "慧兰" }, 
            { name: "安蒂奥基亚" }, 
            { name: "娜玲珑" }, 
            { name: "考卡" }
          ] 
        },
        { name: "巴西", children: [{ name: "米纳斯吉拉斯" }, { name: "喜拉多" }, { name: "南米纳斯" }] },
        { 
          name: "巴拿马", 
          children: [
            { name: "波奎特" }, 
            { name: "火山" }, 
            { name: "雷纳西米恩托" }
          ] 
        },
        { name: "哥斯达黎加", children: [{ name: "塔拉珠" }, { name: "西部谷地" }] },
        { name: "危地马拉", children: [{ name: "安提瓜" }, { name: "薇薇特南果" }] }
      ]
    },
    {
      name: "亚太地区",
      children: [
        { name: "印度尼西亚", children: [{ name: "苏门答腊" }, { name: "爪哇" }, { name: "苏拉威西" }] },
        { name: "越南", children: [{ name: "大叻" }] },
        { name: "也门", children: [{ name: "巴尼马塔尔" }] },
        { name: "中国云南", children: [{ name: "普洱" }, { name: "保山" }] }
      ]
    },
    {
        name: "自定义",
        children: [{ name: "其他产地" }]
    }
  ]
};

export const PROCESS_HIERARCHY_ZH: WheelNode = {
  name: "处理法",
  children: [
    { 
      name: "水洗", 
      children: [
        { name: "全水洗" }, 
        { name: "双重水洗" },
        { name: "白蜜" } 
      ] 
    },
    { 
      name: "日晒", 
      children: [
        { name: "日晒" }, 
        { name: "干燥处理" },
        { name: "棚晒" }
      ] 
    },
    { 
      name: "蜜处理", 
      children: [
        { name: "黄蜜" }, 
        { name: "红蜜" }, 
        { name: "黑蜜" }
      ] 
    },
    { 
      name: "特殊处理", 
      children: [
        { name: "厌氧发酵" }, 
        { name: "二氧化碳浸渍" }, 
        { name: "乳酸发酵" },
        { name: "酒桶发酵" },
        { name: "热冲击" }
      ] 
    },
    { 
      name: "传统处理", 
      children: [
        { name: "湿刨法" }, 
        { name: "季风处理" }
      ] 
    }
  ]
};

export const ROASTS_ZH = [
  "浅烘", "中浅烘", "中烘", "中深烘", "深烘"
];

export const FLAVOR_WHEEL_ZH: FlavorNode = {
  name: "风味",
  color: "#F5F5DC",
  children: [
    {
      name: "水果", color: "#E87E80", children: [
        { name: "浆果", children: [{ name: "黑莓" }, { name: "覆盆子" }, { name: "蓝莓" }, { name: "草莓" }] },
        { name: "果干", children: [{ name: "葡萄干" }, { name: "西梅干" }] },
        { name: "其他水果", children: [{ name: "椰子" }, { name: "樱桃" }, { name: "石榴" }, { name: "菠萝" }, { name: "葡萄" }, { name: "苹果" }, { name: "桃子" }, { name: "梨" }] },
        { name: "柑橘", children: [{ name: "西柚" }, { name: "橙子" }, { name: "柠檬" }, { name: "青柠" }] }
      ]
    },
    {
      name: "花香", color: "#E08EBD", children: [
        { name: "红茶感" },
        { name: "花香", children: [{ name: "洋甘菊" }, { name: "玫瑰" }, { name: "茉莉" }] }
      ]
    },
    {
      name: "甜感", color: "#F2A463", children: [
        { name: "红糖/焦糖", children: [{ name: "糖蜜" }, { name: "枫糖浆" }, { name: "焦糖" }, { name: "蜂蜜" }] },
        { name: "香草" },
        { name: "甜香料" }
      ]
    },
    {
      name: "坚果/可可", color: "#B39484", children: [
        { name: "坚果", children: [{ name: "花生" }, { name: "榛子" }, { name: "杏仁" }] },
        { name: "可可", children: [{ name: "巧克力" }, { name: "黑巧克力" }] }
      ]
    },
    {
      name: "香料", color: "#CC7274", children: [
        { name: "综香料", children: [{ name: "肉豆蔻" }, { name: "肉桂" }, { name: "丁香" }] },
        { name: "胡椒" }
      ]
    },
    {
      name: "烘焙味", color: "#91867D", children: [
        { name: "烟草" },
        { name: "烟斗丝" },
        { name: "焦苦" },
        { name: "谷物", children: [{ name: "麦芽" }, { name: "谷粒" }] }
      ]
    },
    {
        name: "草本/蔬菜", color: "#8DA873", children: [
            { name: "橄榄油" },
            { name: "青草" },
            { name: "豆荚" },
            { name: "草药" }
        ]
    }
  ]
};

export const KNOWLEDGE_BASE = {
  en: {
    origins: {
      "Ethiopia": "The birthplace of coffee. Known for floral, citrus, and berry notes with tea-like bodies.",
      "Kenya": "Famous for bright, juicy acidity, often resembling blackcurrant or tomato, with a rich body.",
      "Colombia": "Balanced and versatile, offering notes of caramel, nuts, and fruits with medium acidity.",
      "Brazil": "The world's largest producer. Known for chocolate, nutty, and low-acid profiles.",
      "Indonesia": "Known for earthy, spicy, and full-bodied coffees, often with low acidity.",
      "Panama": "Home to the prestigious Geisha variety, celebrated for jasmine and tropical fruit notes."
    },
    processes: {
      "Washed": "Highlights the bean's intrinsic flavors. Results in a clean, bright, and complex cup.",
      "Natural": "Dried with the fruit intact. Adds sweetness, heavy body, and fruity notes like berry or wine.",
      "Honey": "A hybrid method. Offers the sweetness of naturals with the clarity of washed coffees.",
      "Anaerobic": "Fermented without oxygen. Creates intense, unique flavors like cinnamon, banana, or bubblegum."
    }
  },
  zh: {
    origins: {
      "埃塞俄比亚": "咖啡的发源地。以花香、柑橘和浆果风味以及茶一般的口感而闻名。",
      "肯尼亚": "以明亮、多汁的酸度著称，通常带有黑醋栗或番茄的风味，口感丰富。",
      "哥伦比亚": "风味平衡且多样，通常带有焦糖、坚果和水果的风味，酸度适中。",
      "巴西": "世界上最大的咖啡生产国。以巧克力、坚果和低酸度风味为主。",
      "印度尼西亚": "以泥土味、香料味和醇厚的口感著称，通常酸度较低。",
      "巴拿马": "著名的瑰夏品种产地，以茉莉花香和热带水果风味而备受推崇。"
    },
    processes: {
      "水洗": "突出了咖啡豆的本质风味。带来干净、明亮且层次丰富的口感。",
      "日晒": "保留果肉干燥。增加了甜度和醇厚度，带来浆果或红酒等水果风味。",
      "蜜处理": "介于水洗和日晒之间。兼具日晒的甜度和水洗的干净度。",
      "厌氧发酵": "无氧环境下发酵。创造出肉桂、香蕉或泡泡糖等强烈且独特的风味。"
    }
  }
};


// --- HELPER FUNCTIONS ---

export const getOriginHierarchy = (lang: Language) => lang === 'zh' ? ORIGIN_HIERARCHY_ZH : ORIGIN_HIERARCHY_EN;
export const getProcessHierarchy = (lang: Language) => lang === 'zh' ? PROCESS_HIERARCHY_ZH : PROCESS_HIERARCHY_EN;
export const getRoasts = (lang: Language) => lang === 'zh' ? ROASTS_ZH : ROASTS_EN;
export const getFlavorWheel = (lang: Language) => lang === 'zh' ? FLAVOR_WHEEL_ZH : FLAVOR_WHEEL_EN;

// --- TRANSLATION HELPER ---
// Find the path indices of a value in the source tree, then apply those indices to the target tree.

const findPath = (node: WheelNode, target: string, path: number[] = []): number[] | null => {
  if (node.name === target) return path;
  if (node.children) {
    for (let i = 0; i < node.children.length; i++) {
      const result = findPath(node.children[i], target, [...path, i]);
      if (result) return result;
    }
  }
  return null;
};

const getValueAtPath = (node: WheelNode, path: number[]): string | null => {
  let current = node;
  for (const index of path) {
    if (current.children && current.children[index]) {
      current = current.children[index];
    } else {
      return null;
    }
  }
  return current.name;
};

export const translateItem = (value: string, sourceLang: Language, targetLang: Language, category: 'origin' | 'process'): string => {
  if (sourceLang === targetLang) return value;
  
  const sourceRoot = category === 'origin' ? getOriginHierarchy(sourceLang) : getProcessHierarchy(sourceLang);
  const targetRoot = category === 'origin' ? getOriginHierarchy(targetLang) : getProcessHierarchy(targetLang);

  const path = findPath(sourceRoot, value);
  if (path) {
    const translated = getValueAtPath(targetRoot, path);
    return translated || value;
  }
  
  return value;
};

export const translateRoast = (value: string, sourceLang: Language, targetLang: Language): string => {
    if (sourceLang === targetLang) return value;
    const sourceArr = getRoasts(sourceLang);
    const targetArr = getRoasts(targetLang);
    const index = sourceArr.indexOf(value);
    if (index !== -1 && targetArr[index]) {
        return targetArr[index];
    }
    return value;
};

// Quick flat search for flavors (since tree structure might vary slightly or be complex to traverse deep recursive)
// For robust flavor translation, we'd need parallel trees, which we have.
export const translateFlavor = (value: string, sourceLang: Language, targetLang: Language): string => {
    if (sourceLang === targetLang) return value;
    // Simplified approach: We assume unique flavor names. 
    // We'll traverse source to find path, then map to target.
    const findFlavorPath = (node: FlavorNode, target: string, path: number[] = []): number[] | null => {
        if (node.name === target) return path;
        if (node.children) {
            for (let i = 0; i < node.children.length; i++) {
                const result = findFlavorPath(node.children[i], target, [...path, i]);
                if (result) return result;
            }
        }
        return null;
    };
    
    const getFlavorAtPath = (node: FlavorNode, path: number[]): string | null => {
        let current = node;
        for (const index of path) {
             if (current.children && current.children[index]) {
                current = current.children[index];
            } else {
                return null;
            }
        }
        return current.name;
    };

    const sourceRoot = getFlavorWheel(sourceLang);
    const targetRoot = getFlavorWheel(targetLang);
    
    const path = findFlavorPath(sourceRoot, value);
    if (path) {
        return getFlavorAtPath(targetRoot, path) || value;
    }
    return value;
};
