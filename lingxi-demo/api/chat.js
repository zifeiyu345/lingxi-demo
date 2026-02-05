export const config = {
  runtime: 'edge', // 使用 Edge Runtime 速度更快
};

export default async function handler(req) {
  // 1. 获取请求数据
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }
  
  try {
    const body = await req.json();
    const { prompt } = body;

    // 2. 从环境变量获取 Key 
    const apiKey = process.env.TENCENT_API_KEY; 

    if (!apiKey) {
      return new Response(JSON.stringify({ error: '服务端未配置 API Key' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 3. 向腾讯混元发起请求
    const response = await fetch("https://api.hunyuan.cloud.tencent.com/v1/chat/completions", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "hunyuan-standard",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7
      })
    });

    const data = await response.json();

    // 4. 将腾讯的结果转发回前端
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        // 允许你的 Vercel 域名访问
        'Access-Control-Allow-Origin': '*' 
      }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}