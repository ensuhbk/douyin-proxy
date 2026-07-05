// 抖音视频解析 - 浏览器端代理
// 在抖音任意页面 F12 控制台运行

(async function(){
  // 1. 获取当前页面视频 ID
  let id = location.href.match(/video\/(\d+)/)?.[1] 
        || new URLSearchParams(location.search).get('modal_id')
        || prompt('输入视频ID');
  if(!id) return;

  // 2. 调 API 获取视频详情
  let r = await fetch(
    `https://www.douyin.com/aweme/v1/web/aweme/detail/?aweme_id=${id}&aid=6383&device_platform=web`,
    { credentials: 'include' }
  );
  let d = await r.json();
  let a = d.aweme_detail;
  
  // 3. 提取播放地址（无水印）
  let videoUrl = a.video?.play_addr?.url_list?.[0] 
              || a.video?.bit_rate?.find(b=>b.play_addr?.url_list)?.[0];
  
  let result = {
    id: id,
    title: a.desc,
    author: a.author.nickname,
    stats: a.statistics,
    duration: a.video.duration,
    videoUrl: videoUrl,
    coverUrl: a.video?.cover?.url_list?.[0],
  };

  // 4. 复制到剪贴板
  copy(JSON.stringify(result, null, 2));
  console.log('✅ 已复制视频信息到剪贴板！');
  console.table({
    标题: result.title,
    作者: result.author,
    点赞: result.stats.digg_count,
    评论: result.stats.comment_count,
    时长: Math.round(result.duration/1000)+'秒',
  });
  if(videoUrl) console.log('📹 无水印:', videoUrl.slice(0,80)+'...');
})();
