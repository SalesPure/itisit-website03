#!/usr/bin/env python3
"""Builds ko/index.html (static Korean page) from index.html.
Run from the repo root after every change to index.html:  python3 tools/build_ko.py
Korean text comes from the data-ko attributes in index.html."""
import re, sys
from bs4 import BeautifulSoup

TITLE = "잇츠잇 (It's IT Inc.) | 스마트핸즈 · 데이터센터 · IT 인프라 구축"
DESC = ("잇츠잇은 부산·서울을 거점으로 전국 데이터센터와 사무실에서 스마트핸즈(리모트 핸즈), "
        "서버·네트워크 장비 설치, 케이블링, 외국계 기업 오피스 IT 지원을 수행합니다. "
        "한·영 이중언어 자사 엔지니어가 직접 작업합니다.")
ALT = {
    "Switches racked and cabled": "랙에 장착하고 케이블링한 스위치",
    "Fiber patching in a data center rack": "데이터센터 랙의 광 패치 작업",
    "Servers installed and cabled in a rack": "랙에 설치하고 케이블링한 서버",
}
URL = "https://itisitinc.com/ko/"

soup = BeautifulSoup(open("index.html", encoding="utf-8").read(), "html.parser")
soup.html["lang"] = "ko"
for el in soup.select("[data-ko]"):
    ko = el["data-ko"]
    del el["data-ko"]
    el.clear()
    el.append(BeautifulSoup(ko, "html.parser"))
soup.title.string = TITLE
for sel, val in [('meta[name="description"]', DESC), ('meta[property="og:title"]', TITLE),
                 ('meta[property="og:description"]', DESC), ('meta[property="og:url"]', URL),
                 ('meta[name="twitter:title"]', TITLE), ('meta[name="twitter:description"]', DESC)]:
    soup.select_one(sel)["content"] = val
soup.select_one('link[rel="canonical"]')["href"] = URL
for img in soup.select("img[alt]"):
    img["alt"] = ALT.get(img["alt"], img["alt"])
for a in soup.select("[data-lang]"):
    if a["data-lang"] == "ko": a["aria-current"] = "true"
    elif a.has_attr("aria-current"): del a["aria-current"]
for tag, attr in (("link", "href"), ("img", "src"), ("script", "src")):
    for el in soup.find_all(tag):
        v = el.get(attr, "")
        if v and not re.match(r"^(https?:|/|#|data:|mailto:|tel:)", v):
            el[attr] = "/" + v
out = str(soup)
left = re.findall(r"data-ko=", out)
if left: sys.exit("data-ko left over")
open("ko/index.html", "w", encoding="utf-8").write(out)
print("ko/index.html", len(out))
