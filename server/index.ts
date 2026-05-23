import express, { Request, Response } from "express";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

interface SummaryRecord {
  recordId: string;
  title: string;
  originalContent: string;
  simplifiedContent: string;
  originalLength: number;
  simplifiedLength: number;
  compressRate: number;
  hasReport: boolean;
  createdAt: string;
  reportGeneratedAt: string | null;
}

const summaryStore: SummaryRecord[] = [];

function fuzzySearch(records: SummaryRecord[], keyword: string): SummaryRecord[] {
  const lowerKeyword = keyword.toLowerCase();
  return records.filter((record) => {
    return (
      record.title.toLowerCase().includes(lowerKeyword) ||
      record.originalContent.toLowerCase().includes(lowerKeyword) ||
      record.simplifiedContent.toLowerCase().includes(lowerKeyword)
    );
  });
}

function saveSummaryRecord(record: Omit<SummaryRecord, "createdAt" | "reportGeneratedAt"> & { createdAt?: string; reportGeneratedAt?: string }): void {
  const now = new Date().toISOString().replace("T", " ").substring(0, 19);
  const newRecord: SummaryRecord = {
    recordId: record.recordId,
    title: record.title,
    originalContent: record.originalContent,
    simplifiedContent: record.simplifiedContent,
    originalLength: record.originalLength,
    simplifiedLength: record.simplifiedLength,
    compressRate: record.compressRate,
    hasReport: record.hasReport,
    createdAt: record.createdAt || now,
    reportGeneratedAt: record.reportGeneratedAt || null,
  };
  summaryStore.unshift(newRecord);
}

interface SimplifyRequest {
  text: string;
  model: string;
  keepFormat: boolean;
}

function countChineseWords(text: string): number {
  const chineseChars = text.match(/[\u4e00-\u9fa5]/g)?.length || 0;
  const englishWords = text.replace(/[\u4e00-\u9fa5]/g, "").trim().split(/\s+/).filter(Boolean).length;
  return chineseChars + englishWords;
}

function simulateSimplify(text: string): string {
  if (!text.trim()) return "";

  const sentences = text.split(/[。！？\n]+/).filter(Boolean);
  const ratio = 0.6;
  const keepCount = Math.max(1, Math.ceil(sentences.length * ratio));
  const kept = sentences.slice(0, keepCount);

  const simplified = kept.map((s) => {
    const trimmed = s.trim();
    if (trimmed.length <= 10) return trimmed;
    return trimmed
      .replace(/非常|十分|极其|特别|相当|比较|稍微|略微/g, "")
      .replace(/的确|确实|事实上|实际上|总的来说|综上所述|换句话说/g, "")
      .replace(/在某种程度上|从某种意义上说|不可否认的是/g, "")
      .replace(/\s+/g, "")
      .trim();
  });

  const result = simplified.join("。");
  return result + (result && !result.endsWith("。") ? "。" : "");
}

function sendSSE(res: Response, data: object) {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

app.post("/text/simplify", async (req: Request, res: Response) => {
  const startTime = Date.now();
  const { text, model, keepFormat } = req.body as SimplifyRequest;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "文本内容不能为空" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.flushHeaders();

  try {
    const originalText = text;
    const simplifiedText = simulateSimplify(text);

    const sentences = simplifiedText.split(/[。！？\n]+/).filter(Boolean);

    for (let i = 0; i < sentences.length; i++) {
      const chunk = sentences[i].trim();
      if (chunk) {
        sendSSE(res, { chunk, done: false });
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }

    const originalWordCount = countChineseWords(originalText);
    const simplifiedWordCount = countChineseWords(simplifiedText);
    const recordId = `record_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const totalTime = (Date.now() - startTime) / 1000;

    sendSSE(res, {
      success: true,
      record_id: recordId,
      timing: { total: totalTime },
      done: true,
    });

    saveSummaryRecord({
      recordId,
      title: `摘要_${recordId.split("_")[1]}`,
      originalContent: originalText,
      simplifiedContent: simplifiedText,
      originalLength: originalWordCount,
      simplifiedLength: simplifiedWordCount,
      compressRate: Math.round((simplifiedWordCount / originalWordCount) * 100),
      hasReport: false,
    });

    res.end();
  } catch (error) {
    sendSSE(res, { error: "处理文本时发生错误" });
    res.end();
  }
});

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.get("/summary/search", (req: Request, res: Response) => {
  const { keyword } = req.query;

  if (!keyword || typeof keyword !== "string" || keyword.length < 2) {
    return res.status(400).json({
      code: 400,
      message: "关键词至少需要2个字符",
      data: null,
    });
  }

  const matchedRecords = fuzzySearch(summaryStore, keyword);

  matchedRecords.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const limitedRecords = matchedRecords.slice(0, 50);

  const records = limitedRecords.map((record) => ({
    recordId: record.recordId,
    title: record.title,
    originalLength: record.originalLength,
    simplifiedLength: record.simplifiedLength,
    compressRate: record.compressRate,
    hasReport: record.hasReport,
    createdAt: record.createdAt,
    reportGeneratedAt: record.reportGeneratedAt,
  }));

  res.json({
    code: 200,
    message: `找到${records.length}条记录`,
    data: {
      keyword,
      count: records.length,
      records,
    },
  });
});

app.get("/summary/:recordId", (req: Request, res: Response) => {
  const { recordId } = req.params;

  const record = summaryStore.find((r) => r.recordId === recordId);

  if (!record) {
    return res.status(404).json({
      code: 404,
      message: "记录不存在",
      data: null,
    });
  }

  res.json({
    code: 200,
    message: "success",
    data: record,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;