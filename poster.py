"""X (Twitter) 自動投稿スクリプト - Claude APIでコンテンツ生成"""

import os
import random
import logging
from datetime import datetime

import anthropic
import tweepy
from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("poster.log"),
        logging.StreamHandler(),
    ],
)
logger = logging.getLogger(__name__)

PROMPTS = [
    "AIで美女画像を生成してマネタイズする方法について、Xユーザーに刺さる短いツイートを日本語で1件書いてください。",
    "AI画像生成ツール（Midjourney, Stable Diffusionなど）で収益化する具体的なコツを日本語ツイートで1件書いてください。",
    "AI美女アカウントの運営・マネタイズのリアルな体験談風ツイートを日本語で1件書いてください。",
    "AI生成画像ビジネスの最新トレンドや稼ぎ方について興味を引く日本語ツイートを1件書いてください。",
    "AI美女コンテンツで月収を上げるためのSNS戦略を紹介する日本語ツイートを1件書いてください。",
]

SYSTEM_PROMPT = (
    "あなたはAI画像生成とSNSマネタイズに詳しいXインフルエンサーです。"
    "ツイートは140文字以内で簡潔に、共感・興味・行動を促す内容にしてください。"
    "ハッシュタグは2〜4個付けてください。絵文字を適度に使ってください。"
    "ツイート本文のみ出力し、前置きや説明は不要です。"
)


def generate_tweet() -> str:
    client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
    prompt = random.choice(PROMPTS)

    message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=300,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    )
    return message.content[0].text.strip()


def post_tweet(text: str) -> str:
    auth = tweepy.OAuth1UserHandler(
        consumer_key=os.environ["X_API_KEY"],
        consumer_secret=os.environ["X_API_SECRET"],
        access_token=os.environ["X_ACCESS_TOKEN"],
        access_token_secret=os.environ["X_ACCESS_TOKEN_SECRET"],
    )
    client = tweepy.Client(
        bearer_token=os.environ["X_BEARER_TOKEN"],
        consumer_key=os.environ["X_API_KEY"],
        consumer_secret=os.environ["X_API_SECRET"],
        access_token=os.environ["X_ACCESS_TOKEN"],
        access_token_secret=os.environ["X_ACCESS_TOKEN_SECRET"],
    )
    response = client.create_tweet(text=text)
    tweet_id = response.data["id"]
    return tweet_id


def run_once(dry_run: bool = False) -> None:
    logger.info("ツイート生成開始")
    try:
        tweet_text = generate_tweet()
        logger.info(f"生成されたツイート:\n{tweet_text}")

        if dry_run:
            logger.info("[DRY RUN] 実際には投稿しません")
            return

        tweet_id = post_tweet(tweet_text)
        logger.info(f"投稿成功: tweet_id={tweet_id}")
    except anthropic.APIError as e:
        logger.error(f"Claude API エラー: {e}")
        raise
    except tweepy.TweepyException as e:
        logger.error(f"X API エラー: {e}")
        raise


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="X自動投稿スクリプト")
    parser.add_argument(
        "--dry-run", action="store_true", help="ツイートを生成するが投稿しない"
    )
    args = parser.parse_args()

    run_once(dry_run=args.dry_run)
