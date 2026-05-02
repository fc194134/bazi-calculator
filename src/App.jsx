import React, { useState, useEffect } from 'react';

// --- Constants ---
const JIA_ZI = ["甲子", "乙丑", "丙寅", "丁卯", "戊辰", "己巳", "庚午", "辛未", "壬申", "癸酉", "甲戌", "乙亥", "丙子", "丁丑", "戊寅", "己卯", "庚辰", "辛巳", "壬午", "癸未", "甲申", "乙酉", "丙戌", "丁亥", "戊子", "己丑", "庚寅", "辛卯", "壬辰", "癸巳", "甲午", "乙未", "丙申", "丁酉", "戊戌", "己亥", "庚子", "辛丑", "壬寅", "癸卯", "甲辰", "乙巳", "丙午", "丁未", "戊申", "己酉", "庚戌", "辛亥", "壬子", "癸丑", "甲寅", "乙卯", "丙辰", "丁巳", "戊午", "己未", "庚申", "辛酉", "壬戌", "癸亥"];
const HEAVENLY_STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const EARTHLY_BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const FIVE_ELEMENTS = { 
    "甲": "木", "乙": "木", "丙": "火", "丁": "火", "戊": "土", "己": "土", "庚": "金", "辛": "金", "壬": "水", "癸": "水", 
    "寅": "木", "卯": "木", 
    "巳": "火", "午": "火", 
    "辰": "土", "戌": "土", "丑": "土", "未": "土", 
    "申": "金", "酉": "金", 
    "亥": "水", "子": "水" 
};

// 五行生剋關係
const PRODUCTION_CYCLE = { "木": "火", "火": "土", "土": "金", "金": "水", "水": "木" };
const DESTRUCTION_CYCLE = { "木": "土", "土": "水", "水": "火", "火": "金", "金": "木" };

// 十二長生
const TWELVE_STAGES = ["長生", "沐浴", "冠帶", "臨官", "帝旺", "衰", "病", "死", "墓", "絕", "胎", "養"];

// 地支藏干
const HIDDEN_STEMS = {
    "子": ["癸"], 
    "丑": ["己", "癸", "辛"], 
    "寅": ["甲", "丙", "戊"], 
    "卯": ["乙"], 
    "辰": ["戊", "乙", "癸"], 
    "巳": ["丙", "戊", "庚"],
    "午": ["丁", "己"], 
    "未": ["己", "丁", "乙"], 
    "申": ["庚", "壬", "戊"], 
    "酉": ["辛"], 
    "戌": ["戊", "辛", "丁"], 
    "亥": ["壬", "甲"]
};

const TEN_GODS_MAP = {
    "甲甲": "比肩", "甲乙": "劫財", "甲丙": "食神", "甲丁": "傷官", "甲戊": "偏財", "甲己": "正財", "甲庚": "七殺", "甲辛": "正官", "甲壬": "偏印", "甲癸": "正印",
    "乙甲": "劫財", "乙乙": "比肩", "乙丙": "傷官", "乙丁": "食神", "乙戊": "正財", "乙己": "偏財", "乙庚": "正官", "乙辛": "七殺", "乙壬": "正印", "乙癸": "偏印",
    "丙甲": "偏印", "丙乙": "正印", "丙丙": "比肩", "丙丁": "劫財", "丙戊": "食神", "丙己": "傷官", "丙庚": "偏財", "丙辛": "正財", "丙壬": "七殺", "丙癸": "正官",
    "丁甲": "正印", "丁乙": "偏印", "丁丙": "劫財", "丁丁": "比肩", "丁戊": "傷官", "丁己": "食神", "丁庚": "正財", "丁辛": "偏財", "丁壬": "正官", "丁癸": "七殺",
    "戊甲": "七殺", "戊乙": "正官", "戊丙": "偏印", "戊丁": "正印", "戊戊": "比肩", "戊己": "劫財", "戊庚": "食神", "戊辛": "傷官", "戊壬": "偏財", "戊癸": "正財",
    "己甲": "正官", "己乙": "七殺", "己丙": "正印", "己丁": "偏印", "己戊": "劫財", "己己": "比肩", "己庚": "傷官", "己辛": "食神", "己壬": "正財", "己癸": "偏財",
    "庚甲": "偏財", "庚乙": "正財", "庚丙": "七殺", "庚丁": "正官", "庚戊": "偏印", "庚己": "正印", "庚庚": "比肩", "庚辛": "劫財", "庚壬": "食神", "庚癸": "傷官",
    "辛甲": "正財", "辛乙": "偏財", "辛丙": "正官", "辛丁": "七殺", "辛戊": "正印", "辛己": "偏印", "辛庚": "劫財", "辛辛": "比肩", "辛壬": "傷官", "辛癸": "食神",
    "壬甲": "食神", "壬乙": "傷官", "壬丙": "偏財", "壬丁": "正財", "壬戊": "七殺", "壬己": "正官", "壬庚": "偏印", "壬辛": "正印", "壬壬": "比肩", "壬癸": "劫財",
    "癸甲": "傷官", "癸乙": "食神", "癸丙": "正財", "癸丁": "偏財", "癸戊": "正官", "癸己": "七殺", "癸庚": "正印", "癸辛": "偏印", "癸壬": "劫財", "癸癸": "比肩"
};

// --- 神煞定義 ---
const NOBLEMAN_MAP = { "甲": ["丑", "未"], "戊": ["丑", "未"], "庚": ["丑", "未"], "乙": ["子", "申"], "己": ["子", "申"], "丙": ["亥", "酉"], "丁": ["亥", "酉"], "壬": ["卯", "巳"], "癸": ["卯", "巳"], "辛": ["寅", "午"] };
const WEN_CHANG_MAP = { "甲": "巳", "乙": "午", "丙": "申", "丁": "酉", "戊": "申", "己": "酉", "庚": "亥", "辛": "子", "壬": "寅", "癸": "卯" };
const LU_SHEN_MAP = { "甲": "寅", "乙": "卯", "丙": "巳", "丁": "午", "戊": "巳", "己": "午", "庚": "申", "辛": "酉", "壬": "亥", "癸": "子" };
const YANG_REN_MAP = { "甲": "卯", "乙": "辰", "丙": "午", "丁": "未", "戊": "午", "己": "未", "庚": "酉", "辛": "戌", "壬": "子", "癸": "丑" };
const HONG_YAN_MAP = { "甲": "午", "乙": "午", "丙": "寅", "丁": "未", "戊": "辰", "己": "辰", "庚": "戌", "辛": "酉", "壬": "子", "癸": "申" };
const XUE_TANG_MAP = { "甲": "亥", "乙": "午", "丙": "寅", "丁": "酉", "戊": "寅", "己": "酉", "庚": "巳", "辛": "子", "壬": "申", "癸": "卯" };
const LIU_XIA_MAP = { "甲": "酉", "乙": "戌", "丙": "未", "丁": "申", "戊": "巳", "己": "午", "庚": "辰", "辛": "卯", "壬": "亥", "癸": "寅" };
const FEI_DAO_MAP = { "甲": "酉", "乙": "戌", "丙": "子", "丁": "丑", "戊": "子", "己": "丑", "庚": "卯", "辛": "辰", "壬": "午", "癸": "未" };
const GOLD_CARRIAGE_MAP = { "甲": "辰", "乙": "巳", "丙": "未", "丁": "申", "戊": "未", "己": "申", "庚": "戌", "辛": "亥", "壬": "丑", "癸": "寅" };

const TABLE_18_MAP = {
    "子": { "龍德": "未", "金匱": "酉", "紅鸞": "卯", "天狗": "戌", "勾絞": "卯", "歲破": "午", "五鬼": "辰", "桃花": "酉", "血刃": "戌" },
    "丑": { "龍德": "申", "金匱": "午", "紅鸞": "寅", "天狗": "亥", "勾絞": "辰", "歲破": "未", "五鬼": "巳", "桃花": "午", "血刃": "酉" },
    "寅": { "龍德": "酉", "金匱": "卯", "紅鸞": "丑", "天狗": "子", "勾絞": "巳", "歲破": "申", "五鬼": "午", "桃花": "卯", "血刃": "申" },
    "卯": { "龍德": "戌", "金匱": "子", "紅鸞": "子", "天狗": "丑", "勾絞": "午", "歲破": "酉", "五鬼": "未", "桃花": "子", "血刃": "未" },
    "辰": { "龍德": "亥", "金匱": "酉", "紅鸞": "亥", "天狗": "寅", "勾絞": "未", "歲破": "戌", "五鬼": "申", "桃花": "酉", "血刃": "午" },
    "巳": { "龍德": "子", "金匱": "午", "紅鸞": "戌", "天狗": "卯", "勾絞": "申", "歲破": "亥", "五鬼": "酉", "桃花": "午", "血刃": "巳" },
    "午": { "龍德": "丑", "金匱": "卯", "紅鸞": "酉", "天狗": "辰", "勾絞": "酉", "歲破": "子", "五鬼": "戌", "桃花": "卯", "血刃": "辰" },
    "未": { "龍德": "寅", "金匱": "子", "紅鸞": "申", "天狗": "巳", "勾絞": "戌", "歲破": "丑", "五鬼": "亥", "桃花": "子", "血刃": "卯" },
    "申": { "龍德": "卯", "金匱": "酉", "紅鸞": "未", "天狗": "午", "勾絞": "亥", "歲破": "寅", "五鬼": "子", "桃花": "酉", "血刃": "寅" },
    "酉": { "龍德": "辰", "金匱": "午", "紅鸞": "午", "天狗": "未", "勾絞": "子", "歲破": "卯", "五鬼": "丑", "桃花": "午", "血刃": "丑" },
    "戌": { "龍德": "巳", "金匱": "卯", "紅鸞": "巳", "天狗": "申", "勾絞": "丑", "歲破": "辰", "五鬼": "寅", "桃花": "卯", "血刃": "子" },
    "亥": { "龍德": "午", "金匱": "子", "紅鸞": "辰", "天狗": "酉", "勾絞": "寅", "歲破": "巳", "五鬼": "卯", "桃花": "子", "血刃": "亥" }
};

const TABLE_19_MAP = {
    "子": { "華蓋": "辰", "將星": "子", "驛馬": "寅", "桃花": "酉", "血刃": "戌", "孤辰": "寅", "寡宿": "戌", "喪門": "寅", "劫煞": "巳", "亡神": "亥" },
    "丑": { "華蓋": "丑", "將星": "酉", "驛馬": "亥", "桃花": "午", "血刃": "酉", "孤辰": "寅", "寡宿": "戌", "喪門": "卯", "劫煞": "寅", "亡神": "申" },
    "寅": { "華蓋": "戌", "將星": "午", "驛馬": "申", "桃花": "卯", "血刃": "申", "孤辰": "巳", "寡宿": "丑", "喪門": "辰", "劫煞": "亥", "亡神": "巳" },
    "卯": { "華蓋": "未", "將星": "卯", "驛馬": "巳", "桃花": "子", "血刃": "未", "孤辰": "巳", "寡宿": "丑", "喪門": "巳", "劫煞": "申", "亡神": "寅" },
    "辰": { "華蓋": "辰", "將星": "子", "驛馬": "寅", "桃花": "酉", "血刃": "午", "孤辰": "巳", "寡宿": "丑", "喪門": "午", "劫煞": "巳", "亡神": "亥" },
    "巳": { "華蓋": "丑", "將星": "酉", "驛馬": "亥", "桃花": "午", "血刃": "巳", "孤辰": "申", "寡宿": "辰", "喪門": "未", "劫煞": "寅", "亡神": "申" },
    "午": { "華蓋": "戌", "將星": "午", "驛馬": "申", "桃花": "卯", "血刃": "辰", "孤辰": "申", "寡宿": "辰", "喪門": "申", "劫煞": "亥", "亡神": "巳" },
    "未": { "華蓋": "未", "將星": "卯", "驛馬": "巳", "桃花": "子", "血刃": "卯", "孤辰": "申", "寡宿": "辰", "喪門": "酉", "劫煞": "申", "亡神": "寅" },
    "申": { "華蓋": "辰", "將星": "子", "驛馬": "寅", "桃花": "酉", "血刃": "寅", "孤辰": "亥", "寡宿": "未", "喪門": "戌", "劫煞": "巳", "亡神": "亥" },
    "酉": { "華蓋": "丑", "將星": "酉", "驛馬": "亥", "桃花": "午", "血刃": "丑", "孤辰": "亥", "寡宿": "未", "喪門": "亥", "劫煞": "寅", "亡神": "申" },
    "戌": { "華蓋": "戌", "將星": "午", "驛馬": "申", "桃花": "卯", "血刃": "子", "孤辰": "亥", "寡宿": "未", "喪門": "子", "劫煞": "亥", "亡神": "巳" },
    "亥": { "華蓋": "未", "將星": "卯", "驛馬": "巳", "桃花": "子", "血刃": "亥", "孤辰": "寅", "寡宿": "戌", "喪門": "丑", "劫煞": "申", "亡神": "寅" }
};

const MONTH_TO_TIANDE = { "寅": "丁", "卯": "丙", "辰": "壬", "巳": "辛", "午": "亥", "未": "甲", "申": "癸", "酉": "壬", "戌": "庚", "亥": "丙", "子": "乙", "丑": "庚" };
const MONTH_TO_YUEDE = { "寅": "丙", "卯": "甲", "辰": "壬", "巳": "庚", "午": "丙", "未": "甲", "申": "壬", "酉": "庚", "戌": "丙", "亥": "甲", "子": "庚", "丑": "庚" };
const KUI_GANG_PILLARS = ["庚辰", "庚戌", "壬辰", "戊戌"];

const JIA_ZI_XUN_MAP = {
    "甲子": ["戌", "亥"], "乙丑": ["戌", "亥"], "丙寅": ["戌", "亥"], "丁卯": ["戌", "亥"], "戊辰": ["戌", "亥"], "己巳": ["戌", "亥"], "庚午": ["戌", "亥"], "辛未": ["戌", "亥"], "壬申": ["戌", "亥"], "癸酉": ["戌", "亥"],
    "甲戌": ["申", "酉"], "乙亥": ["申", "酉"], "丙子": ["申", "酉"], "丁丑": ["申", "酉"], "戊寅": ["申", "酉"], "己卯": ["申", "酉"], "庚辰": ["申", "酉"], "辛巳": ["申", "酉"], "壬午": ["申", "酉"], "癸未": ["申", "酉"],
    "甲申": ["午", "未"], "乙酉": ["午", "未"], "丙戌": ["午", "未"], "丁亥": ["午", "未"], "戊子": ["午", "未"], "己丑": ["午", "未"], "庚寅": ["午", "未"], "辛卯": ["午", "未"], "壬辰": ["午", "未"], "癸巳": ["午", "未"],
    "甲午": ["辰", "巳"], "乙未": ["辰", "巳"], "丙申": ["辰", "巳"], "丁酉": ["辰", "巳"], "戊戌": ["辰", "巳"], "己亥": ["辰", "巳"], "庚子": ["辰", "巳"], "辛丑": ["辰", "巳"], "壬寅": ["辰", "巳"], "癸卯": ["辰", "巳"],
    "甲辰": ["寅", "卯"], "乙巳": ["寅", "卯"], "丙午": ["寅", "卯"], "丁未": ["寅", "卯"], "戊申": ["寅", "卯"], "己酉": ["寅", "卯"], "庚戌": ["寅", "卯"], "辛亥": ["寅", "卯"], "壬子": ["寅", "卯"], "癸丑": ["寅", "卯"],
    "甲寅": ["子", "丑"], "乙卯": ["子", "丑"], "丙辰": ["子", "丑"], "丁巳": ["子", "丑"], "戊午": ["子", "丑"], "己未": ["子", "丑"], "庚申": ["子", "丑"], "辛酉": ["子", "丑"], "壬戌": ["子", "丑"], "癸亥": ["子", "丑"],
};

const HOUR_STEM_LOOKUP = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1], 
    [2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3],
    [4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5],
    [6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7],
    [8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
];

const SOLAR_TERMS_C = {
    "小寒": 5.4055, "大寒": 20.12, "立春": 3.87, "雨水": 18.73, "驚蟄": 5.63, "春分": 20.646,
    "清明": 4.81, "穀雨": 20.1, "立夏": 5.52, "小滿": 21.04, "芒種": 5.678, "夏至": 21.37,
    "小暑": 7.108, "大暑": 22.83, "立秋": 7.5, "處暑": 23.13, "白露": 7.646, "秋分": 23.042,
    "寒露": 8.318, "霜降": 23.438, "立冬": 7.438, "小雪": 22.36, "大雪": 7.18, "冬至": 21.94
};
const SOLAR_TERMS_ORDER = ["小寒", "大寒", "立春", "雨水", "驚蟄", "春分", "清明", "穀雨", "立夏", "小滿", "芒種", "夏至", "小暑", "大暑", "立秋", "處暑", "白露", "秋分", "寒露", "霜降", "立冬", "小雪", "大雪", "冬至"];

const getSolarTermDay = (year, termName) => {
    const c = SOLAR_TERMS_C[termName];
    const y = year % 100;
    const d = (y * 0.2422 + c) - Math.floor((y - 1) / 4);
    return Math.floor(d);
};

const getSolarTermDate = (year, termName) => {
    const termIndex = SOLAR_TERMS_ORDER.indexOf(termName);
    let month = Math.floor(termIndex / 2);
    if (termName === "大雪" || termName === "冬至") {
        if (month === 11) month = 0;
    }
    const day = getSolarTermDay(year, termName);
    return new Date(year, month, day, 12, 0, 0); 
};

// 取得西曆年份的干支
const getYearPillar = (year) => {
    let index = (year - 1984) % 60;
    if (index < 0) {
        index += 60;
    }
    return JIA_ZI[index];
};

const getTenGod = (dayMaster, targetStem) => TEN_GODS_MAP[dayMaster + targetStem] || "";
const getHiddenStemsWithGods = (dayMaster, branch) => (HIDDEN_STEMS[branch] || []).map(stem => ({ stem, god: getTenGod(dayMaster, stem) }));

const getBranchMainTenGod = (dayMaster, branch) => {
    const mainStem = HIDDEN_STEMS[branch]?.[0];
    return mainStem ? getTenGod(dayMaster, mainStem) : "";
};

const getWangXiangXiuQiuSi = (monthBranch) => {
    const seasonMap = {
        "寅": "木", "卯": "木", "巳": "火", "午": "火", "申": "金", "酉": "金", "亥": "水", "子": "水", "辰": "土", "戌": "土", "丑": "土", "未": "土" 
    };
    const seasonEl = seasonMap[monthBranch];
    
    const cycle = {
        "木": { "生": "火", "剋": "土", "被生": "水", "被剋": "金" },
        "火": { "生": "土", "剋": "金", "被生": "木", "被剋": "水" },
        "土": { "生": "金", "剋": "水", "被生": "火", "被剋": "木" },
        "金": { "生": "水", "剋": "木", "被生": "土", "被剋": "火" },
        "水": { "生": "木", "剋": "火", "被生": "金", "被剋": "水" },
    };
    
    const elements = ["木", "火", "土", "金", "水"];
    const relations = {};
    
    elements.forEach(el => {
        if (el === seasonEl) {
            relations[el] = "旺";
        } else if (cycle[seasonEl].生 === el) {
            relations[el] = "相";
        } else if (cycle[el].生 === seasonEl) {
            relations[el] = "休";
        } else if (cycle[seasonEl].剋 === el) {
            relations[el] = "囚";
        } else if (cycle[el].剋 === seasonEl) {
            relations[el] = "死";
        }
    });
    return relations;
};

const getTwelveStage = (dayStem, branch) => {
    const dayStemIdx = HEAVENLY_STEMS.indexOf(dayStem);
    const branchIdx = EARTHLY_BRANCHES.indexOf(branch);
    
    const changShengMap = {
        0: 11, // 甲 -> 亥
        1: 6,  // 乙 -> 午
        2: 2,  // 丙 -> 寅
        3: 9,  // 丁 -> 酉
        4: 2,  // 戊 -> 寅 (火土同宮)
        5: 9,  // 己 -> 酉 (火土同宮)
        6: 5,  // 庚 -> 巳
        7: 0,  // 辛 -> 子
        8: 8,  // 壬 -> 申
        9: 3   // 癸 -> 卯
    };
    
    const isYang = dayStemIdx % 2 === 0; 
    const csIdx = changShengMap[dayStemIdx];
    
    let stageIdx;
    if (isYang) {
        stageIdx = (branchIdx - csIdx + 12) % 12;
    } else {
        stageIdx = (csIdx - branchIdx + 12) % 12;
    }
    
    return TWELVE_STAGES[stageIdx];
};

const determineStructure = (riZhu, chart) => {
    const monthBranch = chart.month.branch;
    const hidden = HIDDEN_STEMS[monthBranch] || [];
    const stems = [chart.year.stem, chart.month.stem, chart.hour.stem];
    
    for (const stem of hidden) {
        if (stems.includes(stem)) {
            const god = getTenGod(riZhu, stem);
            if (god && god !== "比肩" && god !== "劫財") {
                return god + "格";
            }
        }
    }

    const JIAN_LU_MAP_STRUCT = {
        "甲": "寅", "乙": "卯", "丙": "巳", "丁": "午", 
        "戊": "巳", "己": "午", "庚": "申", "辛": "酉", 
        "壬": "亥", "癸": "子"
    };

    const YANG_REN_MAP_STRUCT = {
        "甲": "卯", "乙": "寅", "丙": "午", "丁": "巳", 
        "戊": "午", "己": "巳", "庚": "酉", "辛": "申", 
        "壬": "子", "癸": "亥"
    };

    if (YANG_REN_MAP_STRUCT[riZhu] === monthBranch) return "羊刃格";
    if (JIAN_LU_MAP_STRUCT[riZhu] === monthBranch) return "建祿格";

    const mainStem = hidden[0];
    if (mainStem) {
        const mainGod = getTenGod(riZhu, mainStem);
        return mainGod + "格";
    }

    return "未知格局";
};

const getKongWangBranches = (dayPillar) => JIA_ZI_XUN_MAP[dayPillar] || [];

const calculateShenSha = (chart, riZhu, yearBranch, monthBranch, dayPillar, dayBranch) => {
    const dayMaster = riZhu;
    const stems = [chart.year.stem, chart.month.stem, chart.day.stem, chart.hour.stem];
    const branches = [chart.year.branch, chart.month.branch, chart.day.branch, chart.hour.branch];
    const pillars = [chart.year, chart.month, chart.day, chart.hour];
    const pillarKeys = ['year', 'month', 'day', 'hour'];

    const nobleBranches = NOBLEMAN_MAP[dayMaster] || [];
    const wenChangBranch = WEN_CHANG_MAP[dayMaster];
    const luShenBranch = LU_SHEN_MAP[dayMaster];
    const yangRenBranch = YANG_REN_MAP[dayMaster];
    const hongYanBranch = HONG_YAN_MAP[dayMaster];
    const xueTangBranch = XUE_TANG_MAP[dayMaster];
    const liuXiaBranch = LIU_XIA_MAP[dayMaster];
    const feiDaoBranch = FEI_DAO_MAP[dayMaster];
    const goldCarriageBranch = GOLD_CARRIAGE_MAP[dayMaster];
    
    const KUI_GANG_STRS = KUI_GANG_PILLARS;
    const ybMap = TABLE_18_MAP[yearBranch] || {};
    const dbMap = TABLE_19_MAP[dayBranch] || {};
    const tianDeStem = MONTH_TO_TIANDE[monthBranch];
    const yueDeStem = MONTH_TO_YUEDE[monthBranch];
    const kongWangBranches = getKongWangBranches(dayPillar);

    const hasSanQiTian = ["甲", "戊", "庚"].every(s => stems.includes(s)); 
    const hasSanQiDi = ["乙", "丙", "丁"].every(s => stems.includes(s)); 
    const hasSanQiRen = ["壬", "癸", "辛"].every(s => stems.includes(s)); 
    
    const allShenSha = {};

    pillars.forEach((pillar, index) => {
        const branch = pillar.branch;
        const stem = pillar.stem;
        const pillarStr = stem + branch;
        
        let pillarShenSha = [];
        
        if (nobleBranches.includes(branch)) pillarShenSha.push("天乙貴人");
        if (branch === wenChangBranch) pillarShenSha.push("文昌貴人");
        if (branch === luShenBranch) pillarShenSha.push("祿神");
        if (branch === yangRenBranch) pillarShenSha.push("羊刃"); 
        if (branch === hongYanBranch) pillarShenSha.push("紅艷"); 
        if (branch === xueTangBranch) pillarShenSha.push("學堂"); 
        if (branch === liuXiaBranch) pillarShenSha.push("流霞"); 
        if (branch === feiDaoBranch) pillarShenSha.push("飛刃"); 
        if (branch === goldCarriageBranch) pillarShenSha.push("金輿");
        if (KUI_GANG_STRS.includes(pillarStr)) pillarShenSha.push("魁罡貴人");

        Object.keys(ybMap).forEach(shenShaName => {
            if (ybMap[shenShaName] === branch) {
                pillarShenSha.push(shenShaName + "(年)");
            }
        });

        Object.keys(dbMap).forEach(shenShaName => {
            if (dbMap[shenShaName] === branch) {
                pillarShenSha.push(shenShaName + "(日)"); 
            }
        });
        
        if (stem === tianDeStem) pillarShenSha.push("天德貴人");
        if (monthBranch === "寅" && pillarStr === "丙寅") pillarShenSha.push("天德貴人");
        if (stem === yueDeStem) pillarShenSha.push("月德貴人");
        if (kongWangBranches.includes(branch)) pillarShenSha.push("空亡");
        if (hasSanQiTian || hasSanQiDi || hasSanQiRen) pillarShenSha.push("三奇貴人");

        pillar.shenSha = pillarShenSha.filter((v, i, a) => a.indexOf(v) === i); 
        allShenSha[pillarKeys[index]] = pillar.shenSha;
    });

    return allShenSha;
};

const calculateBazi = (input) => {
    const { year, month, day, hour, gender } = input;
    if (!year || !month || !day || !hour || !gender) return null;

    const safeYear = parseInt(year);
    const safeMonth = parseInt(month);
    const safeDay = parseInt(day);
    const safeHour = parseInt(hour);

    if (isNaN(safeYear) || isNaN(safeMonth) || isNaN(safeDay) || isNaN(safeHour)) return null;

    const birthDate = new Date(safeYear, safeMonth - 1, safeDay, safeHour);

    let lunarDateStr = "";
    try {
        lunarDateStr = new Intl.DateTimeFormat('zh-TW', { calendar: 'chinese', dateStyle: 'full' }).format(birthDate);
    } catch (e) { lunarDateStr = "無法計算"; }

    const JIE_NAMES = ["小寒", "立春", "驚蟄", "清明", "立夏", "芒種", "小暑", "立秋", "白露", "寒露", "立冬", "大雪"];
    
    let prevJieDate = null;
    let nextJieDate = null;
    let currentJieName = "";

    for (let y = safeYear - 1; y <= safeYear + 1; y++) {
        for (let i = 0; i < SOLAR_TERMS_ORDER.length; i++) {
            const termName = SOLAR_TERMS_ORDER[i];
            const d = getSolarTermDate(y, termName);
            
            if (d <= birthDate) {
                if (JIE_NAMES.includes(termName)) {
                    if (!prevJieDate || d > prevJieDate) {
                        prevJieDate = d;
                        currentJieName = termName;
                    }
                }
            } else {
                if (JIE_NAMES.includes(termName)) {
                    if (!nextJieDate || d < nextJieDate) {
                        nextJieDate = d;
                    }
                }
            }
        }
    }

    const jieToBranchIndex = {
        "立春": 2, "驚蟄": 3, "清明": 4, "立夏": 5, "芒種": 6, "小暑": 7, "立秋": 8, "白露": 9, "寒露": 10, "立冬": 11, "大雪": 0, "小寒": 1
    };
    const currentJieIndex = jieToBranchIndex[currentJieName];
    
    if (!prevJieDate || !nextJieDate) return null;

    const msPerDay = 24 * 60 * 60 * 1000;
    const diffTimeMs = birthDate - prevJieDate;
    const daysAfterJie = Math.floor(diffTimeMs / msPerDay);
    const hoursAfterJie = Math.floor((diffTimeMs % msPerDay) / (60 * 60 * 1000));
    
    const jieMonth = prevJieDate.getMonth() + 1; 
    const jieDay = prevJieDate.getDate();
    const jieHour = prevJieDate.getHours();
    
    const jieDescription = `生於 ${currentJieName}${jieMonth}月${jieDay}日${jieHour}時 後 ${daysAfterJie} 日 ${hoursAfterJie} 時`;

    let liChunDate = getSolarTermDate(safeYear, "立春");
    if (birthDate < liChunDate) {
        liChunDate = getSolarTermDate(safeYear - 1, "立春");
    }
    
    let astrologicalYear = safeYear;
    if (birthDate < liChunDate) astrologicalYear = safeYear - 1;
    
    const yearOffset = (astrologicalYear - 1984) % 60; 
    const yearPillarIndex = yearOffset < 0 ? yearOffset + 60 : yearOffset;
    const yearPillar = JIA_ZI[yearPillarIndex];
    const yearStem = yearPillar[0];
    const yearBranch = yearPillar[1];

    const monthBranch = EARTHLY_BRANCHES[currentJieIndex];
    const yearStemIdx = HEAVENLY_STEMS.indexOf(yearStem);
    const monthStemBase = [2, 4, 6, 8, 0][yearStemIdx % 5]; 
    let monthStemOffset = currentJieIndex - 2;
    if (monthStemOffset < 0) monthStemOffset += 12;
    const monthStem = HEAVENLY_STEMS[(monthStemBase + monthStemOffset) % 10];
    const monthPillar = monthStem + monthBranch;

    const msPerDayUTC = 24 * 60 * 60 * 1000;
    const utc1 = Date.UTC(1900, 0, 1);
    const utc2 = Date.UTC(safeYear, safeMonth - 1, safeDay);
    let dayDiff = Math.floor((utc2 - utc1) / msPerDayUTC);
    let dayPillarIdx = (dayDiff + 10) % 60;
    if (dayPillarIdx < 0) dayPillarIdx += 60;
    if (safeHour >= 23) dayPillarIdx = (dayPillarIdx + 1) % 60; 
    const dayPillar = JIA_ZI[dayPillarIdx];
    const dayStem = dayPillar[0];
    const dayBranch = dayPillar[1];

    const hourBranchIdx = safeHour >= 23 ? 0 : Math.floor((safeHour + 1) / 2) % 12;
    const hourBranch = EARTHLY_BRANCHES[hourBranchIdx];
    const dayStemIdx = HEAVENLY_STEMS.indexOf(dayStem);
    const hourStemRow = dayStemIdx % 5;
    const hourStem = HEAVENLY_STEMS[HOUR_STEM_LOOKUP[hourStemRow][hourBranchIdx]];
    const hourPillar = hourStem + hourBranch;

    const riZhu = dayStem;

    const isYangYear = (HEAVENLY_STEMS.indexOf(yearStem) % 2) === 0;
    const isMale = gender === '男';
    const isForward = (isYangYear && isMale) || (!isYangYear && !isMale); 

    let diffMs = 0;
    if (isForward) {
        diffMs = nextJieDate - birthDate;
    } else {
        diffMs = birthDate - prevJieDate;
    }
    
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const minsPerYear = 3 * 24 * 60; 
    const minsPerMonth = minsPerYear / 12; 
    const minsPerDay = minsPerMonth / 30; 

    const bigLuckYears = Math.floor(diffMins / minsPerYear);
    let remainderMins = diffMins % minsPerYear;
    const bigLuckMonths = Math.floor(remainderMins / minsPerMonth);
    remainderMins %= minsPerMonth;
    const bigLuckDays = Math.floor(remainderMins / minsPerDay);
    
    const startAge = bigLuckYears + (bigLuckMonths >= 6 ? 1 : 0); 
    
    const qiyunDate = new Date(birthDate);
    const totalMonths = bigLuckYears * 12 + bigLuckMonths;
    qiyunDate.setMonth(qiyunDate.getMonth() + totalMonths);
    qiyunDate.setDate(qiyunDate.getDate() + bigLuckDays);
    
    const qiyunStartYear = qiyunDate.getFullYear();
    const qiyunStartMonth = qiyunDate.getMonth() + 1; 
    const qiyunStartDay = qiyunDate.getDate();
    
    const qiyunStartStem = getYearPillar(qiyunStartYear)[0];
    
    const qiyunAgeDetailString = `${bigLuckYears} 歲 ${bigLuckMonths} 個月 ${bigLuckDays} 日`;
    const qiyunString = `出生後 ${qiyunAgeDetailString} 起運 (${isForward ? '順' : '逆'}行)`;
    const qiyunStartPillarYearString = `${qiyunStartStem} 年 ${qiyunStartMonth} 月交大運`;

    let currentPillarIndex = JIA_ZI.indexOf(monthPillar);
    
    // --- 產生大運與流年 (計算至滿100歲) ---
    const daYun = [];
    let i = 0;
    let currentYunAge = startAge;
    
    // 只要大運的起始年紀小於等於100，就繼續產生下一柱大運
    while (currentYunAge <= 100 && i < 15) { // 加個上限避免無窮迴圈
        let index;
        if (isForward) index = (currentPillarIndex + i + 1) % 60;
        else index = (currentPillarIndex - i - 1 + 60) % 60;
        
        const p = JIA_ZI[index];
        const yunStartYear = qiyunStartYear + (i * 10);
        
        // 產生該柱大運的10年流年
        const liuNian = [];
        for (let j = 0; j < 10; j++) {
            const lnYear = yunStartYear + j;
            const lnPillar = getYearPillar(lnYear);
            liuNian.push({
                year: lnYear,
                age: currentYunAge + j,
                pillar: lnPillar
            });
        }

        daYun.push({
            age: currentYunAge,
            calYear: yunStartYear,
            stem: p[0],
            branch: p[1],
            tenGod: getTenGod(riZhu, p[0]),
            branchMainTenGod: getBranchMainTenGod(riZhu, p[1]),
            liuNian: liuNian
        });
        
        currentYunAge += 10;
        i++;
    }

    const wxXqs = getWangXiangXiuQiuSi(monthBranch);

    const buildPillar = (stem, branch, type) => ({
        stem, branch,
        tenGod: type === 'Day' ? '日主' : getTenGod(riZhu, stem),
        fiveElement: FIVE_ELEMENTS[stem],
        branchElement: FIVE_ELEMENTS[branch],
        hidden: getHiddenStemsWithGods(riZhu, branch),
        shenSha: [],
        twelveStage: getTwelveStage(riZhu, branch)
    });

    const detailedChart = {
        year: buildPillar(yearStem, yearBranch, 'Year'),
        month: buildPillar(monthStem, monthBranch, 'Month'),
        day: buildPillar(dayStem, dayBranch, 'Day'),
        hour: buildPillar(hourStem, hourBranch, 'Hour')
    };
    
    const allShenShaMap = calculateShenSha(detailedChart, riZhu, yearBranch, monthBranch, dayPillar, dayBranch);
    Object.keys(detailedChart).forEach(key => {
        detailedChart[key].shenSha = allShenShaMap[key];
    });

    const calculatedStructure = determineStructure(riZhu, detailedChart);

    const dayMasterElement = FIVE_ELEMENTS[riZhu];
    const resourceElement = Object.keys(PRODUCTION_CYCLE).find(key => PRODUCTION_CYCLE[key] === dayMasterElement);
    const outputElement = PRODUCTION_CYCLE[dayMasterElement];
    const wealthElement = PRODUCTION_CYCLE[outputElement];
    const officerElement = PRODUCTION_CYCLE[wealthElement];

    const monthBranchElement = FIVE_ELEMENTS[monthBranch];
    let seasonStatus = "";

    if (dayMasterElement === monthBranchElement) {
        seasonStatus = "旺 (得令)";
    } else if (PRODUCTION_CYCLE[monthBranchElement] === dayMasterElement) {
        seasonStatus = "相 (得令)";
    } else if (PRODUCTION_CYCLE[dayMasterElement] === monthBranchElement) {
        seasonStatus = "休 (失令)";
    } else if (DESTRUCTION_CYCLE[dayMasterElement] === monthBranchElement) {
        seasonStatus = "囚 (失令)";
    } else {
        seasonStatus = "死 (失令)";
    }

    let totalScore = 0;
    const threshold = 5.0; 

    const calcWeights = [
        { type: '年干', val: yearStem, weight: 1.0 },
        { type: '月干', val: monthStem, weight: 1.0 },
        { type: '時干', val: hourStem, weight: 1.0 },
        { type: '年支', val: yearBranch, weight: 1.0 },
        { type: '月支', val: monthBranch, weight: 3.5 }, 
        { type: '日支', val: dayBranch, weight: 1.5 },   
        { type: '時支', val: hourBranch, weight: 1.0 }
    ];

    calcWeights.forEach(item => {
        const el = FIVE_ELEMENTS[item.val];
        if (el === dayMasterElement || el === resourceElement) {
            totalScore += item.weight;
        }
    });

    const isStrong = totalScore >= threshold;
    const calculatedStrength = isStrong ? '強' : '弱';

    let calculatedFavorable = [];
    let calculatedUnfavorable = [];
    let methodText = "";

    if (isStrong) {
        calculatedFavorable = [officerElement, outputElement, wealthElement];
        calculatedUnfavorable = [resourceElement, dayMasterElement];
        methodText = "抑強 (喜剋洩耗)";
    } else {
        calculatedFavorable = [resourceElement, dayMasterElement];
        calculatedUnfavorable = [officerElement, outputElement, wealthElement];
        methodText = "扶弱 (喜生扶)";
    }

    const explanation = 
`【判定準則】得令(月支)為重，得地(日支)次之，得勢(干支)輔之。
【計算邏輯】同黨(印比)加分。月支3.5分，日支1.5分，其餘各1分。總分10分。
【得分與門檻】同黨得分：${totalScore.toFixed(1)} 分 (門檻 ${threshold} 分)。
【判定結果】身[${calculatedStrength}]。原則：[${methodText}]。
喜用：${calculatedFavorable.join('、')}。忌神：${calculatedUnfavorable.join('、')}。`;

    return {
        strength: calculatedStrength, 
        structure: calculatedStructure,
        favorable: calculatedFavorable,
        unfavorable: calculatedUnfavorable,
        explanation: explanation,
        chart: detailedChart,
        daYun,
        qiyunString,
        qiyunStartYear,
        qiyunStartStem,
        qiyunStartMonth,
        qiyunStartDay,
        qiyunStartPillarYearString,
        lunarDateStr,
        solarDateStr: `${safeYear}年${safeMonth}月${safeDay}日 ${safeHour}時`,
        jieDescription,
        wxXqs,
        riZhu
    };
};

export default function App() {
    const [input, setInput] = useState({ name: '', gender: '男', year: 1990, month: 6, day: 15, hour: 12 });
    const [initialAnalysis, setInitialAnalysis] = useState(null);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const allInputsValid = input.year && input.month && input.day && input.hour;

    useEffect(() => {
        if (!isSubmitted || !allInputsValid) { 
            setInitialAnalysis(null); 
            return; 
        }
        try {
            const res = calculateBazi(input);
            setInitialAnalysis(res);
        } catch (error) {
            console.error("八字計算錯誤:", error);
            setInitialAnalysis(null); 
        }
    }, [input, isSubmitted, allInputsValid]);

    const handleSubmit = () => { if (allInputsValid) setIsSubmitted(true); };
    
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setInput(p => ({ 
            ...p, 
            [name]: ['year', 'month', 'day', 'hour'].includes(name) ? (value === '' ? '' : parseInt(value)) : value 
        }));
        setIsSubmitted(false); 
    };

    const PillarDisplay = ({ label, data }) => (
        <div className="flex flex-col items-center border-r last:border-r-0 border-indigo-100 p-2 min-w-[90px] w-[90px]">
            <div className="text-xs text-gray-500 mb-1">{label}</div>
            <div className="text-sm text-gray-600 h-4 font-medium">{data.tenGod}</div>
            <div className={`text-2xl font-bold my-1 ${label === '日柱' ? 'text-indigo-700 bg-indigo-50 px-2 rounded' : 'text-gray-800'}`}>{data.stem}</div>
            <div className="text-2xl font-bold text-gray-800 mb-1">{data.branch}</div>
            <div className="text-sm text-red-600 font-medium mb-2">{data.twelveStage}</div>
            
            <div className="w-full text-center border-t border-dashed border-gray-200 pt-1 space-y-1">
                {data.hidden.map((h, i) => (
                    <div key={i} className="flex justify-between px-1 text-sm"> 
                        <span className="text-gray-500">{h.stem}</span><span className="text-gray-600 font-medium">{h.god}</span>
                    </div>
                ))}
            </div>

            <div className="min-h-[24px] text-red-600 text-[10px] font-medium pt-1 break-words leading-tight w-full text-center">
                {data.shenSha && data.shenSha.length > 0 ? data.shenSha.map(s => <div key={s}>{s}</div>) : ''}
            </div>
        </div>
    );

    return (
        <div className="p-4 bg-gray-50 min-h-screen font-sans max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold text-indigo-800 mb-4">八字命理排盤系統</h1>
            
            <div className="bg-white p-4 rounded shadow mb-6">
                <h2 className="font-bold text-gray-700 border-b pb-2 mb-4">1. 輸入資料</h2>
                <div className="w-full mb-4">
                    <label className="text-xs text-gray-500">姓名</label>
                    <input type="text" name="name" value={input.name} onChange={handleInputChange} className="w-full border rounded p-1" placeholder="輸入姓名" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                    <div><label className="text-xs text-gray-500">西曆年</label><input type="number" name="year" value={input.year === 0 ? '' : input.year} onChange={handleInputChange} className="w-full border rounded p-1" /></div>
                    <div><label className="text-xs text-gray-500">月</label><input type="number" name="month" value={input.month === 0 ? '' : input.month} onChange={handleInputChange} className="w-full border rounded p-1" /></div>
                    <div><label className="text-xs text-gray-500">日</label><input type="number" name="day" value={input.day === 0 ? '' : input.day} onChange={handleInputChange} className="w-full border rounded p-1" /></div>
                    <div><label className="text-xs text-gray-500">時</label><input type="number" name="hour" value={input.hour === 0 ? '' : input.hour} onChange={handleInputChange} className="w-full border rounded p-1" /></div>
                    <div><label className="text-xs text-gray-500">性別</label><select name="gender" value={input.gender} onChange={handleInputChange} className="w-full border rounded p-1"><option value="男">男</option><option value="女">女</option></select></div>
                </div>
                <button onClick={handleSubmit} disabled={!allInputsValid} className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:bg-indigo-300">開始排盤</button>
            </div>

            {initialAnalysis && isSubmitted && (
                <div className="bg-white p-4 rounded shadow mb-6 pb-8">
                    <h2 className="font-bold text-gray-700 border-b pb-2 mb-4">2. 命盤資訊</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm bg-gray-50 p-3 rounded">
                        <div className="md:col-span-2 flex items-center">
                            {input.name && (
                                <>
                                    <span className="text-gray-500 mr-2">姓名：</span>
                                    <span className="font-bold text-xl text-indigo-800 mr-4">{input.name}</span>
                                </>
                            )}
                            <span className={`px-3 py-1 text-sm rounded-full font-bold ${input.gender === '男' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                                {input.gender === '男' ? '乾造' : '坤造'}
                            </span>
                        </div>
                        
                        <div><span className="text-gray-500">西曆：</span>{initialAnalysis.solarDateStr}</div>
                        <div><span className="text-gray-500">農曆：</span>{initialAnalysis.lunarDateStr}</div>
                        
                        <div className="md:col-span-2 text-indigo-700 font-medium">{initialAnalysis.jieDescription}</div>
                        
                        <div className="md:col-span-2 text-gray-600">{initialAnalysis.qiyunString}</div>
                        <div className="md:col-span-2 text-red-600 font-bold text-lg">
                            逢 {initialAnalysis.qiyunStartPillarYearString} 
                        </div>
                    </div>

                    <h3 className="text-sm font-bold text-gray-600 mb-2 mt-4 border-t pt-2">五行旺相休囚死 (以月支 {initialAnalysis.chart.month.branch} 為令)</h3>
                    <div className="mb-4 flex gap-2 justify-center text-xs">
                        {Object.entries(initialAnalysis.wxXqs).map(([el, status]) => (
                            <div key={el} className={`px-2 py-1 rounded border ${status === '旺' || status === '相' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
                                {el}: <span className="font-bold">{status}</span>
                            </div>
                        ))}
                    </div>

                    <div className="mb-4 text-sm bg-yellow-50 border border-yellow-200 p-3 rounded text-yellow-800">
                        <h4 className="font-bold text-yellow-900 mb-1 border-b border-yellow-200 pb-1">系統判定</h4>
                        <div className="whitespace-pre-line font-medium leading-relaxed">
                            {initialAnalysis.explanation}
                        </div>
                    </div>

                    <div className="flex justify-center mb-6 overflow-x-auto border rounded p-2">
                        <PillarDisplay label="年柱" data={initialAnalysis.chart.year} />
                        <PillarDisplay label="月柱" data={initialAnalysis.chart.month} />
                        <PillarDisplay label="日柱" data={initialAnalysis.chart.day} />
                        <PillarDisplay label="時柱" data={initialAnalysis.chart.hour} />
                    </div>

                    {/* 大運與流年對照區塊 */}
                    <h3 className="text-lg font-bold text-gray-700 mb-3 mt-8 border-l-4 border-indigo-500 pl-2">大運與流年 (計算至百歲)</h3>
                    <div className="flex overflow-x-auto gap-4 pb-4 snap-x">
                        {initialAnalysis.daYun.map((yun, i) => (
                            <div key={i} className="flex flex-col bg-white border border-indigo-100 rounded-lg shadow-sm min-w-[240px] snap-start">
                                {/* 大運標頭 */}
                                <div className="bg-indigo-50 p-3 rounded-t-lg flex justify-between items-center border-b border-indigo-100">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-gray-500">{yun.calYear} 年起</span>
                                        <span className="text-lg font-bold text-indigo-800">{yun.age} 歲</span>
                                    </div>
                                    <div className="flex gap-2 text-center">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-indigo-600 font-medium">{yun.tenGod}</span>
                                            <span className="text-2xl font-bold text-gray-800">{yun.stem}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-xs text-red-600 font-medium">{yun.branchMainTenGod}</span>
                                            <span className="text-2xl font-bold text-gray-800">{yun.branch}</span>
                                        </div>
                                    </div>
                                </div>
                                {/* 10年流年清單 */}
                                <div className="p-2 bg-white rounded-b-lg">
                                    {yun.liuNian.map((ln, idx) => (
                                        <div key={ln.year} className={`flex justify-between items-center text-sm px-2 py-1.5 ${idx !== 9 ? 'border-b border-gray-100' : ''} hover:bg-gray-50 transition-colors`}>
                                            <span className="text-gray-400 font-mono text-xs w-10">{ln.year}</span>
                                            <span className="text-gray-600 font-medium w-8 text-center">{ln.age}歲</span>
                                            <span className="font-bold text-gray-800 w-8 text-right tracking-widest">{ln.pillar}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    
                </div>
            )}
        </div>
    );
}