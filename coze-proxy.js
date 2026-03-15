// api/coze-proxy.js
export default async function handler(req, res) {
    // 设置 CORS，让你的 GitHub Pages 能访问
    res.setHeader('Access-Control-Allow-Origin', '*');
    
    // 只接受 POST 请求
    if (req.method !== 'POST') {
        return res.status(405).json({ error: '只支持 POST 请求' });
    }

    try {
        // 从环境变量读取 Coze 配置（安全！）
        const BOT_ID = process.env.COZE_BOT_ID;
        const API_KEY = process.env.COZE_API_KEY;

        // 转发请求到 Coze
        const response = await fetch('https://api.coze.cn/open_api/v2/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                bot_id: BOT_ID,
                user: req.body.user || 'anonymous',
                query: req.body.query,
                stream: false
            })
        });

        const data = await response.json();
        
        // 提取 Coze 的回复内容
        const reply = data.messages?.find(msg => msg.type === 'answer')?.content || '暂无回复';
        
        // 返回给前端
        res.status(200).json({ reply });
        
    } catch (error) {
        console.error('代理错误:', error);
        res.status(500).json({ error: '服务器内部错误' });
    }
}
