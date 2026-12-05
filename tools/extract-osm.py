# Lọc chỗ đi chơi có tên từ file bản đồ OpenStreetMap Việt Nam (.osm.pbf) ra JSON cho tools/build-sights.mjs.
#
# Vì sao: máy chủ Overpass miễn phí hay quá tải; lọc trên file tải về thì nhanh và chắc chắn.
# Cách dùng (cần: python -m pip install osmium):
#   1. Tải https://download.geofabrik.de/asia/vietnam-latest.osm.pbf (~330 MB) vào một thư mục tạm
#   2. python tools/extract-osm.py <file .osm.pbf> <file .json ra>
#   3. node tools/build-sights.mjs --from <file .json ra>
# Xong thì xoá file .pbf và .json tạm. Dữ liệu © OpenStreetMap contributors (ODbL).
# Loại chỗ lấy phải khớp QUERY_PARTS trong tools/build-sights.mjs.

import json
import sys

import osmium

WANT = {
    "tourism": {"museum", "gallery", "attraction", "viewpoint", "zoo", "theme_park", "aquarium", "camp_site", "picnic_site"},
    "leisure": {"park", "garden", "water_park", "nature_reserve"},
    "amenity": {"marketplace", "cinema", "theatre", "arts_centre"},
    "shop": {"mall", "department_store", "supermarket"},
    "historic": {"monument", "memorial", "castle", "ruins", "archaeological_site", "fort"},
    "natural": {"beach", "waterfall", "cave_entrance"},
    "waterway": {"waterfall"},
}
KEEP = set(WANT) | {"water", "heritage", "name", "name:vi", "name:en", "wikidata", "wikipedia", "website", "opening_hours",
                    "addr:housenumber", "addr:street", "addr:district", "addr:city"}


def wanted(tags):
    if "name" not in tags:
        return False
    for k, vals in WANT.items():
        if tags.get(k) in vals:
            return True
    famous = "wikidata" in tags or "wikipedia" in tags
    # Hồ có tên (đi dạo, ngắm cảnh) — vùng núi / vùng xa ít công viên, bảo tàng
    if tags.get("natural") == "water" and tags.get("water") in ("lake", "reservoir"):
        return True
    # Núi: chỉ núi nổi tiếng
    if tags.get("natural") == "peak" and famous:
        return True
    # Chùa / đền / nhà thờ: chỉ chỗ nổi tiếng (có Wikidata / Wikipedia) hoặc là di tích được xếp hạng
    return tags.get("amenity") == "place_of_worship" and (famous or "heritage" in tags)


def centroid(points):
    pts = [(p.lat, p.lon) for p in points if p.location.valid()]
    if not pts:
        return None
    return sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)


def main(src, dst):
    sys.stdout.reconfigure(encoding="utf-8")  # in được tiếng Việt trên Windows
    out = []
    fp = (osmium.FileProcessor(src)
          .with_locations()
          .with_areas()
          .with_filter(osmium.filter.KeyFilter(*WANT)))
    for obj in fp:
        tags = dict(obj.tags)
        if not wanted(tags):
            continue
        if obj.is_node():
            ll = (obj.location.lat, obj.location.lon)
        elif obj.is_way():
            ll = centroid(obj.nodes)
        elif obj.is_area() and not obj.from_way():  # vùng ghép từ relation (công viên, khu du lịch lớn...)
            ring = next(iter(obj.outer_rings()), None)
            ll = centroid(ring) if ring is not None else None
        else:
            continue
        if ll is None:
            continue
        out.append({"lat": round(ll[0], 5), "lon": round(ll[1], 5),
                    "tags": {k: v for k, v in tags.items() if k in KEEP}})
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False)
    print(f"Xong: {len(out)} chỗ -> {dst}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
