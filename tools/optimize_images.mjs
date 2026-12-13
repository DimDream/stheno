#!/usr/bin/env node
/**
 * 丝西娜的酒馆 — 图片优化脚本
 * ============================
 * 从「assets/img - 原始」读取高分辨率原图，生成线上使用的轻量图片：
 *   背景.webp      1920×1080  WebP q78
 *   丝西娜.webp    1200×1600  WebP q80（透明底）
 *   favicon.png      48×48    PNG 调色板
 *
 * 原图（PNG）仍保留在 assets/img/，作为不支持 WebP 的老浏览器降级方案。
 * 每次更换原图后：先跑本脚本，再跑 python build.py。
 *
 * 依赖（仅本脚本需要，站点本身仍是零依赖静态文件）：
 *   cd tools && npm install
 *   node optimize_images.mjs
 */

import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const SRC = path.join(ROOT, 'assets', 'img - 原始');
const OUT = path.join(ROOT, 'assets', 'img');

const jobs = [
  { src: '背景.png', dst: '背景.webp', width: 1920, height: 1080, quality: 78 },
  { src: '丝西娜.png', dst: '丝西娜.webp', width: 1200, height: 1600, quality: 80 },
];

function kb(n) { return (n / 1024).toFixed(1) + ' KB'; }

async function main() {
  if (!fs.existsSync(SRC)) {
    console.error('找不到原图目录：' + SRC);
    process.exit(1);
  }
  for (const job of jobs) {
    const input = path.join(SRC, job.src);
    if (!fs.existsSync(input)) {
      console.error('缺少原图：' + input);
      process.exit(1);
    }
    const buf = await sharp(input)
      .resize({ width: job.width, height: job.height, fit: 'inside' })
      .webp({ quality: job.quality, effort: 6 })
      .toBuffer();
    const dest = path.join(OUT, job.dst);
    fs.writeFileSync(dest, buf);
    console.log(`${job.dst.padEnd(14)} ${job.width}x${job.height}  ${kb(buf.length)}`);
  }

  const faviconSrc = path.join(SRC, 'favicon.png');
  const favicon = await sharp(faviconSrc)
    .resize(48, 48, { fit: 'cover' })
    .png({ palette: true, compressionLevel: 9, effort: 10 })
    .toBuffer();
  fs.writeFileSync(path.join(OUT, 'favicon.png'), favicon);
  console.log(`${'favicon.png'.padEnd(14)} 48x48      ${kb(favicon.length)}`);
}

main().catch((err) => { console.error(err); process.exit(1); });
