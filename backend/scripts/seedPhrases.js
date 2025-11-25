require("dotenv").config();
const mongoose = require("mongoose");
const Phrase = require("../models/Phrase");
const removeVietnamese = require("../utils/normalizeVietnamese");

function normVi(s) {
  return removeVietnamese(s.toLowerCase());
}
function normJa(s) {
  return s.toLowerCase();
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  await Phrase.deleteMany();


    const data = [
    {
        vi: "Xin chào, rất vui được gặp bạn.",
        ja: "はじめまして。お会いできて嬉しいです。",
        romaji: "Hajimemashite. Oaidekite ureshii desu.",
        topicId: "greeting",
        tags: ["chào hỏi", "gặp lần đầu"],
        culturalNote: "Dùng trong lần gặp đầu tiên."
    },
    {
      vi: "Người Nhật thường kết hôn ở độ tuổi nào?",
      ja: "日本では普通、何歳ぐらいで結婚しますか？",
      romaji: "Nihon de wa futsū, nansai gurai de kekkon shimasu ka?",
      topicId: "marriage",
      tags: ["kết hôn", "văn hóa"]
    },
    // 1. Làm quen / giao tiếp cơ bản
    {
        vi: "Chào bạn, dạo này bạn khỏe không?",
        ja: "こんにちは。最近お元気ですか？",
        romaji: "Konnichiwa. Saikin ogenki desu ka?",
        topicId: "greeting",
        tags: ["chào hỏi", "xã giao"],
        culturalNote: "Câu hỏi xã giao tự nhiên, phù hợp khi người Nhật trò chuyện với người Việt."
    },
    {
        vi: "Dạo này công việc ở Việt Nam có ổn không?",
        ja: "ベトナムでの仕事は最近どうですか？",
        romaji: "Betonamu de no shigoto wa saikin dou desu ka?",
        topicId: "greeting",
        tags: ["công việc", "xã giao"],
        culturalNote: "Người Nhật thường hỏi câu này để tạo cuộc trò chuyện với đồng nghiệp Việt Nam."
    },

    // 2. Cuộc sống tại Việt Nam
    {
        vi: "Bạn đã quen với cuộc sống ở Việt Nam chưa?",
        ja: "ベトナムの生活には慣れましたか？",
        romaji: "Betonamu no seikatsu ni wa naremashita ka?",
        topicId: "life",
        tags: ["đời sống", "thích nghi"],
        culturalNote: "Người Nhật sống tại Việt Nam thường dùng câu này khi giao tiếp hàng ngày."
    },
    {
        vi: "Bạn thấy giao thông ở Việt Nam như thế nào?",
        ja: "ベトナムの交通はどう感じますか？",
        romaji: "Betonamu no kōtsū wa dou kanjimasu ka?",
        topicId: "life",
        tags: ["giao thông", "đời sống"],
        culturalNote: "Giao thông Việt Nam là chủ đề dễ nói chuyện giữa người Nhật và người Việt."
    },

    // 3. Món ăn / Ẩm thực
    {
        vi: "Bạn có thích món Việt Nam nào không?",
        ja: "ベトナム料理で好きなものはありますか？",
        romaji: "Betonamu ryōri de suki na mono wa arimasu ka?",
        topicId: "food",
        tags: ["ẩm thực", "Việt Nam"],
        culturalNote: "Câu hỏi tự nhiên để người Nhật bắt chuyện với người Việt về đồ ăn."
    },
    {
        vi: "Bạn có quen ăn cay như người Việt chưa?",
        ja: "ベトナム人みたいに辛い料理に慣れましたか？",
        romaji: "Betonamujin mitai ni karai ryōri ni naremashita ka?",
        topicId: "food",
        tags: ["ăn cay", "ẩm thực"],
        culturalNote: "Việt Nam có nhiều món cay hơn Nhật, đây là câu hỏi tự nhiên và thường dùng."
    },
    {
        vi: "Ở gần đây có quán ăn Việt Nam nào ngon không?",
        ja: "この近くに美味しいベトナム料理のお店はありますか？",
        romaji: "Kono chikaku ni oishii Betonamu ryōri no omise wa arimasu ka?",
        topicId: "food",
        tags: ["quán ăn", "ẩm thực địa phương"],
        culturalNote: "Người Nhật hay nhờ người Việt giới thiệu quán ăn địa phương."
    },

    // 4. Văn hóa Việt Nam
    {
        vi: "Có lễ hội nào của Việt Nam mà bạn thấy thú vị không?",
        ja: "ベトナムの祭りで面白いと思ったものはありますか？",
        romaji: "Betonamu no matsuri de omoshiroi to omotta mono wa arimasu ka?",
        topicId: "culture",
        tags: ["lễ hội", "văn hóa"],
        culturalNote: "Người Nhật thường tò mò về các lễ hội truyền thống của Việt Nam."
    },
    {
        vi: "Tết Việt Nam có điều gì khiến bạn ngạc nhiên nhất?",
        ja: "ベトナムのテトで一番驚いたことは何ですか？",
        romaji: "Betonamu no Tet de ichiban odoroita koto wa nan desu ka?",
        topicId: "culture",
        tags: ["Tết", "văn hóa"],
        culturalNote: "Người Nhật sống tại Việt Nam rất quan tâm đến Tết và phong tục Việt Nam."
    },

    // 5. Giao tiếp trong công việc
    {
        vi: "Bạn có thể giải thích giúp mình quy trình này được không?",
        ja: "この手順について教えていただけますか？",
        romaji: "Kono tejun ni tsuite oshiete itadakemasu ka?",
        topicId: "work",
        tags: ["công việc", "giao tiếp"],
        culturalNote: "Cách hỏi lịch sự, phù hợp cho người Nhật khi làm việc với người Việt."
    },
    {
        vi: "Nếu có điều gì mình làm chưa đúng, mong bạn góp ý giúp.",
        ja: "もし間違っていたら、遠慮なく教えてください。",
        romaji: "Moshi machigatte itara, enryo naku oshiete kudasai.",
        topicId: "work",
        tags: ["công việc", "góp ý"],
        culturalNote: "Người Nhật hay dùng câu này để thể hiện sự khiêm tốn trong môi trường làm việc."
    }
    ];

  const docs = data.map(d => ({
  ...d,
  normalizedVi: normVi(d.vi),
  normalizedJa: normJa(d.ja),
  normalizedTags: Array.isArray(d.tags)
    ? d.tags.map(t => normVi(t))
    : [],
}));

  await Phrase.insertMany(docs);

  console.log("Seed completed.");
  mongoose.disconnect();
}

run();
