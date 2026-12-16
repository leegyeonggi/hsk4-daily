// HSK4 데일리 중국어 10문제
// - 회원가입/로그인(로컬 저장, 승인 없음)
// - 전체 사용자 출석률 보드(같은 기기/브라우저 기준)
// - 레벨링: 쉬운 단어 -> 어려운 단어 순서로 출제
// - 오답 복습(재시험), 추가 10문제

const QUESTIONS_PER_SET = 10;
const STORAGE_KEY = "hsk4_daily_quiz_v3";

const USERS_SEED = []; // no fixed users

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
  currentUser: null, // {id,name}
  questions: [],
  currentIndex: 0,
  score: 0,
  answered: false,
  wrongAnswers: [],
  answers: [],
  mode: "daily", // daily | extra | review | wrong-review
  _lastSeed: null
};

/* ---------- util ---------- */
function getLocalDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function formatDateKorean(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}
function daysBetween(aKey, bKey) {
  const a = new Date(aKey + "T00:00:00");
  const b = new Date(bKey + "T00:00:00");
  return Math.round((b - a) / 86400000);
}
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
function normalizeId(v) { return String(v || "").trim().toLowerCase(); }
function normalizeName(v) { return String(v || "").trim().replace(/\s+/g, " "); }

// seeded rng
function seededRandom(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function () {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(array, rng = Math.random) {
  const arr = array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ---------- storage ---------- */
function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { users: {}, selectedUserId: null };
    const parsed = JSON.parse(raw);
    if (!parsed.users || typeof parsed.users !== "object") parsed.users = {};
    return parsed;
  } catch {
    return { users: {}, selectedUserId: null };
  }
}
function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}
function getUserData(store, userId) {
  if (!store.users[userId]) {
    store.users[userId] = { id: userId, name: userId, pwHash: "", createdAt: null, firstStudyDate: null, days: {}, wrongBank: {} };
  }
  const user = store.users[userId];
  if (!user.days) user.days = {};
  if (!user.wrongBank) user.wrongBank = {};
  if (!user.id) user.id = userId;
  return user;
}
function getDayRecord(store, userId, dateKey) {
  const user = getUserData(store, userId);
  if (!user.days[dateKey]) {
    user.days[dateKey] = { totalAnswered: 0, totalCorrect: 0, completedDaily: false, setsCompleted: 0 };
  }
  return user.days[dateKey];
}
function getWrongBank(user) { if (!user.wrongBank) user.wrongBank = {}; return user.wrongBank; }

/* ---------- auth ---------- */
async function hashPassword(pw) {
  const text = String(pw);
  try {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      const enc = new TextEncoder().encode(text);
      const buf = await crypto.subtle.digest("SHA-256", enc);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
  } catch (_) { /* fallback below */ }
  // fallback (non-crypto)
  let h1 = 0x811c9dc5, h2 = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 ^= c; h1 = Math.imul(h1, 16777619);
    h2 += c; h2 = Math.imul(h2 ^ (h2 >>> 13), 0x5bd1e995);
  }
  return "fb_" + (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}

async function signup(name, id, pw) {
  const cleanName = normalizeName(name);
  const cleanId = normalizeId(id);
  if (!cleanName) throw new Error("이름을 입력해주세요.");
  if (cleanName.length < 2) throw new Error("이름은 2자 이상 입력해주세요.");
  if (!/^[a-z0-9_]{3,20}$/.test(cleanId)) throw new Error("아이디는 영문 소문자/숫자/_ 3~20자로 입력해주세요.");
  if (String(pw).length < 4) throw new Error("비밀번호는 4자 이상 입력해주세요.");

  const store = loadStore();
  if (store.users[cleanId]) throw new Error("이미 사용 중인 아이디입니다.");

  const pwHash = await hashPassword(pw);
  store.users[cleanId] = {
    id: cleanId,
    name: cleanName,
    pwHash,
    createdAt: new Date().toISOString(),
    firstStudyDate: state.dateKey,
    days: {},
    wrongBank: {}
  };
  store.selectedUserId = cleanId;
  saveStore(store);
  return { id: cleanId, name: cleanName };
}

async function login(id, pw) {
  const cleanId = normalizeId(id);
  const store = loadStore();
  const user = store.users[cleanId];
  if (!user) throw new Error("아이디 또는 비밀번호가 올바르지 않습니다.");
  const pwHash = await hashPassword(pw);
  if (user.pwHash !== pwHash) throw new Error("아이디 또는 비밀번호가 올바르지 않습니다.");
  if (!user.firstStudyDate) user.firstStudyDate = state.dateKey;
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
  renderAllUsersBoards();
}

/* ---------- attendance / stats ---------- */
function markAttendanceForToday(store, userId, dateKey) {
  const user = getUserData(store, userId);
  if (!user.firstStudyDate) user.firstStudyDate = dateKey;
  const rec = getDayRecord(store, userId, dateKey);
  rec.completedDaily = true;
  rec.attendedAt = rec.attendedAt || new Date().toISOString();
}
function calcStreak(store, userId, dateKey) {
  let streak = 0;
  let cursor = new Date(dateKey + "T00:00:00");
  while (true) {
    const key = getLocalDateKey(cursor);
    const user = store.users && store.users[userId];
    const rec = user && user.days && user.days[key];
    if (rec && rec.completedDaily) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
    else break;
  }
  return streak;
}
function calcAttendance(store, userId, dateKey) {
  const user = getUserData(store, userId);
  const days = user.days || {};
  const attendedDates = Object.keys(days).filter((k) => days[k] && days[k].completedDaily).sort();
  const attendedCount = attendedDates.length;
  let denom = 0;
  if (user.firstStudyDate) denom = Math.max(1, daysBetween(user.firstStudyDate, dateKey) + 1);
  else denom = attendedCount > 0 ? attendedCount : 0;
  const rate = denom > 0 ? Math.round((attendedCount / denom) * 100) : 0;
  return { attendedCount, denom, rate, attendedToday: !!(days[dateKey] && days[dateKey].completedDaily) };
}
function maskDisplayName(name) {
  const s = String(name || "").trim();
  if (!s) return "익명";
  const chars = Array.from(s); // handle unicode
  if (chars.length === 1) return chars[0] + "*";
  if (chars.length === 2) return chars[0] + "*";
  // keep first char, mask the rest (e.g. 이경기 -> 이**)
  return chars[0] + "*".repeat(chars.length - 1);
}

function calcTotals(store, userId) {
  const user = getUserData(store, userId);
  const days = user.days || {};
  let totalCorrect = 0, totalAnswered = 0;
  for (const k of Object.keys(days)) {
    totalCorrect += Number(days[k].totalCorrect || 0);
    totalAnswered += Number(days[k].totalAnswered || 0);
  }
  const avgScore10 = totalAnswered > 0 ? (totalCorrect / totalAnswered) * 10 : null; // 10점 만점 환산
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;
  return { totalCorrect, totalAnswered, avgScore10, accuracy };
}

function formatAvgScore(avgScore10) {
  if (avgScore10 == null || Number.isNaN(avgScore10)) return "-";
  // show one decimal when needed
  const rounded = Math.round(avgScore10 * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function getAllUsersAttendanceRows() {
  const store = loadStore();
  const rows = Object.values(store.users || {}).map((u) => {
    const att = calcAttendance(store, u.id, state.dateKey);
    const streak = calcStreak(store, u.id, state.dateKey);
    const totals = calcTotals(store, u.id);
    return { id: u.id, name: u.name || u.id, ...att, streak, ...totals };
  });
  rows.sort((a, b) => (b.rate - a.rate) || (b.streak - a.streak) || ((b.avgScore10 || 0) - (a.avgScore10 || 0)) || a.name.localeCompare(b.name, "ko"));
  return rows;
}
function renderAllUsersBoards() {
  const rows = getAllUsersAttendanceRows();
  const html = rows.length ? rows.map((r) => {
    const isMe = state.currentUser && state.currentUser.id === r.id;
    const displayName = maskDisplayName(r.name);
    const avgText = r.avgScore10 == null ? "평균 -" : `평균 ${formatAvgScore(r.avgScore10)}점`;
    const accText = r.accuracy == null ? "" : `정답률 ${r.accuracy}%`;
    return `
    <div class="user-row ${isMe ? "me" : ""}">
      <div class="user-row-main">
        <div class="user-row-name">${escapeHtml(displayName)}${isMe ? ' <span class="me-tag">(나)</span>' : ""}</div>
        <div class="user-row-id">출석 ${r.attendedCount}/${r.denom || 0}일 · 누적 ${r.totalCorrect}/${r.totalAnswered}</div>
      </div>
      <div class="user-row-meta">
        <span class="pill rate">출석률 ${r.rate}%</span>
        <span class="pill score">${escapeHtml(avgText)}</span>
        <span class="pill streak">연속 ${r.streak}일</span>
        <span class="pill ${r.attendedToday ? "ok" : "no"}">${r.attendedToday ? "오늘 출석" : "오늘 미출석"}</span>
      </div>
    </div>
  `;
  }).join("") : `<div class="empty-box">아직 가입한 사용자가 없습니다.</div>`;

  const c1 = $("allUsersList");
  const c2 = $("allUsersList2");
  if (c1) c1.innerHTML = html;
  if (c2) c2.innerHTML = html;
  const n = `${rows.length}명`;
  if ($("allUsersCount")) $("allUsersCount").textContent = n;
  if ($("allUsersCount2")) $("allUsersCount2").textContent = n;
}

/* ---------- question building / leveling ---------- */
function getUserStage(userId) {
  const store = loadStore();
  const user = getUserData(store, userId);
  const days = user.days || {};
  const completedDays = Object.keys(days).filter((k) => days[k] && days[k].completedDaily).length;
  let totalAnswered = 0;
  for (const k of Object.keys(days)) totalAnswered += Number(days[k].totalAnswered || 0);

  // stage 0: beginner, 1: early, 2: mid, 3: upper
  if (completedDays >= 15 || totalAnswered >= 200) return 3;
  if (completedDays >= 7 || totalAnswered >= 80) return 2;
  if (completedDays >= 3 || totalAnswered >= 30) return 1;
  return 0;
}
function getLevelMix(stage) {
  // total 10
  switch (stage) {
    case 0: return { 1: 7, 2: 3, 3: 0 };
    case 1: return { 1: 5, 2: 4, 3: 1 };
    case 2: return { 1: 4, 2: 4, 3: 2 };
    case 3: return { 1: 3, 2: 4, 3: 3 };
    default: return { 1: 5, 2: 4, 3: 1 };
  }
}
function makeQuestion(word, rng) {
  const wrongPool = WORD_BANK.filter((w) => w.id !== word.id);
  // 오답은 비슷한 레벨 우선 섞기
  const sameOrNear = wrongPool.filter((w) => Math.abs((w.level || 1) - (word.level || 1)) <= 1);
  const pool = sameOrNear.length >= 8 ? sameOrNear : wrongPool;
  const wrongs = shuffle(pool, rng).slice(0, 3).map((w) => w.meaning);
  const options = shuffle([word.meaning, ...wrongs], rng);
  return {
    id: word.id, hanzi: word.hanzi, pinyin: word.pinyin, answer: word.meaning,
    chars: word.chars || [], level: word.level || 1, options
  };
}
function buildQuestions(seed, userId) {
  const rng = seededRandom(seed);
  const stage = getUserStage(userId);
  const mix = getLevelMix(stage);

  const byLevel = {
    1: shuffle(WORD_BANK.filter((w) => (w.level || 1) === 1), rng),
    2: shuffle(WORD_BANK.filter((w) => (w.level || 1) === 2), rng),
    3: shuffle(WORD_BANK.filter((w) => (w.level || 1) === 3), rng)
  };

  const picked = [];
  for (const lv of [1, 2, 3]) {
    const need = mix[lv] || 0;
    for (let i = 0; i < need && byLevel[lv].length; i++) picked.push(byLevel[lv].shift());
  }
  // 부족분 채우기
  if (picked.length < QUESTIONS_PER_SET) {
    const remain = shuffle(WORD_BANK.filter((w) => !picked.some((p) => p.id === w.id)), rng);
    for (const w of remain) { if (picked.length >= QUESTIONS_PER_SET) break; picked.push(w); }
  }

  // 쉬운 것 -> 어려운 것 순서. 같은 레벨 내 랜덤
  const ordered = [];
  for (const lv of [1, 2, 3]) {
    const group = picked.filter((w) => (w.level || 1) === lv);
    ordered.push(...shuffle(group, rng));
  }
  return ordered.slice(0, QUESTIONS_PER_SET).map((w) => makeQuestion(w, rng));
}

function buildWrongReviewQuestions(userId) {
  const store = loadStore();
  const user = getUserData(store, userId);
  const bank = getWrongBank(user);
  const ids = Object.keys(bank);
  if (ids.length === 0) return [];

  ids.sort((a, b) => (bank[b].lastWrongAt || "").localeCompare(bank[a].lastWrongAt || ""));
  const pickedIds = ids.slice(0, QUESTIONS_PER_SET);
  const rng = seededRandom(`review|${state.dateKey}|${userId}|${Date.now()}`);
  const pickedWords = pickedIds.map((id) => WORD_BANK.find((w) => w.id === id)).filter(Boolean);
  if (pickedWords.length < QUESTIONS_PER_SET) {
    const remain = shuffle(WORD_BANK.filter((w) => !pickedIds.includes(w.id)), rng);
    for (const w of remain) { if (pickedWords.length >= QUESTIONS_PER_SET) break; pickedWords.push(w); }
  }
  // 복습도 쉬운 -> 어려운 순
  pickedWords.sort((a, b) => (a.level || 1) - (b.level || 1));
  return pickedWords.slice(0, QUESTIONS_PER_SET).map((w) => makeQuestion(w, rng));
}

/* ---------- rendering ---------- */
function setHeader() {
  $("dateText").textContent = formatDateKorean(state.dateKey);
  $("totalNum").textContent = String(QUESTIONS_PER_SET);
}
function showAuth() {
  $("authCard").classList.remove("hidden");
  $("studyArea").classList.add("hidden");
  $("logoutBtn").classList.add("hidden");
}
function showStudyArea() {
  $("authCard").classList.add("hidden");
  $("studyArea").classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden");
  $("currentUserName").textContent = state.currentUser.name;
  $("currentUserId").textContent = `@${state.currentUser.id}`;
}
function levelLabel(lv) {
  if (lv === 1) return "레벨 1 (쉬움)";
  if (lv === 2) return "레벨 2 (중간)";
  return "레벨 3 (도전)";
}
function levelClass(lv) { return lv === 1 ? "lv1" : lv === 2 ? "lv2" : "lv3"; }
function modeLabel(mode) {
  if (mode === "wrong-review") return "오답 복습(재시험)";
  if (mode === "review") return "재시험";
  if (mode === "extra") return "추가 학습";
  return "데일리 학습";
}

function updateTodayStats() {
  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  const att = calcAttendance(store, state.currentUser.id, state.dateKey);
  const streak = calcStreak(store, state.currentUser.id, state.dateKey);
  const wrongCount = Object.keys(getWrongBank(getUserData(store, state.currentUser.id))).length;

  $("todayCorrect").textContent = String(rec.totalCorrect || 0);
  $("todayAnswered").textContent = String(rec.totalAnswered || 0);
  $("attendanceRate").textContent = `${att.rate}%`;
  $("attendanceDetail").textContent = `${att.attendedCount}/${att.denom || 0}일`;
  $("streakNumTop").textContent = String(streak);
  $("todayStatus").textContent = att.attendedToday ? "오늘 출석 완료" : "오늘 미출석";
  $("wrongBankCount").textContent = String(wrongCount);
  $("reviewWrongBtn").disabled = wrongCount === 0;

  if (state.mode === "wrong-review") {
    $("goalNote").textContent = `오답 복습 모드: 틀렸던 단어를 다시 풀고 있어요. (오답 노트 ${wrongCount}개)`;
  } else {
    const stage = getUserStage(state.currentUser.id);
    const mix = getLevelMix(stage);
    $("goalNote").textContent = rec.completedDaily
      ? `오늘 목표 달성 완료! 추가 학습/오답 복습 가능 · 현재 레벨 구성(L1 ${mix[1]} / L2 ${mix[2]} / L3 ${mix[3]})`
      : `오늘 목표: 10문제 (현재 ${Math.min(rec.totalAnswered || 0, 10)}/10) · 쉬운 단어부터 출제`;
  }
  renderAllUsersBoards();
}
function updateProgress() {
  $("currentNum").textContent = String(Math.min(state.currentIndex + 1, QUESTIONS_PER_SET));
  $("scoreNum").textContent = String(state.score);
  const pct = (state.currentIndex / QUESTIONS_PER_SET) * 100;
  $("progressFill").style.width = `${pct}%`;
  updateTodayStats();
}
function setQuizModeLabel() {
  const label = $("quizModeLabel");
  if (state.mode === "wrong-review") label.textContent = "오답 복습(재시험) · 한자를 보고 알맞은 한국어 뜻을 고르세요";
  else if (state.mode === "review") label.textContent = "재시험 · 한자를 보고 알맞은 한국어 뜻을 고르세요";
  else if (state.mode === "extra") label.textContent = "추가 학습 · 한자를 보고 알맞은 한국어 뜻을 고르세요";
  else label.textContent = "데일리 학습 · 한자를 보고 알맞은 한국어 뜻을 고르세요";
}

function formatCharGloss(chars) {
  if (!chars || !chars.length) return "";
  return chars.map((ch) => `${ch.c}(${ch.p} ${ch.m})`).join(" · ");
}
function renderQuestionMeta(q, show) {
  const meta = $("wordMeta");
  const btn = $("hintBtn");
  if (!q) { meta.textContent = ""; meta.classList.add("hidden"); if (btn) btn.classList.add("hidden"); return; }
  const gloss = formatCharGloss(q.chars);

  if (!gloss) {
    if (btn) { btn.classList.add("hidden"); btn.disabled = true; }
    meta.textContent = show ? "한자 풀이 정보가 없습니다." : "";
    meta.classList.toggle("hidden", !show);
    return;
  }

  if (btn) {
    btn.classList.remove("hidden");
    btn.disabled = false;
    btn.textContent = show ? "한자 풀이 숨기기" : "한자 풀이 힌트 보기";
  }
  meta.textContent = `한자 풀이: ${gloss}`;
  meta.classList.toggle("hidden", !show);
}

function renderQuestion() {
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

  setQuizModeLabel();
  $("levelBadge").textContent = levelLabel(q.level || 1);
  $("levelBadge").className = `badge ${levelClass(q.level || 1)}`;
  $("setBadge").textContent = modeLabel(state.mode);
  $("hanzi").textContent = q.hanzi;
  $("pinyin").textContent = q.pinyin;
  renderQuestionMeta(q, false);

  const optionsEl = $("options");
  optionsEl.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.textContent = `${i + 1}. ${opt}`;
    btn.addEventListener("click", () => onSelectOption(opt, btn));
    optionsEl.appendChild(btn);
  });
  updateProgress();
}

/* ---------- quiz flow ---------- */
function onSelectOption(selectedMeaning, selectedBtn) {
  if (state.answered) return;
  state.answered = true;

  const q = state.questions[state.currentIndex];
  const isCorrect = selectedMeaning === q.answer;
  const optionButtons = Array.from(document.querySelectorAll(".option"));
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
    <div><span class="ar-hanzi">${escapeHtml(q.hanzi)}</span> <span class="ar-pinyin">[${escapeHtml(q.pinyin)}]</span></div>
    <div class="ar-meaning">뜻: ${escapeHtml(q.answer)}</div>
    ${gloss ? `<div style="margin-top:4px; font-size:12px; color:#5f7187;">한자 풀이: ${escapeHtml(gloss)}</div>` : ""}
  `;
  reveal.classList.remove("hidden");
  state.hintShown = true;
  renderQuestionMeta(q, true);

  const store = loadStore();
  const user = getUserData(store, state.currentUser.id);
  const wrongBank = getWrongBank(user);
  if (!user.firstStudyDate) user.firstStudyDate = state.dateKey;

  if (isCorrect) {
    state.score += 1;
    $("feedback").textContent = "정답입니다!";
    $("feedback").className = "feedback good";
    if (state.mode === "wrong-review" && wrongBank[q.id]) {
      delete wrongBank[q.id];
      saveStore(store);
    }
  } else {
    state.wrongAnswers.push({ id: q.id, hanzi: q.hanzi, pinyin: q.pinyin, answer: q.answer, chosen: selectedMeaning, chars: q.chars || [] });
    $("feedback").textContent = `오답입니다. 정답: ${q.answer}`;
    $("feedback").className = "feedback bad";
    wrongBank[q.id] = {
      id: q.id, hanzi: q.hanzi, pinyin: q.pinyin, meaning: q.answer, chars: q.chars || [],
      wrongCount: ((wrongBank[q.id] && wrongBank[q.id].wrongCount) || 0) + 1,
      lastWrongAt: new Date().toISOString()
    };
    saveStore(store);
  }

  state.answers.push({ id: q.id, chosen: selectedMeaning, correct: isCorrect });
  $("scoreNum").textContent = String(state.score);
  $("nextBtn").disabled = false;
  updateTodayStats();
}

function next() {
  if (!state.answered) return;
  if (state.currentIndex < QUESTIONS_PER_SET - 1) {
    state.currentIndex += 1;
    renderQuestion();
  } else {
    finishSet();
  }
}

function finishSet() {
  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  const user = getUserData(store, state.currentUser.id);
  if (!user.firstStudyDate) user.firstStudyDate = state.dateKey;

  if (state.mode !== "review") {
    rec.totalAnswered = (rec.totalAnswered || 0) + QUESTIONS_PER_SET;
    rec.totalCorrect = (rec.totalCorrect || 0) + state.score;
    rec.setsCompleted = (rec.setsCompleted || 0) + 1;
  }
  if ((rec.totalAnswered || 0) >= QUESTIONS_PER_SET) {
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
  if (score >= 6) return "좋아요! 틀린 단어만 한 번 더 복습해보세요.";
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
    div.textContent = "틀린 단어가 없습니다. 이번 세트를 완벽하게 마쳤어요!";
    list.appendChild(div);
    return;
  }
  wrap.querySelector("h3").textContent = "다시 볼 단어 (이번 세트)";
  state.wrongAnswers.forEach((w) => {
    const li = document.createElement("li");
    const gloss = formatCharGloss(w.chars);
    li.innerHTML = `<span class="w-hanzi">${escapeHtml(w.hanzi)}</span>` +
      `<span class="w-pinyin">${escapeHtml(w.pinyin)}</span>` +
      `<span>→ ${escapeHtml(w.answer)}</span>` +
      (gloss ? `<div style="margin-top:4px;font-size:12px;color:#6a7a8f;">한자 풀이: ${escapeHtml(gloss)}</div>` : "");
    list.appendChild(li);
  });
}
function showResult() {
  $("quizCard").classList.add("hidden");
  $("resultCard").classList.remove("hidden");
  $("progressFill").style.width = "100%";
  $("currentNum").textContent = String(QUESTIONS_PER_SET);

  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  const att = calcAttendance(store, state.currentUser.id, state.dateKey);
  const streak = calcStreak(store, state.currentUser.id, state.dateKey);

  $("finalScore").textContent = String(state.score);
  $("resultDate").textContent = formatDateKorean(state.dateKey);
  $("streakNum").textContent = String(streak);
  $("resultAttendance").textContent = `${att.rate}% (${att.attendedCount}/${att.denom || 0}일)`;
  $("resultTotal").textContent = `${rec.totalCorrect || 0} / ${rec.totalAnswered || 0}`;

  const msg = getResultMessage(state.score);
  if (state.mode === "review") {
    $("resultLabel").textContent = "재시험 완료";
    $("resultTitle").textContent = "복습 완료!";
    $("resultMsg").textContent = `${msg} (같은 세트 재시험 점수는 오늘 누적에 다시 합산되지 않습니다.)`;
  } else if (state.mode === "wrong-review") {
    $("resultLabel").textContent = "오답 복습(재시험) 완료";
    $("resultTitle").textContent = "오답 복습 완료!";
    $("resultMsg").textContent = `${msg} 맞힌 단어는 오답 노트에서 제거됩니다.`;
  } else if ((rec.totalAnswered || 0) <= QUESTIONS_PER_SET) {
    $("resultLabel").textContent = "오늘 목표 달성";
    $("resultTitle").textContent = "수고했어요!";
    $("resultMsg").textContent = `${msg} 오늘 목표 10문제를 달성했어요. 추가 문제나 오답 복습(재시험)을 계속할 수 있습니다.`;
  } else {
    $("resultLabel").textContent = "추가 세트 완료";
    $("resultTitle").textContent = "잘하고 있어요!";
    $("resultMsg").textContent = `${msg} 학습이 누적되었습니다.`;
  }

  renderWrongList();
  updateTodayStats();
}

/* ---------- start sets ---------- */
function startSet(mode, seed, questions = null) {
  state.mode = mode;
  state._lastSeed = seed;
  state.currentIndex = 0;
  state.score = 0;
  state.answered = false;
  state.wrongAnswers = [];
  state.answers = [];
  state.questions = questions || buildQuestions(seed, state.currentUser.id);

  $("resultCard").classList.add("hidden");
  $("quizCard").classList.remove("hidden");
  renderQuestion();
}
function startDaily() {
  const seed = `${state.dateKey}|${state.currentUser.id}|daily`;
  startSet("daily", seed);
}
function startExtraSet() {
  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  const nextIndex = (rec.setsCompleted || 0) + 1;
  const seed = `${state.dateKey}|${state.currentUser.id}|extra-${nextIndex}|${Math.random().toString(36).slice(2)}`;
  startSet("extra", seed);
}
function startReviewSet() {
  const seed = state._lastSeed || `${state.dateKey}|${state.currentUser.id}|daily`;
  startSet("review", seed);
}
function startWrongReview() {
  const questions = buildWrongReviewQuestions(state.currentUser.id);
  if (!questions.length) {
    alert("오답 노트가 비어 있어요. 먼저 문제를 풀어주세요.");
    updateTodayStats();
    return;
  }
  const seed = `${state.dateKey}|${state.currentUser.id}|wrong-review|${Date.now()}`;
  startSet("wrong-review", seed, questions);
}

/* ---------- auth UI ---------- */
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
function showFormMsg(id, msg, ok = false) {
  const el = $(id);
  el.textContent = msg;
  el.className = "form-msg" + (ok ? " ok" : "");
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const id = $("loginId").value;
  const pw = $("loginPw").value;
  try {
    const user = await login(id, pw);
    state.currentUser = user;
    showStudyArea();
    afterLoginStart();
  } catch (err) {
    showFormMsg("loginMsg", err.message || "로그인에 실패했습니다.");
  }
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
    showStudyArea();
    afterLoginStart();
  } catch (err) {
    showFormMsg("signupMsg", err.message || "회원가입에 실패했습니다.");
  }
}

function afterLoginStart() {
  const store = loadStore();
  const rec = getDayRecord(store, state.currentUser.id, state.dateKey);
  if (rec.completedDaily) {
    const nextIndex = (rec.setsCompleted || 0) + 1;
    const seed = `${state.dateKey}|${state.currentUser.id}|extra-${nextIndex}|${Math.random().toString(36).slice(2)}`;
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

  $("nextBtn").addEventListener("click", next);
  $("moreBtn").addEventListener("click", startExtraSet);
  $("reviewBtn").addEventListener("click", startReviewSet);
  $("reviewWrongBtn").addEventListener("click", startWrongReview);
  $("reviewWrongBtnResult").addEventListener("click", startWrongReview);

  const hintBtn = $("hintBtn");
  if (hintBtn) {
    hintBtn.addEventListener("click", () => {
      const q = state.questions[state.currentIndex];
      if (!q) return;
      state.hintShown = !state.hintShown;
      renderQuestionMeta(q, state.hintShown);
    });
  }
}

function start() {
  setHeader();
  bindEvents();
  renderAllUsersBoards();

  const store = loadStore();
  const savedId = store.selectedUserId;
  if (savedId && store.users[savedId]) {
    const user = store.users[savedId];
    state.currentUser = { id: user.id, name: user.name || user.id };
    if (!user.firstStudyDate) { user.firstStudyDate = state.dateKey; saveStore(store); }
    showStudyArea();
    afterLoginStart();
  } else {
    showAuth();
  }
}

document.addEventListener("DOMContentLoaded", start);
