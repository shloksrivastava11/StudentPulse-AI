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


def test_management(platform):
    c,a,s,m=platform
    for path in ("summary","reports/activity","reports/interviews","reports/assessments","reports/classrooms","catalog","bank/sql"):
        assert c.get("/api/admin/"+path,headers=s).status_code==403
        assert c.get("/api/admin/"+path,headers=m).status_code==403
        assert c.get("/api/admin/"+path,headers=a).status_code==200
    rooms=c.get("/api/admin/reports/classrooms",headers=a).json
    assert len(rooms[0]["students"])==5
    assert c.post("/api/support",headers=s,json=dict(kind="Complaint",message="Check grade")).status_code==200
    ticket=c.get("/api/support",headers=a).json[0]
    assert not c.get("/api/support",headers=m).json
    assert c.put("/api/admin/support/"+ticket["id"],headers=a,json=dict(status="Resolved",reply="Done")).status_code==200
    assert c.get("/api/support",headers=s).json[0]["reply"]=="Done"
    assert c.get("/api/admin/summary",headers=a).json["tickets"]==0
    aid=c.get("/api/me",headers=a).json["id"]
    assert c.put("/api/admin/accounts/"+aid,headers=a,json=dict(active=False)).status_code==400
    uid=c.get("/api/me",headers=s).json["id"]
    path="/api/admin/accounts/"+uid
    assert c.put(path,headers=a,json=dict(active=False)).status_code==200
    assert c.get("/api/me",headers=s).status_code==401
    assert c.post("/api/login",json=dict(email="kabir@example.com",password="Pulse1234")).status_code==403
    assert c.put(path,headers=a,json=dict(active=True)).status_code==200
    assert c.get("/api/me",headers=s).status_code==401
    assert c.post("/api/login",json=dict(email="kabir@example.com",password="Pulse1234")).status_code==200
    assert c.get("/api/admin/reports/activity",headers=a).json
    response=c.put("/api/admin/settings",headers=a,json=dict(name="Admin User",current="AdminPulse123",password="AnotherPass123"))
    assert response.json["user"]["name"]=="Admin User"
    assert c.get("/api/me",headers=a).status_code==401


def test_catalog_and_reports(platform):
    c,a,s,m=platform
    path="/api/admin/catalog"
    category=dict(name="Test Role",weights=dict(sql=25,coding=25,git=25,dsa=25),project="Build a dashboard.",active=True)
    assert c.put(path,headers=a,json=category).status_code==200
    assert c.put("/api/career-goal",headers=s,json=dict(goal="Test Role")).status_code==200
    bank=c.get("/api/admin/bank/sql",headers=a).json
    bank[0]["q"]="Custom SQL question?"
    assert c.put("/api/admin/bank/sql",headers=a,json=dict(items=bank)).status_code==200
    quiz=c.post("/api/assessment/sql/start",headers=s).json
    assert bank[0]["q"] in [r["q"] for r in quiz["questions"]]
    assert c.post("/api/assessment/sql",headers=s,json=dict(token=quiz["token"],answers=[0]*4)).status_code==200
    assert c.get("/api/admin/reports/assessments",headers=a).json[0]["goal"]=="Test Role"
    interview="/api/interview?goal=Test%20Role"
    session=c.put(interview,headers=s).json["session"]
    assert c.post(interview,headers=s,json=dict(version=session["version"],answer="A")).status_code==200
    assert len(c.get("/api/admin/reports/interviews",headers=a).json[0]["rounds"])==1
    assert c.put(path,headers=a,json={**category,"active":False}).status_code==200
    assert "Test Role" not in [r["name"] for r in c.get("/api/me",headers=s).json["careerGoals"]]
