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
    },

    // === BỔ SUNG: Câu về ăn uống ===
    {
        vi: "Bạn đã ăn buổi tối chưa?",
        ja: "夕食はもう食べましたか？",
        romaji: "Yūshoku wa mou tabemashita ka?",
        topicId: "food",
        tags: ["ăn tối", "chào hỏi", "xã giao"],
        culturalNote: "Câu hỏi thường dùng trong văn hóa Việt Nam như một cách chào hỏi thân mật, tương tự 'Ăn cơm chưa?'. Người Nhật có thể dùng câu này để giao tiếp tự nhiên hơn với người Việt."
    },

    // === ĐÁM CƯỚI / CƯỚI HỎI ===
    {
        vi: "Chúc mừng hạnh phúc hai bạn!",
        ja: "お二人の幸せを心からお祝い申し上げます。",
        romaji: "Ofutari no shiawase wo kokoro kara oiwai moushiagemasu.",
        topicId: "wedding",
        tags: ["đám cưới", "chúc mừng", "hạnh phúc"],
        culturalNote: "Lời chúc mừng trang trọng dành cho cặp đôi mới cưới, phù hợp dùng trong thiệp cưới hoặc phát biểu."
    },
    {
        vi: "Chúc hai bạn trăm năm hạnh phúc.",
        ja: "末永くお幸せに。",
        romaji: "Suenagaku oshiawase ni.",
        topicId: "wedding",
        tags: ["đám cưới", "chúc mừng"],
        culturalNote: "Câu chúc phổ biến nhất trong đám cưới Nhật Bản, nghĩa là 'Chúc hạnh phúc mãi mãi'."
    },
    {
        vi: "Tôi rất vinh dự được mời đến dự đám cưới của bạn.",
        ja: "結婚式にお招きいただき、光栄です。",
        romaji: "Kekkonshiki ni omaneki itadaki, kouei desu.",
        topicId: "wedding",
        tags: ["đám cưới", "lời cảm ơn"],
        culturalNote: "Cách cảm ơn lịch sự khi được mời dự đám cưới."
    },
    {
        vi: "Ở Việt Nam, đám cưới thường tổ chức như thế nào?",
        ja: "ベトナムでは、結婚式はどのように行われますか？",
        romaji: "Betonamu de wa, kekkonshiki wa dono you ni okonawaremasu ka?",
        topicId: "wedding",
        tags: ["đám cưới", "văn hóa Việt Nam"],
        culturalNote: "Người Nhật thường tò mò về phong tục cưới hỏi của Việt Nam như lễ ăn hỏi, đón dâu."
    },
    {
        vi: "Tiền mừng cưới ở Việt Nam thường là bao nhiêu?",
        ja: "ベトナムでは、ご祝儀はいくらぐらいが相場ですか？",
        romaji: "Betonamu de wa, goshuugi wa ikura gurai ga souba desu ka?",
        topicId: "wedding",
        tags: ["đám cưới", "tiền mừng", "văn hóa"],
        culturalNote: "Tiền mừng cưới là chủ đề nhạy cảm nhưng người Nhật thường muốn biết để tránh sai sót khi tham dự đám cưới Việt Nam."
    },
    {
        vi: "Lễ ăn hỏi ở Việt Nam có ý nghĩa gì?",
        ja: "ベトナムの婚約式にはどんな意味がありますか？",
        romaji: "Betonamu no kon'yakushiki ni wa donna imi ga arimasu ka?",
        topicId: "wedding",
        tags: ["đám cưới", "lễ ăn hỏi", "văn hóa"],
        culturalNote: "Lễ ăn hỏi là nghi thức quan trọng trước đám cưới ở Việt Nam, thể hiện sự tôn trọng giữa hai gia đình."
    },
    {
        vi: "Bạn có kế hoạch kết hôn chưa?",
        ja: "結婚の予定はありますか？",
        romaji: "Kekkon no yotei wa arimasu ka?",
        topicId: "wedding",
        tags: ["kết hôn", "câu hỏi cá nhân"],
        culturalNote: "Ở Việt Nam câu hỏi này khá phổ biến, nhưng với người Nhật có thể hơi riêng tư. Nên cân nhắc mối quan hệ trước khi hỏi."
    },

    // === ĐÁM MA / TANG LỄ ===
    {
        vi: "Xin chia buồn cùng gia đình bạn.",
        ja: "心からお悔やみ申し上げます。",
        romaji: "Kokoro kara okuyami moushiagemasu.",
        topicId: "funeral",
        tags: ["đám ma", "chia buồn", "tang lễ"],
        culturalNote: "Câu chia buồn trang trọng và phổ biến nhất trong tiếng Nhật."
    },
    {
        vi: "Mong linh hồn người đã khuất được yên nghỉ.",
        ja: "故人のご冥福をお祈りいたします。",
        romaji: "Kojin no gomeifuku wo oinori itashimasu.",
        topicId: "funeral",
        tags: ["đám ma", "cầu nguyện", "tang lễ"],
        culturalNote: "Cách nói phổ biến khi đến viếng đám tang hoặc gửi lời chia buồn."
    },
    {
        vi: "Tôi rất tiếc khi nghe tin buồn này.",
        ja: "このような悲しいお知らせを聞いて、大変残念に思います。",
        romaji: "Kono you na kanashii oshirase wo kiite, taihen zannen ni omoimasu.",
        topicId: "funeral",
        tags: ["đám ma", "chia buồn"],
        culturalNote: "Cách bày tỏ sự tiếc thương khi nhận được tin buồn."
    },
    {
        vi: "Ở Việt Nam, đám tang thường kéo dài bao lâu?",
        ja: "ベトナムでは、お葬式は何日ぐらい続きますか？",
        romaji: "Betonamu de wa, osōshiki wa nannichi gurai tsuzukimasu ka?",
        topicId: "funeral",
        tags: ["đám ma", "văn hóa Việt Nam"],
        culturalNote: "Đám tang Việt Nam thường kéo dài 3-5 ngày, khác với Nhật Bản thường chỉ 1-2 ngày."
    },
    {
        vi: "Khi đi viếng đám tang ở Việt Nam cần mang theo gì?",
        ja: "ベトナムのお葬式に参列する時、何を持っていけばいいですか？",
        romaji: "Betonamu no osōshiki ni sanretsu suru toki, nani wo motte ikeba ii desu ka?",
        topicId: "funeral",
        tags: ["đám ma", "phong tục", "tiền phúng"],
        culturalNote: "Ở Việt Nam, người đi viếng thường mang phong bì tiền phúng (tiền trắng) và hoa cúc trắng."
    },
    {
        vi: "Xin phép được thắp nén hương cho người đã khuất.",
        ja: "故人にお線香をあげさせていただいてもよろしいでしょうか。",
        romaji: "Kojin ni osenkou wo agesasete itadaitemo yoroshii deshou ka.",
        topicId: "funeral",
        tags: ["đám ma", "thắp hương", "nghi lễ"],
        culturalNote: "Thắp hương là nghi thức quan trọng trong đám tang cả Việt Nam và Nhật Bản."
    },

    // === CHỦ ĐỀ TẾ NHỊ: SỨC KHỎE / BỆNH TẬT ===
    {
        vi: "Bạn có khỏe không? Trông bạn hơi mệt.",
        ja: "大丈夫ですか？少し疲れているように見えます。",
        romaji: "Daijoubu desu ka? Sukoshi tsukarete iru you ni miemasu.",
        topicId: "health",
        tags: ["sức khỏe", "quan tâm", "xã giao"],
        culturalNote: "Cách hỏi thăm sức khỏe tế nhị, thể hiện sự quan tâm mà không xâm phạm riêng tư."
    },
    {
        vi: "Bạn có cần nghỉ ngơi không?",
        ja: "少し休んだ方がいいですか？",
        romaji: "Sukoshi yasunda hou ga ii desu ka?",
        topicId: "health",
        tags: ["sức khỏe", "nghỉ ngơi"],
        culturalNote: "Cách đề nghị lịch sự khi thấy ai đó không khỏe."
    },
    {
        vi: "Mong bạn mau khỏe nhé.",
        ja: "早く元気になってくださいね。",
        romaji: "Hayaku genki ni natte kudasai ne.",
        topicId: "health",
        tags: ["sức khỏe", "chúc mừng"],
        culturalNote: "Lời chúc phổ biến khi ai đó bị ốm."
    },

    // === CHỦ ĐỀ TẾ NHỊ: TIỀN BẠC / THU NHẬP ===
    {
        vi: "Xin lỗi, câu hỏi này có thể hơi riêng tư...",
        ja: "すみません、少しプライベートな質問かもしれませんが...",
        romaji: "Sumimasen, sukoshi puraibēto na shitsumon kamo shiremasen ga...",
        topicId: "sensitive",
        tags: ["tế nhị", "xin lỗi", "riêng tư"],
        culturalNote: "Cách mở đầu lịch sự trước khi hỏi câu hỏi nhạy cảm."
    },
    {
        vi: "Ở Việt Nam, hỏi về lương có phải là điều bình thường không?",
        ja: "ベトナムでは、給料について聞くのは普通のことですか？",
        romaji: "Betonamu de wa, kyuuryou ni tsuite kiku no wa futsū no koto desu ka?",
        topicId: "sensitive",
        tags: ["tiền bạc", "văn hóa", "tế nhị"],
        culturalNote: "Ở Việt Nam việc hỏi lương khá phổ biến, nhưng với người Nhật đây là chủ đề rất riêng tư."
    },
    {
        vi: "Mức lương ở Việt Nam so với Nhật Bản như thế nào?",
        ja: "ベトナムの給与水準は日本と比べてどうですか？",
        romaji: "Betonamu no kyuuyo suijun wa Nihon to kurabete dou desu ka?",
        topicId: "sensitive",
        tags: ["tiền bạc", "so sánh", "công việc"],
        culturalNote: "Câu hỏi mang tính khách quan về kinh tế, dễ chấp nhận hơn so với hỏi lương cá nhân."
    },

    // === CHỦ ĐỀ TẾ NHỊ: TUỔI TÁC ===
    {
        vi: "Xin lỗi cho tôi hỏi, bạn bao nhiêu tuổi?",
        ja: "失礼ですが、おいくつですか？",
        romaji: "Shitsurei desu ga, oikutsu desu ka?",
        topicId: "sensitive",
        tags: ["tuổi tác", "câu hỏi cá nhân"],
        culturalNote: "Ở Việt Nam hỏi tuổi rất bình thường để xưng hô đúng, nhưng ở Nhật nên hỏi một cách lịch sự."
    },
    {
        vi: "Ở Việt Nam, hỏi tuổi là để xưng hô cho đúng.",
        ja: "ベトナムでは、年齢を聞くのは適切な呼び方をするためです。",
        romaji: "Betonamu de wa, nenrei wo kiku no wa tekisetsu na yobikata wo suru tame desu.",
        topicId: "sensitive",
        tags: ["tuổi tác", "văn hóa Việt Nam", "xưng hô"],
        culturalNote: "Giải thích cho người Nhật hiểu lý do người Việt hay hỏi tuổi - để dùng đại từ nhân xưng phù hợp."
    },

    // === CHỦ ĐỀ TẾ NHỊ: HÔN NHÂN / GIA ĐÌNH ===
    {
        vi: "Bạn đã có gia đình chưa?",
        ja: "ご結婚されていますか？",
        romaji: "Gokekkon sarete imasu ka?",
        topicId: "sensitive",
        tags: ["gia đình", "hôn nhân", "câu hỏi cá nhân"],
        culturalNote: "Ở Việt Nam đây là câu hỏi xã giao thông thường, nhưng với người Nhật nên cân nhắc tình huống."
    },
    {
        vi: "Bạn có con chưa?",
        ja: "お子さんはいらっしゃいますか？",
        romaji: "Okosan wa irasshaimasu ka?",
        topicId: "sensitive",
        tags: ["gia đình", "con cái", "câu hỏi cá nhân"],
        culturalNote: "Câu hỏi phổ biến ở Việt Nam nhưng cần thận trọng vì có thể nhạy cảm với người không muốn/không thể có con."
    },
    {
        vi: "Sao bạn chưa kết hôn?",
        ja: "どうしてまだ結婚されていないんですか？",
        romaji: "Doushite mada kekkon sarete inai n desu ka?",
        topicId: "sensitive",
        tags: ["hôn nhân", "câu hỏi nhạy cảm"],
        culturalNote: "⚠️ Câu hỏi này ở Việt Nam khá phổ biến nhưng có thể gây khó chịu. Ở Nhật Bản đây là câu hỏi rất thô lỗ, nên tránh hỏi."
    },

    // === CHỦ ĐỀ TẾ NHỊ: TÔN GIÁO / TÍN NGƯỠNG ===
    {
        vi: "Bạn có theo tôn giáo nào không?",
        ja: "何か宗教を信仰されていますか？",
        romaji: "Nanika shuukyou wo shinkou sarete imasu ka?",
        topicId: "sensitive",
        tags: ["tôn giáo", "tín ngưỡng", "câu hỏi cá nhân"],
        culturalNote: "Ở Nhật Bản, tôn giáo là chủ đề rất riêng tư. Nên hỏi một cách tế nhị và tôn trọng."
    },
    {
        vi: "Ở Việt Nam có những tôn giáo nào phổ biến?",
        ja: "ベトナムではどんな宗教が一般的ですか？",
        romaji: "Betonamu de wa donna shuukyou ga ippanteki desu ka?",
        topicId: "sensitive",
        tags: ["tôn giáo", "văn hóa Việt Nam"],
        culturalNote: "Câu hỏi mang tính tìm hiểu văn hóa, dễ chấp nhận hơn so với hỏi tôn giáo cá nhân."
    },

    // === CHỦ ĐỀ TẾ NHỊ: NGOẠI HÌNH / CÂN NẶNG ===
    {
        vi: "Dạo này bạn trông khác quá!",
        ja: "最近、雰囲気が変わりましたね！",
        romaji: "Saikin, fun'iki ga kawarimashita ne!",
        topicId: "sensitive",
        tags: ["ngoại hình", "khen ngợi"],
        culturalNote: "Cách nói tế nhị về sự thay đổi ngoại hình mà không đề cập trực tiếp đến cân nặng."
    },
    {
        vi: "Ở Việt Nam, nói về cân nặng có nhạy cảm không?",
        ja: "ベトナムでは、体重の話題はデリケートですか？",
        romaji: "Betonamu de wa, taijuu no wadai wa derikēto desu ka?",
        topicId: "sensitive",
        tags: ["ngoại hình", "cân nặng", "văn hóa"],
        culturalNote: "Ở Việt Nam người ta hay bình luận về cân nặng ('Mập quá', 'Gầy quá'), nhưng ở Nhật đây là điều cấm kỵ."
    },

    // === TỪ CHỐI LỊCH SỰ ===
    {
        vi: "Xin lỗi, tôi không tiện trả lời câu hỏi này.",
        ja: "すみません、この質問にはお答えしかねます。",
        romaji: "Sumimasen, kono shitsumon ni wa okotae shikanemasu.",
        topicId: "sensitive",
        tags: ["từ chối", "lịch sự", "tế nhị"],
        culturalNote: "Cách từ chối trả lời câu hỏi riêng tư một cách lịch sự trong tiếng Nhật."
    },
    {
        vi: "Câu hỏi này hơi khó trả lời...",
        ja: "ちょっと答えにくい質問ですね...",
        romaji: "Chotto kotaenikui shitsumon desu ne...",
        topicId: "sensitive",
        tags: ["từ chối", "tế nhị"],
        culturalNote: "Cách né tránh câu hỏi nhạy cảm một cách tự nhiên."
    },

    // ==================== CẢM ƠN ====================
    {
        vi: "Cảm ơn bạn rất nhiều.",
        ja: "どうもありがとうございます。",
        romaji: "Doumo arigatou gozaimasu.",
        topicId: "thanks",
        tags: ["cảm ơn", "lịch sự"],
        culturalNote: "Cách cảm ơn lịch sự và phổ biến nhất trong tiếng Nhật."
    },
    {
        vi: "Cảm ơn bạn đã giúp đỡ.",
        ja: "手伝ってくれてありがとう。",
        romaji: "Tetsudatte kurete arigatou.",
        topicId: "thanks",
        tags: ["cảm ơn", "giúp đỡ"],
        culturalNote: "Dùng khi ai đó đã giúp đỡ bạn một việc gì đó."
    },
    {
        vi: "Tôi rất biết ơn sự giúp đỡ của bạn.",
        ja: "ご協力いただき、感謝しております。",
        romaji: "Gokyouryoku itadaki, kansha shite orimasu.",
        topicId: "thanks",
        tags: ["cảm ơn", "trang trọng", "công việc"],
        culturalNote: "Cách cảm ơn trang trọng, thường dùng trong môi trường công sở."
    },
    {
        vi: "Cảm ơn bạn đã dành thời gian.",
        ja: "お時間をいただきありがとうございます。",
        romaji: "Ojikan wo itadaki arigatou gozaimasu.",
        topicId: "thanks",
        tags: ["cảm ơn", "thời gian", "lịch sự"],
        culturalNote: "Dùng khi ai đó đã dành thời gian cho bạn, như sau cuộc họp hoặc phỏng vấn."
    },
    {
        vi: "Không có gì, đừng khách sáo.",
        ja: "どういたしまして。",
        romaji: "Dou itashimashite.",
        topicId: "thanks",
        tags: ["đáp lại", "cảm ơn"],
        culturalNote: "Cách đáp lại khi ai đó cảm ơn bạn."
    },
    {
        vi: "Cảm ơn bữa ăn ngon.",
        ja: "ごちそうさまでした。",
        romaji: "Gochisousama deshita.",
        topicId: "thanks",
        tags: ["cảm ơn", "ăn uống"],
        culturalNote: "Nói sau khi ăn xong để cảm ơn người nấu hoặc người mời."
    },

    // ==================== XIN LỖI ====================
    {
        vi: "Xin lỗi.",
        ja: "すみません。",
        romaji: "Sumimasen.",
        topicId: "apology",
        tags: ["xin lỗi", "cơ bản"],
        culturalNote: "Cách xin lỗi phổ biến nhất, cũng dùng để gọi ai đó hoặc xin phép."
    },
    {
        vi: "Tôi thực sự xin lỗi.",
        ja: "本当に申し訳ございません。",
        romaji: "Hontou ni moushiwake gozaimasen.",
        topicId: "apology",
        tags: ["xin lỗi", "trang trọng"],
        culturalNote: "Cách xin lỗi rất trang trọng, dùng khi mắc lỗi nghiêm trọng."
    },
    {
        vi: "Xin lỗi đã làm phiền bạn.",
        ja: "お邪魔してすみません。",
        romaji: "Ojama shite sumimasen.",
        topicId: "apology",
        tags: ["xin lỗi", "làm phiền"],
        culturalNote: "Dùng khi làm phiền ai đó hoặc khi vào nhà/phòng của người khác."
    },
    {
        vi: "Xin lỗi vì đến muộn.",
        ja: "遅れてすみません。",
        romaji: "Okurete sumimasen.",
        topicId: "apology",
        tags: ["xin lỗi", "muộn"],
        culturalNote: "Người Nhật rất coi trọng đúng giờ, nên câu này rất quan trọng."
    },
    {
        vi: "Xin lỗi, tôi không hiểu.",
        ja: "すみません、わかりません。",
        romaji: "Sumimasen, wakarimasen.",
        topicId: "apology",
        tags: ["xin lỗi", "không hiểu"],
        culturalNote: "Dùng khi không hiểu điều gì đó và muốn hỏi lại."
    },
    {
        vi: "Không sao, đừng lo.",
        ja: "大丈夫ですよ。",
        romaji: "Daijoubu desu yo.",
        topicId: "apology",
        tags: ["đáp lại", "xin lỗi"],
        culturalNote: "Cách đáp lại khi ai đó xin lỗi bạn."
    },

    // ==================== TẠM BIỆT ====================
    {
        vi: "Tạm biệt.",
        ja: "さようなら。",
        romaji: "Sayounara.",
        topicId: "goodbye",
        tags: ["tạm biệt", "cơ bản"],
        culturalNote: "Cách chào tạm biệt chính thức, thường dùng khi chia tay lâu dài."
    },
    {
        vi: "Hẹn gặp lại.",
        ja: "また会いましょう。",
        romaji: "Mata aimashou.",
        topicId: "goodbye",
        tags: ["tạm biệt", "hẹn gặp"],
        culturalNote: "Cách chào thân thiện, hẹn sẽ gặp lại."
    },
    {
        vi: "Hẹn gặp lại ngày mai.",
        ja: "また明日。",
        romaji: "Mata ashita.",
        topicId: "goodbye",
        tags: ["tạm biệt", "ngày mai"],
        culturalNote: "Dùng khi chào đồng nghiệp hoặc bạn bè cuối ngày."
    },
    {
        vi: "Tôi về trước nhé.",
        ja: "お先に失礼します。",
        romaji: "Osaki ni shitsurei shimasu.",
        topicId: "goodbye",
        tags: ["tạm biệt", "công việc"],
        culturalNote: "Dùng khi rời văn phòng trước đồng nghiệp, rất quan trọng trong văn hóa công sở Nhật."
    },
    {
        vi: "Vất vả rồi, nghỉ ngơi nhé.",
        ja: "お疲れ様でした。",
        romaji: "Otsukaresama deshita.",
        topicId: "goodbye",
        tags: ["tạm biệt", "công việc", "vất vả"],
        culturalNote: "Câu nói phổ biến nhất khi kết thúc công việc, thể hiện sự ghi nhận công sức của nhau."
    },
    {
        vi: "Chúc ngủ ngon.",
        ja: "おやすみなさい。",
        romaji: "Oyasuminasai.",
        topicId: "goodbye",
        tags: ["tạm biệt", "buổi tối"],
        culturalNote: "Chào buổi tối trước khi đi ngủ."
    },
    {
        vi: "Bảo trọng nhé.",
        ja: "お元気で。",
        romaji: "Ogenki de.",
        topicId: "goodbye",
        tags: ["tạm biệt", "bảo trọng"],
        culturalNote: "Dùng khi chia tay lâu dài, chúc người kia khỏe mạnh."
    },

    // ==================== MUA SẮM / GIÁ CẢ ====================
    {
        vi: "Cái này giá bao nhiêu?",
        ja: "これはいくらですか？",
        romaji: "Kore wa ikura desu ka?",
        topicId: "shopping",
        tags: ["mua sắm", "giá cả"],
        culturalNote: "Câu hỏi cơ bản khi mua sắm."
    },
    {
        vi: "Có thể giảm giá được không?",
        ja: "値引きしてもらえますか？",
        romaji: "Nebiki shite moraemasu ka?",
        topicId: "shopping",
        tags: ["mua sắm", "giảm giá", "trả giá"],
        culturalNote: "Ở Nhật ít khi trả giá, nhưng có thể hỏi ở một số cửa hàng đồ cũ hoặc chợ."
    },
    {
        vi: "Tôi muốn mua cái này.",
        ja: "これをください。",
        romaji: "Kore wo kudasai.",
        topicId: "shopping",
        tags: ["mua sắm", "mua hàng"],
        culturalNote: "Cách nói đơn giản khi muốn mua một món đồ."
    },
    {
        vi: "Có màu khác không?",
        ja: "他の色はありますか？",
        romaji: "Hoka no iro wa arimasu ka?",
        topicId: "shopping",
        tags: ["mua sắm", "màu sắc"],
        culturalNote: "Hỏi khi muốn xem các màu khác của sản phẩm."
    },
    {
        vi: "Có size lớn hơn không?",
        ja: "もっと大きいサイズはありますか？",
        romaji: "Motto ookii saizu wa arimasu ka?",
        topicId: "shopping",
        tags: ["mua sắm", "size", "quần áo"],
        culturalNote: "Dùng khi mua quần áo hoặc giày dép."
    },
    {
        vi: "Tôi có thể thử được không?",
        ja: "試着してもいいですか？",
        romaji: "Shichaku shite mo ii desu ka?",
        topicId: "shopping",
        tags: ["mua sắm", "thử đồ"],
        culturalNote: "Hỏi xin phép thử quần áo trước khi mua."
    },
    {
        vi: "Thanh toán bằng thẻ được không?",
        ja: "カードで払えますか？",
        romaji: "Kaado de haraemasu ka?",
        topicId: "shopping",
        tags: ["mua sắm", "thanh toán", "thẻ"],
        culturalNote: "Hỏi về phương thức thanh toán."
    },
    {
        vi: "Cho tôi hóa đơn.",
        ja: "領収書をください。",
        romaji: "Ryoushuusho wo kudasai.",
        topicId: "shopping",
        tags: ["mua sắm", "hóa đơn"],
        culturalNote: "Yêu cầu hóa đơn, thường cần cho việc hoàn thuế hoặc công tác."
    },

    // ==================== GIAO THÔNG / ĐI LẠI ====================
    {
        vi: "Ga tàu gần nhất ở đâu?",
        ja: "一番近い駅はどこですか？",
        romaji: "Ichiban chikai eki wa doko desu ka?",
        topicId: "transport",
        tags: ["giao thông", "ga tàu"],
        culturalNote: "Câu hỏi cơ bản khi đi lại ở Nhật."
    },
    {
        vi: "Làm sao để đi đến [địa điểm]?",
        ja: "[場所]へはどうやって行きますか？",
        romaji: "[Basho] e wa dou yatte ikimasu ka?",
        topicId: "transport",
        tags: ["giao thông", "hỏi đường"],
        culturalNote: "Cách hỏi đường đi đến một địa điểm."
    },
    {
        vi: "Tàu này có dừng ở [ga] không?",
        ja: "この電車は[駅]に止まりますか？",
        romaji: "Kono densha wa [eki] ni tomarimasu ka?",
        topicId: "transport",
        tags: ["giao thông", "tàu điện"],
        culturalNote: "Hỏi để chắc chắn tàu có dừng ở ga bạn muốn đến."
    },
    {
        vi: "Đi bộ mất bao lâu?",
        ja: "歩いてどのくらいかかりますか？",
        romaji: "Aruite dono kurai kakarimasu ka?",
        topicId: "transport",
        tags: ["giao thông", "đi bộ", "thời gian"],
        culturalNote: "Hỏi thời gian đi bộ đến một địa điểm."
    },
    {
        vi: "Tôi muốn gọi taxi.",
        ja: "タクシーを呼びたいです。",
        romaji: "Takushii wo yobitai desu.",
        topicId: "transport",
        tags: ["giao thông", "taxi"],
        culturalNote: "Yêu cầu gọi taxi."
    },
    {
        vi: "Xe buýt số mấy đi đến [địa điểm]?",
        ja: "[場所]へは何番のバスに乗ればいいですか？",
        romaji: "[Basho] e wa nanban no basu ni noreba ii desu ka?",
        topicId: "transport",
        tags: ["giao thông", "xe buýt"],
        culturalNote: "Hỏi số xe buýt cần đi."
    },
    {
        vi: "Giao thông ở Việt Nam khá hỗn loạn.",
        ja: "ベトナムの交通はかなり混雑しています。",
        romaji: "Betonamu no koutsuu wa kanari konzatsu shite imasu.",
        topicId: "transport",
        tags: ["giao thông", "Việt Nam"],
        culturalNote: "Giới thiệu về giao thông Việt Nam cho người Nhật."
    },

    // ==================== THỜI TIẾT ====================
    {
        vi: "Hôm nay thời tiết đẹp quá.",
        ja: "今日はいい天気ですね。",
        romaji: "Kyou wa ii tenki desu ne.",
        topicId: "weather",
        tags: ["thời tiết", "xã giao"],
        culturalNote: "Câu xã giao phổ biến để bắt chuyện."
    },
    {
        vi: "Trời nóng quá.",
        ja: "暑いですね。",
        romaji: "Atsui desu ne.",
        topicId: "weather",
        tags: ["thời tiết", "nóng"],
        culturalNote: "Dùng trong mùa hè, câu xã giao thông thường."
    },
    {
        vi: "Trời lạnh quá.",
        ja: "寒いですね。",
        romaji: "Samui desu ne.",
        topicId: "weather",
        tags: ["thời tiết", "lạnh"],
        culturalNote: "Dùng trong mùa đông."
    },
    {
        vi: "Hình như sắp mưa.",
        ja: "雨が降りそうですね。",
        romaji: "Ame ga furisou desu ne.",
        topicId: "weather",
        tags: ["thời tiết", "mưa"],
        culturalNote: "Nhận xét về khả năng trời mưa."
    },
    {
        vi: "Mùa mưa ở Việt Nam kéo dài từ tháng mấy?",
        ja: "ベトナムの雨季は何月から何月までですか？",
        romaji: "Betonamu no uki wa nangatsu kara nangatsu made desu ka?",
        topicId: "weather",
        tags: ["thời tiết", "Việt Nam", "mùa mưa"],
        culturalNote: "Người Nhật thường hỏi về thời tiết Việt Nam khi có kế hoạch du lịch."
    },
    {
        vi: "Nhật Bản có bốn mùa rõ rệt.",
        ja: "日本には四季があります。",
        romaji: "Nihon ni wa shiki ga arimasu.",
        topicId: "weather",
        tags: ["thời tiết", "Nhật Bản", "bốn mùa"],
        culturalNote: "Người Nhật tự hào về bốn mùa rõ rệt của đất nước."
    },

    // ==================== DU LỊCH ====================
    {
        vi: "Bạn đã đi du lịch Việt Nam chưa?",
        ja: "ベトナムに旅行したことはありますか？",
        romaji: "Betonamu ni ryokou shita koto wa arimasu ka?",
        topicId: "travel",
        tags: ["du lịch", "Việt Nam"],
        culturalNote: "Câu hỏi để bắt chuyện về du lịch."
    },
    {
        vi: "Ở Việt Nam có những địa điểm du lịch nào nổi tiếng?",
        ja: "ベトナムの有名な観光地はどこですか？",
        romaji: "Betonamu no yuumei na kankōchi wa doko desu ka?",
        topicId: "travel",
        tags: ["du lịch", "địa điểm", "Việt Nam"],
        culturalNote: "Người Nhật thường muốn biết về các điểm du lịch nổi tiếng."
    },
    {
        vi: "Tôi muốn giới thiệu Hạ Long cho bạn.",
        ja: "ハロン湾をおすすめしたいです。",
        romaji: "Haron wan wo osusume shitai desu.",
        topicId: "travel",
        tags: ["du lịch", "Hạ Long", "giới thiệu"],
        culturalNote: "Vịnh Hạ Long là di sản UNESCO, rất thu hút du khách Nhật."
    },
    {
        vi: "Bạn nên đi Đà Nẵng vào mùa hè.",
        ja: "夏にダナンに行くといいですよ。",
        romaji: "Natsu ni Danang ni iku to ii desu yo.",
        topicId: "travel",
        tags: ["du lịch", "Đà Nẵng", "gợi ý"],
        culturalNote: "Đà Nẵng là điểm du lịch biển phổ biến với người Nhật."
    },
    {
        vi: "Phố cổ Hội An rất đẹp.",
        ja: "ホイアンの旧市街はとても美しいです。",
        romaji: "Hoian no kyuushigai wa totemo utsukushii desu.",
        topicId: "travel",
        tags: ["du lịch", "Hội An"],
        culturalNote: "Hội An là di sản văn hóa thế giới, có nét tương đồng với Nhật Bản cổ."
    },
    {
        vi: "Tôi muốn đặt phòng khách sạn.",
        ja: "ホテルの部屋を予約したいです。",
        romaji: "Hoteru no heya wo yoyaku shitai desu.",
        topicId: "travel",
        tags: ["du lịch", "khách sạn", "đặt phòng"],
        culturalNote: "Câu nói khi muốn đặt phòng khách sạn."
    },

    // ==================== LIÊN LẠC ====================
    {
        vi: "Số điện thoại của bạn là gì?",
        ja: "電話番号を教えていただけますか？",
        romaji: "Denwa bangou wo oshiete itadakemasu ka?",
        topicId: "contact",
        tags: ["liên lạc", "điện thoại"],
        culturalNote: "Cách hỏi số điện thoại lịch sự."
    },
    {
        vi: "Bạn có dùng LINE không?",
        ja: "LINEを使っていますか？",
        romaji: "LINE wo tsukatte imasu ka?",
        topicId: "contact",
        tags: ["liên lạc", "LINE", "mạng xã hội"],
        culturalNote: "LINE là ứng dụng nhắn tin phổ biến nhất ở Nhật Bản."
    },
    {
        vi: "Cho tôi xin địa chỉ email.",
        ja: "メールアドレスを教えてください。",
        romaji: "Meeru adoresu wo oshiete kudasai.",
        topicId: "contact",
        tags: ["liên lạc", "email"],
        culturalNote: "Hỏi địa chỉ email để liên lạc."
    },
    {
        vi: "Tôi sẽ gọi điện cho bạn sau.",
        ja: "後で電話しますね。",
        romaji: "Ato de denwa shimasu ne.",
        topicId: "contact",
        tags: ["liên lạc", "gọi điện"],
        culturalNote: "Thông báo sẽ liên lạc lại sau."
    },

    // ==================== NHỜ VẢ / GIÚP ĐỠ ====================
    {
        vi: "Bạn có thể giúp tôi được không?",
        ja: "手伝ってもらえますか？",
        romaji: "Tetsudatte moraemasu ka?",
        topicId: "help",
        tags: ["giúp đỡ", "nhờ vả"],
        culturalNote: "Cách nhờ giúp đỡ lịch sự."
    },
    {
        vi: "Làm ơn chỉ giúp tôi.",
        ja: "教えていただけませんか？",
        romaji: "Oshiete itadakemasen ka?",
        topicId: "help",
        tags: ["giúp đỡ", "hỏi"],
        culturalNote: "Cách hỏi lịch sự khi cần ai đó chỉ dẫn."
    },
    {
        vi: "Xin lỗi, bạn có thể nói chậm hơn được không?",
        ja: "すみません、もう少しゆっくり話していただけますか？",
        romaji: "Sumimasen, mou sukoshi yukkuri hanashite itadakemasu ka?",
        topicId: "help",
        tags: ["giúp đỡ", "giao tiếp", "nói chậm"],
        culturalNote: "Rất hữu ích khi học tiếng Nhật hoặc giao tiếp với người Nhật."
    },
    {
        vi: "Bạn có thể viết ra được không?",
        ja: "書いていただけますか？",
        romaji: "Kaite itadakemasu ka?",
        topicId: "help",
        tags: ["giúp đỡ", "viết"],
        culturalNote: "Nhờ viết ra khi không nghe rõ hoặc không hiểu."
    },
    {
        vi: "Tôi không nói được tiếng Nhật giỏi.",
        ja: "日本語があまり上手ではありません。",
        romaji: "Nihongo ga amari jouzu de wa arimasen.",
        topicId: "help",
        tags: ["giao tiếp", "tiếng Nhật"],
        culturalNote: "Cách nói khiêm tốn về khả năng tiếng Nhật của mình."
    },
    {
        vi: "Bạn có nói được tiếng Việt không?",
        ja: "ベトナム語は話せますか？",
        romaji: "Betonamugo wa hanasemasu ka?",
        topicId: "help",
        tags: ["giao tiếp", "tiếng Việt"],
        culturalNote: "Hỏi khả năng ngôn ngữ của người khác."
    },

    // ==================== BỔ SUNG CHÀO HỎI ====================
    {
        vi: "Chào buổi sáng.",
        ja: "おはようございます。",
        romaji: "Ohayou gozaimasu.",
        topicId: "greeting",
        tags: ["chào hỏi", "buổi sáng"],
        culturalNote: "Chào buổi sáng, dùng đến khoảng 10-11 giờ sáng."
    },
    {
        vi: "Chào buổi chiều.",
        ja: "こんにちは。",
        romaji: "Konnichiwa.",
        topicId: "greeting",
        tags: ["chào hỏi", "buổi chiều"],
        culturalNote: "Chào buổi chiều, dùng từ trưa đến chiều tối."
    },
    {
        vi: "Chào buổi tối.",
        ja: "こんばんは。",
        romaji: "Konbanwa.",
        topicId: "greeting",
        tags: ["chào hỏi", "buổi tối"],
        culturalNote: "Chào buổi tối, dùng từ khi trời tối."
    },
    {
        vi: "Bạn khỏe không?",
        ja: "お元気ですか？",
        romaji: "Ogenki desu ka?",
        topicId: "greeting",
        tags: ["chào hỏi", "sức khỏe"],
        culturalNote: "Câu hỏi thăm sức khỏe cơ bản."
    },
    {
        vi: "Lâu rồi không gặp.",
        ja: "お久しぶりです。",
        romaji: "Ohisashiburi desu.",
        topicId: "greeting",
        tags: ["chào hỏi", "gặp lại"],
        culturalNote: "Dùng khi gặp lại ai đó sau thời gian dài."
    },

    // ==================== BỔ SUNG ẨM THỰC ====================
    {
        vi: "Món này ngon quá!",
        ja: "これ、美味しいですね！",
        romaji: "Kore, oishii desu ne!",
        topicId: "food",
        tags: ["ẩm thực", "khen ngợi"],
        culturalNote: "Khen món ăn ngon, người nấu sẽ rất vui."
    },
    {
        vi: "Tôi bị dị ứng với [thực phẩm].",
        ja: "[食品]アレルギーがあります。",
        romaji: "[Shokuhin] arerugii ga arimasu.",
        topicId: "food",
        tags: ["ẩm thực", "dị ứng", "sức khỏe"],
        culturalNote: "Rất quan trọng để thông báo về dị ứng thực phẩm."
    },
    {
        vi: "Tôi ăn chay.",
        ja: "私はベジタリアンです。",
        romaji: "Watashi wa bejitarian desu.",
        topicId: "food",
        tags: ["ẩm thực", "ăn chay"],
        culturalNote: "Thông báo chế độ ăn đặc biệt."
    },
    {
        vi: "Phở là món ăn đặc trưng của Việt Nam.",
        ja: "フォーはベトナムの代表的な料理です。",
        romaji: "Fō wa Betonamu no daihyouteki na ryouri desu.",
        topicId: "food",
        tags: ["ẩm thực", "phở", "Việt Nam"],
        culturalNote: "Giới thiệu món ăn Việt Nam nổi tiếng nhất."
    },
    {
        vi: "Bạn đã thử bánh mì Việt Nam chưa?",
        ja: "ベトナムのバインミーを食べたことがありますか？",
        romaji: "Betonamu no bainmii wo tabeta koto ga arimasu ka?",
        topicId: "food",
        tags: ["ẩm thực", "bánh mì", "Việt Nam"],
        culturalNote: "Bánh mì Việt Nam ngày càng nổi tiếng trên thế giới."
    },

    // ==================== BỔ SUNG CÔNG VIỆC ====================
    {
        vi: "Tôi làm việc tại công ty IT.",
        ja: "IT会社で働いています。",
        romaji: "IT gaisha de hataraite imasu.",
        topicId: "work",
        tags: ["công việc", "IT"],
        culturalNote: "Tự giới thiệu về công việc."
    },
    {
        vi: "Cuộc họp bắt đầu lúc mấy giờ?",
        ja: "会議は何時に始まりますか？",
        romaji: "Kaigi wa nanji ni hajimarimasu ka?",
        topicId: "work",
        tags: ["công việc", "họp", "thời gian"],
        culturalNote: "Hỏi về lịch họp."
    },
    {
        vi: "Deadline là khi nào?",
        ja: "締め切りはいつですか？",
        romaji: "Shimekiri wa itsu desu ka?",
        topicId: "work",
        tags: ["công việc", "deadline"],
        culturalNote: "Hỏi về thời hạn công việc."
    },
    {
        vi: "Tôi sẽ hoàn thành trước thứ Sáu.",
        ja: "金曜日までに終わらせます。",
        romaji: "Kinyoubi made ni owarasemasu.",
        topicId: "work",
        tags: ["công việc", "hẹn", "deadline"],
        culturalNote: "Cam kết về thời gian hoàn thành công việc."
    },
    {
        vi: "Cảm ơn bạn đã làm việc vất vả.",
        ja: "お疲れ様です。",
        romaji: "Otsukaresama desu.",
        topicId: "work",
        tags: ["công việc", "cảm ơn"],
        culturalNote: "Câu nói phổ biến nhất trong công sở Nhật, dùng để chào và ghi nhận công sức."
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
