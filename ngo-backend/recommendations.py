"""Explainable resource recommendations for an NGO's open requests.

The score is a weighted blend of category fit, semantic text overlap, city,
quantity coverage and expiry pressure. It runs entirely in Python, so it works
with no AI credentials; the frontend can then ask the AI Gateway to re-rank the
shortlist and add a natural-language reason for each item.
"""

import re
from datetime import date

from fastapi import APIRouter, Depends, HTTPException

from auth import approved
from database import query

router = APIRouter()

# Categories that are worth suggesting to each other when there is no exact hit.
RELATED_CATEGORIES = {
    "food": {"household"},
    "household": {"food", "clothing", "health", "education", "shelter"},
    "health": {"household"},
    "education": {"household"},
    "clothing": {"shelter", "household"},
    "shelter": {"clothing", "household"},
}

STOP_WORDS = {
    "a", "an", "and", "the", "of", "for", "with", "in", "on", "to", "at", "by",
    "item", "items", "new", "used", "good", "quality", "kg", "kgs", "gram",
    "grams", "litre", "litres", "liter", "liters", "piece", "pieces", "pc",
    "pcs", "pack", "packs", "packet", "packets", "box", "boxes", "bag", "bags",
}

MAX_REASONS = 4


def _normalise(text):
    return re.sub(r"[^a-z0-9 ]+", " ", (text or "").lower()).strip()


def _tokens(text):
    words = []
    for word in _normalise(text).split():
        if word in STOP_WORDS or len(word) < 2:
            continue
        # Collapse simple plurals so "notebooks" matches "notebook".
        if len(word) > 3 and word.endswith("s"):
            word = word[:-1]
        words.append(word)
    return words


def _coverage(need_tokens, resource_tokens):
    if not need_tokens:
        return 0.0
    resource_set = set(resource_tokens)
    hits = 0
    for token in need_tokens:
        if token in resource_set:
            hits += 1
        elif any(token in other or other in token for other in resource_set):
            hits += 0.7
    return min(1.0, hits / len(need_tokens))


def _trigrams(text):
    padded = f"  {_normalise(text)}  "
    return {padded[i:i + 3] for i in range(max(0, len(padded) - 2))}


def _dice(a, b):
    left, right = _trigrams(a), _trigrams(b)
    if not left or not right:
        return 0.0
    return 2 * len(left & right) / (len(left) + len(right))


def text_similarity(need_item, resource_title):
    name = (resource_title or "").strip().lower()
    # The resource title is short; also compare against the need item so a
    # two-word title like "Rice bags" can still match "Rice and pulses".
    coverage = _coverage(_tokens(need_item), _tokens(resource_title))
    dice = max(_dice(need_item, resource_title), _dice(need_item, name))
    return 0.65 * coverage + 0.35 * dice


def _days_until(expiry):
    if not expiry:
        return None
    if isinstance(expiry, str):
        try:
            expiry = date.fromisoformat(expiry)
        except ValueError:
            return None
    return (expiry - date.today()).days


def _city_key(city):
    return re.sub(r"[^a-z ]+", "", (city or "").lower()).strip()


def score_resource(need, resource):
    """Return (score 0-100, reasons, band) for one candidate."""
    raw = 0.0
    reasons = []

    need_tokens = _tokens(need.get("item"))
    similarity = text_similarity(need.get("item"), resource.get("title"))
    raw += similarity * 30
    if similarity >= 0.45:
        reasons.append(f'Title closely matches “{need.get("item")}”')

    need_category = (need.get("category") or "").lower()
    resource_category = (resource.get("category") or "").lower()
    if need_category and need_category == resource_category:
        raw += 30
        reasons.append(f"Same category: {resource_category}")
    elif resource_category in RELATED_CATEGORIES.get(need_category, set()):
        raw += 12
        reasons.append(f"Related category: {resource_category}")

    need_city = _city_key(need.get("city"))
    resource_city = _city_key(resource.get("pickup_location"))
    if need_city and resource_city:
        if need_city == resource_city or need_city in resource_city or resource_city in need_city:
            raw += 18
            reasons.append(f"Pickup in {resource.get('pickup_location')}")
        else:
            raw += 4
    else:
        raw += 9

    need_quantity = need.get("quantity")
    resource_quantity = resource.get("quantity") or 0
    if need_quantity:
        ratio = min(1.0, resource_quantity / need_quantity)
        raw += ratio * 10
        if ratio >= 1:
            reasons.append(f"Covers your full quantity ({need_quantity})")
        elif ratio >= 0.25:
            reasons.append(f"Partially covers {resource_quantity} of {need_quantity}")
    else:
        raw += 6

    days = _days_until(resource.get("expiry_date"))
    if days is not None:
        if days <= 0:
            raw += 0
        elif days <= 14:
            raw += 6
            reasons.append(f"Expires in {days} day{'s' if days != 1 else ''} — collect soon")
        elif days <= 30:
            raw += 3
            reasons.append(f"Expires in {days} days")

    score = round(min(100, raw / 94 * 100))
    if score >= 70:
        band = "strong"
    elif score >= 45:
        band = "good"
    else:
        band = "possible"

    return score, reasons[:MAX_REASONS], band


def _candidates(exclude_owner_id):
    return query(
        """select id,title,category,quantity,pickup_location,expiry_date,status
           from resources
           where status='available'
             and (expiry_date is null or expiry_date >= current_date)
             and owner_id <> :me""",
        me=exclude_owner_id,
    )


def _rank(need, resources):
    ranked = []
    for resource in resources:
        score, reasons, band = score_resource(need, resource)
        ranked.append({**resource, "score": score, "reasons": reasons, "band": band})
    ranked.sort(key=lambda item: (-item["score"], item["id"]))
    return ranked


def _owned_need(need_id, ngo_id):
    rows = query(
        """select id,item,category,quantity,city,urgency,status
           from needs where id=:id and ngo_id=:me""",
        id=need_id,
        me=ngo_id,
    )
    if not rows:
        raise HTTPException(404, "Request not found")
    return rows[0]


@router.get("/needs/{need_id}/recommendations")
def recommendations(need_id: int, ngo=Depends(approved)):
    """Ranked, explained resources for one of the caller's open requests."""
    need = _owned_need(need_id, ngo["id"])
    ranked = _rank(need, _candidates(ngo["id"]))
    return {"need": need, "resources": ranked[:12]}


@router.get("/recommendations")
def recommendations_overview(ngo=Depends(approved)):
    """Top picks across the caller's open requests, for the dashboard."""
    needs = query(
        """select id,item,category,quantity,city,urgency,status
           from needs
           where ngo_id=:me and status='open'
           order by case urgency when 'high' then 1 when 'medium' then 2 else 3 end,
                    id desc
           limit 4""",
        me=ngo["id"],
    )
    resources = _candidates(ngo["id"])
    groups = []
    for need in needs:
        ranked = [item for item in _rank(need, resources) if item["score"] >= 40]
        if ranked:
            groups.append({"need": need, "resources": ranked[:3]})
    return {"groups": groups}
