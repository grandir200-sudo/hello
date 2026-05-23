"""1日3回の自動投稿スケジューラー"""

import os
import logging
import schedule
import time

from dotenv import load_dotenv
from poster import run_once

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

DEFAULT_TIMES = ["07:00", "12:00", "20:00"]


def get_post_times() -> list[str]:
    raw = os.getenv("POST_TIMES", ",".join(DEFAULT_TIMES))
    return [t.strip() for t in raw.split(",") if t.strip()]


def job():
    logger.info("スケジュール投稿開始")
    try:
        run_once(dry_run=False)
    except Exception as e:
        logger.error(f"投稿失敗: {e}")


def main():
    times = get_post_times()
    for t in times:
        schedule.every().day.at(t).do(job)
        logger.info(f"スケジュール登録: {t}")

    logger.info("スケジューラー起動。Ctrl+C で停止します。")
    while True:
        schedule.run_pending()
        time.sleep(30)


if __name__ == "__main__":
    main()
