from typing import List, Literal
from pydantic import BaseModel, Field
from .response import ImageMetadata


class MedicineInfo(BaseModel):
    """
    One language version of the medicine information.

    Field names are camelCase on purpose: they match the keys already used by the
    frontend sample data (frontend/src/data/sampleMedicines.js), so the React
    components can render the real result without any renaming.

    Convention: when something is not printed on the packaging, the model returns
    an empty string "" (or an empty list []), never a guess.
    """

    brandName: str = Field(description="Brand name exactly as printed on the packaging.")
    genericName: str = Field(
        description="Active ingredient(s) as printed on the packaging, e.g. 'Paracetamol & Caffeine'. Empty string if not visible."
    )
    dosageStrength: str = Field(
        description="Strength as printed, e.g. '500 mg / 65 mg'. Empty string if not visible."
    )
    form: str = Field(description="Dosage form, e.g. 'Tablet', 'Syrup', 'Capsule'. Empty string if unknown.")
    category: str = Field(
        description="Short plain-language category, e.g. 'Pain and fever relief'. Empty string if unsure."
    )
    manufacturer: str = Field(description="Manufacturer as printed. Empty string if not visible.")
    uses: List[str] = Field(description="What the medicine is generally used for. Maximum 3 short items.")
    dosageInstructions: str = Field(
        description=(
            "How to take it. Use the packaging text if it is printed. Otherwise the usual ADULT regimen "
            "for this medicine, starting with 'Usual adult use:'. If there is no well-established regimen "
            "(prescription or dose-sensitive medicine, children's medicine, or any doubt), use exactly: "
            "'Dose depends on your condition. Please consult your doctor or pharmacist before taking this medicine.'"
        )
    )
    times: List[Literal["morning", "afternoon", "night"]] = Field(
        description=(
            "Times of day, from the packaging or from the usual regimen when it is a fixed daily schedule. "
            "'twice daily' -> ['morning','night']; 'three times daily' -> ['morning','afternoon','night']. "
            "Empty list for 'as needed', every-N-hours schedules, doctor-dependent doses, or when unsure."
        )
    )
    withFood: Literal["with_food", "empty_stomach", "either", "not_stated"] = Field(
        description=(
            "Food instruction, from the packaging or from the well-established usual way of taking this "
            "medicine. 'not_stated' when unsure."
        )
    )
    precautions: List[str] = Field(description="Key warnings and precautions. Maximum 4 short items.")
    sideEffects: List[str] = Field(description="Common side effects. Maximum 3 short items.")
    storage: str = Field(
        description=(
            "Storage instructions as printed on the packaging. If none are printed, the standard general advice: "
            "'Store in a cool, dry place, away from direct sunlight, below 30°C. Keep out of reach of children.' "
            "Empty string only when readable is false."
        )
    )


class MedicineAnalysis(BaseModel):
    """Structured result returned by Gemini for one packaging photo."""

    readable: bool = Field(
        description="False if no medicine packaging is visible or the photo is too blurry, dark or cropped to read."
    )
    confidence: Literal["high", "medium", "low"] = Field(
        description="high = brand, ingredient and strength clearly legible; low = mostly unclear."
    )
    notes: str = Field(
        description=(
            "If readable is false: one short sentence in simple English telling the user how to retake the photo. "
            "If readable is true: empty string, or a short note about anything that was hard to read."
        )
    )
    dosageSource: Literal["packaging", "general", "consult_doctor"] = Field(
        description=(
            "Where dosageInstructions, times and withFood come from: 'packaging' = printed on the packaging; "
            "'general' = the usual adult regimen for this medicine (NOT from the packaging); "
            "'consult_doctor' = no standard regimen, the user is told to consult a doctor or pharmacist. "
            "Use 'consult_doctor' when readable is false."
        )
    )
    en: MedicineInfo = Field(description="Information in simple English.")
    ur: MedicineInfo = Field(description="The same information in simple spoken Urdu (Urdu script).")


class ReferenceVerification(BaseModel):
    """
    Result of cross-checking what Gemini read against our reference list.

    This is NOT part of MedicineAnalysis on purpose: MedicineAnalysis is the schema sent
    to Gemini, and Gemini must never fill in (or influence) the verification.
    """

    status: Literal["matched", "partial", "conflict", "ingredient_only", "not_found"]
    message_en: str
    message_ur: str
    matched_name: str = ""
    brand_score: float = 0.0
    ingredient_check: Literal["match", "partial", "conflict", "unknown"] = "unknown"
    strength_check: Literal["match", "unlisted", "unknown"] = "unknown"
    reference_category: str = ""
    reference_ingredients: List[str] = Field(default_factory=list)
    reference_strengths: List[str] = Field(default_factory=list)


class AnalyzeSuccessResponse(BaseModel):
    """Response of POST /api/analyze."""

    success: bool = True
    message: str = "Medicine packaging analyzed successfully."
    data: MedicineAnalysis
    image: ImageMetadata
    verification: ReferenceVerification
