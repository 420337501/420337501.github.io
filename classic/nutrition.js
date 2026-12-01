// Per 100 g of edible ingredient; USDA SR Legacy (April 2018) plus cited manufacturer labels.
// No network request is needed when using the cookbook.
(()=>{
'use strict';
const foods = {
"鸡胸肉": {"kcal": 120.0, "protein": 22.5, "fat": 2.62, "carbs": 0.0, "fdcId": "171077", "description": "Chicken, broiler or fryers, breast, skinless, boneless, meat only, raw", "source": "https://fdc.nal.usda.gov/food-details/171077/nutrients", "note": "生鸡胸肉，去骨去皮，无额外注入盐水"},
"白胡椒粉": {"kcal": 296.0, "protein": 10.4, "fat": 2.12, "carbs": 68.61, "fdcId": "170933", "description": "Spices, pepper, white", "source": "https://fdc.nal.usda.gov/food-details/170933/nutrients", "note": "白胡椒粉"},
"料酒": {"kcal": 134.0, "protein": 0.5, "fat": 0.0, "carbs": 5.0, "fdcId": "167723", "description": "Alcoholic beverage, rice (sake)", "source": "https://fdc.nal.usda.gov/food-details/167723/nutrients", "note": "以 USDA 米酒（清酒）近似；实际料酒品牌、糖盐及酒精含量不同，未扣烹调挥发损失"},
"水": {"kcal": 0, "protein": 0, "fat": 0, "carbs": 0, "description": "Plain water", "source": "https://fdc.nal.usda.gov/download-datasets/", "note": "水不增加热量；浸泡液用后倒掉"},

  "鸡蛋液": {
  "kcal": 143,
  "protein": 12.56,
  "fat": 9.51,
  "carbs": 0.72,
  "fdcId": "171287",
  "description": "Egg, whole, raw, fresh",
  "source": "https://fdc.nal.usda.gov/food-details/171287/nutrients",
  "note": "生全蛋液按去壳重量；半个约 25 g，实际称量为准"
},
  "干意面": {
    "kcal": 371.0,
    "protein": 13.04,
    "fat": 1.51,
    "carbs": 74.67,
    "fdcId": "169736",
    "description": "Pasta, dry, enriched",
    "source": "https://fdc.nal.usda.gov/food-details/169736/nutrients",
    "note": "普通小麦干意面，按未煮重量"
  },
  "免预煮千层面片": {
    "kcal": 371.0,
    "protein": 13.04,
    "fat": 1.51,
    "carbs": 74.67,
    "fdcId": "169736",
    "description": "Pasta, dry, enriched",
    "source": "https://fdc.nal.usda.gov/food-details/169736/nutrients",
    "note": "面片以普通小麦干意面近似"
  },
  "牛肉末": {
    "kcal": 176.0,
    "protein": 20.0,
    "fat": 10.0,
    "carbs": 0.0,
    "fdcId": "174030",
    "description": "Beef, ground, 90% lean meat / 10% fat, raw",
    "source": "https://fdc.nal.usda.gov/food-details/174030/nutrients",
    "note": "生牛肉末，约 90% 瘦肉、10% 脂肪"
  },
  "番茄罐头": {
    "kcal": 16.0,
    "protein": 0.79,
    "fat": 0.25,
    "carbs": 3.47,
    "fdcId": "170051",
    "description": "Tomatoes, red, ripe, canned, packed in tomato juice",
    "source": "https://fdc.nal.usda.gov/food-details/170051/nutrients",
    "note": "罐装番茄连汁，不用浓缩番茄膏"
  },
  "洋葱": {
    "kcal": 40.0,
    "protein": 1.1,
    "fat": 0.1,
    "carbs": 9.34,
    "fdcId": "170000",
    "description": "Onions, raw",
    "source": "https://fdc.nal.usda.gov/food-details/170000/nutrients",
    "note": ""
  },
  "胡萝卜": {
    "kcal": 41.0,
    "protein": 0.93,
    "fat": 0.24,
    "carbs": 9.58,
    "fdcId": "170393",
    "description": "Carrots, raw",
    "source": "https://fdc.nal.usda.gov/food-details/170393/nutrients",
    "note": ""
  },
  "大蒜": {
    "kcal": 149.0,
    "protein": 6.36,
    "fat": 0.5,
    "carbs": 33.06,
    "fdcId": "169230",
    "description": "Garlic, raw",
    "source": "https://fdc.nal.usda.gov/food-details/169230/nutrients",
    "note": ""
  },
  "橄榄油": {
    "kcal": 884.0,
    "protein": 0.0,
    "fat": 100.0,
    "carbs": 0.0,
    "fdcId": "171413",
    "description": "Oil, olive, salad or cooking",
    "source": "https://fdc.nal.usda.gov/food-details/171413/nutrients",
    "note": "橄榄油按 0.90 g/ml 换算",
    "density": 0.9
  },
  "帕尔马干酪": {
    "kcal": 392.0,
    "protein": 35.75,
    "fat": 25.0,
    "carbs": 3.22,
    "fdcId": "170848",
    "description": "Cheese, parmesan, hard",
    "source": "https://fdc.nal.usda.gov/food-details/170848/nutrients",
    "note": "硬质帕尔马干酪"
  },
  "盐": {
    "kcal": 0.0,
    "protein": 0.0,
    "fat": 0.0,
    "carbs": 0.0,
    "fdcId": "173468",
    "description": "Salt, table",
    "source": "https://fdc.nal.usda.gov/food-details/173468/nutrients",
    "note": ""
  },
  "黑胡椒": {
    "kcal": 251.0,
    "protein": 10.39,
    "fat": 3.26,
    "carbs": 63.95,
    "fdcId": "170931",
    "description": "Spices, pepper, black",
    "source": "https://fdc.nal.usda.gov/food-details/170931/nutrients",
    "note": ""
  },
  "面包糠": {
    "kcal": 395.0,
    "protein": 13.35,
    "fat": 5.3,
    "carbs": 71.98,
    "fdcId": "174928",
    "description": "Bread, crumbs, dry, grated, plain",
    "source": "https://fdc.nal.usda.gov/food-details/174928/nutrients",
    "note": "原味干面包糠"
  },
  "牛奶": {
    "kcal": 61.0,
    "protein": 3.15,
    "fat": 3.27,
    "carbs": 4.78,
    "fdcId": "172217",
    "description": "Milk, whole, 3.25% milkfat, without added vitamin A and vitamin D",
    "source": "https://fdc.nal.usda.gov/food-details/172217/nutrients",
    "note": "全脂牛奶，约 3.25% 脂肪，按 1.03 g/ml 换算",
    "density": 1.03
  },
  "小番茄": {
    "kcal": 18.0,
    "protein": 0.88,
    "fat": 0.2,
    "carbs": 3.89,
    "fdcId": "170457",
    "description": "Tomatoes, red, ripe, raw, year round average",
    "source": "https://fdc.nal.usda.gov/food-details/170457/nutrients",
    "note": "小番茄以生鲜红番茄近似"
  },
  "新鲜罗勒": {
    "kcal": 23.0,
    "protein": 3.15,
    "fat": 0.64,
    "carbs": 2.65,
    "fdcId": "172232",
    "description": "Basil, fresh",
    "source": "https://fdc.nal.usda.gov/food-details/172232/nutrients",
    "note": ""
  },
  "金枪鱼罐头": {
    "kcal": 86.0,
    "protein": 19.44,
    "fat": 0.96,
    "carbs": 0.0,
    "fdcId": "173709",
    "description": "Fish, tuna, light, canned in water, drained solids (Includes foods for USDA's Food Distribution Program)",
    "source": "https://fdc.nal.usda.gov/food-details/173709/nutrients",
    "note": "水浸金枪鱼，按沥干重量；油浸款会不同"
  },
  "蘑菇": {
    "kcal": 22.0,
    "protein": 3.09,
    "fat": 0.34,
    "carbs": 3.26,
    "fdcId": "169251",
    "description": "Mushrooms, white, raw",
    "source": "https://fdc.nal.usda.gov/food-details/169251/nutrients",
    "note": "生鲜白蘑菇"
  },
  "淡奶油": {
    "kcal": 340.0,
    "protein": 2.84,
    "fat": 36.08,
    "carbs": 2.84,
    "fdcId": "170859",
    "description": "Cream, fluid, heavy whipping",
    "source": "https://fdc.nal.usda.gov/food-details/170859/nutrients",
    "note": "液态奶油，约 36% 脂肪，按 1.01 g/ml 换算",
    "density": 1.01
  },
  "黄油": {
    "kcal": 717.0,
    "protein": 0.85,
    "fat": 81.11,
    "carbs": 0.06,
    "fdcId": "173430",
    "description": "Butter, without salt",
    "source": "https://fdc.nal.usda.gov/food-details/173430/nutrients",
    "note": "无盐黄油"
  },
  "鸡腿肉": {
    "kcal": 121.0,
    "protein": 19.66,
    "fat": 4.12,
    "carbs": 0.0,
    "fdcId": "173627",
    "description": "Chicken, broilers or fryers, dark meat, thigh, meat only, raw",
    "source": "https://fdc.nal.usda.gov/food-details/173627/nutrients",
    "note": "生鸡腿肉，去骨去皮"
  },
  "虾仁": {
    "kcal": 85.0,
    "protein": 20.1,
    "fat": 0.51,
    "carbs": 0.0,
    "fdcId": "175179",
    "description": "Crustaceans, shrimp, raw",
    "source": "https://fdc.nal.usda.gov/food-details/175179/nutrients",
    "note": "生虾仁，按去壳可食部分"
  },
  "切达芝士": {
    "kcal": 403.0,
    "protein": 22.87,
    "fat": 33.31,
    "carbs": 3.37,
    "fdcId": "173414",
    "description": "Cheese, cheddar (Includes foods for USDA's Food Distribution Program)",
    "source": "https://fdc.nal.usda.gov/food-details/173414/nutrients",
    "note": "普通全脂切达芝士"
  },
  "马苏里拉芝士": {
    "kcal": 318.0,
    "protein": 21.6,
    "fat": 24.64,
    "carbs": 2.47,
    "fdcId": "170846",
    "description": "Cheese, mozzarella, whole milk, low moisture",
    "source": "https://fdc.nal.usda.gov/food-details/170846/nutrients",
    "note": "全脂低水分马苏里拉，适合焗烤的款式"
  },
  "松子": {
    "kcal": 673.0,
    "protein": 13.69,
    "fat": 68.37,
    "carbs": 13.08,
    "fdcId": "170591",
    "description": "Nuts, pine nuts, dried",
    "source": "https://fdc.nal.usda.gov/food-details/170591/nutrients",
    "note": ""
  },
  "瓶装青酱": {
    "kcal": 426.0,
    "protein": 5.0,
    "fat": 42.42,
    "carbs": 6.14,
    "fdcId": "171580",
    "description": "Sauce, pesto, ready-to-serve, shelf stable",
    "source": "https://fdc.nal.usda.gov/food-details/171580/nutrients",
    "note": "以 USDA 常温成品青酱近似，品牌含油量差异较大"
  },
  "欧芹": {
    "kcal": 36.0,
    "protein": 2.97,
    "fat": 0.79,
    "carbs": 6.33,
    "fdcId": "170416",
    "description": "Parsley, fresh",
    "source": "https://fdc.nal.usda.gov/food-details/170416/nutrients",
    "note": ""
  },
  "辣椒碎": {
    "kcal": 318.0,
    "protein": 12.01,
    "fat": 17.27,
    "carbs": 56.63,
    "fdcId": "170932",
    "description": "Spices, pepper, red or cayenne",
    "source": "https://fdc.nal.usda.gov/food-details/170932/nutrients",
    "note": "以干红辣椒粉近似；按配方含可选辣椒计算"
  },
  "柠檬汁": {
    "kcal": 22.0,
    "protein": 0.35,
    "fat": 0.24,
    "carbs": 6.9,
    "fdcId": "167747",
    "description": "Lemon juice, raw",
    "source": "https://fdc.nal.usda.gov/food-details/167747/nutrients",
    "note": "鲜柠檬汁按 1.03 g/ml 换算",
    "density": 1.03
  },
  "柠檬皮屑": {
    "kcal": 47.0,
    "protein": 1.5,
    "fat": 0.3,
    "carbs": 16.0,
    "fdcId": "167749",
    "description": "Lemon peel, raw",
    "source": "https://fdc.nal.usda.gov/food-details/167749/nutrients",
    "note": ""
  },
  "巴氏杀菌蛋黄液": {
    "kcal": 296.0,
    "protein": 15.53,
    "fat": 25.6,
    "carbs": 0.81,
    "fdcId": "173421",
    "description": "Egg, yolk, raw, frozen, pasteurized",
    "source": "https://fdc.nal.usda.gov/food-details/173421/nutrients",
    "note": "无糖、无盐的巴氏杀菌蛋黄液"
  },
  "佩科里诺干酪": {
    "kcal": 387.0,
    "protein": 31.8,
    "fat": 26.94,
    "carbs": 3.63,
    "fdcId": "171249",
    "description": "Cheese, romano",
    "source": "https://fdc.nal.usda.gov/food-details/171249/nutrients",
    "note": "以 Romano 硬质干酪近似"
  },
  "牛肉片": {
    "kcal": 131.0,
    "protein": 22.09,
    "fat": 4.08,
    "carbs": 0.0,
    "fdcId": "174055",
    "description": "Beef, top sirloin, steak, separable lean only, trimmed to 1/8\" fat, all grades, raw",
    "source": "https://fdc.nal.usda.gov/food-details/174055/nutrients",
    "note": "生西冷瘦肉，以去掉可见肥肉的牛肉片近似"
  },
  "彩椒": {
    "kcal": 26.0,
    "protein": 0.99,
    "fat": 0.3,
    "carbs": 6.03,
    "fdcId": "170108",
    "description": "Peppers, sweet, red, raw",
    "source": "https://fdc.nal.usda.gov/food-details/170108/nutrients",
    "note": "以生红甜椒近似"
  },
  "生抽": {
    "kcal": 53.0,
    "protein": 8.14,
    "fat": 0.57,
    "carbs": 4.93,
    "fdcId": "174277",
    "description": "Soy sauce made from soy and wheat (shoyu)",
    "source": "https://fdc.nal.usda.gov/food-details/174277/nutrients",
    "note": "以普通酱油近似，按 1.07 g/ml 换算",
    "density": 1.07
  },
  "蚝油": {
    "kcal": 51.0,
    "protein": 1.35,
    "fat": 0.25,
    "carbs": 10.92,
    "fdcId": "174529",
    "description": "Sauce, oyster, ready-to-serve",
    "source": "https://fdc.nal.usda.gov/food-details/174529/nutrients",
    "note": "以成品蚝油近似，品牌糖含量会不同"
  },
  "玉米淀粉": {
    "kcal": 381.0,
    "protein": 0.26,
    "fat": 0.05,
    "carbs": 91.27,
    "fdcId": "169698",
    "description": "Cornstarch",
    "source": "https://fdc.nal.usda.gov/food-details/169698/nutrients",
    "note": ""
  },
  "植物油": {
    "kcal": 884.0,
    "protein": 0.0,
    "fat": 100.0,
    "carbs": 0.0,
    "fdcId": "172336",
    "description": "Oil, canola",
    "source": "https://fdc.nal.usda.gov/food-details/172336/nutrients",
    "note": "以菜籽油近似，按 0.93 g/ml 换算",
    "density": 0.93
  },
  "南瓜": {
    "kcal": 26.0,
    "protein": 1.0,
    "fat": 0.1,
    "carbs": 6.5,
    "fdcId": "168448",
    "description": "Pumpkin, raw",
    "source": "https://fdc.nal.usda.gov/food-details/168448/nutrients",
    "note": "生南瓜可食部分，品种会影响结果"
  },
  "低筋面粉": {
    "kcal": 362.0,
    "protein": 8.2,
    "fat": 0.86,
    "carbs": 78.03,
    "fdcId": "169723",
    "description": "Wheat flour, white, cake, enriched",
    "source": "https://fdc.nal.usda.gov/food-details/169723/nutrients",
    "note": "以蛋糕用小麦粉近似"
  },
  "菠菜": {
    "kcal": 23.0,
    "protein": 2.86,
    "fat": 0.39,
    "carbs": 3.63,
    "fdcId": "168462",
    "description": "Spinach, raw",
    "source": "https://fdc.nal.usda.gov/food-details/168462/nutrients",
    "note": "按焯水前生菠菜重量"
  },
  "大米": {
    "kcal": 365.0,
    "protein": 7.13,
    "fat": 0.66,
    "carbs": 79.95,
    "fdcId": "169756",
    "description": "Rice, white, long-grain, regular, raw, unenriched",
    "source": "https://fdc.nal.usda.gov/food-details/169756/nutrients",
    "note": "生白米，按煮饭前重量；不是熟饭重量"
  },
  "细挂面": {
    "kcal": 356.0,
    "protein": 11.35,
    "fat": 0.81,
    "carbs": 74.1,
    "fdcId": "168908",
    "description": "Noodles, japanese, somen, dry",
    "source": "https://fdc.nal.usda.gov/food-details/168908/nutrients",
    "note": "以 USDA 日式干小麦细面近似；盐及营养随品牌变化，按干重"
  },
  "花生酱": {
    "kcal": 598.0,
    "protein": 22.21,
    "fat": 51.36,
    "carbs": 22.31,
    "fdcId": "172470",
    "description": "Peanut butter, smooth style, without salt",
    "source": "https://fdc.nal.usda.gov/food-details/172470/nutrients",
    "note": "无盐顺滑花生酱；含糖或加油产品需按标签调整"
  },
  "嫩豆腐": {
    "kcal": 61.0,
    "protein": 7.17,
    "fat": 3.69,
    "carbs": 1.18,
    "fdcId": "172449",
    "description": "Tofu, soft, prepared with calcium sulfate and magnesium chloride (nigari)",
    "source": "https://fdc.nal.usda.gov/food-details/172449/nutrients",
    "note": "以软豆腐近似，不同凝固剂及品牌差异较大"
  },
  "土豆": {
    "kcal": 77.0,
    "protein": 2.05,
    "fat": 0.09,
    "carbs": 17.49,
    "fdcId": "170026",
    "description": "Potatoes, flesh and skin, raw",
    "source": "https://fdc.nal.usda.gov/food-details/170026/nutrients",
    "note": "生土豆可食部分，去皮后的实际用量"
  },
  "咖喱粉": {
    "kcal": 325.0,
    "protein": 14.29,
    "fat": 14.01,
    "carbs": 55.83,
    "fdcId": "170924",
    "description": "Spices, curry powder",
    "source": "https://fdc.nal.usda.gov/food-details/170924/nutrients",
    "note": "纯咖喱香辛料粉，不等同于含油咖喱块；品牌配方不同"
  },
  "猪肉末": {
    "kcal": 263.0,
    "protein": 16.88,
    "fat": 21.19,
    "carbs": 0.0,
    "fdcId": "167902",
    "description": "Pork, fresh, ground, raw",
    "source": "https://fdc.nal.usda.gov/food-details/167902/nutrients",
    "note": "生猪肉末；USDA 普通肉末近似，实际肥瘦影响热量"
  },
  "云吞皮": {
    "kcal": 291.0,
    "protein": 9.8,
    "fat": 1.5,
    "carbs": 57.9,
    "fdcId": "172802",
    "description": "Wonton wrappers (includes egg roll wrappers)",
    "source": "https://fdc.nal.usda.gov/food-details/172802/nutrients",
    "note": "生云吞皮，以 USDA 云吞/春卷皮近似；按实称重量"
  },
  "姜": {
    "kcal": 80.0,
    "protein": 1.82,
    "fat": 0.75,
    "carbs": 17.77,
    "fdcId": "169231",
    "description": "Ginger root, raw",
    "source": "https://fdc.nal.usda.gov/food-details/169231/nutrients",
    "note": "生姜可食部分"
  },
  "小葱": {
    "kcal": 32.0,
    "protein": 1.83,
    "fat": 0.19,
    "carbs": 7.34,
    "fdcId": "170005",
    "description": "Onions, spring or scallions (includes tops and bulb), raw",
    "source": "https://fdc.nal.usda.gov/food-details/170005/nutrients",
    "note": "生小葱可食部分"
  },
  "香油": {
    "kcal": 884.0,
    "protein": 0.0,
    "fat": 100.0,
    "carbs": 0.0,
    "fdcId": "171016",
    "description": "Oil, sesame, salad or cooking",
    "source": "https://fdc.nal.usda.gov/food-details/171016/nutrients",
    "note": "芝麻油，按 USDA 13.6 g/15 ml 近似为 0.91 g/ml；含芝麻",
    "density": 0.91
  },
  "白砂糖": {
    "kcal": 387.0,
    "protein": 0.0,
    "fat": 0.0,
    "carbs": 99.98,
    "fdcId": "169655",
    "description": "Sugars, granulated",
    "source": "https://fdc.nal.usda.gov/food-details/169655/nutrients",
    "note": "普通白砂糖"
  },
  "成熟芒果果肉": {
    "kcal": 60.0,
    "protein": 0.82,
    "fat": 0.38,
    "carbs": 14.98,
    "fdcId": "169910",
    "description": "Mangos, raw",
    "source": "https://fdc.nal.usda.gov/food-details/169910/nutrients",
    "note": "生鲜成熟芒果，去皮去核后的可食果肉重量"
  },
  "百香果果肉": {
    "kcal": 97.0,
    "protein": 2.2,
    "fat": 0.7,
    "carbs": 23.38,
    "fdcId": "169108",
    "description": "Passion-fruit, (granadilla), purple, raw",
    "source": "https://fdc.nal.usda.gov/food-details/169108/nutrients",
    "note": "以紫皮百香果带籽可食果肉近似；无糖滤籽果汁的营养不同"
  },
  "猪颊培根": {
    "kcal": 647,
    "protein": 10,
    "fat": 69,
    "carbs": 0.2,
    "description": "Valtiberino Guanciale Stagionato, label per 100 g",
    "source": "https://www.valtiberino.com/wp-content/uploads/2025/01/Valtiberino-Catalogo-Salumificio-IT.pdf",
    "note": "猪颊培根参考 Valtiberino 产品标签；不同品牌肥瘦差异较大，煎出的油全部计入"
  },
  "温和咖喱块": {
    "kcal": 478,
    "protein": 6.5,
    "fat": 29,
    "carbs": 44,
    "description": "S&B Golden Curry Sauce Mix Mild 92g, Europe label, per 100g",
    "source": "https://www.sbfoods-worldwide.com/products/search/004.html",
    "note": "以 S&B Golden Curry Mild 欧洲版每 100 g 标签近似；不同品牌及地区包装配方不同，按实际标签另算。含小麦及复合香辛料。"
  }
};
foods['白洋葱']={...foods['洋葱'],note:'以生洋葱数据近似，按去皮净重'};
foods['红洋葱']={...foods['洋葱'],note:'以生洋葱数据近似，按去皮净重'};
foods["红糖"]={"fdcId": "168833", "description": "Sugars, brown", "source": "https://fdc.nal.usda.gov/food-details/168833/nutrients", "note": "以 USDA brown sugar 近似，品牌及含水量有差异", "fat": 0.0, "carbs": 98.09, "kcal": 380.0, "protein": 0.12};
foods["中筋面粉"]={"fdcId": "169761", "description": "Wheat flour, white, all-purpose, unenriched", "source": "https://fdc.nal.usda.gov/food-details/169761/nutrients", "note": "普通白小麦中筋面粉，按未烘烤重量", "fat": 0.98, "carbs": 76.31, "kcal": 364.0, "protein": 10.33};
foods["原味全脂希腊酸奶"]={"fdcId": "171304", "description": "Yogurt, Greek, plain, whole milk", "source": "https://fdc.nal.usda.gov/food-details/171304/nutrients", "note": "以原味全脂希腊酸奶近似，不是稀酸奶", "protein": 9.0, "fat": 5.0, "carbs": 3.98, "kcal": 97.0};
foods["肉桂粉"]={"fdcId": "171320", "description": "Spices, cinnamon, ground", "source": "https://fdc.nal.usda.gov/food-details/171320/nutrients", "note": "干燥研磨肉桂", "protein": 3.99, "fat": 1.24, "carbs": 80.59, "kcal": 247.0};
foods["香草精"]={"fdcId": "173471", "description": "Vanilla extract", "source": "https://fdc.nal.usda.gov/food-details/173471/nutrients", "note": "通用香草提取液近似；1 茶匙 4.2 g 按约 5 ml 换算", "fat": 0.06, "carbs": 12.65, "kcal": 288.0, "protein": 0.06, "density": 0.84};
foods["熟香蕉果肉"]={"fdcId": "173944", "description": "Bananas, raw", "source": "https://fdc.nal.usda.gov/food-details/173944/nutrients", "note": "去皮可食部分；以通用生香蕉数据近似熟香蕉", "carbs": 22.84, "kcal": 89.0, "protein": 1.09, "fat": 0.33};
foods["小苏打"]={"fdcId": "175040", "description": "Leavening agents, baking soda", "source": "https://fdc.nal.usda.gov/food-details/175040/nutrients", "note": "食品级碳酸氢钠", "fat": 0.0, "carbs": 0.0, "kcal": 0.0, "protein": 0.0};
foods["泡打粉"]={"fdcId": "172804", "description": "Leavening agents, baking powder, double-acting, straight phosphate", "source": "https://fdc.nal.usda.gov/food-details/172804/nutrients", "note": "以双效磷酸盐泡打粉近似；不同产品配方存在差异", "fat": 0.0, "carbs": 24.1, "kcal": 51.0, "protein": 0.1};
const keys = ['kcal','protein','fat','carbs'];
function estimate(recipe){
  if(!Number.isFinite(recipe.baseServings)||recipe.baseServings<=0)throw new Error('无效的基础份数');
  const total={kcal:0,protein:0,fat:0,carbs:0};
  for(const ingredient of recipe.ingredients){
    const food=foods[ingredient.name];
    if(!food)throw new Error('缺少营养数据：'+ingredient.name);
    if(!Number.isFinite(ingredient.amount)||ingredient.amount<0)throw new Error('无效食材用量');
    if(!['g','ml'].includes(ingredient.unit))throw new Error('不支持的食材单位');
    if(ingredient.unit==='ml'&&!Number.isFinite(food.density))throw new Error('缺少液体重量换算');
    const grams=ingredient.amount*(ingredient.unit==='ml'?food.density:1);
    for(const key of keys)total[key]+=grams/100*food[key];
  }
  const divisor=recipe.sliceCount || (recipe.batchRecipe?recipe.yieldGrams/recipe.servingGrams:recipe.baseServings);
  if(!Number.isFinite(divisor)||divisor<=0)throw new Error('无效的成品重量或食用份量');
  return Object.fromEntries(keys.map(key=>[key,total[key]/divisor]));
}
window.PASTA_NUTRITION={foods,estimate};
})();
