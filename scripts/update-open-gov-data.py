#!/usr/bin/env python3
"""
Reproducible Open-License Government & IGO Historical Data Updater for Can I Retire.
Updates the 6 commercial-safe non-equity series directly from official public sources:
  1. UK Housing (1969-2025): HM Land Registry UK House Price Index (UK OGL v3.0)
  2. UK Gilts   (1985-2025): Bank of England 10Y Nominal Par Yield (IUAMNPY) synthetic total return (UK OGL v3.0)
  3. US Housing (1976-2025): FHFA U.S. House Price Index All-Transactions Q4 YoY (US Public Domain)
  4. Gold, Silver, Platinum (1961-2025): World Bank Commodity Markets Pink Sheet Dec-to-Dec (CC BY 4.0)

Usage:
  python3 scripts/update-open-gov-data.py [--cache-dir /tmp/open-gov-data]
"""

import argparse
import csv
import os
import re
import urllib.request
import zipfile
import xml.etree.ElementTree as ET

URLS = {
    "uk_hpi": "https://publicdata.landregistry.gov.uk/market-trend-data/house-price-index-data/Average-prices-2026-09.csv",
    "boe_10y": "https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=01/Jan/1984&Dateto=31/Dec/2025&SeriesCodes=IUAMNPY,IUAAMNPY&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N",
    "fhfa_us": "https://www.fhfa.gov/hpi/download/quarterly_datasets/hpi_at_us_and_census.csv",
    "wb_cmo": "https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Historical-Data-Monthly.xlsx",
}


def ensure_file(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return dest
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as resp, open(dest, "wb") as out:
        out.write(resp.read())
    return dest


def parse_uk_hpi(path):
    prices = {}
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if row["Region_Name"] == "United Kingdom" and row["Date"].endswith("-12-01"):
                yr = int(row["Date"][:4])
                if row["Average_Price"]:
                    prices[yr] = float(row["Average_Price"])
    return {
        yr: round(((prices[yr] / prices[yr - 1]) - 1.0) * 100.0, 2)
        for yr in sorted(prices)
        if (yr - 1) in prices and 1969 <= yr <= 2025
    }


def parse_boe_gilts(path):
    yields = {}
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            dt = row["DATE"].strip()
            val = row["IUAMNPY"].strip()
            if dt and val:
                yields[int(dt[-4:])] = float(val) / 100.0
    rets = {}
    for yr in sorted(yields):
        if (yr - 1) in yields and 1985 <= yr <= 2025:
            c = yields[yr - 1]
            y_end = yields[yr]
            # Standard 10-year constant-maturity par bond 1-year total return:
            # Coupon c received + market price of remaining 9-year bond discounted at y_end
            p_end = ((c / y_end) * (1.0 - (1.0 + y_end) ** -9) + (1.0 + y_end) ** -9) if y_end > 0 else (1.0 + 9.0 * c)
            rets[yr] = round((c + p_end - 1.0) * 100.0, 2)
    return rets


def parse_fhfa_us(path):
    idx = {}
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.reader(f):
            if len(row) >= 4 and row[0] == "USA" and row[2] == "4":
                idx[int(row[1])] = float(row[3])
    return {
        yr: round(((idx[yr] / idx[yr - 1]) - 1.0) * 100.0, 2)
        for yr in sorted(idx)
        if (yr - 1) in idx and 1976 <= yr <= 2025
    }


def parse_wb_metals(path):
    ns = {"a": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
    with zipfile.ZipFile(path) as z:
        ss_xml = ET.fromstring(z.read("xl/sharedStrings.xml"))
        strings = ["".join(t.text or "" for t in si.findall(".//a:t", ns)) for si in ss_xml.findall("a:si", ns)]
        sheet_xml = ET.fromstring(z.read("xl/worksheets/sheet2.xml"))
        rows = []
        for r in sheet_xml.findall(".//a:row", ns):
            vals = {}
            for c in r.findall("a:c", ns):
                col = "".join(ch for ch in c.attrib["r"] if ch.isalpha())
                t = c.attrib.get("t")
                v = c.find("a:v", ns)
                if v is not None and v.text is not None:
                    vals[col] = strings[int(v.text)] if t == "s" else v.text
            rows.append(vals)

    col_map = {}
    header_idx = 0
    for i, r in enumerate(rows[:10]):
        if "Gold" in r.values():
            col_map = {v: k for k, v in r.items() if v in ("Gold", "Silver", "Platinum")}
            header_idx = i
            break

    dec = {"Gold": {}, "Silver": {}, "Platinum": {}}
    for r in rows[header_idx + 1 :]:
        dt = r.get("A", "")
        if "M12" in dt:
            yr = int(dt[:4])
            for m, col in col_map.items():
                v = r.get(col)
                if v and v not in ("...", ".."):
                    try:
                        dec[m][yr] = float(v)
                    except ValueError:
                        pass

    out = {}
    for m in ("Gold", "Silver", "Platinum"):
        out[m.lower()] = {
            yr: round(((dec[m][yr] / dec[m][yr - 1]) - 1.0) * 100.0, 2)
            for yr in sorted(dec[m])
            if (yr - 1) in dec[m] and 1961 <= yr <= 2025
        }
    return out


def fmt_val(v):
    return "null" if v is None else str(v)


def update_js_rows(filepath, replacer):
    with open(filepath, "r", encoding="utf-8") as f:
        text = f.read()

    def sub_line(match):
        line = match.group(0)
        yr_m = re.search(r"year:\s*(\d{4})", line)
        if not yr_m:
            return line
        yr = int(yr_m.group(1))
        return replacer(yr, line)

    updated = re.sub(r"^\s*\{\s*year:\s*\d{4},.*?\},?$", sub_line, text, flags=re.MULTILINE)
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(updated)


def replace_field(line, key, val):
    return re.sub(rf"({key}:\s*)(-?\d+(?:\.\d+)?|null)", rf"\g<1>{fmt_val(val)}", line)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--cache-dir", default="/tmp/open-gov-data")
    args = parser.parse_args()

    uk_hpi_path = ensure_file(URLS["uk_hpi"], os.path.join(args.cache_dir, "uk-hpi.csv"))
    boe_10y_path = ensure_file(URLS["boe_10y"], os.path.join(args.cache_dir, "boe-10y.csv"))
    fhfa_us_path = ensure_file(URLS["fhfa_us"], os.path.join(args.cache_dir, "fhfa-us.csv"))
    wb_cmo_path = ensure_file(URLS["wb_cmo"], os.path.join(args.cache_dir, "wb-cmo-monthly.xlsx"))

    uk_hpi = parse_uk_hpi(uk_hpi_path)
    boe_gilts = parse_boe_gilts(boe_10y_path)
    fhfa_us = parse_fhfa_us(fhfa_us_path)
    metals = parse_wb_metals(wb_cmo_path)

    # 1. Update datasets/shared-global-data.js (gold, silver, platinum -> World Bank CC BY 4.0)
    def update_shared(yr, line):
        line = replace_field(line, "gold", metals["gold"].get(yr))
        line = replace_field(line, "silver", metals["silver"].get(yr))
        line = replace_field(line, "platinum", metals["platinum"].get(yr))
        return line

    update_js_rows("datasets/shared-global-data.js", update_shared)

    # 2. Update datasets/uk.js (housing -> HM Land Registry OGL v3.0, govBonds -> BoE 10Y OGL v3.0)
    def update_uk(yr, line):
        line = replace_field(line, "govBonds", boe_gilts.get(yr))
        line = replace_field(line, "housing", uk_hpi.get(yr))
        return line

    update_js_rows("datasets/uk.js", update_uk)

    # 3. Update datasets/us.js (housing -> FHFA HPI US Public Domain)
    def update_us(yr, line):
        line = replace_field(line, "housing", fhfa_us.get(yr))
        return line

    update_js_rows("datasets/us.js", update_us)

    print("Updated datasets/shared-global-data.js, datasets/uk.js, and datasets/us.js successfully!")
    print(f"  UK HPI (HM Land Registry OGL v3.0): {len(uk_hpi)} yrs ({min(uk_hpi)}-{max(uk_hpi)})")
    print(f"  UK Gilts (BoE 10Y OGL v3.0):        {len(boe_gilts)} yrs ({min(boe_gilts)}-{max(boe_gilts)})")
    print(f"  US Housing (FHFA Public Domain):    {len(fhfa_us)} yrs ({min(fhfa_us)}-{max(fhfa_us)})")
    print(f"  Gold/Silver/Platinum (WB CC BY 4.0): {len(metals['gold'])} yrs ({min(metals['gold'])}-{max(metals['gold'])})")


if __name__ == "__main__":
    main()
