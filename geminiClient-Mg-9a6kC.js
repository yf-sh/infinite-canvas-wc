var R = Object.defineProperty;
var $ = (m, e, t) => e in m ? R(m, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : m[e] = t;
var A = (m, e, t) => $(m, typeof e != "symbol" ? e + "" : e, t);
const f = "https://api.mkeai.com", x = "sk-P0qZqhmHMXLI8rxLQUU9WZeINLADPiqDsEoiY1hLwJxUftRz", U = "gemini-3-pro-image-preview";
class D {
  constructor() {
    A(this, "baseURL");
    A(this, "apiKey");
    this.baseURL = f, this.apiKey = x;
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
  async generateBitmapInFrame(e, t, l = {}) {
    var r, n;
    if (!this.isConfigured())
      throw new Error("Gemini API 未配置，请检查环境变量");
    console.log("[Gemini] 生成位图", { frameConfig: e, prompt: t, options: l });
    try {
      let s = "1024x1024";
      const g = e.width / e.height;
      g > 1.5 ? s = "1792x1024" : g < 0.67 && (s = "1024x1792"), console.log("[Gemini] 使用尺寸:", s, "原始尺寸:", `${e.width}x${e.height}`);
      const i = await fetch(`${this.baseURL}/v1/images/generations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: U,
          prompt: t,
          n: 1,
          size: s,
          quality: "standard",
          response_format: "b64_json"
          // 使用 base64 格式避免 CORS 问题
        })
      });
      if (!i.ok) {
        const d = await i.json().catch(() => ({}));
        console.error("[Gemini] API 错误响应:", d), console.error("[Gemini] HTTP 状态码:", i.status);
        let a = ((r = d.error) == null ? void 0 : r.message) || `API 请求失败: ${i.status}`;
        throw i.status === 429 ? a = "API 请求频率过高，请稍后再试" : i.status === 401 ? a = "API Key 无效或已过期，请检查配置" : i.status === 403 ? a = "API 访问被拒绝，可能是权限不足或配额用尽" : i.status === 400 && (a.includes("safety") ? a = "您的提示词被安全系统拦截，请尝试修改提示词" : a = "请求参数错误: " + a), new Error(a);
      }
      const c = await i.json();
      console.log("[Gemini] API 响应数据:", c);
      const [p, b] = s.split("x").map(Number), w = [];
      for (let d = 0; d < (((n = c.data) == null ? void 0 : n.length) || 0); d++) {
        const a = c.data[d];
        let h;
        if (a.b64_json)
          h = `data:image/png;base64,${a.b64_json}`, console.log("[Gemini] 使用 base64 格式");
        else if (a.url) {
          console.log("[Gemini] API 返回 URL，尝试转换为 base64");
          try {
            const u = await (await fetch(a.url)).blob();
            h = await new Promise((P) => {
              const I = new FileReader();
              I.onloadend = () => P(I.result), I.readAsDataURL(u);
            }), console.log("[Gemini] URL 转换为 base64 成功");
          } catch (o) {
            throw console.error("[Gemini] URL 转换失败:", o), new Error("无法加载图片 URL，可能存在 CORS 限制");
          }
        }
        w.push({
          id: `gen-${Date.now()}-${d}`,
          type: "bitmap",
          dataUrl: h,
          width: p,
          height: b
        });
      }
      return console.log("[Gemini] 生成成功", w), w;
    } catch (s) {
      throw console.error("[Gemini] API 调用失败", s), console.warn("[Gemini] 错误原因:", s.message), console.warn("[Gemini] 建议: 检查 API Key 配置、网络连接或稍后重试"), s;
    }
  }
  /**
   * 在 Frame 中生成矢量图
   */
  async generateVectorInFrame(e, t, l = {}) {
    throw this.isConfigured() ? (console.log("[Gemini] 生成矢量图", { frameConfig: e, prompt: t, options: l }), new Error("矢量生成暂未接入真实接口")) : new Error("Gemini API 未配置，请检查环境变量");
  }
  /**
   * 在 Frame 区域内进行局部重绘
   */
  async editRegionInFrame(e, t, l, r = {}) {
    var d, a;
    if (!this.isConfigured())
      throw new Error("Gemini API 未配置，请检查环境变量");
    console.log("[Gemini] 局部重绘", { frameConfig: e, region: t, prompt: l, options: r });
    const n = r.inputImageDataUrls && r.inputImageDataUrls.length > 0 ? r.inputImageDataUrls : r.inputImageDataUrl ? [r.inputImageDataUrl] : [];
    if (n.length === 0)
      throw new Error("图片编辑需要提供参考图片");
    let s = "1024x1024";
    const g = e.width / e.height;
    g > 1.5 ? s = "1792x1024" : g < 0.67 && (s = "1024x1792"), console.log("[Gemini] 使用尺寸:", s, "原始尺寸:", `${e.width}x${e.height}`);
    const i = await fetch(`${this.baseURL}/v1/images/edits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: U,
        prompt: l,
        image: n.length === 1 ? n[0] : n,
        n: Math.max(1, r.candidateCount || 1),
        size: s,
        response_format: "b64_json"
      })
    });
    if (!i.ok) {
      const h = await i.json().catch(() => ({}));
      console.error("[Gemini] API 错误响应:", h), console.error("[Gemini] HTTP 状态码:", i.status);
      let o = ((d = h.error) == null ? void 0 : d.message) || `API 请求失败: ${i.status}`;
      throw i.status === 429 ? o = "API 请求频率过高，请稍后再试" : i.status === 401 ? o = "API Key 无效或已过期，请检查配置" : i.status === 403 ? o = "API 访问被拒绝，可能是权限不足或配额用尽" : i.status === 400 && (o.includes("safety") ? o = "您的提示词被安全系统拦截，请尝试修改提示词" : o = "请求参数错误: " + o), new Error(o);
    }
    const c = await i.json();
    console.log("[Gemini] API 响应数据:", c);
    const [p, b] = s.split("x").map(Number), w = [];
    for (let h = 0; h < (((a = c.data) == null ? void 0 : a.length) || 0); h++) {
      const o = c.data[h];
      let u;
      if (o.b64_json)
        u = `data:image/png;base64,${o.b64_json}`;
      else if (o.url) {
        const I = await (await fetch(o.url)).blob();
        u = await new Promise((y) => {
          const G = new FileReader();
          G.onloadend = () => y(G.result), G.readAsDataURL(I);
        });
      }
      w.push({
        id: `edit-${Date.now()}-${h}`,
        type: "bitmap",
        dataUrl: u,
        width: p,
        height: b
      });
    }
    return w;
  }
  /**
   * 在 Frame 周边进行图像扩展（Outpainting）
   */
  async extendImageInFrame(e, t, l = {}) {
    if (!this.isConfigured())
      throw new Error("Gemini API 未配置，请检查环境变量");
    return console.log("[Gemini] 图像扩展", { frameConfig: e, prompt: t, options: l }), this.generateBitmapInFrame(e, t, {
      ...l,
      candidateCount: l.candidateCount || 1
    });
  }
  /**
   * 模拟生成结果（用于开发测试）
   */
  async mockGenerate(e, t, l) {
    console.log("[Gemini] 使用模拟数据生成"), await new Promise((n) => setTimeout(n, 1e3));
    const r = [];
    for (let n = 0; n < l; n++) {
      const s = Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0"), g = `<svg xmlns="http://www.w3.org/2000/svg" width="${t.width}" height="${t.height}">
        <rect width="100%" height="100%" fill="#${s}"/>
        <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" fill="white" font-size="24" font-family="Arial">
          AI 生成 Mock ${n + 1}
        </text>
      </svg>`, c = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(g)}`;
      r.push({
        id: `mock-${e}-${Date.now()}-${n}`,
        type: e,
        dataUrl: e === "bitmap" ? c : void 0,
        vectorData: e === "vector" ? g : void 0,
        width: t.width,
        height: t.height
      }), console.log("[Gemini] 生成模拟数据:", {
        id: r[n].id,
        type: e,
        width: t.width,
        height: t.height,
        dataUrlLength: c.length
      });
    }
    return r;
  }
}
const E = new D();
export {
  E as geminiClient
};
