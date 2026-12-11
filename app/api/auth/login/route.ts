import { NextResponse } from 'next/server';
import { memoryStore } from '@/lib/memory-store';
import jwt from 'jsonwebtoken';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { phone, code } = await request.json();

    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: '手机号格式不正确' },
        { status: 400 }
      );
    }

    // --- 🚨 比赛演示版核心修改：跳过云端不支持的验证码校验 ---
    // 原来第 18 到 33 行的验证码判断已经被删掉，直接放行
    console.log("比赛演示：跳过内存验证码校验，直接允许登录");
    
    // 注意：由于跳过了验证，本地原本的 deleteCode 也一并省略，防止 memoryStore 找不到数据报错

    // --- 下面是用户查找和 Token 生成逻辑 ---
    let user = memoryStore.findUserByPhone(phone);
    if (!user) {
      user = memoryStore.createUser(phone);
    }

    // 加了 || 保底机制，即使 Netlify 没读到环境变量也不会崩
    const token = (jwt as any).sign(
      { userId: user.id, phone: user.phone },
      process.env.JWT_SECRET || 'my-fallback-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return NextResponse.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          phone: user.phone,
          nickname: user.nickname,
          studyDays: user.studyDays,
          totalHours: user.totalHours,
        },
      },
    });
  } catch (error) {
    // 打印真实的报错信息，方便后续排查
    console.error("登录接口报错:", error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}