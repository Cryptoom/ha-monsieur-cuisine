"""Aufbereitung von Einkaufsliste und Wochenplaner – ohne HA-Abhängigkeit.

Reine Datenlogik (gut testbar). Die HA-Plattformen ``todo.py``/``calendar.py``
wickeln das Ergebnis nur noch in ``TodoItem`` bzw. ``CalendarEvent``.

Formate (am echten Konto bestätigt, Details in ``claude/api.md``):
  * Einkaufsliste: ``shoppingListRecipes[].recipe.ingredients[]`` (verschachtelt)
    plus ``shoppingListCustomItems[]`` (flach, ohne Einheit/Kategorie).
    ``amount`` ist eine Zeichenkette und kann Unicode-Brüche enthalten (½, ¼) –
    niemals naiv in eine Zahl wandeln.
  * Wochenplaner: ``plannedTime`` = ``"YYYY-MM-DD HH:MM:SS"`` (Uhrzeit stets
    00:00:00) → nur der Tag zählt (Ganztagstermin).
"""
from __future__ import annotations

from collections import Counter
from collections.abc import Iterator
from dataclasses import dataclass, replace
from datetime import date, datetime, time, timedelta, tzinfo


@dataclass(frozen=True)
class ShoppingEntry:
    """Ein Eintrag der Einkaufsliste, quellenunabhängig aufbereitet."""

    uid: str | None   # "r:<id>" (Rezept-Zutat) oder "c:<id>" (freier Eintrag)
    summary: str      # Menge + Einheit + Name, Leeres weggelassen
    ticked: bool


@dataclass(frozen=True)
class PlannerEvent:
    """Ein geplantes Rezept als Tagesfach."""

    uid: str          # "wp:<id>"
    day: date
    title: str
    description: str | None


def join_text(*teile: str | float | int | None) -> str:
    """Teile mit Leerzeichen verbinden; leere/whitespace-Teile fallen weg."""
    return " ".join(t for t in (str(p).strip() for p in teile if p is not None) if t)


def _row_uid(kind: str, source_id: int | str | None) -> str | None:
    return f"{kind}:{source_id}" if source_id is not None and str(source_id).strip() else None


def _is_ticked(value: object) -> bool:
    return value is True or value == 1 or str(value).lower() in {"true", "1"}


def shopping_entries(shopping: dict | None) -> list[ShoppingEntry]:
    """Beide Quellen der Einkaufsliste in eine flache, sortierte Liste."""
    shopping = shopping or {}
    entries: list[ShoppingEntry] = []

    for eintrag in shopping.get("shoppingListRecipes") or []:
        rezept = eintrag.get("recipe") or {}
        zutaten = sorted(
            rezept.get("ingredients") or [],
            key=lambda z: ((z.get("ingredientCategory") or {}).get("order", 0), z.get("order", 0)),
        )
        for z in zutaten:
            name = z.get("name") or "?"
            entries.append(ShoppingEntry(
                uid=_row_uid("r", z.get("id")),
                summary=join_text(z.get("amount"), z.get("unit"), name) or name,
                ticked=_is_ticked(z.get("isTicked")),
            ))

    for c in shopping.get("shoppingListCustomItems") or []:
        name = c.get("name") or "?"
        entries.append(ShoppingEntry(
            uid=_row_uid("c", c.get("id")),
            summary=join_text(c.get("amount"), name) or name,  # freie Einträge ohne Einheit
            ticked=_is_ticked(c.get("isTicked")),
        ))
    # Keep ambiguous rows visible without assigning the same HA UID twice.
    counts = Counter(entry.uid for entry in entries)
    return [replace(entry, uid=None) if counts[entry.uid] > 1 else entry for entry in entries]


def plan_date(wert: str | None) -> date | None:
    """``"2026-10-15 00:00:00"`` → ``date(2026, 10, 15)`` (nur der Tag zählt)."""
    if not wert or len(wert) < 10:
        return None
    try:
        return date.fromisoformat(wert[:10])
    except ValueError:
        return None


def planner_event(eintrag: dict, language: str = "de-DE") -> PlannerEvent | None:
    """Einen Planer-Eintrag aufbereiten; ``None`` wenn kein gültiges Datum."""
    tag = plan_date(eintrag.get("plannedTime"))
    if tag is None:
        return None
    rezept = eintrag.get("recipe") or {}
    english = language.startswith("en")
    duration_label = "Duration" if english else "Dauer"
    url = rezept.get("url")
    if isinstance(url, str) and url.rstrip("/").endswith("/recipe/null"):
        url = None
    teile = [t for t in (
        url,
        f"{duration_label}: {rezept['duration']} min" if rezept.get("duration") else None,
    ) if t]
    return PlannerEvent(
        uid=f"wp:{eintrag.get('id')}",
        day=tag,
        title=rezept.get("name") or ("Recipe" if english else "Rezept"),
        description="\n".join(teile) or None,
    )


def planner_events(weekly_planner: list[dict] | None, language: str = "de-DE") -> list[PlannerEvent]:
    """Mehrere Planer-Einträge aufbereiten (ungültige überspringen)."""
    out: list[PlannerEvent] = []
    for eintrag in weekly_planner or []:
        if (ev := planner_event(eintrag, language)) is not None:
            out.append(ev)
    return out


def planner_windows(first_day: date, end_day: date, zone: tzinfo) -> Iterator[tuple[int, int]]:
    """Local midnight boundaries for [first_day, end_day), at most 30 elapsed days."""
    start = datetime.combine(first_day, time.min, zone)
    while start.date() < end_day:
        next_day = min(start.date() + timedelta(days=30), end_day)
        end = datetime.combine(next_day, time.min, zone)
        if end.timestamp() - start.timestamp() > 30 * 86400:
            # A fall-back transition adds an hour to a 30-day local window.
            end -= timedelta(days=1)
        yield int(start.timestamp()), int(end.timestamp())
        start = end
