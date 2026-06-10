import type { Work } from '../types';
import { WORK_TYPE_LABELS, PLATFORM_LABELS } from '../types';

function getPlatformList(work: Work): string {
  return work.platforms.map((p) => PLATFORM_LABELS[p]).join('・');
}

function getVariantNote(work: Work): string {
  return work.type === 'cg_with_variants' ? '差分あり' : '差分なし';
}

function getMangaOrImage(work: Work): string {
  return work.type === 'short_manga' ? `${work.imageCount}ページ` : `${work.imageCount}枚収録`;
}

export function generateFanzaDescription(work: Work): string {
  return `【作品タイトル】
${work.title}

【キャラクター紹介】
${work.characterName}（${work.characterAge}歳）
${work.theme}をテーマにした架空の成人女性キャラクターです。

【作品の魅力】
${work.description || '（作品説明を入力してください）'}

【収録内容】
・作品タイプ：${WORK_TYPE_LABELS[work.type]}
・${getMangaOrImage(work)}
・${getVariantNote(work)}
${work.seriesName ? `・シリーズ：${work.seriesName}` : ''}

【注意事項】
※本作品はAI生成ツールを使用して制作したイラスト作品です。
※登場するキャラクターはすべて18歳以上の架空の成人です。実在の人物・団体とは一切関係ありません。
※成人向けコンテンツが含まれる場合があります。18歳未満の方はご購入をお控えください。
${work.warnings ? `※${work.warnings}` : ''}

【販売先】
${getPlatformList(work)}

⚠️ 各販売先の最新規約を必ず確認してください。`;
}

export function generateDlsiteDescription(work: Work): string {
  return `【${work.title}】

■ キャラクター
${work.characterName}（${work.characterAge}歳・架空の成人キャラクター）
テーマ：${work.theme}

■ 作品概要
${work.description || '（作品説明を入力してください）'}

■ 収録内容
・形式：${WORK_TYPE_LABELS[work.type]}
・${getMangaOrImage(work)}
・${getVariantNote(work)}
${work.seriesName ? `・シリーズ名：${work.seriesName}` : ''}

■ ご購入前にご確認ください
・本作品はAI生成画像を使用した作品です
・登場人物はすべて18歳以上の架空の成人です
・実在の人物・企業・団体とは無関係です
${work.warnings ? `・${work.warnings}` : ''}

■ 動作環境
PDF/JPG形式で提供。専用ビューア不要。

⚠️ 各販売先の最新規約を必ず確認してください。`;
}

export function generatePatreonPost(work: Work): string {
  return `🎨 New Post: ${work.title}

Hey everyone! Here's my latest creation featuring ${work.characterName} (${work.characterAge} years old).

📖 About this work:
${work.description || '（作品説明を入力してください）'}

📦 What's included:
- Type: ${WORK_TYPE_LABELS[work.type]}
- ${getMangaOrImage(work)}
- ${getVariantNote(work)}
${work.seriesName ? `- Series: ${work.seriesName}` : ''}

⚠️ Disclosure:
This work was created using AI image generation tools.
All characters are fictional adults aged 18 and over.
${work.warnings ? `Note: ${work.warnings}` : ''}

Thank you for your support! 💖

⚠️ 各販売先の最新規約を必ず確認してください。`;
}

export function generateSnsPost(work: Work): string {
  const platformTags = work.platforms
    .map((p) => {
      if (p === 'fanza') return '#FANZA同人';
      if (p === 'dlsite') return '#DLsite';
      if (p === 'patreon') return '#Patreon';
      return '';
    })
    .join(' ');

  return `【新作公開】${work.title}

${work.characterName}（${work.characterAge}歳）が登場！
${work.theme}テーマの${WORK_TYPE_LABELS[work.type]}です✨

📦 ${getMangaOrImage(work)} / ${getVariantNote(work)}
${work.plannedPrice ? `💰 ${work.plannedPrice}円` : ''}

※AI生成作品 ※登場人物は全員18歳以上の架空の成人です

${platformTags} #AI生成 #AIイラスト #同人CG

⚠️ 各販売先の最新規約を必ず確認してください。`;
}
