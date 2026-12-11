export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import OpenAI from 'openai';

// 指向通义千问 / 百炼的 OpenAI 兼容接口
const apiKey = process.env.DASHSCOPE_API_KEY || '';

const openai = new OpenAI({
  apiKey,
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
});

// 模型按顺序尝试：主模型额度/限流异常时自动降级
const MODELS = [process.env.QWEN_MODEL || 'qwen-plus', 'qwen-flash'];

const SYSTEM_PROMPT =
  '你是一位专业的 AI 助教，擅长解答数学、编程、物理等学科问题。请用中文回答，语言清晰易懂，必要时给出公式和步骤。';

const SUGGESTIONS = ['什么是导数？', '如何求极限？', '积分公式有哪些？'];

export async function POST(request: Request) {
  // 请求体只能读取一次，提前解析并复用
  let question = '';
  try {
    const body = await request.json();
    question = typeof body?.question === 'string' ? body.question : '';
  } catch {
    question = '';
  }

  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ success: false, message: '未认证' }, { status: 401 });
    }

    (jwt as any).verify(token, process.env.JWT_SECRET || 'my-fallback-secret-key');

    if (!question.trim()) {
      return NextResponse.json({ success: false, message: '请输入问题' }, { status: 400 });
    }

    // 未配置 Key：明确返回“演示回答”，不伪装成真实结果
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        data: {
          answer: `**演示回答**（未配置 DASHSCOPE_API_KEY）\n\n关于「${question}」，请在 \`.env\` 中填入阿里云百炼 API Key 后重试。`,
          model: 'mock',
          suggestions: SUGGESTIONS,
        },
      });
    }

    let lastError: unknown = null;

    for (const model of MODELS) {
      try {
        const completion = await openai.chat.completions.create({
          model,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: question },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        });

        const answer = completion.choices[0]?.message?.content?.trim();
        if (!answer) throw new Error('模型返回内容为空');

        return NextResponse.json({
          success: true,
          data: { answer, model, suggestions: SUGGESTIONS },
        });
      } catch (err: any) {
        lastError = err;
        console.error(`[ai/chat] 模型 ${model} 调用失败:`, err?.status ?? '', err?.message ?? err);
        // 限流 / 额度 / 模型不可用 → 尝试下一个模型
      }
    }

    const reason =
      (lastError as any)?.status === 429
        ? '调用额度或频率受限（429），请稍后再试或检查百炼的模型额度'
        : (lastError as any)?.message ?? '未知错误';

    return NextResponse.json({
      success: false,
      message: `AI 服务暂时不可用：${reason}`,
    });
  } catch (error: any) {
    console.error('AI 聊天错误:', error);
    return NextResponse.json(
      { success: false, message: error?.name === 'JsonWebTokenError' ? '登录状态已失效，请重新登录' : '服务器错误' },
      { status: 500 }
    );
  }
}
