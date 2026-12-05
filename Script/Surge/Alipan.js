// 自维护，替代已下线的 loon.103516.xyz
// 阿里云盘：首页与弹窗推广模块净化


const raw = $response.body
const m = raw ? raw.match(/\{[\s\S]*\}/) : null

if (!m) {
  $done({})
} else {
  let obj = null
  try {
    obj = JSON.parse(m[0])
  } catch (e) {
    obj = null
  }

  if (!obj) {
    $done({})
  } else {
    const DROP = [...'banner|banners|alert|alerts|ad|ads|adinfo|ad_info|adlist|ad_list|notice|notices|popup|popups|promotion|promotions|activity|activities|operation|operations|recom|recommend|recommends|recommendation|recommendations|insert|inserts|widget|widgets|market|marketing|horn|hornconfig|startup|startapp'.split('|')]
    const DROPPED = []

    const isAdObject = (it) => {
      if (!it || typeof it !== 'object') return false
      const f = it.ad || it.isAd || it.is_ad || it.isad
      return f === true || f === 1 || f === '1' || f === 'ad' || f === 'true'
    }

    const strip = (root, depth) => {
      if (!root || typeof root !== 'object' || depth > 12) return
      if (Array.isArray(root)) {
        for (let i = root.length - 1; i >= 0; i--) {
          const it = root[i]
          if (it && typeof it === 'object') {
            if (isAdObject(it)) {
              root.splice(i, 1)
              DROPPED.push('array-item')
            } else {
              strip(it, depth + 1)
            }
          }
        }
        return
      }
      for (const k of Object.keys(root)) {
        if (DROP.indexOf(k.toLowerCase()) >= 0) {
          delete root[k]
          DROPPED.push(k)
        } else {
          const v = root[k]
          if (v && typeof v === 'object') strip(v, depth + 1)
        }
      }
    }

    strip(obj, 0)

    if (DROPPED.length === 0) {
      $done({})
    } else {
      const patched = raw.replace(m[0], () => JSON.stringify(obj))
      $done({ body: patched })
    }
  }
}
