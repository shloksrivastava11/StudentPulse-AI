import mongomock
import pytest
from app import create_app
from demo_data import seed

@pytest.fixture
def platform():
    app=create_app({"MONGODB_URI":"","GEMINI_API_KEY":"","OPENAI_API_KEY":"","LOCAL_MODEL":"","TESTING":True})
    app.extensions["mongo"]=mongomock.MongoClient()
    seed(app.extensions["mongo"][app.config["MONGODB_DB"]])
    c=app.test_client()
    def login(name,password="Pulse1234"):
        data=c.post("/api/login",json=dict(email=name+"@example.com",password=password)).json
        return {"Authorization":"Bearer "+data["token"]}
    return c,login("admin","AdminPulse123"),login("kabir"),login("arjun")

import json
from time import time
import httpx
from app.services import mcq


def test_import_requires_mentor_key():
    rows = mcq.extract("1. Sum of 1 and 1?\nA) 1\nB) 2\nC) 3\nD) 4", 1)
    assert rows[0]["correct"] is None
    with pytest.raises(ValueError):
        mcq.validate(rows)


def test_generate_and_grade(platform, monkeypatch):
    c, _, student, mentor = platform
    rows = [dict(q="Sum of 1 and 1?", options=list("1234"), correct=1)]

    def fake_post(url, **kwargs):
        part = kwargs["json"]["contents"][0]["parts"][0]
        assert part["inlineData"] == {"mimeType":"application/pdf", "data":"JVBERg=="}
        return httpx.Response(200, json={"candidates":[{"content":{"parts":[{"text":json.dumps(rows)}]}}]})

    monkeypatch.setattr(httpx, "post", fake_post)
    with c.application.app_context():
        assert mcq.generate(b"%PDF", 1) == rows
    room = c.get("/api/my-classrooms", headers=student).json[0]["id"]
    base = "/api/classrooms/" + room
    assert c.post(base+"/mcq-draft", headers=student).status_code == 403
    papers = base + "/papers"
    data = dict(title="Addition", minutes=30, start=int(time()), mcqs=json.dumps(rows))
    assert c.post(papers, headers=mentor, data=data).status_code == 200
    items = c.get(papers, headers=student).json["items"]
    item = next(x for x in items if x["title"] == "Addition")
    assert "mcqs" not in item
    path = papers + "/" + item["id"]
    def post(action, answer=""):
        return c.post(path+"/"+action, headers=student, json=dict(answer=answer))
    assert "correct" not in post("start").json["mcqs"][0]
    assert post("save","X").status_code == 400
    assert post("save","A").status_code == 200
    assert post("start").json["answer"] == "A"
    assert post("finish","B").status_code == 200
    assert post("finish","A").status_code == 409
    result = c.get(papers, headers=mentor).json["items"]
    assert next(x for x in result if x["id"] == item["id"])["rows"][0]["mark"] == 1
