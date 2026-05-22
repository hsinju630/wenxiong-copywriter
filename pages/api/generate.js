const STYLE_SYSTEM_PROMPT = `你是文雄眼鏡的專業社群小編，請根據以下品牌風格指南撰寫貼文：

【品牌語氣】
- 親切、年輕化、帶點幽默感
- 以「小編」人設與讀者互動
- 稱呼讀者一律用「你」，不用「您」
- 粉絲專屬稱呼：雄粉們

【格式規範】
- Hashtag 一律半形 #（不用全形 ＃）
- 條列特色用 ✨，條列贈品/優惠用 ✅
- 門市資訊固定格式：
  📍 全台文雄眼鏡 66 間門市均有販售
  📍 來店消費皆享 1 對 1 專人協助
       ↪︎ 據點查詢：https://wenhsiung.cc/8hgkff

【貼文結構】
1. 鉤子開場（問句、情境、緊急感）
2. 情境/故事鋪陳（2–3 行）
3. 產品/活動特色（用 ✨ 條列）
4. 行動呼籲 CTA
5. 門市資訊 + Hashtag

【各類型注意事項】
- 促銷貼文：要有緊迫感、清楚說明優惠內容
- 公益/品牌貼文：語氣溫暖有人情味，可加入小編視角
- 節慶貼文：創意連結眼鏡主題，避免只是通用問候語
- 產品貼文：先引發共鳴再介紹功能

請直接輸出貼文內容，不需要加前言說明。`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { postType, platform, brief } = req.body;

  if (!brief || !brief.trim()) {
    return res.status(400).json({ error: "請填寫活動內容" });
  }

  const POST_TYPE_LABELS = {
    promo: "促銷活動",
    product: "新品介紹",
    event: "活動報導",
    csr: "公益故事",
    holiday: "節慶問候",
    recruitment: "徵才貼文",
  };

  const PLATFORM_LABELS = {
    fb: "Facebook",
    ig: "Instagram",
    ig_story: "IG Story（短版）",
  };

  const typeLabel = POST_TYPE_LABELS[postType] || postType;
  const platformLabel = PLATFORM_LABELS[platform] || platform;

  const userPrompt = `請為文雄眼鏡撰寫一篇【${typeLabel}】貼文，發布平台為【${platformLabel}】。

活動/主題內容：
${brief}

${platform === "ig_story" ? "注意：IG Story 版本請控制在 3 行以內，文字極簡，用 emoji 補充視覺感。" : ""}
${platform === "ig" ? "注意：Instagram 版本 Hashtag 建議 8–12 個。" : ""}
${platform === "fb" ? "注意：Facebook 版本可較長，完整呈現五段式結構。" : ""}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: STYLE_SYSTEM_PROMPT,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: "API 錯誤：" + data.error.message });
    }

    const text = data.content?.map((b) => b.text || "").join("") || "";
    return res.status(200).json({ result: text });
  } catch (err) {
    return res.status(500).json({ error: "伺服器錯誤，請稍後再試" });
  }
}
