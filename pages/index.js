import { useState } from "react";
import Head from "next/head";

const POST_TYPES = [
  { id: "promo",       label: "促銷活動", emoji: "🎁" },
  { id: "product",     label: "新品介紹", emoji: "✨" },
  { id: "event",       label: "活動報導", emoji: "📸" },
  { id: "csr",         label: "公益故事", emoji: "💚" },
  { id: "holiday",     label: "節慶問候", emoji: "🎉" },
  { id: "recruitment", label: "徵才貼文", emoji: "🚀" },
];

const PLATFORMS = [
  { id: "fb",       label: "Facebook" },
  { id: "ig",       label: "Instagram" },
  { id: "ig_story", label: "IG Story（短版）" },
];

export default function Home() {
  const [postType, setPostType] = useState("promo");
  const [platform, setPlatform] = useState("fb");
  const [brief, setBrief] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!brief.trim()) return;
    setLoading(true);
    setResult("");
    setError("");
    setCopied(false);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postType, platform, brief }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data.result);
      }
    } catch {
      setError("產生失敗，請稍後再試。");
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Head>
        <title>文雄眼鏡 文案產生器</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="wrapper">
        <div className="container">

          {/* Header */}
          <div className="header">
            <div className="badge">AI 文案助理</div>
            <h1>👓 文雄眼鏡文案產生器</h1>
            <p>填入活動內容，AI 自動依品牌風格生成貼文</p>
          </div>

          {/* Input Card */}
          <div className="card">

            <div className="field">
              <div className="label">貼文類型</div>
              <div className="chips">
                {POST_TYPES.map((t) => (
                  <button
                    key={t.id}
                    className={`chip ${postType === t.id ? "active" : ""}`}
                    onClick={() => setPostType(t.id)}
                  >
                    {t.emoji} {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <div className="label">發布平台</div>
              <div className="chips">
                {PLATFORMS.map((p) => (
                  <button
                    key={p.id}
                    className={`chip ${platform === p.id ? "active" : ""}`}
                    onClick={() => setPlatform(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <div className="label">活動內容與主題</div>
              <textarea
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder={"例如：\n蜂巢鏡片正式引進，主打過濾雜光與降低眩光，適合辦公族與3C重度使用者，請到門市詢問。"}
                rows={5}
              />
              <div className="hint">提供越多細節，文案越精準</div>
            </div>

            <button
              className="gen-btn"
              onClick={generate}
              disabled={loading || !brief.trim()}
            >
              {loading ? "⏳ 正在生成中..." : "✨ 生成文案"}
            </button>
          </div>

          {/* Result */}
          {(result || error) && (
            <div className="card result-card">
              <div className="result-header">
                <div className="result-status">
                  <span className={`dot ${result ? "green" : "red"}`} />
                  {result ? "生成完成" : "發生錯誤"}
                </div>
                {result && (
                  <button className={`copy-btn ${copied ? "ok" : ""}`} onClick={copy}>
                    {copied ? "✓ 已複製" : "複製文案"}
                  </button>
                )}
              </div>
              {error && <div className="error-text">{error}</div>}
              {result && <div className="result-text">{result}</div>}
            </div>
          )}

          <div className="footer">
            依文雄眼鏡品牌風格指南訓練 · 生成內容請小編審閱後發布
          </div>
        </div>
      </div>

      <style jsx global>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          background: linear-gradient(135deg, #0a1628 0%, #0d2137 50%, #0a1628 100%);
          min-height: 100vh;
          font-family: 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif;
        }
        .wrapper { padding: 32px 16px; min-height: 100vh; }
        .container { max-width: 680px; margin: 0 auto; }

        .header { text-align: center; margin-bottom: 32px; }
        .badge {
          display: inline-block;
          background: rgba(42,157,110,0.12);
          border: 1px solid rgba(42,157,110,0.3);
          border-radius: 999px;
          padding: 5px 14px;
          font-size: 12px;
          color: #2a9d6e;
          font-weight: 600;
          letter-spacing: 0.08em;
          margin-bottom: 16px;
        }
        .header h1 { color: white; font-size: 26px; font-weight: 700; margin-bottom: 8px; }
        .header p { color: rgba(255,255,255,0.4); font-size: 14px; }

        .card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          padding: 28px;
          margin-bottom: 20px;
          backdrop-filter: blur(12px);
        }
        .field { margin-bottom: 24px; }
        .label {
          color: rgba(255,255,255,0.45);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 10px;
        }
        .chips { display: flex; flex-wrap: wrap; gap: 8px; }
        .chip {
          padding: 8px 14px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.04);
          color: rgba(255,255,255,0.5);
          transition: all 0.2s;
          white-space: nowrap;
        }
        .chip:hover { border-color: #2a9d6e; color: #2a9d6e; }
        .chip.active {
          background: #2a9d6e;
          border-color: #2a9d6e;
          color: #fff;
          box-shadow: 0 0 16px rgba(42,157,110,0.3);
        }
        textarea {
          width: 100%;
          padding: 12px 14px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          color: rgba(255,255,255,0.88);
          font-size: 14px;
          line-height: 1.7;
          resize: vertical;
          transition: border-color 0.2s;
          font-family: inherit;
        }
        textarea:focus { outline: none; border-color: rgba(42,157,110,0.6); }
        textarea::placeholder { color: rgba(255,255,255,0.2); }
        .hint { text-align: right; font-size: 12px; color: rgba(255,255,255,0.2); margin-top: 6px; }
        .gen-btn {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #2a9d6e, #1a7a55);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          letter-spacing: 0.04em;
          transition: all 0.2s;
          box-shadow: 0 4px 20px rgba(42,157,110,0.3);
          font-family: inherit;
        }
        .gen-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(42,157,110,0.4); }
        .gen-btn:disabled { opacity: 0.45; cursor: not-allowed; }

        .result-card {}
        .result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 18px;
        }
        .result-status { display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.55); font-size: 13px; font-weight: 600; }
        .dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
        .dot.green { background: #2a9d6e; box-shadow: 0 0 8px #2a9d6e; }
        .dot.red { background: #e05c5c; }
        .copy-btn {
          padding: 9px 20px;
          background: rgba(42,157,110,0.12);
          color: #2a9d6e;
          border: 1px solid #2a9d6e;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
        }
        .copy-btn:hover { background: rgba(42,157,110,0.22); }
        .copy-btn.ok { background: #2a9d6e; color: white; }
        .result-text { white-space: pre-wrap; color: rgba(255,255,255,0.85); font-size: 14px; line-height: 1.9; }
        .error-text { color: #ff7070; font-size: 14px; }
        .footer { text-align: center; color: rgba(255,255,255,0.18); font-size: 12px; margin-top: 24px; }
      `}</style>
    </>
  );
}
