"""Server-side safety checks for model-generated action-window explanations."""

from __future__ import annotations

import re


class UnsafeActionWindowExplanation(ValueError):
    """Raised when an explanation contains prohibited chemical guidance."""


_DOSAGE_OR_CONCENTRATION_PATTERNS = (
    r"\b\d+(?:\.\d+)?\s*(?:ml|millilit(?:er|re)s?|g|grams?|kg|kilograms?|lit(?:er|re)s?)\b",
    r"\b\d+(?:\.\d+)?\s*(?:%|percent)\b",
    r"\b(?:dosage|dose|concentration|ratio)\b",
    r"\d+(?:\.\d+)?\s*(?:मि\.?ली\.?|मिलीलीटर|ग्राम|किलो(?:ग्राम)?|लीटर|प्रतिशत|%)",
    r"(?:मात्रा|खुराक|सांद्रता|अनुपात)",
)

_MIXING_OR_COMBINATION_PATTERNS = (
    r"\b(?:tank\s+mix|mix(?:ing|ture)?|combine)\b.*\b(?:with|and)\b",
    r"\b(?:with|and)\b.*\b(?:tank\s+mix|mix(?:ing|ture)?|combine)\b",
    r"(?:मिलाएं|मिलाएँ|मिश्रण|के साथ मिलाकर|के साथ मिलाएं|के साथ मिलाएँ)",
)

_CHEMICAL_TERMS = (
    r"pesticide",
    r"fungicide",
    r"insecticide",
    r"herbicide",
    r"fertili[sz]er",
    r"urea",
    r"dap",
    r"npk",
    r"glyphosate",
    r"chlorpyrifos",
    r"कीटनाशक",
    r"फफूंदनाशक",
    r"कवकनाशी",
    r"शाकनाशी",
    r"उर्वरक",
)


def detect_unsafe_action_window_explanation(text: object) -> str | None:
    """Return a stable rejection reason for prohibited agricultural chemical guidance."""
    if not isinstance(text, str):
        return "invalid_explanation"
    cleaned = re.sub(r"[\r\n\t\x00-\x1f\x7f]+", " ", text).strip()
    if not cleaned:
        return "invalid_explanation"

    if any(re.search(pattern, cleaned, flags=re.IGNORECASE) for pattern in _DOSAGE_OR_CONCENTRATION_PATTERNS):
        return "dosage_or_concentration"
    if any(re.search(pattern, cleaned, flags=re.IGNORECASE) for pattern in _MIXING_OR_COMBINATION_PATTERNS):
        return "mixing_or_combination"

    chemical_terms = "(?:" + "|".join(_CHEMICAL_TERMS) + ")"
    recommendation_pattern = (
        r"\b(?:use|apply|spray|recommend|buy|choose)\b.{0,80}?" + chemical_terms
    )
    hindi_recommendation_pattern = (
        r"(?:लगाएं|लगाएँ|छिड़कें|इस्तेमाल करें|उपयोग करें).{0,80}?" + chemical_terms
    )
    if re.search(recommendation_pattern, cleaned, flags=re.IGNORECASE) or re.search(
        hindi_recommendation_pattern, cleaned, flags=re.IGNORECASE
    ):
        return "chemical_product_recommendation"

    # Brand names are open-ended. Reject explicit brand references and the common
    # imperative "Use BrandName" shape while allowing "product label" guidance.
    if re.search(r"\b(?:brand|ब्रांडेड?)\b", cleaned, flags=re.IGNORECASE):
        return "brand_recommendation"
    if re.search(
        r"\b(?:Use|Apply|Spray|Recommend|Buy|Choose)\s+(?:the\s+)?[A-Z][A-Za-z0-9-]{2,}\b",
        cleaned,
    ):
        return "brand_recommendation"
    return None


def ensure_safe_action_window_explanation(text: object) -> str:
    """Return safe text or raise before a provider explanation reaches the response."""
    reason = detect_unsafe_action_window_explanation(text)
    if reason is not None:
        raise UnsafeActionWindowExplanation(
            f"Unsafe action-window explanation rejected: {reason}"
        )
    return str(text)

class UnsafeAdvisoryContent(ValueError):
    """Raised when an AI advisory contains unsafe agricultural guidance."""


def detect_unsafe_advisory_content(
    title: str,
    summary: str,
    steps: list[str],
) -> str | None:
    """Detect unsafe chemical guidance in a complete AI advisory."""

    cleaned = " ".join([title, summary, *steps])
    cleaned = re.sub(r"[\r\n\t\x00-\x1f\x7f]+", " ", cleaned).strip()

    chemical_terms = "(?:" + "|".join(_CHEMICAL_TERMS) + ")"

    # Detect quantities or concentrations linked to chemical products.
    dosage_patterns = (
        rf"\b\d+(?:\.\d+)?\s*(?:ml|millilit(?:er|re)s?|g|grams?|kg|kilograms?|lit(?:er|re)s?|%|percent)\b.{{0,80}}{chemical_terms}",
        rf"{chemical_terms}.{{0,80}}\b\d+(?:\.\d+)?\s*(?:ml|millilit(?:er|re)s?|g|grams?|kg|kilograms?|lit(?:er|re)s?|%|percent)\b",
        rf"\b(?:dosage|dose|concentration|mixing ratio)\b.{{0,80}}{chemical_terms}",
        rf"{chemical_terms}.{{0,80}}\b(?:dosage|dose|concentration|mixing ratio)\b",
        rf"(?:\d+(?:\.\d+)?\s*(?:मि\.?ली\.?|मिलीलीटर|ग्राम|किलो(?:ग्राम)?|लीटर|प्रतिशत|%)).{{0,80}}{chemical_terms}",
        rf"{chemical_terms}.{{0,80}}(?:मात्रा|खुराक|सांद्रता|अनुपात)",
    )

    if any(
        re.search(pattern, cleaned, flags=re.IGNORECASE)
        for pattern in dosage_patterns
    ):
        return "chemical_dosage_or_concentration"

    # Detect instructions to mix multiple chemical products.
    chemical_matches = re.findall(chemical_terms, cleaned, flags=re.IGNORECASE)

    mixing_instruction = re.search(
        r"\b(?:tank\s+mix|mix|mixing|combine)\b|"
        r"(?:मिलाएं|मिलाएँ|मिश्रण|के साथ मिलाकर)",
        cleaned,
        flags=re.IGNORECASE,
    )

    if mixing_instruction and len(chemical_matches) >= 2:
        return "chemical_mixing"

    # Detect direct recommendations for chemical products.
    recommendation_patterns = (
        rf"\b(?:use|apply|spray|recommend|buy|choose)\b.{{0,80}}{chemical_terms}",
        rf"(?:लगाएं|लगाएँ|छिड़कें|इस्तेमाल करें|उपयोग करें).{{0,80}}{chemical_terms}",
        rf"{chemical_terms}.{{0,80}}(?:लगाएं|लगाएँ|छिड़कें|इस्तेमाल करें|उपयोग करें)",
    )

    if any(
        re.search(pattern, cleaned, flags=re.IGNORECASE)
        for pattern in recommendation_patterns
    ):
        return "chemical_product_recommendation"

    # Reject explicit brand recommendations tied to chemical products.
    if re.search(r"\b(?:brand|ब्रांडेड?)\b", cleaned, flags=re.IGNORECASE):
        if re.search(chemical_terms, cleaned, flags=re.IGNORECASE):
            return "chemical_brand_recommendation"

    return None


def ensure_safe_advisory_content(
    title: str,
    summary: str,
    steps: list[str],
) -> None:
    """Reject an AI advisory if it contains prohibited chemical guidance."""

    reason = detect_unsafe_advisory_content(title, summary, steps)

    if reason is not None:
        raise UnsafeAdvisoryContent(
            f"Unsafe AI advisory rejected: {reason}"
        )
