"""
Reference-list cross-check (Module 4/5, lightweight version).

Gemini reads the box. This service then compares what Gemini read against a small,
hand-checked list of medicines (app/data/medicines.json) and reports how well the two
sources agree. It never changes Gemini's output. It only adds a `verification` block.

Design rule:
- BRAND matching is fuzzy (forgiving of spelling and transliteration differences).
- INGREDIENT matching is strict (this is the safety check, so a doubt is flagged
  instead of being smoothed over).
"""
import difflib
import json
import logging
import re
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from ..schemas.analysis import MedicineAnalysis, ReferenceVerification

logger = logging.getLogger("medvoice.reference")

DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "medicines.json"

# 0-1 similarity needed to treat two brand names as the same product.
BRAND_MATCH_THRESHOLD = 0.85

_STRENGTH_RE = re.compile(r"(\d+(?:\.\d+)?)\s*(mg|mcg|µg|μg|g|ml|iu|%)", re.IGNORECASE)

# Words that describe the pack, not the brand ("Panadol Tablets" == "Panadol").
_FORM_WORDS = {
    "tablet", "tablets", "tab", "tabs", "capsule", "capsules", "cap", "caps",
    "syrup", "suspension", "drops", "cream", "gel", "ointment", "injection",
    "film", "coated", "sachet", "sachets", "bp", "usp", "ip",
}

# Salt / hydrate words: "Diclofenac Sodium" and "Diclofenac" are the same ingredient.
_SALT_WORDS = {
    "sodium", "potassium", "hydrochloride", "dihydrochloride", "hcl", "hydrobromide",
    "besilate", "besylate", "maleate", "succinate", "tartrate", "trihydrate",
    "dihydrate", "monohydrate", "anhydrous", "bp", "usp", "ip",
}

# Different names for the same ingredient.
_SYNONYMS = {
    "acetaminophen": "paracetamol",
    "amoxycillin": "amoxicillin",
    "clavulanate": "clavulanic acid",
    "acetylsalicylic acid": "aspirin",
    "asa": "aspirin",
}

_UNIT_TO_MG = {"g": 1000.0, "mg": 1.0, "mcg": 0.001, "µg": 0.001, "μg": 0.001}

_STRENGTH_NOTE = (
    "The strength read from the photo is not one we have listed for this product.",
    "تصویر سے پڑھی گئی مقدار ہماری فہرست میں اس دوا کے لیے درج نہیں۔",
)

# status -> (English message, Urdu message)
# Have a native Urdu speaker review the Urdu wording.
_MESSAGES = {
    "matched": (
        "The name and active ingredient match our reference list.",
        "نام اور فعال جزو ہماری حوالہ فہرست سے میل کھاتے ہیں۔",
    ),
    "partial": (
        "We found this name in our reference list, but some details could not be confirmed. "
        "Please check with a pharmacist.",
        "یہ نام ہماری فہرست میں ملا، لیکن کچھ تفصیلات کی تصدیق نہیں ہو سکی۔ "
        "براہ کرم فارماسسٹ سے پوچھ لیں۔",
    ),
    "conflict": (
        "The name and active ingredient read from the photo do not agree with our reference list. "
        "Please retake the photo and ask a pharmacist.",
        "تصویر سے پڑھا گیا نام اور فعال جزو ہماری فہرست سے مطابقت نہیں رکھتے۔ "
        "براہ کرم دوبارہ تصویر لیں اور فارماسسٹ سے پوچھیں۔",
    ),
    "ingredient_only": (
        "This brand is not in our reference list, but the active ingredient is recognised. "
        "Information is read from the label.",
        "یہ برانڈ ہماری فہرست میں نہیں، لیکن اس کا فعال جزو پہچانا گیا ہے۔ "
        "معلومات ڈبے کی تحریر سے لی گئی ہیں۔",
    ),
    "not_found": (
        "This medicine is not in our reference list. Everything shown is read from the label only. "
        "Please confirm with a pharmacist.",
        "یہ دوا ہماری فہرست میں شامل نہیں۔ تمام معلومات صرف ڈبے کی تحریر سے لی گئی ہیں۔ "
        "براہ کرم فارماسسٹ سے تصدیق کریں۔",
    ),
}


# ---------------------------------------------------------------- normalisation

def normalize_brand(text: str) -> str:
    """'Panadol Extra 500mg Tablets' -> 'panadol extra'."""
    text = _STRENGTH_RE.sub(" ", (text or "").lower())
    text = re.sub(r"[^a-z0-9]+", " ", text)
    return " ".join(w for w in text.split() if w not in _FORM_WORDS)


def normalize_ingredient(text: str) -> str:
    """'Diclofenac Sodium' -> 'diclofenac'; 'Acetaminophen' -> 'paracetamol'."""
    text = _STRENGTH_RE.sub(" ", (text or "").lower())
    text = re.sub(r"[^a-z0-9 ]+", " ", text)
    tokens = text.split()
    kept = [t for t in tokens if t not in _SALT_WORDS]
    name = " ".join(kept or tokens)  # if only salt words were present, keep them
    return _SYNONYMS.get(name, name)


def split_ingredients(text: str) -> List[str]:
    """'Paracetamol 500mg & Caffeine 65mg' -> ['paracetamol', 'caffeine']."""
    text = _STRENGTH_RE.sub(" ", (text or "").lower())
    parts = re.split(r"\s*(?:&|\+|,|/|;|\band\b|\bwith\b)\s*", text)
    names = [normalize_ingredient(p) for p in parts if p.strip()]
    return [n for n in dict.fromkeys(names) if n]  # unique, order kept


def parse_strength(text: str) -> Tuple[Tuple[float, str], ...]:
    """'500 mg / 65 mg' -> ((65.0, 'mg'), (500.0, 'mg')). Grams and micrograms become mg."""
    parts = []
    for number, unit in _STRENGTH_RE.findall(text or ""):
        value, unit = float(number), unit.lower()
        if unit in _UNIT_TO_MG:
            value, unit = value * _UNIT_TO_MG[unit], "mg"
        parts.append((round(value, 4), unit))
    return tuple(sorted(parts))


def _similarity(a: str, b: str) -> float:
    return difflib.SequenceMatcher(None, a, b).ratio()


# -------------------------------------------------------------------- service

class ReferenceService:
    def __init__(self, entries: Optional[List[dict]] = None) -> None:
        raw = entries if entries is not None else self._load_file(DATA_FILE)
        self._records = [self._prepare(entry) for entry in raw]

        unverified = sum(1 for e in raw if "UNVERIFIED" in str(e.get("source", "")).upper())
        if unverified:
            logger.warning(
                "Reference list: %d of %d entries are still marked UNVERIFIED. "
                "Check each against the box or leaflet and update its 'source'.",
                unverified, len(raw),
            )

    @staticmethod
    def _load_file(path: Path) -> List[dict]:
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            logger.error("Could not load reference list %s: %s", path, exc)
            return []

    @staticmethod
    def _prepare(entry: dict) -> Dict:
        return {
            "entry": entry,
            "aliases": [a for a in (normalize_brand(b) for b in entry.get("brands", [])) if a],
            "ingredients": [normalize_ingredient(i) for i in entry.get("ingredients", [])],
            "strengths": {s for s in (parse_strength(x) for x in entry.get("strengths", [])) if s},
        }

    # ---- comparisons

    def _best_brand_match(self, brand: str) -> Tuple[Optional[Dict], float]:
        if not brand:
            return None, 0.0
        best, best_score = None, 0.0
        for record in self._records:
            for alias in record["aliases"]:
                score = 1.0 if alias == brand else _similarity(alias, brand)
                if score > best_score:
                    best, best_score = record, score
        return (best, best_score) if best_score >= BRAND_MATCH_THRESHOLD else (None, best_score)

    @staticmethod
    def _compare_ingredients(read: List[str], reference: List[str]) -> str:
        """Strict comparison. Returns match / partial / conflict / unknown."""
        if not read:
            return "unknown"
        read_in_ref = [r for r in read if r in reference]
        ref_in_read = [r for r in reference if r in read]
        if len(read_in_ref) == len(read) and len(ref_in_read) == len(reference):
            return "match"
        if read_in_ref:
            return "partial"
        return "conflict"

    @staticmethod
    def _compare_strength(read: Tuple, reference: set) -> str:
        if not read or not reference:
            return "unknown"
        return "match" if read in reference else "unlisted"

    def _find_by_ingredients(self, read: List[str]) -> Optional[Dict]:
        if not read:
            return None
        for record in self._records:
            if set(record["ingredients"]) == set(read):
                return record
        return None

    # ---- public API

    def verify(self, analysis: MedicineAnalysis) -> ReferenceVerification:
        info = analysis.en  # compare using the English (Latin script) reading
        brand = normalize_brand(info.brandName)
        read_ingredients = split_ingredients(info.genericName)
        read_strength = parse_strength(info.dosageStrength)

        record, score = self._best_brand_match(brand)
        if record is not None:
            ingredient_check = self._compare_ingredients(read_ingredients, record["ingredients"])
            strength_check = self._compare_strength(read_strength, record["strengths"])
            if ingredient_check == "conflict":
                status = "conflict"
            elif ingredient_check == "match" and strength_check in ("match", "unknown"):
                status = "matched"
            else:
                status = "partial"
            return self._build(status, record, score, ingredient_check, strength_check)

        # Brand not in the list: can the active ingredient still be recognised?
        ingredient_record = self._find_by_ingredients(read_ingredients)
        if ingredient_record is not None:
            return self._build("ingredient_only", ingredient_record, 0.0, "match", "unknown")

        return self._build("not_found", None, score, "unknown", "unknown")

    @staticmethod
    def _build(status: str, record: Optional[Dict], score: float,
               ingredient_check: str, strength_check: str) -> ReferenceVerification:
        message_en, message_ur = _MESSAGES[status]
        if status == "partial" and strength_check == "unlisted":
            message_en += " " + _STRENGTH_NOTE[0]
            message_ur += " " + _STRENGTH_NOTE[1]

        entry = record["entry"] if record else {}
        brands = entry.get("brands") or [""]
        return ReferenceVerification(
            status=status,
            message_en=message_en,
            message_ur=message_ur,
            matched_name=brands[0] if status in ("matched", "partial", "conflict") else "",
            brand_score=round(score, 2),
            ingredient_check=ingredient_check,
            strength_check=strength_check,
            reference_category=entry.get("category", ""),
            reference_ingredients=list(record["ingredients"]) if record else [],
            reference_strengths=list(entry.get("strengths", [])),
        )


reference_service = ReferenceService()