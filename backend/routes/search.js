const router = require('express').Router();
const Phrase = require('../models/Phrase');
const {
  sanitizeRawQuery,
  normalizeQuery
} = require('../utils/searchUtils');

//
// Regex nguyên từ (không match “văn”, “Nam”, “bạn”…)
//
function makeWholeWordRegex(regexSafe) {
  return new RegExp(`(?<![A-Za-zÀ-ỿ])${regexSafe}(?![A-Za-zÀ-ỿ])`, 'i');
}

//
// ⭐ ƯU TIÊN GỢI Ý:
// 1. vi khớp nguyên từ
// 2. tags khớp nguyên từ
// 3. romaji
// 4. ja
// 5. normalizedVi / normalizedTags
//
function sortSuggestions(a, b, keyword) {
  const kw = keyword.toLowerCase();

  const aHasFull = a.vi?.toLowerCase().includes(kw);
  const bHasFull = b.vi?.toLowerCase().includes(kw);

  if (aHasFull && !bHasFull) return -1;
  if (!aHasFull && bHasFull) return 1;

  const aTag = (a.tags || []).join(" ").toLowerCase().includes(kw);
  const bTag = (b.tags || []).join(" ").toLowerCase().includes(kw);

  if (aTag && !bTag) return -1;
  if (!aTag && bTag) return 1;

  return 0;
}



// ======================================================
//                AUTO-SUGGEST API
// ======================================================
router.get('/suggest', async (req, res) => {
  let raw = sanitizeRawQuery(req.query.q);

  if (!raw || raw.length < 2) {
    return res.json({ suggestions: [] });
  }

  // #tag mode
  let isTagOnly = false;
  if (raw.startsWith('#')) {
    isTagOnly = true;
    raw = raw.slice(1).trim();
  }

  const n = normalizeQuery(raw);

  let condition;

  // ---------------------------
  // 1) MODE CHỈ TÌM THEO TAG
  // ---------------------------
  if (isTagOnly) {
    if (n.hasAccents) {
      const regexWord = makeWholeWordRegex(n.regexSafe);
      condition = { $or: [ { tags: regexWord } ] };
    } else {
      const regex = new RegExp(n.regexSafe, 'i');
      const regexNoAccent = new RegExp(n.regexSafeNoAccent, 'i');
      condition = { $or: [
        { tags: regex },
        { normalizedTags: regexNoAccent }
      ]};
    }
  }

  // ---------------------------
  // 2) MODE TÌM BÌNH THƯỜNG
  // ---------------------------
  else {

    if (n.hasAccents) {
      const regexWord = makeWholeWordRegex(n.regexSafe);
      const regexJa = new RegExp(n.regexSafe, 'i');

      condition = {
        $or: [
          { vi: regexWord },      // ưu tiên vi nguyên từ
          { tags: regexWord },    // ưu tiên tag nguyên từ
          { ja: regexJa },
          { romaji: regexJa }
        ],
      };
    } 
    
    else {
      const regex = new RegExp(n.regexSafe, 'i');
      const regexNoAccent = new RegExp(n.regexSafeNoAccent, 'i');

      condition = {
        $or: [
          { vi: regex },
          { normalizedVi: regexNoAccent },
          { ja: regex },
          { romaji: regex },
          { tags: regex },
          { normalizedTags: regexNoAccent }
        ],
      };
    }
  }

  let docs = await Phrase.find(condition)
    .limit(20)
    .select('vi ja tags romaji')
    .lean();

  // 🎯 sắp xếp theo mức độ ưu tiên
  docs = docs.sort((a,b)=>sortSuggestions(a,b,raw));

  res.json({ suggestions: docs.slice(0,10) }); // trả 10 kết quả đầu
});



// ======================================================
//                MAIN SEARCH API
// ======================================================
router.get('/', async (req, res) => {
  let raw = sanitizeRawQuery(req.query.q);
  if (!raw) {
    return res.status(400).json({ error: 'Missing query parameter q' });
  }

  const page = parseInt(req.query.page || 1, 10);
  const limit = parseInt(req.query.limit || 20, 10);
  const skip = (page - 1) * limit;

  // #tag
  let isTagOnly = false;
  if (raw.startsWith('#')) {
    isTagOnly = true;
    raw = raw.slice(1).trim();
  }

  const n = normalizeQuery(raw);
  let condition;

  // ---------------------------
  // 1) SEARCH CHỈ THEO TAG
  // ---------------------------
  if (isTagOnly) {
    if (n.hasAccents) {
      const regexWord = makeWholeWordRegex(n.regexSafe);
      condition = { $or: [ { tags: regexWord } ] };
    } else {
      const regex = new RegExp(n.regexSafe, 'i');
      const regexNoAccent = new RegExp(n.regexSafeNoAccent, 'i');
      condition = {
        $or: [
          { tags: regex },
          { normalizedTags: regexNoAccent }
        ],
      };
    }
  }

  // ---------------------------
  // 2) SEARCH BÌNH THƯỜNG
  // ---------------------------
  else {
    if (n.hasAccents) {
      const regexWord = makeWholeWordRegex(n.regexSafe);
      const regexJa = new RegExp(n.regexSafe, 'i');

      condition = {
        $or: [
          { vi: regexWord },
          { tags: regexWord },
          { ja: regexJa },
          { romaji: regexJa }
        ],
      };
    } 
    
    else {
      const regex = new RegExp(n.regexSafe, 'i');
      const regexNoAccent = new RegExp(n.regexSafeNoAccent, 'i');

      condition = {
        $or: [
          { vi: regex },
          { normalizedVi: regexNoAccent },
          { ja: regex },
          { romaji: regex },
          { tags: regex },
          { normalizedTags: regexNoAccent }
        ],
      };
    }
  }

  const [items, total] = await Promise.all([
    Phrase.find(condition).skip(skip).limit(limit),
    Phrase.countDocuments(condition),
  ]);

  res.json({ query: raw, page, limit, total, items });
});


// ======================================================
//                GET PHRASE BY ID
// ======================================================
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    
    const phrase = await Phrase.findById(id);
    
    if (!phrase) {
      return res.status(404).json({ error: 'Phrase not found' });
    }
    
    res.json(phrase);
  } catch (error) {
    console.error('Error fetching phrase:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;
