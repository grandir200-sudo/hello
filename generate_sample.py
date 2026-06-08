"""
サンプルのXアナリティクスCSVを生成するスクリプト。
実際のデータがない場合のテスト用。
"""
import csv
import random
from datetime import datetime, timedelta

TWEET_TEXTS_WITH_IMAGE = [
    "新しいコンテンツをアップしました🌸 ファンページはこちら → https://fanbox.cc/mypage #グラビア",
    "今日の撮影！見てね💕 https://fanbox.cc/mypage #写真",
    "限定写真公開中📸 https://fanbox.cc/mypage",
    "新作グラビア投稿したよ✨ ファンページで見てね→ https://fanbox.cc/mypage #モデル",
    "撮り下ろしショット🌙 https://fanbox.cc/mypage #限定コンテンツ",
]

TWEET_TEXTS_NO_IMAGE = [
    "今日もよろしくお願いします！応援してね→ https://fanbox.cc/mypage",
    "ファンページ更新しました！ https://fanbox.cc/mypage",
    "最近のお仕事情報✨ チェックしてね https://fanbox.cc/mypage",
    "新しいブログ書きました→ https://fanbox.cc/mypage",
    "今月の限定コンテンツ公開中！ https://fanbox.cc/mypage",
]

HOURS_DISTRIBUTION = {
    0: 0.5, 1: 0.3, 2: 0.2, 3: 0.1, 4: 0.1, 5: 0.2,
    6: 0.5, 7: 1.0, 8: 1.5, 9: 2.0, 10: 2.5, 11: 3.0,
    12: 4.0, 13: 3.5, 14: 2.5, 15: 2.0, 16: 2.0, 17: 2.5,
    18: 3.5, 19: 4.5, 20: 5.0, 21: 5.5, 22: 4.0, 23: 2.0,
}

FAN_CTR_BY_HOUR = {
    0: 0.03, 1: 0.02, 2: 0.02, 3: 0.01, 4: 0.01, 5: 0.02,
    6: 0.03, 7: 0.04, 8: 0.05, 9: 0.06, 10: 0.07, 11: 0.08,
    12: 0.10, 13: 0.09, 14: 0.07, 15: 0.06, 16: 0.07, 17: 0.08,
    18: 0.09, 19: 0.12, 20: 0.15, 21: 0.18, 22: 0.14, 23: 0.08,
}


def generate_sample_csv(output_path: str = "sample_analytics.csv", num_tweets: int = 300) -> None:
    start_date = datetime(2024, 1, 1, tzinfo=None)
    fieldnames = [
        "Tweet id", "Tweet permalink", "Tweet text", "time", "impressions",
        "engagements", "engagement rate", "retweets", "replies", "likes",
        "user profile clicks", "url clicks", "hashtag clicks", "detail expands",
        "permalink clicks", "media views", "media engagements", "has_image",
    ]

    with open(output_path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for i in range(num_tweets):
            hour = random.choices(
                list(HOURS_DISTRIBUTION.keys()),
                weights=list(HOURS_DISTRIBUTION.values()),
            )[0]
            days_offset = random.randint(0, 180)
            tweet_time = start_date + timedelta(days=days_offset, hours=hour, minutes=random.randint(0, 59))

            has_image = random.random() < 0.6
            tweet_text = random.choice(TWEET_TEXTS_WITH_IMAGE if has_image else TWEET_TEXTS_NO_IMAGE)

            impressions = random.randint(500, 8000)
            base_ctr = FAN_CTR_BY_HOUR[hour]
            image_boost = 1.6 if has_image else 1.0
            url_clicks = max(0, int(impressions * base_ctr * image_boost * random.uniform(0.7, 1.3)))
            engagements = url_clicks + random.randint(5, int(impressions * 0.05))

            writer.writerow({
                "Tweet id": 1000000000000000000 + i,
                "Tweet permalink": f"https://twitter.com/myaccount/status/{1000000000000000000 + i}",
                "Tweet text": tweet_text,
                "time": tweet_time.strftime("%Y-%m-%d %H:%M %z"),
                "impressions": impressions,
                "engagements": engagements,
                "engagement rate": f"{engagements / impressions:.4f}",
                "retweets": random.randint(0, 20),
                "replies": random.randint(0, 15),
                "likes": random.randint(10, 200),
                "user profile clicks": random.randint(0, 30),
                "url clicks": url_clicks,
                "hashtag clicks": random.randint(0, 10),
                "detail expands": random.randint(5, 100),
                "permalink clicks": random.randint(0, 20),
                "media views": int(impressions * 0.4) if has_image else 0,
                "media engagements": int(url_clicks * 0.3) if has_image else 0,
                "has_image": "1" if has_image else "0",
            })

    print(f"サンプルデータを生成しました: {output_path} ({num_tweets}件)")


if __name__ == "__main__":
    generate_sample_csv()
