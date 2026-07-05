// Vercel Edge Function - 抖音 API 代理
// 部署: vercel deploy 或直接上传到 Vercel

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36';

export default async function handler(req) {
  const url = new URL(req.url);
  const awemeId = url.searchParams.get('id');
  
  if (!awemeId) {
    return new Response(JSON.stringify({ error: '需要 id 参数' }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // 转发到抖音 API
  const apiUrl = `https://www.douyin.com/aweme/v1/web/aweme/detail/?aweme_id=${awemeId}&aid=6383&device_platform=web`;
  
  try {
    const resp = await fetch(apiUrl, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'application/json',
        'Referer': `https://www.douyin.com/video/${awemeId}`,
      }
    });
    
    const data = await resp.text();
    return new Response(data, {
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export const config = { runtime: 'edge' };
