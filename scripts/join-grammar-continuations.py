#!/usr/bin/env python3
"""Join adjacent PDF line fragments in the grammar companion source JSON.

Run after import and before the final static translation publish. The worker
can keep translating the old source; rerun it once this source is repaired.
"""
import csv
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / ".local-preview/writing-library/descriptosaurus-grammar-source.json"
DICT = ROOT / ".local-preview/ecdict.csv"


def join_text(before, after, words):
    tail = re.search(r"([A-Za-z]+)$", before)
    head = re.match(r"([A-Za-z]+)", after)
    if tail and head:
        combined = (tail[1] + head[1]).lower()
        if combined in words and (len(tail[1]) <= 4 or tail[1].lower() not in words or head[1].lower() not in words):
            return before[:-len(tail[1])] + tail[1] + head[1] + after[len(head[1]):]
    return before + " " + after


def main():
    source = json.loads(SOURCE.read_text())
    words = set()
    if DICT.is_file():
        with DICT.open(newline="") as handle:
            words = {row["word"].lower() for row in csv.DictReader(handle)}
    joined_count = 0
    for page in source["pages"]:
        joined = []
        for unit in page["units"]:
            if joined and not unit.get("ocr") and not unit.get("reference"):
                previous = joined[-1]
                before = source["sentences"][previous["id"]]["en"]
                after = source["sentences"][unit["id"]]["en"]
                x0, y0, _, h0 = previous["boxes"][-1]
                x1, y1, _, _ = unit["boxes"][0]
                gap = y1 - y0
                continuation = (
                    not previous.get("ocr")
                    and not previous.get("reference")
                    and len(before) > 18
                    and re.search(r"[a-z,;]$", before)
                    and re.match(r"^[a-z]", after)
                    and not re.match(r"^[a-z]{1,4}\.", after)
                    and .65 * h0 < gap < 2.05 * h0
                    and abs(x1 - x0) < .04
                )
                if continuation:
                    source["sentences"][previous["id"]]["en"] = join_text(before, after, words)
                    previous["boxes"].extend(unit["boxes"])
                    del source["sentences"][unit["id"]]
                    joined_count += 1
                    continue
            joined.append(unit)
        page["units"] = joined
    temporary = SOURCE.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(source, ensure_ascii=False, separators=(",", ":")))
    temporary.replace(SOURCE)
    print(f"Joined {joined_count} line continuations; {len(source['sentences'])} clickable units remain.")


if __name__ == "__main__":
    main()
