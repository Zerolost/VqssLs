// 自维护，替代已下线的 loon.103516.xyz
// 京东商品页：插入历史价区间，数据源不可用时静默跳过


const html = $response.body

const idMatch = typeof html === 'string' ? html.match(/item\.(?:m\.)?jd\.com\/(?:product\/)?(\d{6,})/) || html.match(/"skuId"\s*:\s*"?(\d{6,})/) : null

if (!idMatch) {
  $done({})
} else {
  const sku = idMatch[1]
  const api = 'https://api.m.manmanbuy.com/baoliao/center/getHistoryPrice?spuId=' + sku

  $httpClient.get({ url: api, timeout: 6 }, (err, resp) => {
    let line = ''
    if (!err && resp && resp.body) {
      try {
        const d = typeof resp.body === 'string' ? JSON.parse(resp.body) : resp.body
        const list = (d && (d.Data || d.data || d.list)) || []
        if (Array.isArray(list) && list.length) {
          const nums = list.map((x) => Number(x.price || x.minPrice || x.low || 0)).filter((x) => x > 0)
          if (nums.length) {
            line = '历史成交价 ' + Math.min.apply(null, nums).toFixed(2) + ' ~ ' + Math.max.apply(null, nums).toFixed(2) + ' 元'
          }
        }
      } catch (e) {
        line = ''
      }
    }
    if (!line) {
      $done({})
    } else {
      const bar = '<div style="position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:rgba(200,30,30,.92);color:#fff;font:13px/2 sans-serif;text-align:center;padding:2px 0">' + line + '</div>'
      const out = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, bar + '</body>') : html + bar
      $done({ body: out })
    }
  })
}
