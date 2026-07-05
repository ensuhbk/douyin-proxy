// Vercel Serverless Function - 抖音 API 代理 (含 X-Bogus 签名)
// 部署路径: api/proxy.js

const crypto = require('crypto');
const { Buffer } = require('buffer');

// === X-Bogus 签名实现 (port from x-bogus.js) ===
const _0x377d66 = "Dkdpgh4ZKsQB80/Mfvw36XI1R25-WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=";

function md5(s) { return crypto.createHash('md5').update(s).digest('hex'); }

function _0x39ced2(l) {
    let n = [];
    let Array_map = {48:0,49:1,50:2,51:3,52:4,53:5,54:6,55:7,56:8,57:9,97:10,98:11,99:12,100:13,101:14,102:15};
    for (let u = 0; u < l.length; u += 2) {
        n.push((Array_map[l.charCodeAt(u)]||0) << 4 | (Array_map[l.charCodeAt(u+1)]||0));
    }
    return n;
}

function _0x1da120(l) {
    return _0x39ced2(md5(Buffer.from(_0x39ced2(md5(l)))));
}

function _0x2efd11(l) { return "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".indexOf(l); }

function _0x2d9dba(l) {
    var n, u, e, t, r, o = "";
    for (n = 0; n < l.length; n += 4) {
        if (l.charAt(n) === '=') break;
        u = _0x2efd11(l.charAt(n));
        e = n+1 < l.length ? _0x2efd11(l.charAt(n+1)) : 0;
        t = n+2 < l.length ? _0x2efd11(l.charAt(n+2)) : 0;
        r = n+3 < l.length ? _0x2efd11(l.charAt(n+3)) : 0;
        o += String.fromCharCode(u << 2 | e >>> 4);
        if (l.charAt(n+2) !== '=' && n+2 < l.length) o += String.fromCharCode((e & 15) << 4 | t >>> 2);
        if (l.charAt(n+3) !== '=' && n+3 < l.length) o += String.fromCharCode((t & 3) << 6 | r);
    }
    return decodeURIComponent(o.split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
}

function _0x33baa6(l, n, u) {
    for (var e = Array(u.length), t = 0, r = 0; r < u.length; r++) e[r] = 255 & u.charCodeAt(r);
    for (var o = [], r = 0; r < e.length; r++) o.push(e[r] ^ l[t++ % l.length]);
    return String.fromCharCode.apply(null, o);
}

function _0x330d11(l, n, u) { return String.fromCharCode.apply(null, l.map((v, i) => v ^ n[i % n.length])); }

function _0x478bb3(l, n, u) {
    var e = _0x377d66, t = e.length, r = "", o, d, a, c, i;
    o = l >> 2;
    d = (3 & l) << 4 | n >> 4;
    a = Math.min(u, 64);
    c = (15 & n) << 2 | (u || 0) >> 6;
    i = 63 & u;
    r += e.charAt(o) + e.charAt(d) + e.charAt(c) + e.charAt(i);
    return r;
}

function getXB(l) {
    let n = _0x39ced2(md5("d4+pTKoNjJFb5tMtAC3XB9XrDDxlig1kjbh32u+x5YcwWb/me2pvLTh6ZdBVN5skEeIaOYNixbnFK6wyJdl/Lcy9CDAcpXLLQc3QFKIDQ3KkQYie3n258eLS1YFUqFLDjn7dqCRp1jjoORamU2SV"));
    let u = _0x39ced2(md5(Buffer.from(_0x39ced2("d41d8cd98f00b204e9800998ecf8427e"))));
    let e = _0x1da120(l), t = Math.floor(Date.now() / 1000), r = 536919696, o = [], d = [], a = "";
    let c = [64, 0.00390625, 1, 8, e[14], e[15], u[14], u[15], n[14], n[15], t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, t & 255, r >> 24 & 255, r >> 16 & 255, r >> 8 & 255, r & 255];
    c.push(c.reduce((l, n) => l ^ n));
    for (let l = 0; l < c.length; l += 2) { o.push(c[l]); d.push(c[l+1]); }
    let i = _0x33baa6([2, 255], 0, String.fromCharCode(255) + _0x330d11(null, o.concat(d).slice(0, 19)));
    for (let l = 0; l < i.length; l += 3) {
        let ch1 = i.charCodeAt(l), ch2 = i.charCodeAt(l+1) || 0, ch3 = i.charCodeAt(l+2) || 0;
        a += _0x478bb3(ch1, ch2, ch3);
    }
    return a;
}

module.exports = async (req, res) => {
    const id = req.query.id;
    if (!id) return res.status(400).json({ error: 'id required' });
    
    const params = `aweme_id=${id}&aid=6383&device_platform=web`;
    const xb = getXB(params);
    const url = `https://www.douyin.com/aweme/v1/web/aweme/detail/?${params}&X-Bogus=${encodeURIComponent(xb)}`;
    
    try {
        const r = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json',
                'Referer': `https://www.douyin.com/video/${id}`,
            }
        });
        const data = await r.json();
        const a = data.aweme_detail || {};
        res.json({
            success: true,
            title: a.desc || '',
            author: (a.author || {}).nickname || '',
            stats: a.statistics || {},
            duration: (a.video || {}).duration || 0,
            video_url: ((a.video || {}).play_addr || {}).url_list || [],
            cover_url: ((a.video || {}).cover || {}).url_list || [],
        });
    } catch(e) {
        res.status(500).json({ success: false, error: e.message });
    }
};
