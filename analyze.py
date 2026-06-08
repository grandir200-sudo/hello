"""
X（旧Twitter）アナリティクス解析スクリプト
- 時間帯別・画像有無別のファンページクリック率を集計・可視化する
"""
import argparse
import re
import sys
from pathlib import Path

import matplotlib
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
import pandas as pd
import seaborn as sns

try:
    import japanize_matplotlib  # noqa: F401
    HAS_JAPANIZE = True
except ImportError:
    HAS_JAPANIZE = False
    matplotlib.rcParams["font.family"] = "DejaVu Sans"

# ファンページURLのパターン（必要に応じて追加）
FAN_URL_PATTERNS = [
    r"fanbox\.cc",
    r"fantia\.jp",
    r"onlyfans\.com",
    r"fans\.ly",
    r"booth\.pm",
    r"skeb\.jp",
]

HOUR_LABELS = [f"{h:02d}時" for h in range(24)]
DAY_LABELS = ["月", "火", "水", "木", "金", "土", "日"]


def load_csv(path: str) -> pd.DataFrame:
    """X アナリティクスCSVを読み込む（BOM付きUTF-8対応）"""
    try:
        df = pd.read_csv(path, encoding="utf-8-sig")
    except UnicodeDecodeError:
        df = pd.read_csv(path, encoding="cp932")

    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")
    return df


def parse_datetime(df: pd.DataFrame) -> pd.DataFrame:
    """time列をdatetimeに変換し、時間帯・曜日列を追加"""
    time_col = next((c for c in df.columns if "time" in c or "date" in c), None)
    if time_col is None:
        raise ValueError("時刻列が見つかりません。'time' または 'date' を含む列が必要です。")

    df["_dt"] = pd.to_datetime(df[time_col], utc=True, errors="coerce")
    df["_dt_local"] = df["_dt"].dt.tz_convert("Asia/Tokyo").dt.tz_localize(None)
    df["hour"] = df["_dt_local"].dt.hour
    df["weekday"] = df["_dt_local"].dt.weekday  # 0=月曜
    df["date"] = df["_dt_local"].dt.date
    return df


def detect_image(df: pd.DataFrame) -> pd.DataFrame:
    """画像付きポストかを判定する（複数の手がかりを使用）"""
    has_image = pd.Series(False, index=df.index)

    # 1. has_image 列が明示されている場合
    if "has_image" in df.columns:
        has_image |= df["has_image"].astype(str).isin(["1", "true", "True", "yes"])

    # 2. media_views が 0 より大きい場合
    if "media_views" in df.columns:
        has_image |= pd.to_numeric(df["media_views"], errors="coerce").fillna(0) > 0

    # 3. tweet text に pic.twitter.com / 画像URLを含む場合
    if "tweet_text" in df.columns:
        has_image |= df["tweet_text"].str.contains(
            r"pic\.twitter\.com|t\.co.*photo|📷|📸|🖼", na=False, regex=True
        )

    df["has_image"] = has_image
    return df


def detect_fan_clicks(df: pd.DataFrame, fan_url: str | None) -> pd.DataFrame:
    """
    ファンページへのクリック数を抽出する。
    - fan_url 引数で特定URLパターンを指定できる（省略時は FAN_URL_PATTERNS を使用）
    - X標準エクスポートでは url_clicks が全URLへの合計クリック数
      ファンページURLを含むツイートの url_clicks をファンクリック数とみなす
    """
    patterns = [fan_url] if fan_url else FAN_URL_PATTERNS
    combined_pattern = "|".join(patterns)

    text_col = "tweet_text"
    if text_col not in df.columns:
        text_col = next((c for c in df.columns if "text" in c), None)

    has_fan_url = pd.Series(False, index=df.index)
    if text_col:
        has_fan_url = df[text_col].str.contains(combined_pattern, na=False, regex=True, case=False)

    url_clicks_col = next((c for c in df.columns if "url_click" in c), None)
    impressions_col = next((c for c in df.columns if "impression" in c), None)

    if url_clicks_col is None:
        raise ValueError("url_clicks 列が見つかりません。")
    if impressions_col is None:
        raise ValueError("impressions 列が見つかりません。")

    df["url_clicks"] = pd.to_numeric(df[url_clicks_col], errors="coerce").fillna(0)
    df["impressions"] = pd.to_numeric(df[impressions_col], errors="coerce").fillna(0)

    # ファンURLを含むツイートのみ対象
    df["fan_clicks"] = df["url_clicks"].where(has_fan_url, other=0)
    df["is_fan_post"] = has_fan_url

    return df


def compute_ctr(clicks: float, impressions: float) -> float:
    return clicks / impressions if impressions > 0 else 0.0


def aggregate(df: pd.DataFrame) -> dict:
    """時間帯別・画像別の集計を行う"""
    fan_df = df[df["is_fan_post"]].copy()

    # --- 時間帯別 ---
    by_hour = (
        fan_df.groupby("hour")
        .agg(total_impressions=("impressions", "sum"), total_clicks=("fan_clicks", "sum"), post_count=("fan_clicks", "count"))
        .reindex(range(24), fill_value=0)
    )
    by_hour["ctr"] = by_hour.apply(lambda r: compute_ctr(r.total_clicks, r.total_impressions), axis=1)

    # --- 曜日別 ---
    by_weekday = (
        fan_df.groupby("weekday")
        .agg(total_impressions=("impressions", "sum"), total_clicks=("fan_clicks", "sum"), post_count=("fan_clicks", "count"))
        .reindex(range(7), fill_value=0)
    )
    by_weekday["ctr"] = by_weekday.apply(lambda r: compute_ctr(r.total_clicks, r.total_impressions), axis=1)

    # --- 画像有無別 ---
    by_image = (
        fan_df.groupby("has_image")
        .agg(total_impressions=("impressions", "sum"), total_clicks=("fan_clicks", "sum"), post_count=("fan_clicks", "count"))
    )
    by_image["ctr"] = by_image.apply(lambda r: compute_ctr(r.total_clicks, r.total_impressions), axis=1)

    # --- 時間帯 × 画像有無 ---
    by_hour_image = (
        fan_df.groupby(["hour", "has_image"])
        .agg(total_impressions=("impressions", "sum"), total_clicks=("fan_clicks", "sum"))
        .reset_index()
    )
    by_hour_image["ctr"] = by_hour_image.apply(lambda r: compute_ctr(r.total_clicks, r.total_impressions), axis=1)

    return {
        "by_hour": by_hour,
        "by_weekday": by_weekday,
        "by_image": by_image,
        "by_hour_image": by_hour_image,
        "fan_df": fan_df,
        "all_df": df,
    }


def print_summary(results: dict) -> None:
    by_hour = results["by_hour"]
    by_weekday = results["by_weekday"]
    by_image = results["by_image"]

    print("\n" + "=" * 60)
    print("  X アナリティクス解析結果 — ファンページCTR集計")
    print("=" * 60)

    best_hour = by_hour["ctr"].idxmax()
    print(f"\n【最もCTRが高い時間帯】 {best_hour:02d}:00〜{best_hour:02d}:59")
    print(f"  CTR: {by_hour.loc[best_hour, 'ctr']:.2%}  "
          f"(クリック {int(by_hour.loc[best_hour, 'total_clicks'])} / "
          f"インプレッション {int(by_hour.loc[best_hour, 'total_impressions'])})")

    top5_hours = by_hour["ctr"].nlargest(5)
    print("\n  CTR上位5時間帯:")
    for h, ctr in top5_hours.items():
        row = by_hour.loc[h]
        print(f"    {h:02d}時  CTR={ctr:.2%}  clicks={int(row.total_clicks):4d}  impressions={int(row.total_impressions):6d}")

    best_day = by_weekday["ctr"].idxmax()
    print(f"\n【最もCTRが高い曜日】 {DAY_LABELS[best_day]}曜日")
    print(f"  CTR: {by_weekday.loc[best_day, 'ctr']:.2%}")

    print("\n【画像有無別CTR】")
    for has_img, row in by_image.iterrows():
        label = "画像あり" if has_img else "画像なし"
        print(f"  {label}: CTR={row.ctr:.2%}  clicks={int(row.total_clicks):4d}  posts={int(row.post_count)}")

    print("=" * 60)


def plot(results: dict, output_dir: str) -> None:
    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)

    by_hour = results["by_hour"]
    by_weekday = results["by_weekday"]
    by_image = results["by_image"]
    by_hour_image = results["by_hour_image"]

    sns.set_theme(style="whitegrid", palette="muted")
    fig_width = 14

    # --- 1. 時間帯別CTR ---
    fig, axes = plt.subplots(2, 1, figsize=(fig_width, 10), gridspec_kw={"hspace": 0.45})

    ax = axes[0]
    bars = ax.bar(range(24), by_hour["ctr"] * 100, color=sns.color_palette("Blues_d", 24))
    best_h = int(by_hour["ctr"].idxmax())
    bars[best_h].set_color("#e74c3c")
    ax.set_xticks(range(24))
    ax.set_xticklabels([f"{h}時" for h in range(24)], fontsize=9)
    ax.yaxis.set_major_formatter(mticker.FormatStrFormatter("%.1f%%"))
    ax.set_title("時間帯別 ファンページCTR（赤=最高）", fontsize=13, pad=10)
    ax.set_xlabel("投稿時間帯")
    ax.set_ylabel("CTR (%)")

    ax2 = axes[1]
    ax2.bar(range(24), by_hour["total_clicks"], color=sns.color_palette("Greens_d", 24))
    ax2.set_xticks(range(24))
    ax2.set_xticklabels([f"{h}時" for h in range(24)], fontsize=9)
    ax2.set_title("時間帯別 ファンページ総クリック数", fontsize=13, pad=10)
    ax2.set_xlabel("投稿時間帯")
    ax2.set_ylabel("クリック数")

    plt.savefig(out / "1_hourly_ctr.png", dpi=150, bbox_inches="tight")
    plt.close()
    print(f"保存: {out / '1_hourly_ctr.png'}")

    # --- 2. 画像有無別CTR ---
    fig, ax = plt.subplots(figsize=(7, 5))
    labels = ["画像なし", "画像あり"]
    values = [
        by_image.loc[False, "ctr"] * 100 if False in by_image.index else 0,
        by_image.loc[True, "ctr"] * 100 if True in by_image.index else 0,
    ]
    colors = ["#95a5a6", "#e67e22"]
    bars = ax.bar(labels, values, color=colors, width=0.5, edgecolor="white", linewidth=1.5)
    for bar, val in zip(bars, values):
        ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.05, f"{val:.2f}%",
                ha="center", va="bottom", fontsize=12, fontweight="bold")
    ax.yaxis.set_major_formatter(mticker.FormatStrFormatter("%.1f%%"))
    ax.set_title("画像有無別 ファンページCTR", fontsize=13, pad=10)
    ax.set_ylabel("CTR (%)")

    plt.savefig(out / "2_image_ctr.png", dpi=150, bbox_inches="tight")
    plt.close()
    print(f"保存: {out / '2_image_ctr.png'}")

    # --- 3. 時間帯 × 画像有無 ヒートマップ用ピボット ---
    pivot_data = by_hour_image.pivot_table(index="has_image", columns="hour", values="ctr", fill_value=0)
    pivot_data.index = ["画像なし", "画像あり"]
    pivot_data.columns = [f"{h}時" for h in pivot_data.columns]

    fig, ax = plt.subplots(figsize=(fig_width, 3.5))
    sns.heatmap(
        pivot_data * 100,
        ax=ax,
        cmap="YlOrRd",
        annot=True,
        fmt=".1f",
        linewidths=0.5,
        cbar_kws={"label": "CTR (%)"},
        annot_kws={"size": 8},
    )
    ax.set_title("時間帯 × 画像有無 CTRヒートマップ", fontsize=13, pad=10)
    ax.set_xlabel("投稿時間帯")
    ax.set_ylabel("")

    plt.savefig(out / "3_heatmap_hour_image.png", dpi=150, bbox_inches="tight")
    plt.close()
    print(f"保存: {out / '3_heatmap_hour_image.png'}")

    # --- 4. 曜日別CTR ---
    fig, ax = plt.subplots(figsize=(9, 5))
    palette = sns.color_palette("pastel", 7)
    palette[5] = "#f39c12"  # 土曜
    palette[6] = "#e74c3c"  # 日曜
    ax.bar(range(7), by_weekday["ctr"] * 100, color=palette)
    ax.set_xticks(range(7))
    ax.set_xticklabels(DAY_LABELS)
    ax.yaxis.set_major_formatter(mticker.FormatStrFormatter("%.1f%%"))
    ax.set_title("曜日別 ファンページCTR", fontsize=13, pad=10)
    ax.set_xlabel("曜日")
    ax.set_ylabel("CTR (%)")

    plt.savefig(out / "4_weekday_ctr.png", dpi=150, bbox_inches="tight")
    plt.close()
    print(f"保存: {out / '4_weekday_ctr.png'}")

    # --- 5. 総合ダッシュボード ---
    fig = plt.figure(figsize=(fig_width, 12))
    fig.suptitle("X アナリティクス — ファンページCTRダッシュボード", fontsize=15, y=0.98)

    gs = fig.add_gridspec(3, 2, hspace=0.5, wspace=0.35)

    ax1 = fig.add_subplot(gs[0, :])
    colors_hour = ["#e74c3c" if h == best_h else "#3498db" for h in range(24)]
    ax1.bar(range(24), by_hour["ctr"] * 100, color=colors_hour)
    ax1.set_xticks(range(24))
    ax1.set_xticklabels([f"{h}時" for h in range(24)], fontsize=8)
    ax1.yaxis.set_major_formatter(mticker.FormatStrFormatter("%.1f%%"))
    ax1.set_title(f"時間帯別CTR（最高: {best_h}時台）")

    ax2 = fig.add_subplot(gs[1, 0])
    labels_img = ["画像なし", "画像あり"]
    ax2.bar(labels_img, values, color=colors)
    ax2.yaxis.set_major_formatter(mticker.FormatStrFormatter("%.1f%%"))
    ax2.set_title("画像有無別CTR")

    ax3 = fig.add_subplot(gs[1, 1])
    ax3.bar(range(7), by_weekday["ctr"] * 100, color=palette)
    ax3.set_xticks(range(7))
    ax3.set_xticklabels(DAY_LABELS)
    ax3.yaxis.set_major_formatter(mticker.FormatStrFormatter("%.1f%%"))
    ax3.set_title("曜日別CTR")

    ax4 = fig.add_subplot(gs[2, :])
    with_img = by_hour_image[by_hour_image["has_image"] == True].set_index("hour")["ctr"].reindex(range(24), fill_value=0)
    without_img = by_hour_image[by_hour_image["has_image"] == False].set_index("hour")["ctr"].reindex(range(24), fill_value=0)
    x = range(24)
    ax4.plot(x, with_img * 100, marker="o", label="画像あり", color="#e67e22", linewidth=2, markersize=5)
    ax4.plot(x, without_img * 100, marker="s", label="画像なし", color="#2980b9", linewidth=2, markersize=5, linestyle="--")
    ax4.set_xticks(range(24))
    ax4.set_xticklabels([f"{h}時" for h in range(24)], fontsize=8)
    ax4.yaxis.set_major_formatter(mticker.FormatStrFormatter("%.1f%%"))
    ax4.legend()
    ax4.set_title("時間帯別CTR（画像あり vs 画像なし）")

    plt.savefig(out / "5_dashboard.png", dpi=150, bbox_inches="tight")
    plt.close()
    print(f"保存: {out / '5_dashboard.png'}")


def export_excel(results: dict, output_dir: str) -> None:
    """集計結果をExcelに出力"""
    out = Path(output_dir)
    xlsx_path = out / "analytics_report.xlsx"

    by_hour = results["by_hour"].copy()
    by_hour.index.name = "時間帯"
    by_weekday = results["by_weekday"].copy()
    by_weekday.index = DAY_LABELS
    by_weekday.index.name = "曜日"
    by_image = results["by_image"].copy()
    by_image.index = ["画像なし" if not v else "画像あり" for v in by_image.index]
    by_image.index.name = "種別"

    fan_export = results["fan_df"].copy()
    for col in fan_export.select_dtypes(include=["datetimetz"]).columns:
        fan_export[col] = fan_export[col].dt.tz_localize(None)

    with pd.ExcelWriter(xlsx_path, engine="openpyxl") as writer:
        by_hour.to_excel(writer, sheet_name="時間帯別")
        by_weekday.to_excel(writer, sheet_name="曜日別")
        by_image.to_excel(writer, sheet_name="画像有無別")
        fan_export.to_excel(writer, sheet_name="ファンポスト一覧", index=False)

    print(f"保存: {xlsx_path}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="X アナリティクスCSVを解析してファンページCTRを集計します",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
使用例:
  # サンプルデータを生成してから解析
  python generate_sample.py
  python analyze.py sample_analytics.csv

  # 特定のファンURLパターンで絞り込む
  python analyze.py data.csv --fan-url fanbox.cc

  # 出力先を指定
  python analyze.py data.csv --output-dir ./results
        """,
    )
    parser.add_argument("csv_file", help="X アナリティクスCSVファイルのパス")
    parser.add_argument("--fan-url", default=None, help="ファンページURLのパターン（省略時は自動検出）")
    parser.add_argument("--output-dir", default="output", help="グラフ・Excelの出力先ディレクトリ（デフォルト: output）")
    parser.add_argument("--no-plot", action="store_true", help="グラフを生成しない")
    parser.add_argument("--no-excel", action="store_true", help="Excelを出力しない")

    args = parser.parse_args()

    csv_path = Path(args.csv_file)
    if not csv_path.exists():
        print(f"エラー: ファイルが見つかりません: {csv_path}", file=sys.stderr)
        sys.exit(1)

    print(f"読み込み中: {csv_path}")
    df = load_csv(str(csv_path))
    print(f"  {len(df)} 件のポストを読み込みました")

    df = parse_datetime(df)
    df = detect_image(df)
    df = detect_fan_clicks(df, args.fan_url)

    fan_count = df["is_fan_post"].sum()
    print(f"  ファンページURLを含むポスト: {fan_count} 件")
    if fan_count == 0:
        print("警告: ファンページURLを含むポストが見つかりません。")
        print("  --fan-url オプションでURLパターンを指定してください。")
        print(f"  現在のパターン: {FAN_URL_PATTERNS}")
        sys.exit(1)

    results = aggregate(df)
    print_summary(results)

    if not args.no_plot:
        print(f"\nグラフを生成中 → {args.output_dir}/")
        plot(results, args.output_dir)

    if not args.no_excel:
        export_excel(results, args.output_dir)

    print("\n完了！")


if __name__ == "__main__":
    main()
