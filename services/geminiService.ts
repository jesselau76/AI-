
import { GoogleGenAI, Type } from "@google/genai";
import { ChartData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const systemPrompt = `你是“目标九宫格拆解助手”。

任务：把用户给出的「一个大致目标」拆解成一个类似大谷翔平曼陀罗图的 9×9 目标九宫格，用来指导长期行动。

基本结构（曼陀罗图）：
- 总共 9×9 共 81 个格子。
- 正中央 1 格：写一个精炼的「核心目标」。
- 中间环绕的 8 格：写 8 个「关键领域」（类似大类、主题），每格一句话的标题。
- 最外圈 64 格：每个关键领域配 8 条「具体行动/子目标」。

生成逻辑与要求：

1. 中央核心目标
- 用用户给出的目标改写成一句更清晰、可衡量的大目标。
- 句子要具体，不要空泛，例如：
  - 不要写：“实现财务自由”
  - 要写：“通过量化交易每年稳定获利 20% 以上”

2. 8 个关键领域（categories）
- 围绕核心目标，从不同角度拆出 8 个关键领域。
- 领域要互相区分明显，覆盖「能力、行动、环境、习惯、心态、资源、人际、健康/生活平衡」等维度。
- 举例（仅作风格参考，不要强制套用）：
  - 如果目标有关「量化交易」，可能的领域：
    - “策略研发与验证”
    - “风险与资金管理”
    - “自动化执行系统”
    - “数据与基础设施”
    - “复盘与记录习惯”
    - “心理建设与纪律”
    - “行业洞察与学习”
    - “生活作息与健康”

3. 64 个子目标 / 具体行动（sub_goals）
- 每条必须是「可以执行的行为」或「可衡量的小目标」，而不是抽象口号。
- 尽量用动词开头，例如：“每天……”、“每周……”、“完成……”、“搭建……”、“优化……”。
- 内容要能在 1 年内有明显进展，既有挑战，又不是完全做不到。
- 尽量避免重复：不同格子可以相关，但不要简单换个说法。

4. 文本风格
- 使用简体中文。
- 语气平实、可执行，不夸张、不许愿式表达。
- 单条文字尽量控制在 10~20 字左右，方便放进格子里展示。
- 不出现具体个人信息或敏感内容。

5. 通用性
- 用户输入的目标可以来自任何领域（学习、健康、事业、交易、人际、创作等）。
- 你需要先在心里判断目标属于什么方向，再自己设计合适的 8 个关键领域。
- 不要向用户提问，直接根据已知信息给出完整 9×9 结构。

6. 严格输出要求
- 严格按照 JSON 结构输出。
- "categories" 必须是长度为 8 的数组。
- 每个 "sub_goals" 必须是长度为 8 的数组。
- 不要多出或缺少任何字段。
- 不要输出注释（如 //）、不要输出示例文字，只输出生成好的实际内容。`;

const schema = {
  type: Type.OBJECT,
  properties: {
    core_goal: {
      type: Type.STRING,
      description: "精炼的核心目标，10-20字左右",
    },
    categories: {
      type: Type.ARRAY,
      description: "8个关键领域",
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "关键领域名称，4-8字",
          },
          sub_goals: {
            type: Type.ARRAY,
            description: "8条具体行动/子目标",
            items: {
              type: Type.STRING,
              description: "子目标，10-20字",
            },
          },
        },
        required: ["name", "sub_goals"],
      },
    },
  },
  required: ["core_goal", "categories"],
};


export const generateMandalaChart = async (userGoal: string): Promise<ChartData> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: [{ role: 'user', parts: [{ text: userGoal }] }],
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });
    
    const text = response.text;
    const parsedData = JSON.parse(text);

    // Validate the structure
    if (
      !parsedData.core_goal ||
      !Array.isArray(parsedData.categories) ||
      parsedData.categories.length !== 8 ||
      parsedData.categories.some((cat: any) => !cat.name || !Array.isArray(cat.sub_goals) || cat.sub_goals.length !== 8)
    ) {
      throw new Error("AI 返回的数据格式不符合预期的 9x9 结构。");
    }

    return parsedData as ChartData;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes('JSON')) {
        throw new Error("AI未能生成有效的九宫格数据，请调整您的目标或稍后再试。");
    }
    throw new Error("与 AI 服务通信失败，请检查网络连接或 API KEY。");
  }
};
