// 自维护，替代已下线的 loon.103516.xyz
// 微博：发现页与热搜去广告

const BAD_LABEL = ['广告', '推广', 'promotion', 'c_type:51']

const isAd = (o) => {
  if (!o || typeof o !== 'object') return false
  const d = o.data || o
  if (d && d.promotion != null) return true
  const f = d.ad || d.isAd || d.is_ad || d.adType
  if (f === true || f === 1 || f === '1' || f === 'ad' || f === 'true') return true
  const label = String(d.mblogtypename || d.card_type_name || d.type_name || d.category || '')
  if (BAD_LABEL.some((w) => label.indexOf(w) >= 0)) return true
  return o.promotion != null
}

const walk = (node, depth, removed) => {
  if (!node || typeof node !== 'object' || depth > 12) return
  if (Array.isArray(node)) {
    for (let i = node.length - 1; i >= 0; i--) {
      const it = node[i]
      if (it && typeof it === 'object') {
        if (isAd(it)) {
          node.splice(i, 1)
          removed.push('item')
        } else {
          walk(it, depth + 1, removed)
        }
      }
    }
    return
  }
  for (const k of Object.keys(node)) {
    const v = node[k]
    if (v && typeof v === 'object') walk(v, depth + 1, removed)
  }
  for (const k of ['insert_data', 'banner', 'banners', 'ad_banner']) {
    if (node[k] !== undefined) {
      node[k] = undefined
      removed.push(k)
    }
  }
  if (node.pageHeader !== undefined && typeof node.pageHeader === 'object') node.pageHeader = {}
}

const raw = $response.body
const removed = []

let obj = null
if (raw) {
  try {
    obj = JSON.parse(raw)
  } catch (e) {
    obj = null
  }
}

if (obj) walk(obj, 0, removed)

if (obj && removed.length > 0) {
  $done({ body: JSON.stringify(obj) })
} else {
  $done({})
}
