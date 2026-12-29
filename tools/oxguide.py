"""Find the relevant part of a local guide without reading the whole manual."""

import re
from oxsession import ROOT

GUIDES = (
    "MODELLING.md",
    "README.md",
    *(path.relative_to(ROOT).as_posix() for path in sorted((ROOT / "docs").glob("*.md"))),
    "research_material/README.md",
    "AGENTS.md",
)


def sections():
    for name in GUIDES:
        lines = (ROOT / name).read_text(encoding="utf-8").splitlines()
        start = None
        fence = None
        for i, line in enumerate(lines + ["# "]):
            if fence:
                if line.strip() == fence:
                    fence = None
                continue
            if line.startswith(("```", "~~~")):
                fence = line[:3]
                continue
            heading = re.match(r"^#{1,6} +(.+|$)", line)
            if not heading:
                continue
            if start is not None:
                yield dict(at=f"{name}:{start+1}", end=i, title=title), lines[start+1:i]
            start, title = i, heading[1]


def guide(args):
    if args.section:
        if args.terms:
            raise ValueError("Give search terms or --section FILE:LINE")
        for entry, lines in sections():
            if entry["at"] == args.section:
                return dict(entry, text="\n".join(lines).strip())
        raise ValueError("No such heading. Search again with guide TOPIC.")
    if not 1 <= args.limit <= 30 or not args.terms:
        raise ValueError("Supply a topic and a limit from 1 to 30")
    terms = " ".join(args.terms).casefold().split()
    if not terms:
        raise ValueError("Supply a topic")
    matches = []
    for entry, lines in sections():
        title = entry["title"].casefold()
        body = "\n".join(lines).casefold()
        if not all(t in title or t in body for t in terms):
            continue
        rank = sum(t in title for t in terms)
        # Prefer one line that actually uses the requested terms together.
        best = max(enumerate(lines), key=lambda p: sum(t in p[1].casefold() for t in terms), default=None)
        if best and any(t in best[1].casefold() for t in terms):
            i, line = best
            rank += sum(t in line.casefold() for t in terms) / (1 + len(terms))
            first = min(line.casefold().index(t) for t in terms if t in line.casefold())
            start = max(0, first - 90)
            entry.update(line=int(entry["at"].rsplit(":", 1)[1]) + i + 1,
                         excerpt=("…" if start else "") + line[start:start+280] +
                         ("…" if len(line) > start+280 else ""))
        matches.append((rank, entry))
    matches.sort(key=lambda pair: -pair[0])
    return dict(total=len(matches), sections=[row for _, row in matches[:args.limit]])
