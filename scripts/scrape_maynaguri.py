#!/usr/bin/env python3
"""Scrape the Maynaguri College question-paper archive into clean CSV/JSON.

Usage:
    python3 scripts/scrape_maynaguri.py            # scrape + clean + review files
    python3 scripts/scrape_maynaguri.py --refresh  # ignore cached HTML, refetch
    python3 scripts/scrape_maynaguri.py --upload   # also import new papers to Supabase

Only public pages are read (archive page + public Drive folder listings).
No PDFs are downloaded, nothing is re-hosted. Existing papers are loaded once,
then new rows are inserted in batches of 100 as status="pending".
"""

from __future__ import annotations

import csv
import html as html_mod
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

BASE_URL = "https://maynaguricollege.ac.in/question-paper-archives/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "data")
CACHE_DIR = os.path.join(DATA_DIR, ".cache")

CSV_PATH = os.path.join(DATA_DIR, "maynaguri_papers.csv")
JSON_PATH = os.path.join(DATA_DIR, "maynaguri_papers.json")
REVIEW_PATH = os.path.join(DATA_DIR, "NEEDS_REVIEW.csv")
SUMMARY_PATH = os.path.join(DATA_DIR, "maynaguri_summary.json")

FIELDS = [
    "course", "year", "semester", "subject", "paper_code", "title",
    "kind", "type", "url", "system", "source",
]

SOURCE_NAME = "Maynaguri College"
REQUEST_DELAY = 1.2  # seconds between HTTP requests; be polite

# ---------------------------------------------------------------- helpers ----


def clean_text(value: str) -> str:
    value = html_mod.unescape(html_mod.unescape(value))
    value = re.sub(r"<[^>]+>", " ", value)
    return re.sub(r"\s+", " ", value).strip()


def fetch(url: str, force: bool = False) -> str:
    """GET a URL with a small cache on disk so re-runs stay polite."""
    os.makedirs(CACHE_DIR, exist_ok=True)
    key = re.sub(r"[^A-Za-z0-9]+", "_", url)[-120:] + ".html"
    path = os.path.join(CACHE_DIR, key)
    if not force and os.path.exists(path) and os.path.getsize(path) > 500:
        with open(path, encoding="utf-8", errors="ignore") as handle:
            return handle.read()
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; commint-import/1.0)"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                body = response.read().decode("utf-8", errors="ignore")
            break
        except Exception:  # noqa: BLE001 - retry, then give up
            if attempt == 2:
                raise
            time.sleep(2 * (attempt + 1))
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(body)
    time.sleep(REQUEST_DELAY)
    return body


# ------------------------------------------------- subject / course mapping --

SUBJECT_NORMALISE = {
    "bangla": "Bengali",
    "bengali": "Bengali",
    "beng": "Bengali",
    "english": "English",
    "alt english": "English",
    "alternative english": "English",
    "compulsory english": "English",
    "history": "History",
    "education": "Education",
    "economics": "Economics",
    "geography": "Geography",
    "philosophy": "Philosophy",
    "physical education": "Physical Education",
    "physical edu": "Physical Education",
    "phe": "Physical Education",
    "pol science": "Political Science",
    "pol. science": "Political Science",
    "political science": "Political Science",
    "political sc": "Political Science",
    "sanskrit": "Sanskrit",
    "sociology": "Sociology",
    "chemistry": "Chemistry",
    "physics": "Physics",
    "mathematics": "Mathematics",
    "maths": "Mathematics",
    "math": "Mathematics",
    "botany": "Botany",
    "computer science": "Computer Science",
    "computer": "Computer Science",
    "statistics": "Statistics",
    "zoology": "Zoology",
    "nepali": "Nepali",
    "urdu": "Urdu",
    "hindi": "Hindi",
    "arabic": "Arabic",
}

# Priority-ordered patterns searched inside file names (longest first).
SUBJECT_PATTERNS = [
    ("alternative english", "English"),
    ("compulsory english", "English"),
    ("physical education", "Physical Education"),
    ("physical edu", "Physical Education"),
    ("political science", "Political Science"),
    ("pol science", "Political Science"),
    ("pol. science", "Political Science"),
    ("pol science", "Political Science"),
    ("pol sc", "Political Science"),
    ("political sc", "Political Science"),
    ("computer science", "Computer Science"),
    ("education", "Education"),
    ("geography", "Geography"),
    ("philosophy", "Philosophy"),
    ("sociology", "Sociology"),
    ("economics", "Economics"),
    ("history", "History"),
    ("bengali", "Bengali"),
    ("bangla", "Bengali"),
    ("beng", "Bengali"),
    ("english", "English"),
    ("physics", "Physics"),
    ("chemistry", "Chemistry"),
    ("mathematics", "Mathematics"),
    ("maths", "Mathematics"),
    ("math", "Mathematics"),
    ("sanskrit", "Sanskrit"),
    ("botany", "Botany"),
    ("zoology", "Zoology"),
    ("nepali", "Nepali"),
    ("urdu", "Urdu"),
    ("hindi", "Hindi"),
    ("arabic", "Arabic"),
]

BA_SUBJECTS = {
    "Bengali", "English", "History", "Education", "Economics", "Geography",
    "Philosophy", "Physical Education", "Political Science", "Sanskrit",
    "Sociology", "Nepali", "Urdu", "Hindi", "Arabic",
}
BSC_SUBJECTS = {"Chemistry", "Physics", "Mathematics", "Botany", "Computer Science", "Zoology", "Statistics"}


def normalise_subject(raw: str) -> str:
    key = re.sub(r"\s+", " ", raw.strip().lower()).rstrip(".")
    key = key.replace("pol. science", "pol science")
    if key in SUBJECT_NORMALISE:
        return SUBJECT_NORMALISE[key]
    for pattern, subject in SUBJECT_PATTERNS:
        if pattern in key:
            return subject
    return raw.strip()


def course_for(subject: str) -> str | None:
    if subject in BA_SUBJECTS:
        return "BA"
    if subject in BSC_SUBJECTS:
        return "BSc"
    return None


# ------------------------------------------------------------ cleaning ------

CODE_PATTERN = re.compile(
    r"\b(MAJ|MIN|DSC|SEC|AEC|VAC|IDC|GE|DSE|CC)\s?-?(\d{1,3}(?:\s?[-–]\s?\d{1,3})?)\b",
    re.IGNORECASE,
)


def extract_code(name: str) -> tuple[str, str]:
    """Return (paper_code, remaining_name) from a file name."""
    match = CODE_PATTERN.search(name)
    if not match:
        return "", name
    code = (match.group(1) + match.group(2)).upper().replace(" ", "")
    code = re.sub(r"-(\d+)$", r"\1", code)  # CC 7-12 -> CC712? keep CC7-12 style
    code = (match.group(1) + match.group(2)).upper()
    code = re.sub(r"\s+", "", code)
    rest = (name[: match.start()] + " " + name[match.end():]).strip()
    return code, rest


def clean_title(raw: str) -> str:
    title = html_mod.unescape(html_mod.unescape(raw))
    title = re.sub(r"\.pdf$", "", title, flags=re.IGNORECASE)
    title = re.sub(r"_?merged_?compressed|_?compressed|_?merged", "", title, flags=re.IGNORECASE)
    title = re.sub(r"\(\d+\)", " ", title)  # "(2)" duplicate copies
    title = title.replace("_", " ")
    title = re.sub(r"\bOLd\b|\bOLD\b", " ", title)
    title = re.sub(r"\bNEW\b", " ", title)
    title = re.sub(r"\s*[-–]\s*", " - ", title)
    title = re.sub(r"\s+", " ", title).strip(" -")
    return title


def title_from_url(url: str) -> str:
    """Derive a readable title from a PDF link, e.g. BENGALI-CC1.pdf -> BENGALI-CC1."""
    name = urllib.parse.unquote(urllib.parse.urlparse(url).path.rsplit("/", 1)[-1])
    name = re.sub(r"\.pdf$", "", name, flags=re.IGNORECASE)
    name = clean_title(name.replace("_", " "))
    tokens = [token.strip() for token in re.split(r"\s*[-\u2013]\s*", name) if token.strip()]
    out: list[str] = []
    for token in tokens:
        if token.isdigit() and out:
            out[-1] += "-" + token  # "DSC1-1" trailing copy number
        elif re.fullmatch(r"[A-Za-z]{2,5}\s?\d{1,3}(?:-\d{1,3})?", token):
            out.append(token.upper().replace(" ", ""))
        elif token.isupper() and len(token) <= 6:
            out.append(token)  # keep short codes uppercase (BENG, DSC, MAJ)
        elif token.isupper() or token.islower():
            out.append(token.title())
        else:
            out.append(token)
    if not out:
        return name
    if all(re.fullmatch(r"[A-Z]{2,5}\d{0,3}(-\d{1,3})?", t) for t in out):
        return "-".join(out)
    return " - ".join(out)


# --------------------------------------------------------- archive parsing --

MODAL_ID = r"premium-modal-[\w]+"


def parse_archive(page: str) -> tuple[list[dict], list[dict], list[dict]]:
    """Return (drive_folders, modal_tables, modal_link_lists)."""
    folders: dict[str, dict] = {}
    folder_pattern = re.compile(
        r'href="(https://drive\.google\.com/[^"]*folders/([A-Za-z0-9_-]{20,})[^"]*)"'
    )
    for match in folder_pattern.finditer(page):
        folder_id = match.group(2)
        # The readable label sits in a text node after the anchor tag starts
        # (Elementor infobox markup), so scan a small window after the href.
        window = page[match.end(): match.end() + 1500]
        window = re.sub(r"<!--[\s\S]*?-->", " ", window)
        label = ""
        candidates = [clean_text(raw) for raw in re.findall(r">([^<]+)<", window)]
        candidates = [c for c in candidates if c]
        for candidate in candidates:
            if candidate and re.search(r"sem", candidate, re.I):
                label = candidate
                break
        # Infobox titles can be split ("6th Semester – 2025 CBCS" + "PG Question Papers").
        if label and not re.search(r"\bpg\b", label, re.I):
            for candidate in candidates[:3]:
                if re.search(r"\bpg\b", candidate, re.I):
                    label = f"{label} PG"
                    break
        if not label:
            continue
        entry = folders.setdefault(folder_id, {"id": folder_id, "labels": []})
        if label not in entry["labels"]:
            entry["labels"].append(label)

    triggers: dict[str, list[str]] = {}
    for match in re.finditer(
        r'data-target="#(' + MODAL_ID + r')"[^>]*data-text="([^"]*)"', page
    ):
        triggers.setdefault(match.group(1), []).append(clean_text(match.group(2)))

    modal_ids = list(dict.fromkeys(re.findall(r'id="(' + MODAL_ID + r')"', page)))
    tables: list[dict] = []
    link_lists: list[dict] = []
    for index, modal_id in enumerate(modal_ids):
        start = page.index(f'id="{modal_id}"')
        nxt = re.search(r'id="' + MODAL_ID + r'"', page[start + 10:])
        end = start + 10 + (nxt.start() if nxt else len(page) - start)
        segment = page[start:end]
        labels = triggers.get(modal_id, [])
        title_match = re.search(
            r'premium-modal-box-modal-title[^>]*>(.*?)</', segment, re.S
        )
        title = clean_text(title_match.group(1)) if title_match else ""
        label = labels[0] if labels else title

        table = re.search(r"<table.*?</table>", segment, re.S)
        rows = []
        if table:
            for row in re.findall(r"<tr.*?</tr>", table.group(0), re.S):
                cells = [
                    clean_text(cell)
                    for cell in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", row, re.S)
                ]
                link = re.search(r'href="([^"]+)"', row)
                rows.append({"cells": cells, "url": link.group(1) if link else ""})
        if rows:
            tables.append({"label": label, "rows": rows})
        else:
            links = [
                {"text": clean_text(anchor[1]), "url": anchor[0]}
                for anchor in re.findall(r'href="([^"]+)"[^>]*>(.{0,150}?)</a>', segment, re.S)
                if anchor[0].startswith(("http", "/"))
            ]
            if links:
                link_lists.append({"label": label, "links": links})
    return list(folders.values()), tables, link_lists


def parse_label(label: str) -> dict:
    """Normalise a folder label like '4th Sem - 2026- CBCS + FYUGP'."""
    low = label.lower()
    info = {"level": "UG", "pg_subject": None, "system": "", "year": None, "semester": None}
    if "pg" in low:
        info["level"] = "PG"
        info["pg_subject"] = "Bengali"
    sem = re.search(r"(\d+)\s*(?:st|nd|rd|th)\s*sem", low)
    if sem:
        info["semester"] = int(sem.group(1))
    year = re.search(r"(20\d{2})", label)
    if year:
        info["year"] = int(year.group(1))
    has_fyugp = "fyugp" in low
    has_cbcs = "cbcs" in low
    if has_fyugp and has_cbcs:
        info["system"] = "CBCS + FYUGP"
    elif has_fyugp:
        info["system"] = "FYUGP"
    elif has_cbcs:
        info["system"] = "CBCS"
    return info


SEMESTER_TEXT = {
    "1": 1, "1st": 1, "2": 2, "2nd": 2, "3": 3, "3rd": 3,
    "4": 4, "4th": 4, "5": 5, "5th": 5, "6": 6, "6th": 6,
}


def parse_modal_row(table: dict) -> list[dict]:
    """Parse Subject | Sem | Year | View rows of one subject-tile modal."""
    out = []
    for row in table["rows"]:
        cells = [cell for cell in row["cells"] if cell]
        url = row["url"]
        if len(cells) < 2:
            continue  # group headers like "UG Questions"
        if not url:
            out.append({"empty_link": True, "cells": cells})
            continue
        if "drive.google.com/drive/folders/" in url:
            continue  # folder links are handled by the folder listing itself
        subject_raw = cells[0]
        semester = None
        part_only = False
        for cell in cells[1:]:
            sem = re.match(r"^(\d+)(?:st|nd|rd|th)?\s*sem", cell.strip(), re.I)
            if sem:
                semester = int(sem.group(1))
                break
        if semester is None:
            part_only = any(re.match(r"^part\s*[1i]+$", c.strip(), re.I) for c in cells[1:])
        year = None
        for cell in cells:
            if re.fullmatch(r"(20[0-3]\d)", cell.strip()):
                year = int(cell)
                break
        out.append(
            {
                "subject_raw": subject_raw,
                "semester": semester,
                "part_only": part_only,
                "year": year,
                "url": url,
                "label": table["label"],
            }
        )
    return out


# ----------------------------------------------------------- drive listing --

def drive_folder_files(folder_id: str, force: bool = False) -> list[tuple[str, str]]:
    """List (file_id, file_name) of a public Drive folder, no login."""
    url = "https://drive.google.com/embeddedfolderview?id=" + folder_id + "#list"
    page = fetch(url, force)
    names = re.findall(r'<div class="flip-entry-title">([^<]+)</div>', page)
    ids = re.findall(r'href="https://drive\.google\.com/file/d/([^/]+)/view', page)
    return list(zip(ids, names))


def drive_file_url(file_id: str) -> str:
    return f"https://drive.google.com/file/d/{file_id}/view?usp=sharing"


# ------------------------------------------------------------- collecting ---


def collect(force: bool = False) -> tuple[list[dict], list[dict], list[str]]:
    page = fetch(BASE_URL, force)
    folders, tables, link_lists = parse_archive(page)

    records: list[dict] = []
    review: list[dict] = []
    notes: list[str] = []

    # -- duplicate Drive folder ids used by different labels (known anomaly) --
    id_labels = {f["id"]: f["labels"] for f in folders}
    seen_ids: dict[str, list[str]] = {}
    for folder in folders:
        seen_ids.setdefault(folder["id"], []).extend(
            label for label in folder["labels"]
        )
    for folder_id, labels in seen_ids.items():
        unique = sorted(set(labels))
        if len(unique) > 1:
            notes.append(
                f"Drive folder {folder_id} is shared by different labels: "
                + "; ".join(unique)
                + " -> imported once (first label wins)."
            )

    # -- Drive folders (UG + PG) --
    used_ids: set[str] = set()
    for folder in folders:
        info = parse_label(folder["labels"][0])
        if folder["id"] in used_ids:
            continue
        used_ids.add(folder["id"])
        try:
            files = drive_folder_files(folder["id"], force)
        except Exception as error:  # noqa: BLE001
            notes.append(f"Could not list folder {folder['id']} ({folder['labels'][0]}): {error}")
            continue
        for file_id, name in files:
            code, rest = extract_code(name)
            title = clean_title(rest)
            if info["level"] == "PG":
                subject = info["pg_subject"]
                course = None  # PG-Bengali is not a supported course
                review_reason = "PG Bengali paper; site courses are BA/BSc/BCom only"
            else:
                subject = normalise_subject(name)
                course = course_for(subject)
                review_reason = None
                if subject == name.strip() or subject.lower() == name.strip().lower():
                    subject = None
                    review_reason = "subject not recognisable from file name"
                elif course is None:
                    review_reason = f"course unknown for subject {subject}"
            record = {
                "course": course or "",
                "year": info["year"],
                "semester": info["semester"],
                "subject": subject or "",
                "paper_code": code,
                "title": title,
                "kind": "pyq",
                "type": "drive",
                "url": drive_file_url(file_id),
                "system": info["system"],
                "source": SOURCE_NAME,
            }
            if review_reason:
                record["_review"] = review_reason
                record["_from"] = folder["labels"][0]
                review.append(record)
            else:
                records.append(record)

    # -- modal tables (direct PDFs on maynaguricollege.ac.in) --
    for table in tables:
        parsed = parse_modal_row(table)
        label_info = parse_label(table["label"])
        is_pg_modal = "pg" in table["label"].lower()
        for row in parsed:
            if row.get("empty_link"):
                cells = row["cells"]
                review.append(
                    {
                        "course": "", "year": "", "semester": "", "subject": cells[0] if cells else "",
                        "paper_code": "", "title": ", ".join(cells),
                        "kind": "pyq", "type": "file", "url": "",
                        "system": "", "source": SOURCE_NAME,
                        "_review": "modal row has no 'Click to View' link",
                        "_from": table["label"],
                    }
                )
                continue
            year = row["year"] or label_info["year"]
            semester = row["semester"] if row["semester"] else label_info["semester"]
            subject = normalise_subject(row["subject_raw"]) if not is_pg_modal else "Bengali"
            if is_pg_modal:
                course, review_reason = "", "PG Bengali paper; site courses are BA/BSc/BCom only"
            else:
                course = course_for(subject)
                review_reason = None
                if row.get("part_only") or semester is None:
                    review_reason = f"semester unclear ({row['subject_raw']!r} Sem column says 'part')"
                elif year is None:
                    review_reason = "year missing in modal row"
                elif course is None:
                    review_reason = f"course unknown for subject {subject}"
            url_title = title_from_url(row["url"])
            # Modal rows often name the subject only; the linked file name is
            # usually the real paper title ("BENGALI-CC1" -> "Bengali CC1").
            if url_title and url_title.lower() not in (subject.lower(), f"{subject.lower()} {year}"):
                title = url_title
            else:
                title = clean_title(row["subject_raw"])
                if year and title.lower() in (subject.lower(), "bengali"):
                    title = f"{title} {year}"
            record = {
                "course": course,
                "year": year,
                "semester": semester,
                "subject": subject,
                "paper_code": extract_code(row["subject_raw"])[0]
                or extract_code(urllib.parse.unquote(urllib.parse.urlparse(row["url"]).path.rsplit("/", 1)[-1]))[0],
                "title": title,
                "kind": "pyq",
                "type": "drive" if "drive.google.com" in row["url"] else "file",
                "url": row["url"],
                "system": label_info["system"],
                "source": SOURCE_NAME,
            }
            if review_reason:
                record["_review"] = review_reason
                record["_from"] = table["label"]
                review.append(record)
            else:
                records.append(record)

    # -- PG modal link lists (no table) --
    for listing in link_lists:
        info = parse_label(listing["label"])
        for link in listing["links"]:
            if "maynaguricollege.ac.in" not in link["url"] and "drive.google" not in link["url"]:
                continue
            review.append(
                {
                    "course": "",
                    "year": info["year"],
                    "semester": info["semester"],
                    "subject": "Bengali",
                    "paper_code": extract_code(link["text"])[0],
                    "title": clean_title(link["text"]),
                    "kind": "pyq",
                    "type": "drive" if "drive.google" in link["url"] else "file",
                    "url": link["url"],
                    "system": info["system"],
                    "source": SOURCE_NAME,
                    "_review": "PG Bengali paper; site courses are BA/BSc/BCom only",
                    "_from": listing["label"],
                }
            )
    return records, review, notes


# ------------------------------------------------------------ dedupe/sort ---


def dedupe(records: list[dict]) -> tuple[list[dict], int]:
    """Prefer direct PDF links, drop repeats by url then by content key."""
    by_url: dict[str, dict] = {}
    for record in records:
        url = record["url"]
        existing = by_url.get(url)
        if existing is None:
            by_url[url] = dict(record)
        else:
            # prefer a direct file link over a Drive viewer link
            if existing["type"] == "drive" and record["type"] == "file":
                existing["url"] = record["url"]
                existing["type"] = "file"
            existing["system"] = existing["system"] or record["system"]
            existing["paper_code"] = existing["paper_code"] or record["paper_code"]

    seen_keys: set[tuple] = set()
    result = []
    duplicates = 0
    for record in sorted(by_url.values(), key=sort_key):
        key = (
            record["course"].lower(),
            record["year"],
            record["semester"],
            record["subject"].lower(),
            record["title"].lower(),
        )
        if key in seen_keys:
            duplicates += 1
            continue
        seen_keys.add(key)
        result.append(record)
    return result, duplicates


def sort_key(record: dict):
    return (
        record["course"] or "zz",
        record["year"] or 0,
        record["semester"] or 0,
        record["subject"].lower(),
        record["paper_code"].upper(),
        record["title"].lower(),
    )


def write_outputs(records: list[dict], review: list[dict], notes: list[str], duplicates: int) -> dict:
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(CSV_PATH, "w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(records)
    with open(JSON_PATH, "w", encoding="utf-8") as handle:
        json.dump(records, handle, ensure_ascii=False, indent=1)
    review_fields = FIELDS + ["_review", "_from"]
    with open(REVIEW_PATH, "w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=review_fields)
        writer.writeheader()
        writer.writerows(review)

    def tally(field: str, rows: list[dict]) -> dict:
        counts: dict[str, int] = {}
        for record in rows:
            key = str(record.get(field) or "-")
            counts[key] = counts.get(key, 0) + 1
        return dict(sorted(counts.items()))

    years = tally("year", records)
    summary = {
        "total_found": len(records) + duplicates,
        "total_after_dedup": len(records),
        "duplicates_removed": duplicates,
        "in_needs_review": len(review),
        "by_course": tally("course", records),
        "by_year": years,
        "by_semester": tally("semester", records),
        "by_subject": tally("subject", records),
        "by_system": tally("system", records),
        "review_by_reason": tally("_review", review),
        "anomalies": notes,
        "year_order_check": sorted(int(y) for y in years if y != "-"),
    }
    with open(SUMMARY_PATH, "w", encoding="utf-8") as handle:
        json.dump(summary, handle, ensure_ascii=False, indent=2)
    return summary


def print_summary(summary: dict, records: list[dict]) -> None:
    print("=" * 62)
    print("MAYNAGURI COLLEGE IMPORT SUMMARY")
    print("=" * 62)
    for key in (
        "total_found", "total_after_dedup", "duplicates_removed",
        "in_needs_review",
    ):
        print(f"{key:>22}: {summary[key]}")
    for key in ("by_course", "by_year", "by_semester", "by_subject", "by_system", "review_by_reason"):
        print(f"\n{key}:")
        for name, count in summary[key].items():
            print(f"   {name}: {count}")
    print("\nAnomalies:")
    for note in summary["anomalies"]:
        print(" -", note)
    print("\nFirst 20 rows:")
    for record in records[:20]:
        print(
            f"  {record['course']:<4} {record['year']} sem{record['semester']} "
            f"{record['subject'][:18]:<18} {record['paper_code']:<8} {record['title'][:44]}"
        )


# ---------------------------------------------------------------- upload ----


def load_env() -> dict:
    path = os.path.join(ROOT, ".env.local")
    env = {}
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                env[key.strip()] = value.strip()
    url = env.get("NEXT_PUBLIC_SUPABASE_URL") or env.get("SUPABASE_URL")
    key = env.get("SUPABASE_SERVICE_ROLE_KEY") or env.get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
    if not url or not key:
        raise SystemExit("Supabase URL/key not found in .env.local")
    return {"url": url.rstrip("/"), "key": key, "service": bool(env.get("SUPABASE_SERVICE_ROLE_KEY"))}


def rest(env: dict, method: str, path: str, body=None, prefer: str = "") -> tuple[int, str, dict]:
    headers = {
        "apikey": env["key"],
        "Authorization": f"Bearer {env['key']}",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(env["url"] + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return response.status, response.read().decode(), dict(response.headers)
    except urllib.error.HTTPError as error:
        return error.code, error.read().decode(), dict(error.headers)


def load_existing(env: dict) -> list[dict]:
    """Load every existing paper once (paged), for local comparison."""
    rows: list[dict] = []
    offset = 0
    while True:
        query = (
            "/rest/v1/papers?select=id,course,year,semester,subject,title,kind,type,drive_url,status"
            f"&order=id&offset={offset}&limit=1000"
        )
        status, body, _ = rest(env, "GET", query)
        if status != 200:
            raise SystemExit(f"Could not load papers: {status} {body[:200]}")
        page = json.loads(body)
        rows.extend(page)
        if len(page) < 1000:
            return rows
        offset += 1000


def upload(records: list[dict], env: dict) -> None:
    existing = load_existing(env)
    by_key = {
        (
            str(row.get("course") or "").lower(),
            row.get("year"),
            row.get("semester"),
            str(row.get("subject") or "").lower(),
            str(row.get("title") or "").lower(),
        ): row
        for row in existing
    }
    by_url = {row.get("drive_url"): row for row in existing if row.get("drive_url")}

    to_insert: list[dict] = []
    updates: list[tuple[str, str]] = []  # (id, new_url)
    skipped = 0
    for record in records:
        if not record["url"]:
            continue
        if record["url"] in by_url:
            skipped += 1
            continue
        key = (
            record["course"].lower(),
            record["year"],
            record["semester"],
            record["subject"].lower(),
            record["title"].lower(),
        )
        match = by_key.get(key)
        if match:
            if match.get("drive_url") != record["url"]:
                updates.append((match["id"], record["url"]))
            else:
                skipped += 1
            continue
        to_insert.append(
            {
                "course": record["course"],
                "year": record["year"],
                "semester": record["semester"],
                "subject": record["subject"],
                "title": record["title"],
                "kind": "pyq",
                "type": "drive",
                "storage_path": None,
                "drive_url": record["url"],
                "status": "pending",
                "created_by": None,
            }
        )

    added = 0
    for start in range(0, len(to_insert), 100):
        batch = to_insert[start:start + 100]
        status, body, _ = rest(
            env, "POST",
            "/rest/v1/papers",
            batch,
            prefer="return=minimal,resolution=ignore-duplicates",
        )
        if status not in (200, 201):
            raise SystemExit(f"Insert failed at batch {start//100}: {status} {body[:300]}")
        added += len(batch)
        print(f"  inserted {added}/{len(to_insert)}")
        time.sleep(0.4)

    updated = 0
    for paper_id, url in updates:
        status, body, _ = rest(
            env, "PATCH",
            f"/rest/v1/papers?id=eq.{paper_id}",
            {"drive_url": url, "type": "drive", "storage_path": None},
        )
        if status not in (200, 204):
            print(f"  update failed for {paper_id}: {status} {body[:150]}")
        else:
            updated += 1

    print(
        f"UPLOAD DONE -> added: {added}, updated links: {updated}, "
        f"skipped (already present): {skipped}, pending review: {added}"
    )


# ------------------------------------------------------------------ main ----


def main() -> None:
    force = "--refresh" in sys.argv
    do_upload = "--upload" in sys.argv
    print("Fetching archive page…")
    records, review, notes = collect(force)
    print(f"clean records: {len(records)}, review: {len(review)}")
    records, duplicates = dedupe(records)
    records.sort(key=sort_key)
    summary = write_outputs(records, review, notes, duplicates)
    print_summary(summary, records)
    if do_upload:
        print("\nUploading new papers as status=pending…")
        upload(records, load_env())
    else:
        print("\n(dry run: add --upload to import into Supabase)")


if __name__ == "__main__":
    main()
