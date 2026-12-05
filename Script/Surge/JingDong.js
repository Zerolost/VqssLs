// 自维护，替代已下线的 loon.103516.xyz
// 京东：商业化与推广字段清理


const DROP = [...'ad|ads|adid|ad_id|adinfo|ad_info|adlist|ad_list|advertising|adv|promo|promotion|promotions|promotioninfo|marketing|marketinginfo|sponsor|sponsored|sale|saleinfo|sale_info|banner|banners|jumpad|jump_ad|startimage|start_image|opening|popup|popups|float|floatlayer|corner|cornerinfo'.split('|')]

const isAdObject = (o) => {
  const f = o.ad || o.isAd || o.is_ad
  if (f === true || f === 1 || f === '1' || f === 'ad' || f === 'true') return true
  const t = String(o.adType || o.ad_type || '')
  return t === '1' || t === 'true' || t === 'ad'
}

const raw = $response.body
const removed = []

const walk = (node, depth) => {
  if (!node || typeof node !== 'object' || depth > 14) return
  if (Array.isArray(node)) {
    for (let i = node.length - 1; i >= 0; i--) {
      const it = node[i]
      if (it && typeof it === 'object') {
        if (isAdObject(it)) {
          node.splice(i, 1)
          removed.push('item')
        } else {
          walk(it, depth + 1)
        }
      }
    }
    return
  }
  for (const k of Object.keys(node)) {
    if (DROP.indexOf(k.toLowerCase()) >= 0) {
      node[k] = undefined
      removed.push(k)
    } else {
      const v = node[k]
      if (v && typeof v === 'object') walk(v, depth + 1)
    }
  }
}

let obj = null
if (raw) {
  try {
    obj = JSON.parse(raw)
  } catch (e) {
    obj = null
  }
}

if (obj) walk(obj, 0)

if (obj && removed.length > 0) {
  $done({ body: JSON.stringify(obj) })
} else {
  $done({})
}
