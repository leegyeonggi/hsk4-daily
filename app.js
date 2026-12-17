// HSK4 Daily Chinese - words + dialogue practice
// - Signup/Login (localStorage, no approval)
// - Mode select: word / dialogue
// - Word mode: Korean meaning MCQ, level progression, hint, review, extra sets
// - Dialogue mode: image/situation question + descriptive answer choices, level progression
// - Click-to-speak (Web Speech API, zh-CN) for Chinese text
// - CNY/KRW realtime rate on login screen (Naver endpoint with fallback)

const QUESTIONS_PER_SET = 10;
const STORAGE_KEY = "hsk4_daily_quiz_v3";

// Curated dialogue questions (based on user-provided material) with local photo/illustration mapping.
const DIALOGUE_BANK = [
  { id:"d1", level:1, prompt:"그림을 보고 알맞은 대답을 고르세요.", question:"男人在运动吗？", pinyin:"Nánrén zài yùndòng ma?", ko:"남자가 운동하고 있나요?", answerZh:"不是。男人在吃东西。", answerPinyin:"Bú shì. Nánrén zài chī dōngxi.", answerKo:"아닙니다. 남자는 음식을 먹고 있습니다.", options:[{zh:"不是。男人在吃东西。",pinyin:"Bú shì. Nánrén zài chī dōngxi.",ko:"아닙니다. 남자는 음식을 먹고 있습니다."},{zh:"是的，他在跑步。",pinyin:"Shì de, tā zài pǎobù.",ko:"네, 그는 달리고 있어요."},{zh:"不是，他在打篮球。",pinyin:"Bú shì, tā zài dǎ lánqiú.",ko:"아닙니다, 그는 농구를 하고 있어요."},{zh:"他在游泳。",pinyin:"Tā zài yóuyǒng.",ko:"그는 수영하고 있어요."}] },
  { id:"d2", level:1, prompt:"비교 표현을 고르세요.", question:"谁的雨伞比较短？", pinyin:"Shéi de yǔsǎn bǐjiào duǎn?", ko:"누구의 우산이 비교적 짧나요?", answerZh:"男人的雨伞比较短。", answerPinyin:"Nánrén de yǔsǎn bǐjiào duǎn.", answerKo:"남자의 우산이 비교적 짧습니다.", options:[{zh:"男人的雨伞比较短。",pinyin:"Nánrén de yǔsǎn bǐjiào duǎn.",ko:"남자의 우산이 비교적 짧습니다."},{zh:"女人的雨伞比较短。",pinyin:"Nǚrén de yǔsǎn bǐjiào duǎn.",ko:"여자의 우산이 비교적 짧습니다."},{zh:"两个人的雨伞都很短。",pinyin:"Liǎng gè rén de yǔsǎn dōu hěn duǎn.",ko:"두 사람의 우산 모두 아주 짧습니다."},{zh:"男人的雨伞比较长。",pinyin:"Nánrén de yǔsǎn bǐjiào cháng.",ko:"남자의 우산이 비교적 깁니다."}] },
  { id:"d3", level:1, prompt:"가격 표현을 고르세요.", question:"牛肉多少钱一斤？", pinyin:"Niúròu duōshao qián yì jīn?", ko:"소고기는 한 근에 얼마인가요?", answerZh:"牛肉三十四块钱一斤。", answerPinyin:"Niúròu sānshísì kuài qián yì jīn.", answerKo:"소고기는 한 근에 34위안입니다.", options:[{zh:"牛肉三十四块钱一斤。",pinyin:"Niúròu sānshísì kuài qián yì jīn.",ko:"소고기는 한 근에 34위안입니다."},{zh:"牛肉二十四块钱一斤。",pinyin:"Niúròu èrshísì kuài qián yì jīn.",ko:"소고기는 한 근에 24위안입니다."},{zh:"牛肉四十三块钱一斤。",pinyin:"Niúròu sìshísān kuài qián yì jīn.",ko:"소고기는 한 근에 43위안입니다."},{zh:"牛肉三十四块钱两斤。",pinyin:"Niúròu sānshísì kuài qián liǎng jīn.",ko:"소고기는 두 근에 34위안입니다."}] },

  { id:"d4", level:1, prompt:"위치 질문에 답해 보세요.", question:"小狗在哪儿？", pinyin:"Xiǎogǒu zài nǎr?", ko:"강아지는 어디에 있나요?", answerZh:"小狗在门前面。", answerPinyin:"Xiǎogǒu zài mén qiánmiàn.", answerKo:"강아지는 문 앞에 있습니다.", options:[{zh:"小狗在门前面。",pinyin:"Xiǎogǒu zài mén qiánmiàn.",ko:"강아지는 문 앞에 있습니다."},{zh:"小狗在桌子下面。",pinyin:"Xiǎogǒu zài zhuōzi xiàmiàn.",ko:"강아지는 책상 아래에 있습니다."},{zh:"小狗在椅子上面。",pinyin:"Xiǎogǒu zài yǐzi shàngmiàn.",ko:"강아지는 의자 위에 있습니다."},{zh:"小狗在商店里。",pinyin:"Xiǎogǒu zài shāngdiàn lǐ.",ko:"강아지는 가게 안에 있습니다."}] },
  { id:"d5", level:1, prompt:"선물/행동 표현을 고르세요.", question:"男人送给女孩子什么？", pinyin:"Nánrén sòng gěi nǚ háizi shénme?", ko:"남자가 여자아이에게 무엇을 선물하나요?", answerZh:"男人送给女孩子一顶帽子。", answerPinyin:"Nánrén sòng gěi nǚ háizi yì dǐng màozi.", answerKo:"남자가 여자아이에게 모자 하나를 선물합니다.", options:[{zh:"男人送给女孩子一顶帽子。",pinyin:"Nánrén sòng gěi nǚ háizi yì dǐng màozi.",ko:"남자가 여자아이에게 모자 하나를 선물합니다."},{zh:"男人送给女孩子一本书。",pinyin:"Nánrén sòng gěi nǚ háizi yì běn shū.",ko:"남자가 여자아이에게 책 한 권을 선물합니다."},{zh:"男人送给女孩子一部手机。",pinyin:"Nánrén sòng gěi nǚ háizi yí bù shǒujī.",ko:"남자가 여자아이에게 휴대폰 한 대를 선물합니다."},{zh:"男人送给女孩子一束花。",pinyin:"Nánrén sòng gěi nǚ háizi yí shù huā.",ko:"남자가 여자아이에게 꽃다발을 선물합니다."}] },
  { id:"d6", level:1, prompt:"가격을 고르세요.", question:"大杯的咖啡多少钱？", pinyin:"Dà bēi de kāfēi duōshao qián?", ko:"큰 컵 커피는 얼마인가요?", answerZh:"大杯的咖啡三十二块钱。", answerPinyin:"Dà bēi de kāfēi sānshí'èr kuài qián.", answerKo:"큰 컵 커피는 32위안입니다.", options:[{zh:"大杯的咖啡三十二块钱。",pinyin:"Dà bēi de kāfēi sānshí'èr kuài qián.",ko:"큰 컵 커피는 32위안입니다."},{zh:"大杯的咖啡二十三块钱。",pinyin:"Dà bēi de kāfēi èrshísān kuài qián.",ko:"큰 컵 커피는 23위안입니다."},{zh:"大杯的咖啡三十二块钱两杯。",pinyin:"Dà bēi de kāfēi sānshí'èr kuài qián liǎng bēi.",ko:"큰 컵 커피 두 잔이 32위안입니다."},{zh:"大杯的咖啡三十块钱。",pinyin:"Dà bēi de kāfēi sānshí kuài qián.",ko:"큰 컵 커피는 30위안입니다."}] },
  { id:"d7", level:1, prompt:"상황을 보고 맞는 답을 고르세요.", question:"女的在做菜吗？", pinyin:"Nǚ de zài zuò cài ma?", ko:"여자는 요리를 하고 있나요?", answerZh:"不是，女的在看报纸。", answerPinyin:"Bú shì, nǚ de zài kàn bàozhǐ.", answerKo:"아닙니다, 여자는 신문을 보고 있습니다.", options:[{zh:"不是，女的在看报纸。",pinyin:"Bú shì, nǚ de zài kàn bàozhǐ.",ko:"아닙니다, 여자는 신문을 보고 있습니다."},{zh:"是的，女的在做菜。",pinyin:"Shì de, nǚ de zài zuò cài.",ko:"네, 여자는 요리하고 있어요."},{zh:"不是，女的在洗手。",pinyin:"Bú shì, nǚ de zài xǐshǒu.",ko:"아닙니다, 여자는 손을 씻고 있어요."},{zh:"不是，女的在打电话。",pinyin:"Bú shì, nǚ de zài dǎ diànhuà.",ko:"아닙니다, 여자는 전화하고 있어요."}] },
  { id:"d8", level:1, prompt:"위치 표현을 고르세요.", question:"眼镜的旁边有什么？", pinyin:"Yǎnjìng de pángbiān yǒu shénme?", ko:"안경 옆에 무엇이 있나요?", answerZh:"眼镜的旁边有报纸。", answerPinyin:"Yǎnjìng de pángbiān yǒu bàozhǐ.", answerKo:"안경 옆에 신문이 있습니다.", options:[{zh:"眼镜的旁边有报纸。",pinyin:"Yǎnjìng de pángbiān yǒu bàozhǐ.",ko:"안경 옆에 신문이 있습니다."},{zh:"眼镜的旁边有手机。",pinyin:"Yǎnjìng de pángbiān yǒu shǒujī.",ko:"안경 옆에 휴대폰이 있습니다."},{zh:"眼镜的旁边有椅子。",pinyin:"Yǎnjìng de pángbiān yǒu yǐzi.",ko:"안경 옆에 의자가 있습니다."},{zh:"眼镜的旁边有电脑。",pinyin:"Yǎnjìng de pángbiān yǒu diànnǎo.",ko:"안경 옆에 컴퓨터가 있습니다."}] },
  { id:"d9", level:1, prompt:"어느 것이 더 비싼지 고르세요.", question:"哪种东西比较贵？", pinyin:"Nǎ zhǒng dōngxi bǐjiào guì?", ko:"어느 물건이 비교적 비싼가요?", answerZh:"照相机比较贵。", answerPinyin:"Zhàoxiàngjī bǐjiào guì.", answerKo:"카메라가 비교적 비쌉니다.", options:[{zh:"照相机比较贵。",pinyin:"Zhàoxiàngjī bǐjiào guì.",ko:"카메라가 비교적 비쌉니다."},{zh:"水比较贵。",pinyin:"Shuǐ bǐjiào guì.",ko:"물이 비교적 비쌉니다."},{zh:"铅笔比较贵。",pinyin:"Qiānbǐ bǐjiào guì.",ko:"연필이 비교적 비쌉니다."},{zh:"报纸比较贵。",pinyin:"Bàozhǐ bǐjiào guì.",ko:"신문이 비교적 비쌉니다."}] },
  { id:"d10", level:1, prompt:"장소를 고르세요.", question:"她们在哪儿？", pinyin:"Tāmen zài nǎr?", ko:"그녀들은 어디에 있나요?", answerZh:"她们在超市。", answerPinyin:"Tāmen zài chāoshì.", answerKo:"그녀들은 마트에 있습니다.", options:[{zh:"她们在超市。",pinyin:"Tāmen zài chāoshì.",ko:"그녀들은 마트에 있습니다."},{zh:"她们在医院。",pinyin:"Tāmen zài yīyuàn.",ko:"그녀들은 병원에 있습니다."},{zh:"她们在学校。",pinyin:"Tāmen zài xuéxiào.",ko:"그녀들은 학교에 있습니다."},{zh:"她们在公园。",pinyin:"Tāmen zài gōngyuán.",ko:"그녀들은 공원에 있습니다."}] },
  { id:"d11", level:1, prompt:"무게 표현을 고르세요.", question:"狗有多重？", pinyin:"Gǒu yǒu duō zhòng?", ko:"개는 몸무게가 얼마나 나가나요?", answerZh:"狗有六公斤。", answerPinyin:"Gǒu yǒu liù gōngjīn.", answerKo:"개는 6킬로그램입니다.", options:[{zh:"狗有六公斤。",pinyin:"Gǒu yǒu liù gōngjīn.",ko:"개는 6킬로그램입니다."},{zh:"狗有六米。",pinyin:"Gǒu yǒu liù mǐ.",ko:"개는 6미터입니다."},{zh:"狗有六块钱。",pinyin:"Gǒu yǒu liù kuài qián.",ko:"개는 6위안입니다."},{zh:"狗有十六公斤。",pinyin:"Gǒu yǒu shíliù gōngjīn.",ko:"개는 16킬로그램입니다."}] },
  { id:"d12", level:1, prompt:"행동을 보고 답을 고르세요.", question:"他在游泳吗？", pinyin:"Tā zài yóuyǒng ma?", ko:"그는 수영을 하고 있나요?", answerZh:"不是，他在打篮球。", answerPinyin:"Bú shì, tā zài dǎ lánqiú.", answerKo:"아닙니다, 그는 농구를 하고 있습니다.", options:[{zh:"不是，他在打篮球。",pinyin:"Bú shì, tā zài dǎ lánqiú.",ko:"아닙니다, 그는 농구를 하고 있습니다."},{zh:"是的，他在游泳。",pinyin:"Shì de, tā zài yóuyǒng.",ko:"네, 그는 수영하고 있습니다."},{zh:"不是，他在睡觉。",pinyin:"Bú shì, tā zài shuìjiào.",ko:"아닙니다, 그는 자고 있습니다."},{zh:"不是，他在看书。",pinyin:"Bú shì, tā zài kàn shū.",ko:"아닙니다, 그는 책을 읽고 있습니다."}] },
  { id:"d13", level:1, prompt:"물건 위치를 고르세요.", question:"书的左边是什么？", pinyin:"Shū de zuǒbiān shì shénme?", ko:"책 왼쪽에 무엇이 있나요?", answerZh:"书的左边是照相机。", answerPinyin:"Shū de zuǒbiān shì zhàoxiàngjī.", answerKo:"책 왼쪽에는 카메라가 있습니다.", options:[{zh:"书的左边是照相机。",pinyin:"Shū de zuǒbiān shì zhàoxiàngjī.",ko:"책 왼쪽에는 카메라가 있습니다."},{zh:"书的左边是手机。",pinyin:"Shū de zuǒbiān shì shǒujī.",ko:"책 왼쪽에는 휴대폰이 있습니다."},{zh:"书的左边是报纸。",pinyin:"Shū de zuǒbiān shì bàozhǐ.",ko:"책 왼쪽에는 신문이 있습니다."},{zh:"书的左边是杯子。",pinyin:"Shū de zuǒbiān shì bēizi.",ko:"책 왼쪽에는 컵이 있습니다."}] },
  { id:"d14", level:1, prompt:"위치를 묻는 질문에 답하세요.", question:"手机在哪儿？", pinyin:"Shǒujī zài nǎr?", ko:"휴대폰은 어디에 있나요?", answerZh:"手机在书和铅笔中间。", answerPinyin:"Shǒujī zài shū hé qiānbǐ zhōngjiān.", answerKo:"휴대폰은 책과 연필 사이에 있습니다.", options:[{zh:"手机在书和铅笔中间。",pinyin:"Shǒujī zài shū hé qiānbǐ zhōngjiān.",ko:"휴대폰은 책과 연필 사이에 있습니다."},{zh:"手机在椅子下面。",pinyin:"Shǒujī zài yǐzi xiàmiàn.",ko:"휴대폰은 의자 아래에 있습니다."},{zh:"手机在门外面。",pinyin:"Shǒujī zài mén wàimiàn.",ko:"휴대폰은 문 밖에 있습니다."},{zh:"手机在书包里。",pinyin:"Shǒujī zài shūbāo lǐ.",ko:"휴대폰은 가방 안에 있습니다."}] },

  { id:"d15", level:2, prompt:"시간 표현을 고르세요.", question:"现在几点？", pinyin:"Xiànzài jǐ diǎn?", ko:"지금 몇 시인가요?", answerZh:"现在三点四十五分。", answerPinyin:"Xiànzài sān diǎn sìshíwǔ fēn.", answerKo:"지금 3시 45분입니다.", options:[{zh:"现在三点四十五分。",pinyin:"Xiànzài sān diǎn sìshíwǔ fēn.",ko:"지금 3시 45분입니다."},{zh:"现在四点三十五分。",pinyin:"Xiànzài sì diǎn sānshíwǔ fēn.",ko:"지금 4시 35분입니다."},{zh:"现在三点十五分。",pinyin:"Xiànzài sān diǎn shíwǔ fēn.",ko:"지금 3시 15분입니다."},{zh:"现在两点四十五分。",pinyin:"Xiànzài liǎng diǎn sìshíwǔ fēn.",ko:"지금 2시 45분입니다."}] },
  { id:"d16", level:2, image:"https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=900&q=80&auto=format&fit=crop", imageCaption:"참고 이미지(시간/일정)", prompt:"출근 시간을 고르세요.", question:"他几点上班？", pinyin:"Tā jǐ diǎn shàngbān?", ko:"그는 몇 시에 출근하나요?", answerZh:"他七点五十分上班。", answerPinyin:"Tā qī diǎn wǔshí fēn shàngbān.", answerKo:"그는 7시 50분에 출근합니다.", options:[{zh:"他七点五十分上班。",pinyin:"Tā qī diǎn wǔshí fēn shàngbān.",ko:"그는 7시 50분에 출근합니다."},{zh:"他七点十五分上班。",pinyin:"Tā qī diǎn shíwǔ fēn shàngbān.",ko:"그는 7시 15분에 출근합니다."},{zh:"他八点五十分上班。",pinyin:"Tā bā diǎn wǔshí fēn shàngbān.",ko:"그는 8시 50분에 출근합니다."},{zh:"他六点五十分上班。",pinyin:"Tā liù diǎn wǔshí fēn shàngbān.",ko:"그는 6시 50분에 출근합니다."}] },
  { id:"d17", level:2, prompt:"거리/시간 표현을 고르세요.", question:"从书店到医院有多远？", pinyin:"Cóng shūdiàn dào yīyuàn yǒu duō yuǎn?", ko:"서점에서 병원까지 얼마나 먼가요?", answerZh:"从书店到医院有五米。", answerPinyin:"Cóng shūdiàn dào yīyuàn yǒu wǔ mǐ.", answerKo:"서점에서 병원까지 5미터입니다.", options:[{zh:"从书店到医院有五米。",pinyin:"Cóng shūdiàn dào yīyuàn yǒu wǔ mǐ.",ko:"서점에서 병원까지 5미터입니다."},{zh:"从书店到医院有五分钟。",pinyin:"Cóng shūdiàn dào yīyuàn yǒu wǔ fēnzhōng.",ko:"서점에서 병원까지 5분입니다."},{zh:"从书店到医院有五公斤。",pinyin:"Cóng shūdiàn dào yīyuàn yǒu wǔ gōngjīn.",ko:"서점에서 병원까지 5킬로그램입니다."},{zh:"从书店到医院有五块钱。",pinyin:"Cóng shūdiàn dào yīyuàn yǒu wǔ kuài qián.",ko:"서점에서 병원까지 5위안입니다."}] },
  { id:"d18", level:2, prompt:"나이 표현을 고르세요.", question:"他多大？", pinyin:"Tā duō dà?", ko:"그는 나이가 어떻게 되나요?", answerZh:"他三十八岁。", answerPinyin:"Tā sānshíbā suì.", answerKo:"그는 38세입니다.", options:[{zh:"他三十八岁。",pinyin:"Tā sānshíbā suì.",ko:"그는 38세입니다."},{zh:"他三十八块。",pinyin:"Tā sānshíbā kuài.",ko:"그는 38위안입니다."},{zh:"他三十八米。",pinyin:"Tā sānshíbā mǐ.",ko:"그는 38미터입니다."},{zh:"他八十三岁。",pinyin:"Tā bāshísān suì.",ko:"그는 83세입니다."}] },
  { id:"d19", level:2, prompt:"키 표현을 고르세요.", question:"他有多高？", pinyin:"Tā yǒu duō gāo?", ko:"그는 키가 얼마나 되나요?", answerZh:"他有一米五八。", answerPinyin:"Tā yǒu yì mǐ wǔ bā.", answerKo:"그는 1미터 58센티미터입니다.", options:[{zh:"他有一米五八。",pinyin:"Tā yǒu yì mǐ wǔ bā.",ko:"그는 1미터 58센티미터입니다."},{zh:"他有一米八五。",pinyin:"Tā yǒu yì mǐ bā wǔ.",ko:"그는 1미터 85센티미터입니다."},{zh:"他有一斤五八。",pinyin:"Tā yǒu yì jīn wǔ bā.",ko:"그는 1근 58입니다(틀린 표현)."},{zh:"他有一百五十八岁。",pinyin:"Tā yǒu yì bǎi wǔshíbā suì.",ko:"그는 158세입니다."}] },
  { id:"d20", level:2, image:"https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&q=80&auto=format&fit=crop", imageCaption:"참고 이미지(시장/가격)", prompt:"가격을 정확히 고르세요.", question:"西瓜多少钱一斤？", pinyin:"Xīguā duōshao qián yì jīn?", ko:"수박은 한 근에 얼마인가요?", answerZh:"西瓜五块钱一斤。", answerPinyin:"Xīguā wǔ kuài qián yì jīn.", answerKo:"수박은 한 근에 5위안입니다.", options:[{zh:"西瓜五块钱一斤。",pinyin:"Xīguā wǔ kuài qián yì jīn.",ko:"수박은 한 근에 5위안입니다."},{zh:"西瓜三块钱一斤。",pinyin:"Xīguā sān kuài qián yì jīn.",ko:"수박은 한 근에 3위안입니다."},{zh:"西瓜十块钱一斤。",pinyin:"Xīguā shí kuài qián yì jīn.",ko:"수박은 한 근에 10위안입니다."},{zh:"西瓜五块钱两斤。",pinyin:"Xīguā wǔ kuài qián liǎng jīn.",ko:"수박은 두 근에 5위안입니다."}] },
  { id:"d21", level:2, image:"https://images.unsplash.com/photo-1501973801540-537f08ccae7b?w=900&q=80&auto=format&fit=crop", imageCaption:"참고 이미지(날씨)", prompt:"날씨 표현을 고르세요.", question:"今天天气怎么样？", pinyin:"Jīntiān tiānqì zěnmeyàng?", ko:"오늘 날씨는 어때요?", answerZh:"外边正在下雨。", answerPinyin:"Wàibiān zhèngzài xià yǔ.", answerKo:"밖에 비가 오고 있습니다.", options:[{zh:"外边正在下雨。",pinyin:"Wàibiān zhèngzài xià yǔ.",ko:"밖에 비가 오고 있습니다."},{zh:"外边是晴天。",pinyin:"Wàibiān shì qíngtiān.",ko:"밖은 맑은 날입니다."},{zh:"外边正在刮风。",pinyin:"Wàibiān zhèngzài guā fēng.",ko:"밖에 바람이 불고 있습니다."},{zh:"外边正在下雪。",pinyin:"Wàibiān zhèngzài xià xuě.",ko:"밖에 눈이 오고 있습니다."}] },
  { id:"d22", level:2, prompt:"기분/상태 표현을 고르세요.", question:"孩子看起来怎么样？", pinyin:"Háizi kàn qǐlái zěnmeyàng?", ko:"아이는 어떻게 보이나요?", answerZh:"孩子看起来很高兴。", answerPinyin:"Háizi kàn qǐlái hěn gāoxìng.", answerKo:"아이는 매우 기뻐 보입니다.", options:[{zh:"孩子看起来很高兴。",pinyin:"Háizi kàn qǐlái hěn gāoxìng.",ko:"아이는 매우 기뻐 보입니다."},{zh:"孩子看起来很累。",pinyin:"Háizi kàn qǐlái hěn lèi.",ko:"아이는 매우 피곤해 보입니다."},{zh:"孩子看起来很生气。",pinyin:"Háizi kàn qǐlái hěn shēngqì.",ko:"아이는 매우 화나 보입니다."},{zh:"孩子看起来不舒服。",pinyin:"Háizi kàn qǐlái bù shūfu.",ko:"아이는 몸이 안 좋아 보입니다."}] },
  { id:"d23", level:2, prompt:"길이 비교를 고르세요.", question:"哪种东西更长？", pinyin:"Nǎ zhǒng dōngxi gèng cháng?", ko:"어느 것이 더 기나요?", answerZh:"铅笔更长。", answerPinyin:"Qiānbǐ gèng cháng.", answerKo:"연필이 더 깁니다.", options:[{zh:"铅笔更长。",pinyin:"Qiānbǐ gèng cháng.",ko:"연필이 더 깁니다."},{zh:"圆珠笔更长。",pinyin:"Yuánzhūbǐ gèng cháng.",ko:"볼펜이 더 깁니다."},{zh:"两支一样长。",pinyin:"Liǎng zhī yíyàng cháng.",ko:"두 개가 똑같이 깁니다."},{zh:"铅笔更短。",pinyin:"Qiānbǐ gèng duǎn.",ko:"연필이 더 짧습니다."}] },
  { id:"d24", level:2, prompt:"속도 비교를 고르세요.", question:"谁更快？", pinyin:"Shéi gèng kuài?", ko:"누가 더 빠르나요?", answerZh:"男人更快。", answerPinyin:"Nánrén gèng kuài.", answerKo:"남자가 더 빠릅니다.", options:[{zh:"男人更快。",pinyin:"Nánrén gèng kuài.",ko:"남자가 더 빠릅니다."},{zh:"女人更快。",pinyin:"Nǚrén gèng kuài.",ko:"여자가 더 빠릅니다."},{zh:"他们一样快。",pinyin:"Tāmen yíyàng kuài.",ko:"그들은 똑같이 빠릅니다."},{zh:"男人更慢。",pinyin:"Nánrén gèng màn.",ko:"남자가 더 느립니다."}] },

  { id:"d25", level:3, prompt:"자연스러운 자기소개 답변을 고르세요.", question:"你叫什么名字？", pinyin:"Nǐ jiào shénme míngzi?", ko:"이름이 무엇인가요?", answerZh:"我叫李明。", answerPinyin:"Wǒ jiào Lǐ Míng.", answerKo:"제 이름은 리밍입니다.", options:[{zh:"我叫李明。",pinyin:"Wǒ jiào Lǐ Míng.",ko:"제 이름은 리밍입니다."},{zh:"我喜欢李明。",pinyin:"Wǒ xǐhuan Lǐ Míng.",ko:"저는 리밍을 좋아합니다."},{zh:"我是李明的朋友。",pinyin:"Wǒ shì Lǐ Míng de péngyou.",ko:"저는 리밍의 친구입니다."},{zh:"我去李明。",pinyin:"Wǒ qù Lǐ Míng.",ko:"저는 리밍에 갑니다."}] },
  { id:"d26", level:3, prompt:"직장/근무지 질문에 답하세요.", question:"你在什么地方工作？", pinyin:"Nǐ zài shénme dìfang gōngzuò?", ko:"어디에서 일하시나요?", answerZh:"我在三星公司工作。", answerPinyin:"Wǒ zài Sānxīng gōngsī gōngzuò.", answerKo:"저는 삼성 회사에서 일합니다.", options:[{zh:"我在三星公司工作。",pinyin:"Wǒ zài Sānxīng gōngsī gōngzuò.",ko:"저는 삼성 회사에서 일합니다."},{zh:"我在三星公司学习。",pinyin:"Wǒ zài Sānxīng gōngsī xuéxí.",ko:"저는 삼성 회사에서 공부합니다."},{zh:"我去三星公司工作。",pinyin:"Wǒ qù Sānxīng gōngsī gōngzuò.",ko:"저는 삼성 회사에 일하러 갑니다."},{zh:"三星公司在我工作。",pinyin:"Sānxīng gōngsī zài wǒ gōngzuò.",ko:"(어순이 틀린 문장)"}] },
  { id:"d27", level:3, prompt:"권유에 자연스럽게 답하는 문장을 고르세요.", question:"这件大衣看起来很适合你。", pinyin:"Zhè jiàn dàyī kàn qǐlái hěn shìhé nǐ.", ko:"이 코트가 당신에게 잘 어울려 보여요.", answerZh:"真的吗？那我要试一试。", answerPinyin:"Zhēn de ma? Nà wǒ yào shì yí shì.", answerKo:"정말요? 그럼 한번 입어볼게요.", options:[{zh:"真的吗？那我要试一试。",pinyin:"Zhēn de ma? Nà wǒ yào shì yí shì.",ko:"정말요? 그럼 한번 입어볼게요."},{zh:"真的吗？那我要吃一吃。",pinyin:"Zhēn de ma? Nà wǒ yào chī yì chī.",ko:"정말요? 그럼 한번 먹어볼게요."},{zh:"不客气，我去试。",pinyin:"Bù kèqi, wǒ qù shì.",ko:"천만에요, 가서 입어볼게요."},{zh:"我不看衣服。",pinyin:"Wǒ bù kàn yīfu.",ko:"저는 옷을 안 봐요."}] },
  { id:"d28", level:3, prompt:"상황에 맞는 응답을 고르세요.", question:"最近感冒的人很多。你多小心点吧。", pinyin:"Zuìjìn gǎnmào de rén hěn duō. Nǐ duō xiǎoxīn diǎn ba.", ko:"요즘 감기 걸린 사람이 많아요. 조심하세요.", answerZh:"谢谢，你也多小心点吧。", answerPinyin:"Xièxie, nǐ yě duō xiǎoxīn diǎn ba.", answerKo:"고마워요, 당신도 조심하세요.", options:[{zh:"谢谢，你也多小心点吧。",pinyin:"Xièxie, nǐ yě duō xiǎoxīn diǎn ba.",ko:"고마워요, 당신도 조심하세요."},{zh:"谢谢，我不喜欢感冒。",pinyin:"Xièxie, wǒ bù xǐhuan gǎnmào.",ko:"고마워요, 저는 감기를 안 좋아해요."},{zh:"没关系，我去医院买衣服。",pinyin:"Méiguānxi, wǒ qù yīyuàn mǎi yīfu.",ko:"괜찮아요, 병원에 옷 사러 가요."},{zh:"再见，我已经小心。",pinyin:"Zàijiàn, wǒ yǐjīng xiǎoxīn.",ko:"안녕히 계세요, 저는 이미 조심해요."}] },
  { id:"d29", level:3, prompt:"제안에 거절+이유를 자연스럽게 말한 문장을 고르세요.", question:"下课后跟我一起去美术馆，怎么样？", pinyin:"Xiàkè hòu gēn wǒ yìqǐ qù měishùguǎn, zěnmeyàng?", ko:"수업 끝나고 저랑 미술관 같이 가는 거 어때요?", answerZh:"不好意思，下课后我有别的重要的事儿。下次一起去吧。", answerPinyin:"Bù hǎoyìsi, xiàkè hòu wǒ yǒu bié de zhòngyào de shìr. Xià cì yìqǐ qù ba.", answerKo:"미안해요, 수업 끝나고 다른 중요한 일이 있어요. 다음에 같이 가요.", options:[{zh:"不好意思，下课后我有别的重要的事儿。下次一起去吧。",pinyin:"Bù hǎoyìsi, xiàkè hòu wǒ yǒu bié de zhòngyào de shìr. Xià cì yìqǐ qù ba.",ko:"미안해요, 수업 끝나고 다른 중요한 일이 있어요. 다음에 같이 가요."},{zh:"好啊，我昨天去了美术馆。",pinyin:"Hǎo a, wǒ zuótiān qù le měishùguǎn.",ko:"좋아요, 저는 어제 미술관에 갔어요."},{zh:"不好意思，我很喜欢美术馆。",pinyin:"Bù hǎoyìsi, wǒ hěn xǐhuan měishùguǎn.",ko:"미안해요, 저는 미술관을 아주 좋아해요."},{zh:"下课后我去美术馆工作。",pinyin:"Xiàkè hòu wǒ qù měishùguǎn gōngzuò.",ko:"수업 끝나고 저는 미술관에 일하러 가요."}] },
  { id:"d30", level:3, prompt:"길을 모를 때 자연스러운 답변을 고르세요.", question:"请问，离这儿最近的医院怎么走？", pinyin:"Qǐngwèn, lí zhèr zuì jìn de yīyuàn zěnme zǒu?", ko:"여기서 가장 가까운 병원은 어떻게 가나요?", answerZh:"不好意思，我也不太知道。你问问别的人吧。", answerPinyin:"Bù hǎoyìsi, wǒ yě bú tài zhīdào. Nǐ wènwen bié de rén ba.", answerKo:"죄송해요, 저도 잘 몰라요. 다른 사람에게 물어보세요.", options:[{zh:"不好意思，我也不太知道。你问问别的人吧。",pinyin:"Bù hǎoyìsi, wǒ yě bú tài zhīdào. Nǐ wènwen bié de rén ba.",ko:"죄송해요, 저도 잘 몰라요. 다른 사람에게 물어보세요."},{zh:"没关系，医院很便宜。",pinyin:"Méiguānxi, yīyuàn hěn piányi.",ko:"괜찮아요, 병원은 아주 저렴해요."},{zh:"我知道，我也去医院吃饭。",pinyin:"Wǒ zhīdào, wǒ yě qù yīyuàn chīfàn.",ko:"저도 알아요, 저도 병원에 밥 먹으러 가요."},{zh:"医院在我家里。",pinyin:"Yīyuàn zài wǒ jiā lǐ.",ko:"병원은 우리 집 안에 있어요."}] }
];

const WORD_BANK = [
  { id: "anpai", hanzi: "安排", pinyin: "ānpái", meaning: "安排하다; 준비하다", level: 2, chars: [{c:"安", p:"ān", m:"편안할 안"}, {c:"排", p:"pái", m:"늘어놓을 배"}] },
  { id: "anquan", hanzi: "安全", pinyin: "ānquán", meaning: "안전; 안전하다", level: 1, chars: [{c:"安", p:"ān", m:"편안할 안"}, {c:"全", p:"quán", m:"온전할 전"}] },
  { id: "baogao", hanzi: "报告", pinyin: "bàogào", meaning: "보고하다; 보고서", level: 1, chars: [{c:"报", p:"bào", m:"알릴 보"}, {c:"告", p:"gào", m:"알릴 고"}] },
  { id: "biaozhun", hanzi: "标准", pinyin: "biāozhǔn", meaning: "표준; 기준", level: 2, chars: [{c:"标", p:"biāo", m:"표지 표"}, {c:"准", p:"zhǔn", m:"비준할 준"}] },
  { id: "bumen", hanzi: "部门", pinyin: "bùmén", meaning: "부서", level: 1, chars: [{c:"部", p:"bù", m:"나눌 부/부서"}, {c:"门", p:"mén", m:"문 문"}] },
  { id: "cankao", hanzi: "参考", pinyin: "cānkǎo", meaning: "참고하다", level: 2, chars: [{c:"参", p:"cān", m:"참여할 참"}, {c:"考", p:"kǎo", m:"생각할 고"}] },
  { id: "chenggong", hanzi: "成功", pinyin: "chénggōng", meaning: "성공하다", level: 1, chars: [{c:"成", p:"chéng", m:"이룰 성"}, {c:"功", p:"gōng", m:"공 공"}] },
  { id: "chengji", hanzi: "成绩", pinyin: "chéngjì", meaning: "성적; 성과", level: 1, chars: [{c:"成", p:"chéng", m:"이룰 성"}, {c:"绩", p:"jì", m:"길쌈할 적/공적"}] },
  { id: "chuli", hanzi: "处理", pinyin: "chǔlǐ", meaning: "처리하다", level: 2, chars: [{c:"处", p:"chǔ", m:"곳 처/처리할 처"}, {c:"理", p:"lǐ", m:"다스릴 리"}] },
  { id: "diaocha", hanzi: "调查", pinyin: "diàochá", meaning: "조사하다", level: 2, chars: [{c:"调", p:"diào", m:"살필 조"}, {c:"查", p:"chá", m:"조사할 사"}] },
  { id: "dingdan", hanzi: "订单", pinyin: "dìngdān", meaning: "주문서; 주문", level: 2, chars: [{c:"订", p:"dìng", m:"정할 정"}, {c:"单", p:"dān", m:"홑 단/문서"}] },
  { id: "fankui", hanzi: "反馈", pinyin: "fǎnkuì", meaning: "피드백; 반응", level: 2, chars: [{c:"反", p:"fǎn", m:"돌이킬 반"}, {c:"馈", p:"kuì", m:"보낼 궤"}] },
  { id: "fangfa", hanzi: "方法", pinyin: "fāngfǎ", meaning: "방법", level: 1, chars: [{c:"方", p:"fāng", m:"모 방"}, {c:"法", p:"fǎ", m:"법 법"}] },
  { id: "fangshi", hanzi: "方式", pinyin: "fāngshì", meaning: "방식", level: 2, chars: [{c:"方", p:"fāng", m:"모 방"}, {c:"式", p:"shì", m:"법 식"}] },
  { id: "fuze", hanzi: "负责", pinyin: "fùzé", meaning: "책임지다; 담당하다", level: 2, chars: [{c:"负", p:"fù", m:"질 부"}, {c:"责", p:"zé", m:"꾸짖을 책/책임"}] },
  { id: "fuwu", hanzi: "服务", pinyin: "fúwù", meaning: "서비스; 봉사하다", level: 1, chars: [{c:"服", p:"fú", m:"옷 복/섬길 복"}, {c:"务", p:"wù", m:"힘쓸 무"}] },
  { id: "gengxin", hanzi: "更新", pinyin: "gēngxīn", meaning: "업데이트하다; 갱신하다", level: 2, chars: [{c:"更", p:"gēng", m:"다시 갱"}, {c:"新", p:"xīn", m:"새 신"}] },
  { id: "guanli", hanzi: "管理", pinyin: "guǎnlǐ", meaning: "관리하다", level: 2, chars: [{c:"管", p:"guǎn", m:"대롱 관/관리할 관"}, {c:"理", p:"lǐ", m:"다스릴 리"}] },
  { id: "guize", hanzi: "规则", pinyin: "guīzé", meaning: "규칙", level: 2, chars: [{c:"规", p:"guī", m:"법 규"}, {c:"则", p:"zé", m:"법칙 칙"}] },
  { id: "hezuo", hanzi: "合作", pinyin: "hézuò", meaning: "협력하다; 합작하다", level: 1, chars: [{c:"合", p:"hé", m:"합할 합"}, {c:"作", p:"zuò", m:"지을 작"}] },
  { id: "huiyi", hanzi: "会议", pinyin: "huìyì", meaning: "회의", level: 1, chars: [{c:"会", p:"huì", m:"모일 회"}, {c:"议", p:"yì", m:"의논할 의"}] },
  { id: "jihua", hanzi: "计划", pinyin: "jìhuà", meaning: "계획; 계획하다", level: 1, chars: [{c:"计", p:"jì", m:"셀 계"}, {c:"划", p:"huà", m:"그을 획/계획"}] },
  { id: "jiancha", hanzi: "检查", pinyin: "jiǎnchá", meaning: "검사하다; 확인하다", level: 1, chars: [{c:"检", p:"jiǎn", m:"검사할 검"}, {c:"查", p:"chá", m:"조사할 사"}] },
  { id: "jiaoliu", hanzi: "交流", pinyin: "jiāoliú", meaning: "교류하다; 소통하다", level: 2, chars: [{c:"交", p:"jiāo", m:"사귈 교"}, {c:"流", p:"liú", m:"흐를 류"}] },
  { id: "jishu", hanzi: "技术", pinyin: "jìshù", meaning: "기술", level: 1, chars: [{c:"技", p:"jì", m:"재주 기"}, {c:"术", p:"shù", m:"재주 술"}] },
  { id: "jixu", hanzi: "继续", pinyin: "jìxù", meaning: "계속하다", level: 1, chars: [{c:"继", p:"jì", m:"이을 계"}, {c:"续", p:"xù", m:"이을 속"}] },
  { id: "juece", hanzi: "决策", pinyin: "juécè", meaning: "의사결정; 정책을 정하다", level: 3, chars: [{c:"决", p:"jué", m:"결단할 결"}, {c:"策", p:"cè", m:"꾀 책"}] },
  { id: "juti", hanzi: "具体", pinyin: "jùtǐ", meaning: "구체적이다", level: 2, chars: [{c:"具", p:"jù", m:"갖출 구"}, {c:"体", p:"tǐ", m:"몸 체"}] },
  { id: "kaifa", hanzi: "开发", pinyin: "kāifā", meaning: "개발하다", level: 2, chars: [{c:"开", p:"kāi", m:"열 개"}, {c:"发", p:"fā", m:"필 발/펼 발"}] },
  { id: "kaoqin", hanzi: "考勤", pinyin: "kǎoqín", meaning: "근태; 출근을 점검하다", level: 3, chars: [{c:"考", p:"kǎo", m:"생각할 고/살필 고"}, {c:"勤", p:"qín", m:"부지런할 근"}] },
  { id: "lianxi", hanzi: "联系", pinyin: "liánxì", meaning: "연락하다; 연락", level: 1, chars: [{c:"联", p:"lián", m:"연이을 련"}, {c:"系", p:"xì", m:"맬 계"}] },
  { id: "lingdao", hanzi: "领导", pinyin: "lǐngdǎo", meaning: "리더; 지도자; 이끌다", level: 2, chars: [{c:"领", p:"lǐng", m:"거느릴 령"}, {c:"导", p:"dǎo", m:"인도할 도"}] },
  { id: "liucheng", hanzi: "流程", pinyin: "liúchéng", meaning: "절차; 프로세스", level: 3, chars: [{c:"流", p:"liú", m:"흐를 류"}, {c:"程", p:"chéng", m:"단위 정/과정"}] },
  { id: "mubiao", hanzi: "目标", pinyin: "mùbiāo", meaning: "목표", level: 1, chars: [{c:"目", p:"mù", m:"눈 목/목표"}, {c:"标", p:"biāo", m:"표지 표"}] },
  { id: "neirong", hanzi: "内容", pinyin: "nèiróng", meaning: "내용", level: 1, chars: [{c:"内", p:"nèi", m:"안 내"}, {c:"容", p:"róng", m:"얼굴 용/담을 용"}] },
  { id: "peixun", hanzi: "培训", pinyin: "péixùn", meaning: "교육; 연수", level: 2, chars: [{c:"培", p:"péi", m:"북돋울 배"}, {c:"训", p:"xùn", m:"가르칠 훈"}] },
  { id: "pingjia", hanzi: "评价", pinyin: "píngjià", meaning: "평가하다; 평가", level: 2, chars: [{c:"评", p:"píng", m:"평할 평"}, {c:"价", p:"jià", m:"값 가"}] },
  { id: "qianzheng", hanzi: "签证", pinyin: "qiānzhèng", meaning: "비자; 서명하다", level: 2, chars: [{c:"签", p:"qiān", m:"서명할 첨"}, {c:"证", p:"zhèng", m:"증거 증"}] },
  { id: "queren", hanzi: "确认", pinyin: "quèrèn", meaning: "확인하다; 확정하다", level: 1, chars: [{c:"确", p:"què", m:"굳을 확"}, {c:"认", p:"rèn", m:"알 인"}] },
  { id: "shenqing", hanzi: "申请", pinyin: "shēnqǐng", meaning: "신청하다", level: 1, chars: [{c:"申", p:"shēn", m:"납 신/아뢸 신"}, {c:"请", p:"qǐng", m:"청할 청"}] },
  { id: "shengchan", hanzi: "生产", pinyin: "shēngchǎn", meaning: "생산하다", level: 2, chars: [{c:"生", p:"shēng", m:"날 생"}, {c:"产", p:"chǎn", m:"낳을 산"}] },
  { id: "shichang", hanzi: "市场", pinyin: "shìchǎng", meaning: "시장", level: 1, chars: [{c:"市", p:"shì", m:"저자 시"}, {c:"场", p:"chǎng", m:"마당 장"}] },
  { id: "shuzi", hanzi: "数字", pinyin: "shùzì", meaning: "숫자; 수치", level: 1, chars: [{c:"数", p:"shù", m:"셀 수"}, {c:"字", p:"zì", m:"글자 자"}] },
  { id: "tiaojian", hanzi: "条件", pinyin: "tiáojiàn", meaning: "조건", level: 2, chars: [{c:"条", p:"tiáo", m:"가지 조"}, {c:"件", p:"jiàn", m:"물건 건"}] },
  { id: "tiaozheng", hanzi: "调整", pinyin: "tiáozhěng", meaning: "조정하다; 조절하다", level: 2, chars: [{c:"调", p:"tiáo", m:"고를 조"}, {c:"整", p:"zhěng", m:"가지런할 정"}] },
  { id: "tongzhi", hanzi: "通知", pinyin: "tōngzhī", meaning: "통지하다; 공지", level: 1, chars: [{c:"通", p:"tōng", m:"통할 통"}, {c:"知", p:"zhī", m:"알 지"}] },
  { id: "tuandui", hanzi: "团队", pinyin: "tuánduì", meaning: "팀; 팀워크", level: 1, chars: [{c:"团", p:"tuán", m:"둥글 단/모일 단"}, {c:"队", p:"duì", m:"무리 대"}] },
  { id: "wancheng", hanzi: "完成", pinyin: "wánchéng", meaning: "완성하다; 완료하다", level: 1, chars: [{c:"完", p:"wán", m:"완전할 완"}, {c:"成", p:"chéng", m:"이룰 성"}] },
  { id: "wenti", hanzi: "问题", pinyin: "wèntí", meaning: "문제; 질문", level: 1, chars: [{c:"问", p:"wèn", m:"물을 문"}, {c:"题", p:"tí", m:"제목 제"}] },
  { id: "xiangmu", hanzi: "项目", pinyin: "xiàngmù", meaning: "프로젝트; 항목", level: 1, chars: [{c:"项", p:"xiàng", m:"항목 항"}, {c:"目", p:"mù", m:"눈 목/목록"}] },
  { id: "xiaoguo", hanzi: "效果", pinyin: "xiàoguǒ", meaning: "효과", level: 2, chars: [{c:"效", p:"xiào", m:"본받을 효"}, {c:"果", p:"guǒ", m:"열매 과/결과"}] },
  { id: "xiaolv", hanzi: "效率", pinyin: "xiàolǜ", meaning: "효율", level: 2, chars: [{c:"效", p:"xiào", m:"본받을 효"}, {c:"率", p:"lǜ", m:"비율 률"}] },
  { id: "xinxi", hanzi: "信息", pinyin: "xìnxī", meaning: "정보", level: 1, chars: [{c:"信", p:"xìn", m:"믿을 신/소식"}, {c:"息", p:"xī", m:"쉴 식/소식"}] },
  { id: "xuqiu", hanzi: "需求", pinyin: "xūqiú", meaning: "수요; 요구", level: 2, chars: [{c:"需", p:"xū", m:"쓰일 수/필요"}, {c:"求", p:"qiú", m:"구할 구"}] },
  { id: "yanchi", hanzi: "延迟", pinyin: "yánchí", meaning: "지연되다; 늦추다", level: 2, chars: [{c:"延", p:"yán", m:"늘일 연"}, {c:"迟", p:"chí", m:"더딜 지"}] },
  { id: "yanjiu", hanzi: "研究", pinyin: "yánjiū", meaning: "연구하다", level: 2, chars: [{c:"研", p:"yán", m:"갈 연/연구할 연"}, {c:"究", p:"jiū", m:"연구할 구"}] },
  { id: "yaoqiu", hanzi: "要求", pinyin: "yāoqiú", meaning: "요구하다; 요구", level: 2, chars: [{c:"要", p:"yāo", m:"요구할 요/중요할 요"}, {c:"求", p:"qiú", m:"구할 구"}] },
  { id: "yusuan", hanzi: "预算", pinyin: "yùsuàn", meaning: "예산", level: 3, chars: [{c:"预", p:"yù", m:"미리 예"}, {c:"算", p:"suàn", m:"셈 산"}] },
  { id: "zhiliang", hanzi: "质量", pinyin: "zhìliàng", meaning: "품질", level: 2, chars: [{c:"质", p:"zhì", m:"바탕 질"}, {c:"量", p:"liàng", m:"헤아릴 량"}] },
  { id: "zhunbei", hanzi: "准备", pinyin: "zhǔnbèi", meaning: "준비하다", level: 1, chars: [{c:"准", p:"zhǔn", m:"비준할 준"}, {c:"备", p:"bèi", m:"갖출 비"}] },
  { id: "zuzhi", hanzi: "组织", pinyin: "zǔzhī", meaning: "조직하다; 조직", level: 2, chars: [{c:"组", p:"zǔ", m:"짤 조"}, {c:"织", p:"zhī", m:"짤 직"}] },
  { id: "baoxiao", hanzi: "报销", pinyin: "bàoxiāo", meaning: "비용을 정산하다; 환급받다", level: 3, chars: [{c:"报", p:"bào", m:"알릴 보"}, {c:"销", p:"xiāo", m:"녹일 소/지울 소"}] },
  { id: "gongsi", hanzi: "公司", pinyin: "gōngsī", meaning: "회사", level: 1, chars: [{c:"公", p:"gōng", m:"공평할 공"}, {c:"司", p:"sī", m:"맡을 사"}] },
  { id: "hetong", hanzi: "合同", pinyin: "hétong", meaning: "계약; 계약서", level: 2, chars: [{c:"合", p:"hé", m:"합할 합"}, {c:"同", p:"tóng", m:"같을 동"}] },
  { id: "jingyan", hanzi: "经验", pinyin: "jīngyàn", meaning: "경험", level: 2, chars: [{c:"经", p:"jīng", m:"지날 경"}, {c:"验", p:"yàn", m:"시험할 험"}] },
  { id: "yuanze", hanzi: "原则", pinyin: "yuánzé", meaning: "원칙", level: 3, chars: [{c:"原", p:"yuán", m:"근원 원"}, {c:"则", p:"zé", m:"법칙 칙"}] },
  { id: "zhize", hanzi: "职责", pinyin: "zhízé", meaning: "직책; 직무 책임", level: 3, chars: [{c:"职", p:"zhí", m:"직분 직"}, {c:"责", p:"zé", m:"꾸짖을 책/책임"}] },
  { id: "caiwu", hanzi: "财务", pinyin: "cáiwù", meaning: "재무", level: 3, chars: [{c:"财", p:"cái", m:"재물 재"}, {c:"务", p:"wù", m:"힘쓸 무"}] },
  { id: "chanpin", hanzi: "产品", pinyin: "chǎnpǐn", meaning: "제품", level: 1, chars: [{c:"产", p:"chǎn", m:"낳을 산"}, {c:"品", p:"pǐn", m:"물건 품"}] },
  { id: "gongying", hanzi: "供应", pinyin: "gōngyìng", meaning: "공급하다", level: 3, chars: [{c:"供", p:"gōng", m:"이바지할 공"}, {c:"应", p:"yìng", m:"응할 응"}] },
  { id: "kehu", hanzi: "客户", pinyin: "kèhù", meaning: "고객", level: 1, chars: [{c:"客", p:"kè", m:"손님 객"}, {c:"户", p:"hù", m:"집 호"}] },
  { id: "sheji", hanzi: "设计", pinyin: "shèjì", meaning: "설계하다; 디자인하다", level: 2, chars: [{c:"设", p:"shè", m:"베풀 설"}, {c:"计", p:"jì", m:"셀 계"}] },
  { id: "zhaopin", hanzi: "招聘", pinyin: "zhāopìn", meaning: "채용하다", level: 2, chars: [{c:"招", p:"zhāo", m:"부를 초"}, {c:"聘", p:"pìn", m:"부를 빙"}] }
];


const $ = (id) => document.getElementById(id);

const state = {
  dateKey: getLocalDateKey(),
  currentUser: null,
  mode: "word", // word | dialogue
  screen: "auth", // auth | mode | quiz | result
  questions: [],
  currentIndex: 0,
  score: 0,
  answered: false,
  wrongAnswers: [],
  answers: [],
  setKind: "daily", // daily | extra | review | wrong-review
  _lastSeed: null,
  _lastWordSeed: null,
  _lastDialogueSeed: null,
  hintShown: false
};

function getLocalDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function formatDateKorean(dateKey) { const [y,m,d]=dateKey.split("-").map(Number); return `${y}년 ${m}월 ${d}일`; }
function daysBetween(aKey,bKey){ const a=new Date(aKey+"T00:00:00"); const b=new Date(bKey+"T00:00:00"); return Math.round((b-a)/86400000); }
function escapeHtml(str){ return String(str).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;"); }
function normalizeId(v){ return String(v||"").trim().toLowerCase(); }
function normalizeName(v){ return String(v||"").trim().replace(/\s+/g," "); }
function seededRandom(seedStr){ let h=2166136261; for(let i=0;i<seedStr.length;i++){ h^=seedStr.charCodeAt(i); h=Math.imul(h,16777619);} return function(){ h+=0x6d2b79f5; let t=Math.imul(h^(h>>>15),1|h); t^=t+Math.imul(t^(t>>>7),61|t); return ((t^(t>>>14))>>>0)/4294967296; }; }
function shuffle(array,rng=Math.random){ const arr=array.slice(); for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]];} return arr; }
function speakableText(t){ return String(t||"").replace(/\s+/g," ").trim(); }
function speakChinese(text){
  const t=speakableText(text); if(!t) return;
  try {
    if (!("speechSynthesis" in window)) { alert("이 브라우저에서는 음성 재생을 지원하지 않습니다."); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "zh-CN";
    u.rate = 0.9;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const zh = voices.find(v => /zh-CN/i.test(v.lang)) || voices.find(v => /zh/i.test(v.lang));
    if (zh) u.voice = zh;
    window.speechSynthesis.speak(u);
  } catch (e) { console.warn("TTS failed", e); }
}

/* ---------- FX rate (Naver first, fallbacks) ---------- */
async function fetchCnyKrwRate() {
  const naverUrl = "https://m.stock.naver.com/front-api/marketIndex/productDetail?category=exchange&reutersCode=FX_CNYKRW";
  const parseNaver = (data) => {
    const r = data && data.result;
    const price = r && (r.closePrice || r.calcPrice);
    if (!price) throw new Error("no price");
    return { rate: Number(String(price).replace(/,/g, "")), time: r.localTradedAt || null, source: "네이버 금융(하나은행 고시)" };
  };
  const attempts = [
    { name: "네이버(직접)", run: async () => { const res = await fetch(naverUrl, { headers: { "accept": "application/json" }, cache: "no-store" }); if (!res.ok) throw new Error("http " + res.status); return parseNaver(await res.json()); } },
    { name: "네이버(jina 프록시)", run: async () => { const url = "https://r.jina.ai/http://m.stock.naver.com/front-api/marketIndex/productDetail?category=exchange&reutersCode=FX_CNYKRW"; const res = await fetch(url, { cache: "no-store" }); if (!res.ok) throw new Error("http " + res.status); const text = await res.text(); const m = text.match(/\{[\s\S]*\"result\"[\s\S]*\}/); if (!m) throw new Error("no json in proxy response"); return parseNaver(JSON.parse(m[0])); } },
    { name: "네이버(allorigins)", run: async () => { const url = "https://api.allorigins.win/raw?url=" + encodeURIComponent(naverUrl); const res = await fetch(url, { cache: "no-store" }); if (!res.ok) throw new Error("http " + res.status); return parseNaver(await res.json()); } },
    { name: "exchangerate-api", run: async () => { const res = await fetch("https://open.er-api.com/v6/latest/CNY", { cache: "no-store" }); if (!res.ok) throw new Error("http " + res.status); const data = await res.json(); const rate = data && data.rates && data.rates.KRW; if (typeof rate !== "number") throw new Error("no rate"); return { rate, time: data.time_last_update_utc || null, source: "실시간 환율(보조)" }; } },
    { name: "currency-api", run: async () => { const res = await fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/cny.json", { cache: "no-store" }); if (!res.ok) throw new Error("http " + res.status); const data = await res.json(); const rate = data && data.cny && data.cny.krw; if (typeof rate !== "number") throw new Error("no rate"); return { rate, time: data.date || null, source: "실시간 환율(보조)" }; } }
  ];
  let lastErr = null;
  for (const a of attempts) {
    try { const result = await a.run(); console.log("[fx] success via", a.name, result); return result; }
    catch (e) { lastErr = e; console.warn("[fx] failed via", a.name, e); }
  }
  throw lastErr || new Error("FX rate unavailable");
}
async function refreshCnyKrwRate() {
  const valueEl = document.getElementById("fxValue");
  const timeEl = document.getElementById("fxTime");
  const srcEl = document.getElementById("fxSource");
  if (!valueEl) return;
  try {
    valueEl.textContent = "실시간 환율 불러오는 중...";
    const out = await fetchCnyKrwRate();
    valueEl.textContent = `1 CNY = ${out.rate.toFixed(2)} KRW`;
    if (timeEl) {
      let label = "";
      if (out.time) {
        const d = new Date(out.time);
        if (!isNaN(d.getTime())) {
          const hh = String(d.getHours()).padStart(2, "0");
          const mm = String(d.getMinutes()).padStart(2, "0");
          label = `(업데이트 ${hh}:${mm})`;
        } else {
          label = `(업데이트 ${String(out.time).slice(0, 16).replace("T"," ")})`;
        }
      } else {
        const t = new Date();
        label = `(업데이트 ${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")})`;
      }
      timeEl.textContent = label;
    }
    if (srcEl) srcEl.textContent = out.source ? `· ${out.source}` : "";
  } catch (e) {
    valueEl.textContent = "환율 불러오기 실패";
    if (timeEl) timeEl.textContent = "(잠시 후 재시도)";
    if (srcEl) srcEl.textContent = "";
  }
}
function startFxRateUpdates() { refreshCnyKrwRate(); setInterval(refreshCnyKrwRate, 60000); }

/* ---------- storage/auth/stats ---------- */
function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { users: {}, selectedUserId: null };
    const parsed = JSON.parse(raw);
    if (!parsed.users || typeof parsed.users !== "object") parsed.users = {};
    return parsed;
  } catch { return { users: {}, selectedUserId: null }; }
}
function saveStore(store) { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); }
function ensureUserShape(u, userId) {
  if (!u.days) u.days = {};
  if (!u.wrongBank) u.wrongBank = {};
  if (!u.dialogueWrongBank) u.dialogueWrongBank = {};
  if (!u.id) u.id = userId;
  if (!u.name) u.name = userId;
  if (!u.firstStudyDate) u.firstStudyDate = null;
  return u;
}
function getUserData(store, userId) {
  if (!store.users[userId]) {
    store.users[userId] = { id: userId, name: userId, pwHash: "", createdAt: null, firstStudyDate: null, days: {}, wrongBank: {}, dialogueWrongBank: {} };
  }
  return ensureUserShape(store.users[userId], userId);
}
function getDayRecord(store, userId, dateKey) {
  const user = getUserData(store, userId);
  if (!user.days[dateKey]) user.days[dateKey] = { totalAnswered:0,totalCorrect:0,completedDaily:false,setsCompleted:0, dialogueAnswered:0,dialogueCorrect:0,dialogueSetsCompleted:0 };
  const rec = user.days[dateKey];
  if (rec.dialogueAnswered == null) rec.dialogueAnswered = 0;
  if (rec.dialogueCorrect == null) rec.dialogueCorrect = 0;
  if (rec.dialogueSetsCompleted == null) rec.dialogueSetsCompleted = 0;
  if (rec.totalAnswered == null) rec.totalAnswered = 0;
  if (rec.totalCorrect == null) rec.totalCorrect = 0;
  if (rec.setsCompleted == null) rec.setsCompleted = 0;
  return rec;
}
function getWrongBank(user) { if (!user.wrongBank) user.wrongBank = {}; return user.wrongBank; }
function getDialogueWrongBank(user) { if (!user.dialogueWrongBank) user.dialogueWrongBank = {}; return user.dialogueWrongBank; }

async function hashPassword(pw) {
  const text = String(pw);
  try {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      const enc = new TextEncoder().encode(text);
      const buf = await crypto.subtle.digest("SHA-256", enc);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2,"0")).join("");
    }
  } catch (_) {}
  let h1=0x811c9dc5, h2=0x811c9dc5;
  for (let i=0;i<text.length;i++){ const c=text.charCodeAt(i); h1 ^= c; h1=Math.imul(h1,16777619); h2 += c; h2=Math.imul(h2^(h2>>>13),0x5bd1e995); }
  return "fb_" + (h1>>>0).toString(16).padStart(8,"0") + (h2>>>0).toString(16).padStart(8,"0");
}
async function signup(name,id,pw) {
  const cleanName = normalizeName(name);
  const cleanId = normalizeId(id);
  if (!cleanName) throw new Error("이름을 입력해주세요.");
  if (cleanName.length < 2) throw new Error("이름은 2자 이상 입력해주세요.");
  if (!/^[a-z0-9_]{3,20}$/.test(cleanId)) throw new Error("아이디는 영문 소문자/숫자/_ 3~20자로 입력해주세요.");
  if (String(pw).length < 4) throw new Error("비밀번호는 4자 이상 입력해주세요.");
  const store = loadStore();
  if (store.users[cleanId]) throw new Error("이미 사용 중인 아이디입니다.");
  const pwHash = await hashPassword(pw);
  store.users[cleanId] = { id:cleanId, name:cleanName, pwHash, createdAt:new Date().toISOString(), firstStudyDate:state.dateKey, days:{}, wrongBank:{}, dialogueWrongBank:{} };
  store.selectedUserId = cleanId;
  saveStore(store);
  return { id: cleanId, name: cleanName };
}
async function login(id,pw) {
  const cleanId = normalizeId(id);
  const store = loadStore();
  const user = store.users[cleanId];
  if (!user) throw new Error("아이디 또는 비밀번호가 올바르지 않습니다.");
  const pwHash = await hashPassword(pw);
  if (user.pwHash !== pwHash) throw new Error("아이디 또는 비밀번호가 올바르지 않습니다.");
  if (!user.firstStudyDate) user.firstStudyDate = state.dateKey;
  ensureUserShape(user, cleanId);
  store.selectedUserId = cleanId;
  saveStore(store);
  return { id: user.id, name: user.name || user.id };
}
function logout() {
  const store = loadStore();
  store.selectedUserId = null;
  saveStore(store);
  state.currentUser = null;
  showAuth();
}

function markAttendanceForToday(store,userId,dateKey){ const user=getUserData(store,userId); if(!user.firstStudyDate) user.firstStudyDate=dateKey; const rec=getDayRecord(store,userId,dateKey); rec.completedDaily=true; rec.attendedAt = rec.attendedAt || new Date().toISOString(); }
function calcStreak(store,userId,dateKey){ let streak=0; let cursor=new Date(dateKey+"T00:00:00"); while(true){ const key=getLocalDateKey(cursor); const user=store.users&&store.users[userId]; const rec=user&&user.days&&user.days[key]; if(rec&&rec.completedDaily){ streak++; cursor.setDate(cursor.getDate()-1);} else break; } return streak; }
function calcAttendance(store,userId,dateKey){ const user=getUserData(store,userId); const days=user.days||{}; const attendedDates=Object.keys(days).filter(k=>days[k]&&days[k].completedDaily).sort(); const attendedCount=attendedDates.length; let denom=0; if(user.firstStudyDate) denom=Math.max(1, daysBetween(user.firstStudyDate,dateKey)+1); else denom=attendedCount>0?attendedCount:0; const rate=denom>0?Math.round((attendedCount/denom)*100):0; return {attendedCount,denom,rate,attendedToday:!!(days[dateKey]&&days[dateKey].completedDaily)}; }
function calcTotals(store,userId){ const user=getUserData(store,userId); const days=user.days||{}; let totalCorrect=0,totalAnswered=0,dialogueCorrect=0,dialogueAnswered=0; for(const k of Object.keys(days)){ const d=days[k]||{}; totalCorrect+=Number(d.totalCorrect||0); totalAnswered+=Number(d.totalAnswered||0); dialogueCorrect+=Number(d.dialogueCorrect||0); dialogueAnswered+=Number(d.dialogueAnswered||0);} return {totalCorrect,totalAnswered,dialogueCorrect,dialogueAnswered}; }
/* ---------- question selection ---------- */
function getUserStage(store, userId, mode) {
  const user = getUserData(store, userId);
  const days = user.days || {};
  const completedDays = Object.keys(days).filter((k) => days[k] && days[k].completedDaily).length;
  let totalAnswered = 0;
  for (const k of Object.keys(days)) {
    const d = days[k] || {};
    totalAnswered += mode === "dialogue" ? Number(d.dialogueAnswered || 0) : Number(d.totalAnswered || 0);
  }
  if (completedDays >= 15 || totalAnswered >= 200) return 3;
  if (completedDays >= 7 || totalAnswered >= 80) return 2;
  if (completedDays >= 3 || totalAnswered >= 30) return 1;
  return 0;
}
function getLevelMix(stage) {
  switch (stage) {
    case 0: return { 1: 7, 2: 3, 3: 0 };
    case 1: return { 1: 5, 2: 4, 3: 1 };
    case 2: return { 1: 4, 2: 4, 3: 2 };
    case 3: return { 1: 3, 2: 4, 3: 3 };
    default: return { 1: 5, 2: 4, 3: 1 };
  }
}
function makeWordQuestion(word, rng) {
  const wrongPool = WORD_BANK.filter((w) => w.id !== word.id);
  const sameOrNear = wrongPool.filter((w) => Math.abs((w.level || 1) - (word.level || 1)) <= 1);
  const pool = sameOrNear.length >= 8 ? sameOrNear : wrongPool;
  const wrongs = shuffle(pool, rng).slice(0, 3).map((w) => w.meaning);
  const options = shuffle([word.meaning, ...wrongs], rng);
  return { kind:"word", id:word.id, hanzi:word.hanzi, pinyin:word.pinyin, answer:word.meaning, chars:word.chars||[], level:word.level||1, options };
}
function makeDialogueQuestion(item, rng) {
  const wrongPool = DIALOGUE_BANK.filter((d) => d.id !== item.id);
  const sameOrNear = wrongPool.filter((d) => Math.abs((d.level||1)-(item.level||1)) <= 1);
  const pool = sameOrNear.length >= 6 ? sameOrNear : wrongPool;
  const wrongs = shuffle(pool, rng).slice(0,3).map((d) => ({ zh:d.answerZh, pinyin:d.answerPinyin, ko:d.answerKo }));
  const options = shuffle([{ zh:item.answerZh, pinyin:item.answerPinyin, ko:item.answerKo }, ...wrongs], rng);
  return { kind:"dialogue", id:item.id, level:item.level||1, image:item.image, imageCaption:item.imageCaption||"", prompt:item.prompt||"", question:item.question, pinyin:item.pinyin, ko:item.ko||"", answerZh:item.answerZh, answerPinyin:item.answerPinyin, answerKo:item.answerKo, options };
}
function buildWordQuestions(seed, userId) {
  const rng = seededRandom(seed);
  const store = loadStore();
  const stage = getUserStage(store, userId, "word");
  const mix = getLevelMix(stage);
  const byLevel = {1: shuffle(WORD_BANK.filter(w=>(w.level||1)===1), rng), 2: shuffle(WORD_BANK.filter(w=>(w.level||1)===2), rng), 3: shuffle(WORD_BANK.filter(w=>(w.level||1)===3), rng)};
  const picked = [];
  for (const lv of [1,2,3]) { const need = mix[lv]||0; for(let i=0;i<need && byLevel[lv].length;i++) picked.push(byLevel[lv].shift()); }
  if (picked.length < QUESTIONS_PER_SET) { const remain = shuffle(WORD_BANK.filter(w=>!picked.some(p=>p.id===w.id)), rng); for(const w of remain){ if(picked.length>=QUESTIONS_PER_SET) break; picked.push(w);} }
  const ordered=[]; for(const lv of [1,2,3]) ordered.push(...shuffle(picked.filter(w=>(w.level||1)===lv), rng));
  return ordered.slice(0, QUESTIONS_PER_SET).map(w => makeWordQuestion(w, rng));
}
function buildDialogueQuestions(seed, userId) {
  const rng = seededRandom(seed);
  const store = loadStore();
  const stage = getUserStage(store, userId, "dialogue");
  const mix = getLevelMix(stage);
  const byLevel = {1: shuffle(DIALOGUE_BANK.filter(x=>(x.level||1)===1), rng), 2: shuffle(DIALOGUE_BANK.filter(x=>(x.level||1)===2), rng), 3: shuffle(DIALOGUE_BANK.filter(x=>(x.level||1)===3), rng)};
  const picked = [];
  for (const lv of [1,2,3]) { const need=mix[lv]||0; for(let i=0;i<need && byLevel[lv].length;i++) picked.push(byLevel[lv].shift()); }
  if (picked.length < QUESTIONS_PER_SET) { const remain = shuffle(DIALOGUE_BANK.filter(x=>!picked.some(p=>p.id===x.id)), rng); for(const w of remain){ if(picked.length>=QUESTIONS_PER_SET) break; picked.push(w);} }
  const ordered=[]; for(const lv of [1,2,3]) ordered.push(...shuffle(picked.filter(w=>(w.level||1)===lv), rng));
  return ordered.slice(0, QUESTIONS_PER_SET).map(x => makeDialogueQuestion(x, rng));
}
function buildWrongReviewWordQuestions(userId) {
  const store = loadStore();
  const user = getUserData(store, userId);
  const bank = getWrongBank(user);
  const ids = Object.keys(bank); if (ids.length===0) return [];
  ids.sort((a,b)=> (bank[b].lastWrongAt||"").localeCompare(bank[a].lastWrongAt||""));
  const pickedIds = ids.slice(0, QUESTIONS_PER_SET);
  const rng = seededRandom(`review-word|${state.dateKey}|${userId}|${Date.now()}`);
  const pickedWords = pickedIds.map(id=>WORD_BANK.find(w=>w.id===id)).filter(Boolean);
  if (pickedWords.length < QUESTIONS_PER_SET) { const remain = shuffle(WORD_BANK.filter(w=>!pickedIds.includes(w.id)), rng); for(const w of remain){ if(pickedWords.length>=QUESTIONS_PER_SET) break; pickedWords.push(w);} }
  pickedWords.sort((a,b)=>(a.level||1)-(b.level||1));
  return pickedWords.slice(0, QUESTIONS_PER_SET).map(w=>makeWordQuestion(w,rng));
}
function buildWrongReviewDialogueQuestions(userId) {
  const store = loadStore();
  const user = getUserData(store, userId);
  const bank = getDialogueWrongBank(user);
  const ids = Object.keys(bank); if (ids.length===0) return [];
  ids.sort((a,b)=> (bank[b].lastWrongAt||"").localeCompare(bank[a].lastWrongAt||""));
  const pickedIds = ids.slice(0, QUESTIONS_PER_SET);
  const rng = seededRandom(`review-dlg|${state.dateKey}|${userId}|${Date.now()}`);
  const picked = pickedIds.map(id=>DIALOGUE_BANK.find(w=>w.id===id)).filter(Boolean);
  if (picked.length < QUESTIONS_PER_SET) { const remain = shuffle(DIALOGUE_BANK.filter(w=>!pickedIds.includes(w.id)), rng); for(const w of remain){ if(picked.length>=QUESTIONS_PER_SET) break; picked.push(w);} }
  picked.sort((a,b)=>(a.level||1)-(b.level||1));
  return picked.slice(0, QUESTIONS_PER_SET).map(w=>makeDialogueQuestion(w,rng));
}
/* ---------- UI helpers ---------- */
function setHeader() { $("dateText").textContent = formatDateKorean(state.dateKey); $("totalNum").textContent = String(QUESTIONS_PER_SET); }
function showAuth() {
  state.screen = "auth";
  $("authCard").classList.remove("hidden");
  $("modeCard").classList.add("hidden");
  $("studyArea").classList.add("hidden");
  $("logoutBtn").classList.add("hidden");
}
function showModeSelect() {
  state.screen = "mode";
  $("authCard").classList.add("hidden");
  $("modeCard").classList.remove("hidden");
  $("studyArea").classList.add("hidden");
  $("logoutBtn").classList.remove("hidden");
  $("currentUserName") && ($("currentUserName").textContent = state.currentUser.name);
  updateModeMiniStats();
}
function showStudyArea() {
  state.screen = "quiz";
  $("authCard").classList.add("hidden");
  $("modeCard").classList.add("hidden");
  $("studyArea").classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden");
  $("currentUserName").textContent = state.currentUser.name;
  $("currentUserId").textContent = `@${state.currentUser.id}`;
}
function levelLabel(lv) { if (lv===1) return "레벨 1 (쉬움)"; if (lv===2) return "레벨 2 (중간)"; return "레벨 3 (도전)"; }
function levelClass(lv) { return lv===1?"lv1":lv===2?"lv2":"lv3"; }
function modeLabel(setKind) { if (setKind==="wrong-review") return "오답 복습(재시험)"; if (setKind==="review") return "다시 풀기"; if (setKind==="extra") return "추가 학습"; return "데일리 학습"; }
function currentModeName() { return state.mode === "dialogue" ? "대화" : "단어"; }

function updateModeMiniStats() {
  if (!state.currentUser) return;
  const store = loadStore();
  const totals = calcTotals(store, state.currentUser.id);
  const att = calcAttendance(store, state.currentUser.id, state.dateKey);
  $("modeWordTotal").textContent = `${totals.totalCorrect} / ${totals.totalAnswered}`;
  $("modeDialogueTotal").textContent = `${totals.dialogueCorrect} / ${totals.dialogueAnswered}`;
  $("modeAttendance").textContent = att.attendedToday ? "출석 완료" : "미출석";
}

function updateTodayStats() {
  if (!state.currentUser) return;
  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  const att = calcAttendance(store, state.currentUser.id, state.dateKey);
  const streak = calcStreak(store, state.currentUser.id, state.dateKey);
  const user = getUserData(store, state.currentUser.id);
  const isDlg = state.mode === "dialogue";
  const wrongCount = Object.keys(isDlg ? getDialogueWrongBank(user) : getWrongBank(user)).length;
  const todayCorrect = isDlg ? (rec.dialogueCorrect||0) : (rec.totalCorrect||0);
  const todayAnswered = isDlg ? (rec.dialogueAnswered||0) : (rec.totalAnswered||0);

  $("todayCorrect").textContent = String(todayCorrect);
  $("todayAnswered").textContent = String(todayAnswered);
  $("attendanceRate").textContent = `${att.rate}%`;
  $("attendanceDetail").textContent = `${att.attendedCount}/${att.denom || 0}일`;
  $("streakNumTop").textContent = String(streak);
  $("todayStatus").textContent = att.attendedToday ? "오늘 출석 완료" : "오늘 미출석";
  $("wrongBankCount").textContent = String(wrongCount);
  $("reviewWrongBtn").disabled = wrongCount === 0;

  if (state.setKind === "wrong-review") {
    $("goalNote").textContent = `${currentModeName()} 오답 복습 모드: 틀렸던 문제를 다시 풀고 있어요. (오답 노트 ${wrongCount}개)`;
  } else {
    const stage = getUserStage(store, state.currentUser.id, state.mode);
    const mix = getLevelMix(stage);
    const done = att.attendedToday && ((isDlg ? (rec.dialogueAnswered||0) : (rec.totalAnswered||0)) >= QUESTIONS_PER_SET);
    $("goalNote").textContent = done
      ? `오늘 ${currentModeName()} 목표 달성! 추가 학습/오답 복습 가능 · 레벨 구성(L1 ${mix[1]} / L2 ${mix[2]} / L3 ${mix[3]})`
      : `오늘 목표: 10문제 (현재 ${Math.min(todayAnswered,10)}/10) · 쉬운 것부터 레벨업`;
  }
}
function updateProgress() {
  $("currentNum").textContent = String(Math.min(state.currentIndex + 1, QUESTIONS_PER_SET));
  $("scoreNum").textContent = String(state.score);
  const pct = (state.currentIndex / QUESTIONS_PER_SET) * 100;
  $("progressFill").style.width = `${pct}%`;
  updateTodayStats();
}
function formatCharGloss(chars) { if (!chars || !chars.length) return ""; return chars.map(ch => `${ch.c}(${ch.p} ${ch.m})`).join(" · "); }
/* ---------- Word mode render ---------- */
function renderWordQuestion() {
  const q = state.questions[state.currentIndex];
  if (!q) return;
  state.answered = false;
  state.hintShown = false;
  $("feedback").textContent = "";
  $("feedback").className = "feedback";
  $("answerReveal").classList.add("hidden");
  $("answerReveal").innerHTML = "";
  $("nextBtn").disabled = true;
  $("nextBtn").textContent = state.currentIndex === QUESTIONS_PER_SET - 1 ? "결과 보기" : "다음 문제";

  $("quizCard").classList.remove("hidden");
  $("dialogueCard").classList.add("hidden");

  $("quizModeLabel").textContent = `${modeLabel(state.setKind)} · 한자를 보고 알맞은 한국어 뜻을 고르세요 (한자/병음 클릭 시 발음)`;
  $("levelBadge").textContent = levelLabel(q.level || 1);
  $("levelBadge").className = `badge ${levelClass(q.level || 1)}`;
  $("setBadge").textContent = modeLabel(state.setKind);
  $("hanzi").textContent = q.hanzi;
  $("pinyin").textContent = q.pinyin;
  renderWordMeta(q, false);

  const optionsEl = $("options");
  optionsEl.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.textContent = `${i + 1}. ${opt}`;
    btn.addEventListener("click", () => onSelectWordOption(opt, btn));
    optionsEl.appendChild(btn);
  });
  updateProgress();
}
function renderWordMeta(q, show) {
  const meta = $("wordMeta");
  const btn = $("hintBtn");
  if (!q) { meta.textContent=""; meta.classList.add("hidden"); if(btn) btn.classList.add("hidden"); return; }
  const gloss = formatCharGloss(q.chars);
  if (!gloss) { if(btn){btn.classList.add("hidden"); btn.disabled=true;} meta.textContent = show ? "한자 풀이 정보가 없습니다." : ""; meta.classList.toggle("hidden", !show); return; }
  if (btn) { btn.classList.remove("hidden"); btn.disabled=false; btn.textContent = show ? "한자 풀이 숨기기" : "한자 풀이 힌트 보기"; }
  meta.textContent = `한자 풀이: ${gloss}`;
  meta.classList.toggle("hidden", !show);
}

function onSelectWordOption(selectedMeaning, selectedBtn) {
  if (state.answered) return;
  state.answered = true;
  const q = state.questions[state.currentIndex];
  const isCorrect = selectedMeaning === q.answer;
  const optionButtons = Array.from(document.querySelectorAll("#options .option"));
  optionButtons.forEach((btn) => {
    btn.disabled = true;
    const text = btn.textContent.replace(/^\d+\.\s/, "");
    if (text === q.answer) btn.classList.add("correct");
    if (btn === selectedBtn && !isCorrect) btn.classList.add("wrong");
    if (text !== q.answer && btn !== selectedBtn) btn.classList.add("dim");
  });
  const reveal = $("answerReveal");
  const gloss = formatCharGloss(q.chars);
  reveal.innerHTML = `
    <div><span class="ar-hanzi speakable" id="revealHanzi">${escapeHtml(q.hanzi)}</span> <span class="ar-pinyin speakable" id="revealPinyin">[${escapeHtml(q.pinyin)}]</span>
      <button type="button" class="speak-btn" id="revealSpeakBtn">🔊 발음</button>
    </div>
    <div class="ar-meaning">뜻: ${escapeHtml(q.answer)}</div>
    ${gloss ? `<div class="ar-line ar-ko">한자 풀이: ${escapeHtml(gloss)}</div>` : ""}
  `;
  reveal.classList.remove("hidden");
  const rh = document.getElementById("revealHanzi"); if (rh) rh.onclick = () => speakChinese(q.hanzi);
  const rp = document.getElementById("revealPinyin"); if (rp) rp.onclick = () => speakChinese(q.hanzi);
  const rs = document.getElementById("revealSpeakBtn"); if (rs) rs.onclick = () => speakChinese(q.hanzi);

  state.hintShown = true;
  renderWordMeta(q, true);

  const store = loadStore();
  const user = getUserData(store, state.currentUser.id);
  const wrongBank = getWrongBank(user);
  if (!user.firstStudyDate) user.firstStudyDate = state.dateKey;

  if (isCorrect) {
    state.score += 1;
    $("feedback").textContent = "정답입니다!";
    $("feedback").className = "feedback good";
    if (state.setKind === "wrong-review" && wrongBank[q.id]) { delete wrongBank[q.id]; saveStore(store); }
  } else {
    state.wrongAnswers.push({ id:q.id, kind:"word", title:q.hanzi, sub:q.pinyin, answer:q.answer, chosen:selectedMeaning, meta:gloss, speak:q.hanzi });
    $("feedback").textContent = `오답입니다. 정답: ${q.answer}`;
    $("feedback").className = "feedback bad";
    wrongBank[q.id] = { id:q.id, hanzi:q.hanzi, pinyin:q.pinyin, meaning:q.answer, chars:q.chars||[], wrongCount:((wrongBank[q.id]&&wrongBank[q.id].wrongCount)||0)+1, lastWrongAt:new Date().toISOString() };
    saveStore(store);
  }
  state.answers.push({ id:q.id, correct:isCorrect });
  $("scoreNum").textContent = String(state.score);
  $("nextBtn").disabled = false;
  updateTodayStats();
}

/* ---------- Dialogue mode render ---------- */
function renderDialogueQuestion() {
  const q = state.questions[state.currentIndex];
  if (!q) return;
  state.answered = false;
  state.hintShown = false;
  $("dlgFeedback").textContent = "";
  $("dlgFeedback").className = "feedback";
  $("dlgAnswerReveal").classList.add("hidden");
  $("dlgAnswerReveal").innerHTML = "";
  $("dlgNextBtn").disabled = true;
  $("dlgNextBtn").textContent = state.currentIndex === QUESTIONS_PER_SET - 1 ? "결과 보기" : "다음 문제";

  $("quizCard").classList.add("hidden");
  $("dialogueCard").classList.remove("hidden");

  $("dialogueModeLabel").textContent = `${modeLabel(state.setKind)} · 질문을 보고 알맞은 서술형 답안을 고르세요 (질문/답안 클릭 시 발음)`;
  $("dlgLevelBadge").textContent = levelLabel(q.level || 1);
  $("dlgLevelBadge").className = `badge ${levelClass(q.level || 1)}`;
  $("dlgSetBadge").textContent = "대화";
  $("dlgPrompt").textContent = q.prompt || "상황을 보고 알맞은 답을 고르세요.";
  $("dlgQuestion").textContent = q.question;
  $("dlgPinyin").textContent = q.pinyin || "";

  // 로컬 사진은 표시하지 않음. 꼭 필요한 경우만 인터넷 이미지 표시.
  const img = $("dlgImage");
  const imgWrap = $("dlgImageWrap") || (img ? img.closest(".dialogue-image-wrap") : null);
  if (img && imgWrap) {
    if (q.image && /^https?:\/\//i.test(q.image)) {
      img.src = q.image;
      img.alt = q.ko || "대화 참고 이미지";
      const cap = $("dlgImageCaption"); if (cap) cap.textContent = q.imageCaption || "참고 이미지";
      imgWrap.classList.remove("hidden");
    } else {
      img.removeAttribute("src");
      const cap = $("dlgImageCaption"); if (cap) cap.textContent = "";
      imgWrap.classList.add("hidden");
    }
  }

  renderDialogueHint(q, false);

    const optionsEl = $("dlgOptions");
  optionsEl.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option has-audio";
    btn.innerHTML = `<span class=\"opt-zh\">${i + 1}. ${escapeHtml(opt.zh)}</span><span class=\"opt-py\">영어 발음(병음): ${escapeHtml(opt.pinyin || "-")}</span><span class=\"opt-ko hidden\">${escapeHtml(opt.ko || "")}</span><button type=\"button\" class=\"opt-audio\" aria-label=\"발음 듣\uAE30\">🔊</button>`;
    const audioBtn = btn.querySelector(".opt-audio");
    audioBtn.addEventListener("click", (e) => { e.stopPropagation(); speakChinese(opt.zh); });
    btn.addEventListener("click", (e) => {
      if (e.target && e.target.classList && e.target.classList.contains("opt-audio")) return;
      onSelectDialogueOption(opt, btn);
    });
    optionsEl.appendChild(btn);
  });
  updateProgress();
}
function renderDialogueHint(q, show) {
  const box = $("dlgHint");
  const btn = $("dlgHintBtn");
  const text = q.ko ? `질문 뜻: ${q.ko}` : "";
  if (!text) {
    box.textContent = "";
    box.classList.add("hidden");
    btn.classList.add("hidden");
  } else {
    btn.classList.remove("hidden");
    btn.textContent = show ? "해석/힌트 숨기기" : "해석/힌트 보기";
    box.textContent = text;
    box.classList.toggle("hidden", !show);
  }
  // 답안 한글 해석은 힌트를 누르면만 표시
  document.querySelectorAll("#dlgOptions .opt-ko").forEach(el => el.classList.toggle("hidden", !show));
}
function onSelectDialogueOption(selectedOpt, selectedBtn) {
  if (state.answered) return;
  state.answered = true;
  const q = state.questions[state.currentIndex];
  const isCorrect = selectedOpt.zh === q.answerZh;
  const optionButtons = Array.from(document.querySelectorAll("#dlgOptions .option"));
  optionButtons.forEach((btn) => {
    btn.disabled = true;
    const zh = (btn.querySelector(".opt-zh")?.textContent || "").replace(/^\d+\.\s/, "").trim();
    if (zh === q.answerZh) btn.classList.add("correct");
    if (btn === selectedBtn && !isCorrect) btn.classList.add("wrong");
    if (zh !== q.answerZh && btn !== selectedBtn) btn.classList.add("dim");
    const ab = btn.querySelector(".opt-audio"); if (ab) ab.disabled = false;
  });
  const reveal = $("dlgAnswerReveal");
  reveal.innerHTML = `
    <div class=\"ar-line\"><span class=\"ar-zh speakable\" id=\"dlgRevealQ\">${escapeHtml(q.question)}</span> <button type=\"button\" class=\"speak-btn\" id=\"dlgRevealQSpeak\">🔊 질문</button></div>
    <div class=\"ar-line ar-ko\">질문 영어 발음(병음): ${escapeHtml(q.pinyin || "-")}</div>
    <div class=\"ar-line ar-ko\">질문 뜻: ${escapeHtml(q.ko || "-")}</div>
    <div class=\"ar-line\" style=\"margin-top:8px;\"><span class=\"ar-zh speakable\" id=\"dlgRevealA\">${escapeHtml(q.answerZh)}</span> <button type=\"button\" class=\"speak-btn\" id=\"dlgRevealASpeak\">🔊 정답</button></div>
    <div class=\"ar-line ar-ko\">답변 영어 발음(병음): ${escapeHtml(q.answerPinyin || "-")}</div>
    <div class=\"ar-line ar-ko\">답변 뜻: ${escapeHtml(q.answerKo || "-")}</div>
  `;
  reveal.classList.remove("hidden");
  const qEl = document.getElementById("dlgRevealQ"); if (qEl) qEl.onclick = () => speakChinese(q.question);
  const qs = document.getElementById("dlgRevealQSpeak"); if (qs) qs.onclick = () => speakChinese(q.question);
  const aEl = document.getElementById("dlgRevealA"); if (aEl) aEl.onclick = () => speakChinese(q.answerZh);
  const as = document.getElementById("dlgRevealASpeak"); if (as) as.onclick = () => speakChinese(q.answerZh);
  // 채점 후에도 답안 한글해석은 힌트 버튼으로 다시 확인
  renderDialogueHint(q, false);

  const store = loadStore();
  const user = getUserData(store, state.currentUser.id);
  const wrongBank = getDialogueWrongBank(user);
  if (!user.firstStudyDate) user.firstStudyDate = state.dateKey;

  if (isCorrect) {
    state.score += 1;
    $("dlgFeedback").textContent = "정답입니다!";
    $("dlgFeedback").className = "feedback good";
    if (state.setKind === "wrong-review" && wrongBank[q.id]) { delete wrongBank[q.id]; saveStore(store); }
  } else {
    state.wrongAnswers.push({ id:q.id, kind:"dialogue", title:q.question, sub:q.pinyin, answer:q.answerZh, answerKo:q.answerKo, chosen:selectedOpt.zh, chosenKo:selectedOpt.ko||"", meta:q.ko||"", speak:q.answerZh, speakQuestion:q.question });
    $("dlgFeedback").textContent = `오답입니다. 정답: ${q.answerKo || q.answerZh}`;
    $("dlgFeedback").className = "feedback bad";
    wrongBank[q.id] = { id:q.id, question:q.question, pinyin:q.pinyin, ko:q.ko||"", answerZh:q.answerZh, answerPinyin:q.answerPinyin, answerKo:q.answerKo||"", level:q.level||1, image:q.image||"", imageCaption:q.imageCaption||"", prompt:q.prompt||"", wrongCount:((wrongBank[q.id]&&wrongBank[q.id].wrongCount)||0)+1, lastWrongAt:new Date().toISOString() };
    saveStore(store);
  }
  state.answers.push({ id:q.id, correct:isCorrect });
  $("scoreNum").textContent = String(state.score);
  $("dlgNextBtn").disabled = false;
  updateTodayStats();
}
/* ---------- flow ---------- */
function currentQuestionsBuilder(seed) {
  return state.mode === "dialogue" ? buildDialogueQuestions(seed, state.currentUser.id) : buildWordQuestions(seed, state.currentUser.id);
}
function renderCurrentQuestion() {
  if (state.mode === "dialogue") renderDialogueQuestion();
  else renderWordQuestion();
}

function startSet(setKind, seed, questions=null) {
  state.setKind = setKind;
  state._lastSeed = seed;
  if (state.mode === "dialogue") state._lastDialogueSeed = seed; else state._lastWordSeed = seed;
  state.currentIndex = 0;
  state.score = 0;
  state.answered = false;
  state.wrongAnswers = [];
  state.answers = [];
  state.questions = questions || currentQuestionsBuilder(seed);

  $("resultCard").classList.add("hidden");
  showStudyArea();
  // ensure correct card visible
  if (state.mode === "dialogue") { $("dialogueCard").classList.remove("hidden"); $("quizCard").classList.add("hidden"); }
  else { $("quizCard").classList.remove("hidden"); $("dialogueCard").classList.add("hidden"); }
  renderCurrentQuestion();
}

function startDaily() {
  const seed = `${state.dateKey}|${state.currentUser.id}|${state.mode}|daily`;
  startSet("daily", seed);
}
function startExtraSet() {
  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  const n = (state.mode === "dialogue" ? (rec.dialogueSetsCompleted||0) : (rec.setsCompleted||0)) + 1;
  const seed = `${state.dateKey}|${state.currentUser.id}|${state.mode}|extra-${n}|${Math.random().toString(36).slice(2)}`;
  startSet("extra", seed);
}
function startReviewSet() {
  const seed = state._lastSeed || (state.mode === "dialogue" ? state._lastDialogueSeed : state._lastWordSeed) || `${state.dateKey}|${state.currentUser.id}|${state.mode}|daily`;
  startSet("review", seed);
}
function startWrongReview() {
  const questions = state.mode === "dialogue" ? buildWrongReviewDialogueQuestions(state.currentUser.id) : buildWrongReviewWordQuestions(state.currentUser.id);
  if (!questions.length) {
    alert(`${currentModeName()} 오답 노트가 비어 있어요. 먼저 문제를 풀어주세요.`);
    updateTodayStats();
    return;
  }
  const seed = `${state.dateKey}|${state.currentUser.id}|${state.mode}|wrong-review|${Date.now()}`;
  startSet("wrong-review", seed, questions);
}

function next() {
  if (!state.answered) return;
  if (state.currentIndex < QUESTIONS_PER_SET - 1) {
    state.currentIndex += 1;
    renderCurrentQuestion();
  } else {
    finishSet();
  }
}

function finishSet() {
  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  const user = getUserData(store, state.currentUser.id);
  if (!user.firstStudyDate) user.firstStudyDate = state.dateKey;

  if (state.setKind !== "review") {
    if (state.mode === "dialogue") {
      rec.dialogueAnswered = (rec.dialogueAnswered || 0) + QUESTIONS_PER_SET;
      rec.dialogueCorrect = (rec.dialogueCorrect || 0) + state.score;
      rec.dialogueSetsCompleted = (rec.dialogueSetsCompleted || 0) + 1;
    } else {
      rec.totalAnswered = (rec.totalAnswered || 0) + QUESTIONS_PER_SET;
      rec.totalCorrect = (rec.totalCorrect || 0) + state.score;
      rec.setsCompleted = (rec.setsCompleted || 0) + 1;
    }
  }
  if (((rec.totalAnswered || 0) + (rec.dialogueAnswered || 0)) >= QUESTIONS_PER_SET) {
    markAttendanceForToday(store, state.currentUser.id, state.dateKey);
  }
  rec.lastScore = state.score;
  rec.lastPlayedAt = new Date().toISOString();
  saveStore(store);
  showResult();
}

function getResultMessage(score) {
  if (score === 10) return "완벽해요! 10문제를 모두 맞혔습니다.";
  if (score >= 8) return "아주 좋아요! 실전 감각이 잘 유지되고 있어요.";
  if (score >= 6) return "좋아요! 틀린 항목만 한 번 더 복습해보세요.";
  if (score >= 4) return "괜찮아요. 꾸준히 하면 확실히 늘어요.";
  return "오늘은 워밍업이에요. 다시 풀면서 익혀봐요.";
}
function renderWrongList() {
  const wrap = $("wrongWrap");
  const list = $("wrongList");
  list.innerHTML = "";
  if (state.wrongAnswers.length === 0) {
    wrap.querySelector("h3").textContent = "복습 메모";
    const div = document.createElement("div");
    div.className = "wrong-empty";
    div.textContent = "틀린 항목이 없습니다. 이번 세트를 완벽하게 마쳤어요!";
    list.appendChild(div);
    return;
  }
  wrap.querySelector("h3").textContent = `다시 볼 ${currentModeName()} 항목`;
  state.wrongAnswers.forEach((w) => {
    const li = document.createElement("li");
    if (w.kind === "dialogue") {
      li.innerHTML = `
        <div><span class="w-hanzi speakable" data-speak="${escapeHtml(w.speakQuestion || w.title)}">${escapeHtml(w.title)}</span> <span class="w-pinyin">${escapeHtml(w.sub || "")}</span></div>
        <div style="margin-top:4px;"><strong>정답:</strong> <span class="speakable" data-speak="${escapeHtml(w.answer)}">${escapeHtml(w.answer)}</span></div>
        <div style="margin-top:2px;font-size:12px;color:#6a7a8f;">${escapeHtml(w.answerKo || "")}</div>
      `;
    } else {
      li.innerHTML = `
        <div><span class="w-hanzi speakable" data-speak="${escapeHtml(w.speak || w.title)}">${escapeHtml(w.title)}</span> <span class="w-pinyin">${escapeHtml(w.sub || "")}</span> <span>→ ${escapeHtml(w.answer)}</span></div>
        ${w.meta ? `<div style="margin-top:4px;font-size:12px;color:#6a7a8f;">한자 풀이: ${escapeHtml(w.meta)}</div>` : ""}
      `;
    }
    li.querySelectorAll("[data-speak]").forEach(el => el.addEventListener("click", () => speakChinese(el.getAttribute("data-speak"))));
    list.appendChild(li);
  });
}

function showResult() {
  state.screen = "result";
  $("quizCard").classList.add("hidden");
  $("dialogueCard").classList.add("hidden");
  $("resultCard").classList.remove("hidden");
  $("progressFill").style.width = "100%";
  $("currentNum").textContent = String(QUESTIONS_PER_SET);

  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  const att = calcAttendance(store, state.currentUser.id, state.dateKey);
  const streak = calcStreak(store, state.currentUser.id, state.dateKey);
  const isDlg = state.mode === "dialogue";
  const todayCorrect = isDlg ? (rec.dialogueCorrect||0) : (rec.totalCorrect||0);
  const todayAnswered = isDlg ? (rec.dialogueAnswered||0) : (rec.totalAnswered||0);

  $("finalScore").textContent = String(state.score);
  $("resultDate").textContent = formatDateKorean(state.dateKey);
  $("streakNum").textContent = String(streak);
  $("resultAttendance").textContent = `${att.rate}% (${att.attendedCount}/${att.denom || 0}일)`;
  $("resultTotal").textContent = `${todayCorrect} / ${todayAnswered}`;

  const msg = getResultMessage(state.score);
  if (state.setKind === "review") {
    $("resultLabel").textContent = "다시 풀기 완료";
    $("resultTitle").textContent = "복습 완료!";
    $("resultMsg").textContent = `${msg} (같은 세트 다시 풀기 점수는 오늘 누적에 다시 합산되지 않습니다.)`;
  } else if (state.setKind === "wrong-review") {
    $("resultLabel").textContent = "오답 복습 완료";
    $("resultTitle").textContent = "오답 복습 완료!";
    $("resultMsg").textContent = `${msg} 맞힌 항목은 오답 노트에서 제거됩니다.`;
  } else if (todayAnswered <= QUESTIONS_PER_SET) {
    $("resultLabel").textContent = `오늘 ${currentModeName()} 학습 완료`;
    $("resultTitle").textContent = "수고했어요!";
    $("resultMsg").textContent = `${msg} 오늘 ${currentModeName()} 10문제를 완료했어요. 추가 문제나 오답 복습을 계속할 수 있습니다.`;
  } else {
    $("resultLabel").textContent = "추가 세트 완료";
    $("resultTitle").textContent = "잘하고 있어요!";
    $("resultMsg").textContent = `${msg} ${currentModeName()} 학습이 누적되었습니다.`;
  }

  renderWrongList();
  updateTodayStats();
  updateModeMiniStats();
}
/* ---------- search ---------- */
function renderWordSearchResults(query) {
  const wrap = $("wordSearchResults");
  const q = String(query || "").trim();
  if (!q) {
    wrap.innerHTML = `<div class=\"empty-box\">한국어 뜻(또는 중국어/병음)을 입력하면 결과를 보여줍니다. (내장 단어가 아니어도 한국어 단어는 외부 검색 시도)</div>`;
    return;
  }
  const qLower = q.toLowerCase();
  const local = WORD_BANK.filter(w => (w.meaning || "").toLowerCase().includes(qLower) || (w.hanzi||"").includes(q) || (w.pinyin||"").toLowerCase().includes(qLower)).slice(0, 20);
  const renderLocal = () => local.map(w => `
      <div class=\"search-item\">
        <div>
          <div class=\"zh speakable\" data-speak=\"${escapeHtml(w.hanzi)}\">${escapeHtml(w.hanzi)}</div>
          <div class=\"py speakable\" data-speak=\"${escapeHtml(w.hanzi)}\">${escapeHtml(w.pinyin)}</div>
          <div class=\"ko\">${escapeHtml(w.meaning)}</div>
          <div class=\"meta\">${formatCharGloss(w.chars || [])}</div>
        </div>
        <button type=\"button\" class=\"search-audio\" data-speak=\"${escapeHtml(w.hanzi)}\" aria-label=\"발음 듣\uAE30\">🔊</button>
      </div>
    `).join("");
  if (local.length) {
    wrap.innerHTML = renderLocal();
    wrap.querySelectorAll("[data-speak]").forEach(el => el.addEventListener("click", () => speakChinese(el.getAttribute("data-speak"))));
  } else {
    wrap.innerHTML = `<div class=\"empty-box\">내장 단어에서 못 찾았어요. 외부 사전/번역에서 \"${escapeHtml(q)}\"를 검색하는 중...</div>`;
  }

  // 한국어 검색어면 내장 단어가 아니어도 외부 번역으로 검색 가능하게 함
  const hasKorean = /[\uAC00-\uD7A3]/.test(q);
  const hasChinese = /[\u3400-\u9fff]/.test(q);
  if (!hasKorean || hasChinese) return;

  const seq = (state._searchSeq || 0) + 1;
  state._searchSeq = seq;

  const fetchExternal = async () => {
    try {
      const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=ko&tl=zh-CN&dt=t&q=${encodeURIComponent(q)}`, { cache: "no-store" });
      if (r.ok) {
        const data = await r.json();
        const txt = data && data[0] ? String(data[0].map(x => (x && x[0]) ? x[0] : "").join("")).trim() : "";
        if (txt && !/PLEASE SELECT/i.test(txt)) return { text: txt, source: "Google 번역(웹)" };
      }
    } catch (_) {}
    try {
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=ko|zh-CN`, { cache: "no-store" });
      if (r.ok) {
        const data = await r.json();
        const txt = (data && data.responseData && data.responseData.translatedText) ? String(data.responseData.translatedText) : "";
        const clean = txt.replace(/<[^>]*>/g, "").trim();
        if (clean && !/PLEASE SELECT/i.test(clean) && !/^MYMEMORY WARNING/i.test(clean)) return { text: clean, source: "MyMemory" };
      }
    } catch (_) {}
    return null;
  };

  fetchExternal().then(ext => {
    if (state._searchSeq !== seq) return;
    if (!ext) {
      if (!local.length) wrap.innerHTML = `<div class=\"empty-box\">검색 결과가 없습니다. 다른 표현으로 검색해보세요. (내장 단어가 아니면 네트워크/브라우저 제한으로 외부 검색이 실패할 수 있어요)</div>`;
      return;
    }
    const clean = ext.text.replace(/<[^>]*>/g, "").trim();
    if (local.some(w => w.hanzi === clean)) return;
    const extHtml = `
      <div class=\"search-item ext\">
        <div>
          <div class=\"zh speakable\" data-speak=\"${escapeHtml(clean)}\">${escapeHtml(clean)}</div>
          <div class=\"py\">중국어 번역 결과 (발음은 🔊로 듣\uAE30)</div>
          <div class=\"ko\">${escapeHtml(q)} (한국\uC5B4 입력)</div>
          <div class=\"meta\">외부 검\uC0C9 결과 (${escapeHtml(ext.source)}) · 클릭/🔊로 발음 재생 · 내장 HSK 단어가 아니어\uB3C4 검색 가\uB2A5</div>
        </div>
        <button type=\"button\" class=\"search-audio\" data-speak=\"${escapeHtml(clean)}\" aria-label=\"발음 듣\uAE30\">🔊</button>
      </div>`;
    if (local.length) wrap.insertAdjacentHTML("beforeend", extHtml);
    else wrap.innerHTML = extHtml;
    wrap.querySelectorAll("[data-speak]").forEach(el => {
      if (el.dataset.boundSpeak) return;
      el.dataset.boundSpeak = "1";
      el.addEventListener("click", () => speakChinese(el.getAttribute("data-speak")));
    });
  }).catch(() => {
    if (state._searchSeq !== seq) return;
    if (!local.length) wrap.innerHTML = `<div class=\"empty-box\">외부 사전 검색에 실패했습니다. 네트워크 상태를 확인하거나 다른 단어로 시도해주세\uC694.</div>`;
  });
}

/* ---------- auth UI / events ---------- */
function setAuthTab(tab) {
  const isLogin = tab === "login";
  $("tabLogin").classList.toggle("active", isLogin);
  $("tabSignup").classList.toggle("active", !isLogin);
  $("loginForm").classList.toggle("hidden", !isLogin);
  $("signupForm").classList.toggle("hidden", isLogin);
  $("loginMsg").textContent = "";
  $("signupMsg").textContent = "";
  $("signupMsg").className = "form-msg";
  $("loginMsg").className = "form-msg";
}
function showFormMsg(id, msg, ok=false) { const el=$(id); el.textContent=msg; el.className="form-msg"+(ok?" ok":""); }

async function handleLoginSubmit(e) {
  e.preventDefault();
  try {
    const user = await login($("loginId").value, $("loginPw").value);
    state.currentUser = user;
    showModeSelect();
  } catch (err) { showFormMsg("loginMsg", err.message || "로그인에 실패했습니다."); }
}
async function handleSignupSubmit(e) {
  e.preventDefault();
  const name = $("signupName").value;
  const id = $("signupId").value;
  const pw = $("signupPw").value;
  const pw2 = $("signupPw2").value;
  if (pw !== pw2) { showFormMsg("signupMsg", "비밀번호 확인이 일치하지 않습니다."); return; }
  try {
    const user = await signup(name, id, pw);
    showFormMsg("signupMsg", "회원가입 완료! 로그인되었습니다.", true);
    state.currentUser = user;
    showModeSelect();
  } catch (err) { showFormMsg("signupMsg", err.message || "회원가입에 실패했습니다."); }
}

function goToMode(mode) {
  state.mode = mode;
  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  const answered = mode === "dialogue" ? (rec.dialogueAnswered||0) : (rec.totalAnswered||0);
  const setsCompleted = mode === "dialogue" ? (rec.dialogueSetsCompleted||0) : (rec.setsCompleted||0);
  if (answered >= QUESTIONS_PER_SET) {
    const nextIndex = setsCompleted + 1;
    const seed = `${state.dateKey}|${state.currentUser.id}|${mode}|extra-${nextIndex}|${Math.random().toString(36).slice(2)}`;
    startSet("extra", seed);
  } else {
    startDaily();
  }
  updateTodayStats();
}

function bindEvents() {
  $("tabLogin").addEventListener("click", () => setAuthTab("login"));
  $("tabSignup").addEventListener("click", () => setAuthTab("signup"));
  $("loginForm").addEventListener("submit", handleLoginSubmit);
  $("signupForm").addEventListener("submit", handleSignupSubmit);
  $("logoutBtn").addEventListener("click", logout);

  $("chooseWordBtn").addEventListener("click", () => goToMode("word"));
  $("chooseDialogueBtn").addEventListener("click", () => goToMode("dialogue"));
  $("backToModeBtn").addEventListener("click", showModeSelect);
  $("backToModeBtnResult").addEventListener("click", showModeSelect);

  $("nextBtn").addEventListener("click", next);
  $("dlgNextBtn").addEventListener("click", next);
  $("moreBtn").addEventListener("click", startExtraSet);
  $("reviewBtn").addEventListener("click", startReviewSet);
  $("reviewWrongBtn").addEventListener("click", startWrongReview);
  $("reviewWrongBtnResult").addEventListener("click", startWrongReview);

  const hintBtn = $("hintBtn");
  if (hintBtn) hintBtn.addEventListener("click", () => { const q=state.questions[state.currentIndex]; if(!q) return; state.hintShown=!state.hintShown; renderWordMeta(q, state.hintShown); });
  const dlgHintBtn = $("dlgHintBtn");
  if (dlgHintBtn) dlgHintBtn.addEventListener("click", () => { const q=state.questions[state.currentIndex]; if(!q) return; state.hintShown=!state.hintShown; renderDialogueHint(q, state.hintShown); });

  $("hanzi").addEventListener("click", () => { const q=state.questions[state.currentIndex]; if(q && q.kind==="word") speakChinese(q.hanzi); });
  $("pinyin").addEventListener("click", () => { const q=state.questions[state.currentIndex]; if(q && q.kind==="word") speakChinese(q.hanzi); });
  $("dlgQuestion").addEventListener("click", () => { const q=state.questions[state.currentIndex]; if(q && q.kind==="dialogue") speakChinese(q.question); });
  $("dlgPinyin").addEventListener("click", () => { const q=state.questions[state.currentIndex]; if(q && q.kind==="dialogue") speakChinese(q.question); });

  const searchInput = $("wordSearchInput");
  const searchBtn = $("wordSearchBtn");
  const doSearch = () => renderWordSearchResults(searchInput.value);
  if (searchBtn) searchBtn.addEventListener("click", doSearch);
  if (searchInput) {
    searchInput.addEventListener("input", doSearch);
    searchInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doSearch(); } });
  }
}

function start() {
  setHeader();
  bindEvents();
  startFxRateUpdates();

  const store = loadStore();
  const savedId = store.selectedUserId;
  if (savedId && store.users[savedId]) {
    const user = store.users[savedId];
    state.currentUser = { id: user.id, name: user.name || user.id };
    if (!user.firstStudyDate) { user.firstStudyDate = state.dateKey; saveStore(store); }
    showModeSelect();
  } else {
    showAuth();
  }
}

document.addEventListener("DOMContentLoaded", start);
