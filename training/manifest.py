"""Dataset manifest: schema, validation, signer-grouped splitting and a leakage audit."""
import csv, hashlib
from collections import defaultdict
from pathlib import Path
from .sources import SOURCES

FIELDS = ["sample_id", "source", "sign_language", "label", "signer_id", "path", "modality",
          "licence", "attribution", "split", "split_basis", "group_id"]
LANGS = {"psl", "asl"}
MODALITIES = {"image", "video", "landmarks"}


def make_row(source, label, path, modality, signer_id="", group_id="", sample_id=None):
    s = SOURCES[source]
    sid = sample_id or hashlib.sha1(f"{source}|{path}".encode()).hexdigest()[:12]
    return {"sample_id": sid, "source": source, "sign_language": s.sign_language, "label": label, "signer_id": signer_id,
            "path": str(path), "modality": modality, "licence": s.licence, "attribution": s.attribution,
            "split": "", "split_basis": "", "group_id": group_id}


def validate(rows):
    errs, seen = [], set()
    for r in rows:
        if r["sample_id"] in seen: errs.append(f"duplicate sample_id {r['sample_id']}")
        seen.add(r["sample_id"])
        if r["sign_language"] not in LANGS: errs.append(f"{r['sample_id']}: bad sign_language")
        if r["modality"] not in MODALITIES: errs.append(f"{r['sample_id']}: bad modality")
        if not r["label"]: errs.append(f"{r['sample_id']}: empty label")
        if not r["licence"] or not r["attribution"]: errs.append(f"{r['sample_id']}: missing licence/attribution")
    langs_by_label = defaultdict(set)
    for r in rows: langs_by_label[r["label"]].add(r["sign_language"])
    return errs  # labels may repeat across languages; callers must train one language at a time


def _bucket(key, seed):
    return int(hashlib.sha256(f"{seed}|{key}".encode()).hexdigest()[:8], 16) / 0xFFFFFFFF


def assign_splits(rows, val=0.15, test=0.15, seed=13):
    """Split by group so near-duplicates never straddle splits. Group = signer_id, else group_id (e.g. source recording),
    else the sample itself. split_basis records which one was used so reports can't overclaim signer independence."""
    for r in rows:
        if r["signer_id"]: key, basis = f"{r['source']}:signer:{r['signer_id']}", "signer"
        elif r["group_id"]: key, basis = f"{r['source']}:group:{r['group_id']}", "group"
        else: key, basis = f"{r['source']}:sample:{r['sample_id']}", "sample"
        b = _bucket(key, seed)
        r["split"] = "test" if b < test else "val" if b < test + val else "train"
        r["split_basis"] = basis
    return rows


def leakage_report(rows):
    """Returns problems: any group/signer present in more than one split, plus an honest basis summary."""
    where = defaultdict(set)
    for r in rows:
        for k in ("signer_id", "group_id"):
            if r[k]: where[(r["source"], k, r[k])].add(r["split"])
    leaks = [f"{s}/{k}={v} appears in {sorted(sp)}" for (s, k, v), sp in where.items() if len(sp) > 1]
    basis = defaultdict(int)
    for r in rows: basis[(r["source"], r["split_basis"])] += 1
    return {"leaks": leaks, "split_basis": {f"{s}:{b}": n for (s, b), n in basis.items()},
            "signer_independent_sources": sorted({s for (s, b) in basis if b == "signer"} -
                                                 {s for (s, b) in basis if b != "signer"})}


def write_csv(rows, path):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, FIELDS); w.writeheader(); w.writerows(rows)


def read_csv(path):
    with open(path, newline="", encoding="utf-8") as f: return list(csv.DictReader(f))
