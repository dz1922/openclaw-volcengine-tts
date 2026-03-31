/**
 * Curated list of popular Volcengine TTS voices
 *
 * Full list: https://www.volcengine.com/docs/6561/97465
 */

export interface VoiceEntry {
  id: string;
  name: string;
  gender: string;
  locale: string;
  category: string;
  description?: string;
}

export const VOLCENGINE_VOICES: VoiceEntry[] = [
  // Female voices
  {
    id: "zh_female_yingtaowanzi_mars_bigtts",
    name: "樱桃丸子",
    gender: "female",
    locale: "zh-CN",
    category: "通用",
    description: "温暖甜美，适合日常陪伴",
  },
  {
    id: "zh_female_wanqudashu_moon_bigtts",
    name: "湾区大叔",
    gender: "male",
    locale: "zh-CN",
    category: "通用",
  },
  {
    id: "zh_female_shuangkuaisisi_moon_bigtts",
    name: "爽快思思",
    gender: "female",
    locale: "zh-CN",
    category: "通用",
    description: "爽朗干脆",
  },
  {
    id: "zh_female_sajiaonvyou_moon_bigtts",
    name: "撒娇女友",
    gender: "female",
    locale: "zh-CN",
    category: "情感",
    description: "撒娇甜蜜",
  },
  {
    id: "zh_female_gaolengyujie_moon_bigtts",
    name: "高冷御姐",
    gender: "female",
    locale: "zh-CN",
    category: "情感",
    description: "冷酷知性",
  },
  {
    id: "zh_female_tianmeixiaoyuan_moon_bigtts",
    name: "甜美小源",
    gender: "female",
    locale: "zh-CN",
    category: "通用",
  },
  {
    id: "zh_female_qingxin_moon_bigtts",
    name: "清新",
    gender: "female",
    locale: "zh-CN",
    category: "通用",
    description: "清新自然",
  },

  // Male voices (may require separate authorization in Volcengine console)
  {
    id: "zh_male_chunhou_moon_bigtts",
    name: "醇厚",
    gender: "male",
    locale: "zh-CN",
    category: "通用",
    description: "成熟稳重（需单独授权）",
  },
  {
    id: "zh_male_yangguang_moon_bigtts",
    name: "阳光",
    gender: "male",
    locale: "zh-CN",
    category: "通用",
    description: "阳光积极（需单独授权）",
  },
  {
    id: "zh_male_yuanqinansheng_moon_bigtts",
    name: "元气男生",
    gender: "male",
    locale: "zh-CN",
    category: "通用",
    description: "活力青春",
  },

  // Multi-language voices
  {
    id: "multi_female_shuangkuaisisi_moon_bigtts",
    name: "爽快思思(多语)",
    gender: "female",
    locale: "multi",
    category: "多语种",
    description: "支持中英日韩等多语言",
  },
  {
    id: "multi_male_jingqiangkanye_moon_bigtts",
    name: "京腔侃爷(多语)",
    gender: "male",
    locale: "multi",
    category: "多语种",
    description: "支持中英日韩等多语言",
  },

  // English voices
  {
    id: "en_female_amanda_mars_bigtts",
    name: "Amanda",
    gender: "female",
    locale: "en-US",
    category: "English",
  },
  {
    id: "en_male_adam_mars_bigtts",
    name: "Adam",
    gender: "male",
    locale: "en-US",
    category: "English",
  },

  // Japanese voices
  {
    id: "ja_female_yingzijiang_mars_bigtts",
    name: "影子酱",
    gender: "female",
    locale: "ja-JP",
    category: "Japanese",
  },
];
