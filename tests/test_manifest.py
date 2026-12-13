from training.manifest import make_row, validate, assign_splits, leakage_report
from training.sources import SOURCES

def _rows():
    rows = []
    for signer in range(10):
        for i in range(6):
            rows.append(make_row("opendata_psl", "alif", f"s{signer}/img{i}.json", "landmarks", signer_id=f"S{signer}", group_id=f"S{signer}-img{i}"))
    return rows

def test_signers_never_straddle_splits():
    rows = assign_splits(_rows())
    rep = leakage_report(rows)
    assert rep["leaks"] == []
    assert rep["signer_independent_sources"] == ["opendata_psl"]
    assert {r["split"] for r in rows} >= {"train"}

def test_no_signer_means_not_signer_independent():
    rows = [make_row("hf_dynamic_psl", "water", f"clip{i}.npy", "landmarks") for i in range(50)]
    rep = leakage_report(assign_splits(rows))
    assert rep["signer_independent_sources"] == []

def test_synthesised_variants_stay_with_source_image():
    rows = [make_row("opendata_psl", "ba", f"img1_v{v}.json", "landmarks", group_id="img1") for v in range(5)]
    assert len({r["split"] for r in assign_splits(rows)}) == 1

def test_validate_flags_problems():
    r = make_row("ualpha40", "", "x.jpg", "image")
    assert any("empty label" in e for e in validate([r]))
    assert validate([make_row("ualpha40", "alif", "x.jpg", "image")]) == []

def test_unverified_sources_are_marked():
    assert not SOURCES["wlasl"].verified and not SOURCES["psl_dictionary"].verified
    assert SOURCES["wlasl"].sign_language == "asl"
