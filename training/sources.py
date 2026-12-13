"""Registry of candidate datasets. Only facts verified from the source page are marked verified=True.
Nothing here downloads data; ingestion scripts must read this file so licence/attribution travel with every sample."""
from dataclasses import dataclass, asdict

@dataclass(frozen=True)
class Source:
    key: str
    name: str
    url: str
    sign_language: str          # "psl" | "asl"
    modality: str               # image | video | landmarks
    licence: str
    attribution: str
    verified: bool              # licence read from the source page on 2026-12-13
    notes: str = ""

SOURCES = {s.key: s for s in [
    Source("ualpha40", "UAlpha40 (Urdu alphabets, PSL)", "https://data.mendeley.com/datasets/3pvnnckxyb/3", "psl",
           "image+video", "CC BY 4.0",
           "Sajid, Javaid, Baloch (Bahria University Karachi). Mendeley Data v3, doi:10.17632/3pvnnckxyb.3", True,
           "36 static signs (JPG) + 4 dynamic signs (MP4). Signer IDs not confirmed: inspect files before claiming signer-independent splits."),
    Source("opendata_psl", "Pakistan Sign Language Dataset (Open Data Pakistan / CHISEL)",
           "https://www.opendata.com.pk/dataset/pakistan-sign-language-dataset", "psl", "landmarks+images",
           "Other (Public Domain), as listed by the portal", "Computer-Human Interaction ... lab via opendata.com.pk, 2021", True,
           "~2000 images, 37 alphabet signs; ~700 images, 12 words; 9 non-expert subjects; OpenPose JSON + SQLite. "
           "Stored data already contains rotation/translation SYNTHESISED variants: they must stay in the same split as their source."),
    Source("hf_dynamic_psl", "Dynamic Word Level PSL (SignSpeak FYP)",
           "https://huggingface.co/datasets/mohibkhansherwani/DynamicWordLevelPakistanSignLanguageDataset", "psl", "landmarks",
           "Apache-2.0", "Sherwani et al., COMSATS Abbottabad, doi:10.57967/hf/8164", True,
           "60+ words x 70 clips (50 webcam + 20 mobile), 60 frames, hands only (no pose/face), no raw video, "
           "signer IDs not documented on the card: splits cannot be called signer-independent."),
    Source("pkslmnm", "PkSLMNM (manual + non-manual gestures)", "https://data.mendeley.com/datasets/m3m9924p3v/1", "psl",
           "video", "CC BY 4.0", "Javaid et al. (Bahria University Karachi). Mendeley Data v1, doi:10.17632/m3m9924p3v.1", True,
           "7 affective expressions x 100 people. Facial/affect data, NOT a word vocabulary: useful for non-manual features only."),
    Source("psl_dictionary", "PSL dictionary scraper pipeline", "https://github.com/Mustafahubs/psl-sign-language-dataset", "psl",
           "video", "Code: MIT. Content (videos, glosses): belongs to PSL organisation; no data licence granted", "psl.org.pk", False,
           "Do NOT redistribute or train a shipped model on scraped content without written permission from psl.org.pk."),
    Source("wlasl", "WLASL", "https://github.com/dxli94/WLASL", "asl", "video", "UNVERIFIED", "Li et al., WACV 2020", False,
           "Separate ASL track only. Licence/usage terms not yet read: verify before any use. Never mix with PSL labels."),
]}

def as_rows():
    return [asdict(s) for s in SOURCES.values()]
