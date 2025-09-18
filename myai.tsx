import React, { useState } from "react";

export default function MyAIImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [size, setSize] = useState("1024x1024");
  const [styleOption, setStyleOption] = useState("Art");
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [darkMode, setDarkMode] = useState(true);

  async function generateImage() {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-vision:generateContent?key=${process.env.REACT_APP_GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }]}],
            generationConfig: {},
          }),
        }
      );
      const data = await res.json();
      // this assumes Gemini returns inline base64 data
      const imgBase64 = data?.candidates?.[0]?.content?.parts?.[0]?.inline_data?.data;
      if (imgBase64) {
        const newImage = {
          id: Date.now(),
          url: `data:image/png;base64,${imgBase64}`,
          prompt,
          size,
          style: styleOption,
        };
        setImages((prev) => [newImage, ...prev]);
      } else {
        console.error("No image returned", data);
        alert("No image returned. Check console.");
      }
    } catch (err) {
      console.error(err);
      alert("Error generating image");
    } finally {
      setLoading(false);
    }
  }

  function downloadImage(url, name = "image.png") {
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const textColor = darkMode ? "text-white" : "text-black";
  const secondaryTextColor = darkMode ? "text-white/80" : "text-black/80";
  const borderColor = darkMode ? "border-white/10" : "border-black/10";
  const bgGlass = darkMode ? "bg-white/10" : "bg-black/5";
  const hoverGlass = darkMode ? "hover:bg-white/20" : "hover:bg-black/10";
  const shadowGlass = darkMode ? "shadow-white/10" : "shadow-black/10";

  return (
    <div className={`min-h-screen w-full flex items-center justify-center ${darkMode ? "bg-gradient-to-br from-[#0f1724] via-[#111827] to-[#1f2937]" : "bg-gradient-to-br from-slate-50 to-white"} p-6`}>
      <div className={`max-w-[1400px] w-full h-[90vh] rounded-2xl backdrop-blur-3xl ${bgGlass} ${borderColor} shadow-3xl ${shadowGlass} flex overflow-hidden transform perspective-1000`}>
        <aside className={`w-56 p-6 border-r ${borderColor} flex flex-col gap-6 backdrop-blur-2xl ${bgGlass} rounded-l-2xl shadow-lg ${shadowGlass}`}>
          <div className={`text-2xl font-semibold ${textColor}`}>MYAI</div>
          <nav className={`flex flex-col gap-3 mt-2 ${textColor}`}>
            <button onClick={generateImage} className={`text-left px-3 py-2 rounded-lg ${bgGlass} ${hoverGlass} backdrop-blur-md shadow-inner ${shadowGlass} transition`}>Generate</button>
            <button onClick={() => alert("My Images clicked")} className={`text-left px-3 py-2 rounded-lg ${hoverGlass} transition`}>My Images</button>
            <button onClick={() => alert("Settings clicked")} className={`text-left px-3 py-2 rounded-lg ${hoverGlass} transition`}>Settings</button>
          </nav>
          <div className="mt-auto">
            <button onClick={() => setDarkMode(!darkMode)} className={`w-10 h-10 rounded-full ${bgGlass} ${hoverGlass} flex items-center justify-center transition shadow-md ${shadowGlass}`} title="Toggle dark/light">{darkMode ? "🌙" : "☀️"}</button>
          </div>
        </aside>

        <main className="flex-1 p-8 flex flex-col gap-6 overflow-hidden">
          <div className="flex gap-6">
            <div className={`flex-1 ${bgGlass} rounded-xl p-5 backdrop-blur-2xl ${borderColor} shadow-lg ${shadowGlass}`}>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your dream image..."
                className={`w-full h-28 p-4 bg-transparent resize-none ${textColor} placeholder:${secondaryTextColor} outline-none`}
              />
              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-3">
                  <button onClick={() => setPrompt((p) => p + " ✨")} className={`text-sm px-3 py-2 rounded-md ${bgGlass} ${hoverGlass} shadow-inner ${shadowGlass}`}>Add vibe</button>
                  <button onClick={() => setPrompt("")} className={`text-sm px-3 py-2 rounded-md ${bgGlass} ${hoverGlass} shadow-inner ${shadowGlass}`}>Clear</button>
                </div>
                <div>
                  <button
                    onClick={generateImage}
                    disabled={loading || !prompt.trim()}
                    className={`px-5 py-2 rounded-lg font-medium transition-all shadow-md ${shadowGlass} ${loading || !prompt.trim() ? `${bgGlass} ${secondaryTextColor} cursor-not-allowed` : "bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-lg hover:shadow-xl"}`}
                  >
                    {loading ? "Generating..." : "Generate"}
                  </button>
                </div>
              </div>
            </div>

            <div className="w-72 flex flex-col gap-4">
              <div className={`${bgGlass} rounded-xl p-4 backdrop-blur-2xl ${borderColor} shadow-md ${shadowGlass}`}>
                <label className={`block text-sm ${secondaryTextColor}`}>Size</label>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className={`mt-2 w-full bg-transparent p-2 rounded-md border border-white/6 ${textColor} outline-none`}
                >
                  <option>512x512</option>
                  <option>768x768</option>
                  <option>1024x1024</option>
                </select>
              </div>

              <div className={`${bgGlass} rounded-xl p-4 backdrop-blur-2xl ${borderColor} shadow-md ${shadowGlass}`}>
                <label className={`block text-sm ${secondaryTextColor}`}>Style</label>
                <select
                  value={styleOption}
                  onChange={(e) => setStyleOption(e.target.value)}
                  className={`mt-2 w-full bg-transparent p-2 rounded-md border border-white/6 ${textColor} outline-none`}
                >
                  <option>Art</option>
                  <option>Realistic</option>
                  <option>Cartoon</option>
                </select>
              </div>
            </div>
          </div>

          <div className={`${bgGlass} flex-1 rounded-xl p-6 backdrop-blur-3xl ${borderColor} overflow-auto shadow-inner ${shadowGlass}`}>
            <div className={`${secondaryTextColor} mb-4 flex items-center justify-between`}>
              <span>Generated images</span>
              <span className="text-xs opacity-70">Showing {images.length} images</span>
            </div>
            {loading && images.length === 0 ? (
              <div className={`w-full h-48 flex items-center justify-center ${secondaryTextColor} animate-pulse`}>Generating — please wait…</div>
            ) : images.length === 0 ? (
              <div className={`w-full h-48 flex items-center justify-center ${secondaryTextColor}`}>Your generated images will appear here</div>
            ) : (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {images.map((img) => (
                  <div key={img.id} className={`relative rounded-xl overflow-hidden group ${borderColor} backdrop-blur-xl ${bgGlass} shadow-2xl ${shadowGlass} hover:shadow-3xl hover:scale-[1.02] transition-transform transform-gpu`}>
                    <img src={img.url} alt={img.prompt} className="w-full h-56 object-cover transform-gpu group-hover:scale-105 transition" />
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-black/40 backdrop-blur-xl flex flex-col items-center justify-center gap-2 text-white text-sm transition">
                      <div className="truncate px-2 max-w-full drop-shadow-lg">{img.prompt}</div>
                      <div className="flex gap-2">
                        <button onClick={() => downloadImage(img.url, `myai-${img.id}.jpg`)} className="px-3 py-1 rounded-md bg-white/20 hover:bg-white/30 shadow-md" title="Download">⬇ Download</button>
                        <button onClick={() => setImages((s) => s.map((it) => (it.id === img.id ? { ...it, liked: !it.liked } : it)))} className={`px-3 py-1 rounded-md ${img.liked ? "bg-red-500" : "bg-white/20 hover:bg-white/30 shadow-md"}`} title="Like">{img.liked ? "♥ Liked" : "♡ Like"}</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
