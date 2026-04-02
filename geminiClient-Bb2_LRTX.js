var R = Object.defineProperty;
var E = (y, e, s) => e in y ? R(y, e, { enumerable: !0, configurable: !0, writable: !0, value: s }) : y[e] = s;
var _ = (y, e, s) => E(y, typeof e != "symbol" ? e + "" : e, s);
const $ = "https://api.mkeai.com", D = "sk-P0qZqhmHMXLI8rxLQUU9WZeINLADPiqDsEoiY1hLwJxUftRz", P = "gemini-3-pro-image-preview";
class L {
  constructor() {
    _(this, "baseURL");
    _(this, "apiKey");
    this.baseURL = $, this.apiKey = D;
  }
  /**
   * 检查配置是否有效
   */
  isConfigured() {
    return !!(this.baseURL && this.apiKey);
  }
  /**
   * 在 Frame 中生成位图
   */
  async generateBitmapInFrame(e, s, t = {}) {
    var c, h, d, m;
    if (!this.isConfigured())
      throw new Error("Gemini API 未配置，请检查环境变量");
    console.log("[Gemini] 生成位图", { frameConfig: e, prompt: s, options: t });
    try {
      let a = "1024x1024";
      const u = e.width / e.height;
      u > 1.5 ? a = "1792x1024" : u < 0.67 && (a = "1024x1792"), console.log(
        "[Gemini] 使用尺寸:",
        a,
        "原始尺寸:",
        `${e.width}x${e.height}`
      );
      const g = t.inputImageDataUrls && t.inputImageDataUrls.length > 0 ? t.inputImageDataUrls : t.inputImageDataUrl ? [t.inputImageDataUrl] : [], f = g.length > 0 ? "/v1/images/edits" : "/v1/images/generations", p = g.length > 0 ? {
        model: P,
        prompt: s,
        image: g.length === 1 ? g[0] : g,
        n: Math.max(1, t.candidateCount || 1),
        size: a,
        quality: "standard",
        response_format: "b64_json",
        ...t.styleProfile ? {
          style_profile: t.styleProfile
        } : {},
        ...(c = t.referenceImages) != null && c.length ? {
          reference_images: t.referenceImages
        } : {}
      } : {
        model: P,
        prompt: s,
        n: Math.max(1, t.candidateCount || 1),
        size: a,
        quality: "standard",
        response_format: "b64_json",
        ...t.styleProfile ? {
          style_profile: t.styleProfile
        } : {},
        ...(h = t.referenceImages) != null && h.length ? {
          reference_images: t.referenceImages
        } : {}
      }, r = await fetch(`${this.baseURL}${f}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify(p)
      });
      if (!r.ok) {
        const I = await r.json().catch(() => ({}));
        console.error("[Gemini] API 错误响应:", I), console.error("[Gemini] HTTP 状态码:", r.status);
        let o = ((d = I.error) == null ? void 0 : d.message) || `API 请求失败: ${r.status}`;
        throw r.status === 429 ? o = "API 请求频率过高，请稍后再试" : r.status === 401 ? o = "API Key 无效或已过期，请检查配置" : r.status === 403 ? o = "API 访问被拒绝，可能是权限不足或配额用尽" : r.status === 400 && (o.includes("safety") ? o = "您的提示词被安全系统拦截，请尝试修改提示词" : o = "请求参数错误: " + o), new Error(o);
      }
      const w = await r.json();
      console.log("[Gemini] API 响应数据:", w);
      const [n, i] = a.split("x").map(Number), l = [];
      for (let I = 0; I < (((m = w.data) == null ? void 0 : m.length) || 0); I++) {
        const o = w.data[I];
        let A;
        if (o.b64_json)
          A = `data:image/png;base64,${o.b64_json}`, console.log("[Gemini] 使用 base64 格式");
        else if (o.url) {
          console.log("[Gemini] API 返回 URL，尝试转换为 base64");
          try {
            const U = await (await fetch(o.url)).blob();
            A = await new Promise((x) => {
              const G = new FileReader();
              G.onloadend = () => x(G.result), G.readAsDataURL(U);
            }), console.log("[Gemini] URL 转换为 base64 成功");
          } catch (b) {
            throw console.error("[Gemini] URL 转换失败:", b), new Error("无法加载图片 URL，可能存在 CORS 限制");
          }
        }
        l.push({
          id: `gen-${Date.now()}-${I}`,
          type: "bitmap",
          dataUrl: A,
          width: n,
          height: i
        });
      }
      return console.log("[Gemini] 生成成功", l), l;
    } catch (a) {
      throw console.error("[Gemini] API 调用失败", a), console.warn("[Gemini] 错误原因:", a.message), console.warn("[Gemini] 建议: 检查 API Key 配置、网络连接或稍后重试"), a;
    }
  }
  /**
   * 在 Frame 中生成矢量图
   */
  async generateVectorInFrame(e, s, t = {}) {
    throw this.isConfigured() ? (console.log("[Gemini] 生成矢量图", { frameConfig: e, prompt: s, options: t }), new Error("矢量生成暂未接入真实接口")) : new Error("Gemini API 未配置，请检查环境变量");
  }
  /**
   * 在 Frame 区域内进行局部重绘
   */
  async editRegionInFrame(e, s, t, c = {}) {
    var r, w;
    if (!this.isConfigured())
      throw new Error("Gemini API 未配置，请检查环境变量");
    console.log("[Gemini] 局部重绘", { frameConfig: e, region: s, prompt: t, options: c });
    const h = c.inputImageDataUrls && c.inputImageDataUrls.length > 0 ? c.inputImageDataUrls : c.inputImageDataUrl ? [c.inputImageDataUrl] : [];
    if (h.length === 0)
      throw new Error("图片编辑需要提供参考图片");
    let d = "1024x1024";
    const m = e.width / e.height;
    m > 1.5 ? d = "1792x1024" : m < 0.67 && (d = "1024x1792"), console.log(
      "[Gemini] 使用尺寸:",
      d,
      "原始尺寸:",
      `${e.width}x${e.height}`
    );
    const a = await fetch(`${this.baseURL}/v1/images/edits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: P,
        prompt: t,
        image: h.length === 1 ? h[0] : h,
        n: Math.max(1, c.candidateCount || 1),
        size: d,
        response_format: "b64_json"
      })
    });
    if (!a.ok) {
      const n = await a.json().catch(() => ({}));
      console.error("[Gemini] API 错误响应:", n), console.error("[Gemini] HTTP 状态码:", a.status);
      let i = ((r = n.error) == null ? void 0 : r.message) || `API 请求失败: ${a.status}`;
      throw a.status === 429 ? i = "API 请求频率过高，请稍后再试" : a.status === 401 ? i = "API Key 无效或已过期，请检查配置" : a.status === 403 ? i = "API 访问被拒绝，可能是权限不足或配额用尽" : a.status === 400 && (i.includes("safety") ? i = "您的提示词被安全系统拦截，请尝试修改提示词" : i = "请求参数错误: " + i), new Error(i);
    }
    const u = await a.json();
    console.log("[Gemini] API 响应数据:", u);
    const [g, f] = d.split("x").map(Number), p = [];
    for (let n = 0; n < (((w = u.data) == null ? void 0 : w.length) || 0); n++) {
      const i = u.data[n];
      let l;
      if (i.b64_json)
        l = `data:image/png;base64,${i.b64_json}`;
      else if (i.url) {
        const o = await (await fetch(i.url)).blob();
        l = await new Promise((A) => {
          const b = new FileReader();
          b.onloadend = () => A(b.result), b.readAsDataURL(o);
        });
      }
      p.push({
        id: `edit-${Date.now()}-${n}`,
        type: "bitmap",
        dataUrl: l,
        width: g,
        height: f
      });
    }
    return p;
  }
  /**
   * 在 Frame 周边进行图像扩展（Outpainting）
   */
  async extendImageInFrame(e, s, t = {}) {
    if (!this.isConfigured())
      throw new Error("Gemini API 未配置，请检查环境变量");
    return console.log("[Gemini] 图像扩展", { frameConfig: e, prompt: s, options: t }), this.generateBitmapInFrame(e, s, {
      ...t,
      candidateCount: t.candidateCount || 1
    });
  }
  /**
   * 图片分割分析
   * 使用 AI 分析图片，识别其中的显著元素区域
   */
  async segmentImage(e, s) {
    var u, g, f, p, r, w;
    if (!this.isConfigured())
      throw new Error("Gemini API 未配置，请检查环境变量");
    console.log("[Gemini] 图片分割分析开始");
    const t = e.split(",")[1], c = ((u = e.match(/data:([^;]+);/)) == null ? void 0 : u[1]) || "image/png", h = `${this.baseURL}/v1beta/models/${P}:predict?key=${this.apiKey}`, m = await fetch(h, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                inline_data: {
                  data: t,
                  mime_type: c
                }
              },
              {
                text: s
              }
            ]
          }
        ],
        generation_config: {
          temperature: 0.4,
          top_p: 0.95,
          top_k: 40,
          max_tokens: 2048,
          response_mime_type: "application/json"
        }
      })
    });
    if (!m.ok) {
      const n = await m.text();
      throw console.error("[Gemini] API 错误:", n), new Error(`API 请求失败: ${m.status}`);
    }
    const a = await m.json();
    console.log("[Gemini] 分割响应:", a);
    try {
      const n = (w = (r = (p = (f = (g = a.candidates) == null ? void 0 : g[0]) == null ? void 0 : f.content) == null ? void 0 : p.parts) == null ? void 0 : r[0]) == null ? void 0 : w.text;
      if (!n)
        throw new Error("AI 未返回有效响应");
      const i = n.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim(), l = JSON.parse(i);
      return [{ regions: Array.isArray(l) ? l : Array.isArray(l == null ? void 0 : l.regions) ? l.regions : [] }];
    } catch (n) {
      throw console.error("[Gemini] 解析响应失败:", n), new Error("无法解析 AI 响应");
    }
  }
}
const T = new L();
export {
  T as geminiClient
};
