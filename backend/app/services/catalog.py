from flask import g, has_request_context
from .careers import GOALS
from .questions import QUESTIONS, TOPICS, CATEGORIES


def paths():
    if not has_request_context():
        return GOALS
    if not hasattr(g, "paths"):
        from ..routes.api import db
        g.paths = GOALS.copy()
        g.hidden = set()
        for row in db().career_paths.find():
            g.paths[row["_id"]] = (row["weights"], row["project"])
            if not row["active"]:
                g.hidden.add(row["_id"])
    return g.paths


def available():
    return {name: path for name, path in paths().items() if name not in g.hidden}


def choices():
    return [dict(name=name, skills=[CATEGORIES[k] for k in weights])
            for name, (weights, _) in available().items()]


def bank(skill):
    from ..routes.api import db
    stored = db().question_banks.find_one({"_id":skill})
    if stored:
        return stored["items"]
    return [dict(q=q, options=options, correct=right, topic=topic)
            for (q, options, right), topic in zip(QUESTIONS[skill], TOPICS[skill])]
