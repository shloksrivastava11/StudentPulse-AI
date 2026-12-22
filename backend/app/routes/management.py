from flask import Blueprint, jsonify, g, request
from bson import ObjectId
from pymongo.errors import PyMongoError
from werkzeug.security import check_password_hash, generate_password_hash
from .api import db, fail, body, text, login_required, now, session
from ..services.catalog import paths, bank
from ..services.questions import CATEGORIES

management = Blueprint('management', __name__, url_prefix='/api')
admin = login_required("admin")


@management.after_app_request
def audit(response):
    user = g.get("user")
    if user and request.method in ("POST","PUT","DELETE") and response.status_code < 300:
        event = request.endpoint.split(".")[-1]
        if event in ("attempt","start_assessment") and request.view_args.get("action") in ("save","hidden","exit"):
            return response
        try:
            db().activity.insert_one(dict(actor=user["name"], role=user["role"], at=now(),
                event=event.replace("_"," "), target=str(g.get("subject",""))))
        except PyMongoError:
            pass
    return response


@management.put('/admin/accounts/<uid>')
@admin
def account(uid):
    active = body().get("active")
    if type(active) is not bool or not ObjectId.is_valid(uid) or uid == str(g.user["_id"]):
        fail(400,"Choose another account and a valid status.")
    old = db().users.find_one_and_update({"_id":ObjectId(uid)},{"$set":{"active":active},"$inc":{"revision":1}})
    if not old:
        fail(404,"User not found.")
    g.subject = old["name"] + (" activated" if active else " deactivated")
    return jsonify(ok=True)


@management.put('/admin/settings')
@admin
def settings():
    data = body()
    update = dict(name=text(data,"name")[:80],phone=text(data,"phone")[:20])
    if not update["name"]:
        fail(400,"Name is required.")
    password = text(data,"password")
    if password:
        if len(password)<8 or not check_password_hash(g.user["password"],text(data,"current")):
            fail(400,"Check the current password and enter a new password of at least 8 characters.")
        update.update(password=generate_password_hash(password),revision=g.user.get("revision",0)+1)
    db().users.update_one({"_id":g.user["_id"]},{"$set":update})
    return session({**g.user,**update})


@management.get('/admin/catalog')
@admin
def catalog():
    return jsonify(skills=CATEGORIES, careers=[dict(name=n, weights=w, project=p, active=n not in g.hidden)
                                               for n,(w,p) in paths().items()])


@management.put('/admin/catalog')
@admin
def career():
    data = body()
    name, project = text(data,"name"),text(data,"project")
    weights, active = data.get("weights"),data.get("active")
    if not name or len(name)>80 or not project or len(project)>500 or type(active) is not bool:
        fail(400,"Enter a name and practice project.")
    if any(k != name and k.casefold()==name.casefold() for k in paths()) or (data.get("new") and name in paths()):
        fail(409,"This category already exists.")
    if (not isinstance(weights,dict) or len(weights)!=4 or
        any(k not in CATEGORIES or type(v) is not int or v<1 for k,v in weights.items()) or sum(weights.values())!=100):
        fail(400,"Choose four different skills with positive weights totalling 100%.")
    db().career_paths.replace_one({"_id":name},dict(weights=weights,project=project,active=active),upsert=True)
    g.subject=name
    return jsonify(ok=True)


@management.route('/admin/bank/<skill>',methods=["GET","PUT"])
@admin
def question_bank(skill):
    if skill not in CATEGORIES:
        fail(404,"Unknown skill.")
    if request.method=="GET":
        return jsonify(bank(skill))
    rows = body().get("items")
    if not isinstance(rows,list) or not 4<=len(rows)<=100:
        fail(400,"Keep 4 to 100 questions per skill.")
    items, seen = [],set()
    for row in rows:
        if not isinstance(row,dict):
            fail(400,"Invalid question.")
        q,topic = text(row,"q"),text(row,"topic")
        opts,correct = row.get("options"),row.get("correct")
        if (not 1<=len(q)<=600 or q.casefold() in seen or not 1<=len(topic)<=100 or
            not isinstance(opts,list) or len(opts)!=4 or
            any(not isinstance(o,str) or not 1<=len(o.strip())<=300 for o in opts) or
            len({o.strip().casefold() for o in opts})!=4 or type(correct) is not int or not 0<=correct<=3):
            fail(400,"Use unique questions, a topic, four different options and one correct answer.")
        seen.add(q.casefold())
        items.append(dict(q=q,topic=topic,options=opts,correct=correct))
    db().question_banks.replace_one({"_id":skill},{"items":items},upsert=True)
    g.subject=CATEGORIES[skill]
    return jsonify(ok=True)


@management.route('/support',methods=["GET","POST"])
@login_required()
def support():
    uid=g.user["_id"]
    if request.method=="POST":
        kind, message=text(body(),"kind"),text(body(),"message")
        if kind not in ("Feedback","Complaint") or not 1<=len(message)<=2000:
            fail(400,"Choose a type and enter your message.")
        db().tickets.insert_one(dict(user=uid,name=g.user["name"],role=g.user["role"],kind=kind,
                                     message=message,status="Open",at=now(),reply=""))
        return jsonify(ok=True)
    query={} if g.user["role"]=="admin" else {"user":uid}
    return jsonify([dict(id=str(r.pop("_id")),**r) for r in db().tickets.find(query,{"user":0}).sort("_id",-1)])


@management.put('/admin/support/<tid>')
@admin
def reply(tid):
    status,answer=text(body(),"status"),text(body(),"reply")
    if not ObjectId.is_valid(tid) or status not in ("Open","In progress","Resolved") or len(answer)>2000:
        fail(400,"Check status and reply.")
    if not db().tickets.update_one({"_id":ObjectId(tid)},{"$set":dict(status=status,reply=answer,updated=now())}).matched_count:
        fail(404,"Ticket not found.")
    g.subject=tid
    return jsonify(ok=True)


@management.get('/admin/summary')
@admin
def summary():
    scores=list(db().skill_history.aggregate([{"$group":{"_id":None,"avg":{"$avg":"$score"},"count":{"$sum":1}}}]))
    return jsonify(rooms=db().classrooms.count_documents({}),tickets=db().tickets.count_documents({"status":{"$ne":"Resolved"}}),
                   attempts=scores[0]["count"] if scores else 0,average=round(scores[0]["avg"]) if scores and scores[0]["avg"] is not None else None,
                   interviews=db().interviews.count_documents({"question":None}))


@management.get('/admin/reports/<kind>')
@admin
def reports(kind):
    if kind=="activity":
        return jsonify(list(db().activity.find({},{"_id":0}).sort("_id",-1).limit(250)))
    people={str(u["_id"]):u["name"]+" · "+u["email"] for u in db().users.find({},{"name":1,"email":1})}
    out=[]
    if kind=="classrooms":
        for r in db().classrooms.find().sort("_id",-1):
            rid=r["_id"]
            ids=db().joins.distinct("studentId",{"classroomId":rid,"status":"approved"})
            out.append(dict(name=r["name"],mentor=people.get(str(r["mentorId"])),code=r["code"],
                students=[people.get(str(i),"Unknown") for i in ids],materials=len(r.get("materials",[])),
                tests=db().quizzes.count_documents({"room":rid})))
    elif kind=="assessments":
        for r in db().skill_history.find().sort("_id",-1):
            r.pop("_id")
            out.append(dict(student=people.get(str(r.pop("user"))),**r))
    elif kind=="interviews":
        for r in db().interviews.find():
            uid,goal=r["_id"].split(":",1)
            for label,item in (("Latest",r),("Previous",r.get("last"))):
                if item:
                    out.append(dict(student=people.get(uid),goal=goal,attempt=label,at=item.get("completed") or item.get("started"),
                        status="Completed" if not item.get("question") else "In progress",
                        rounds=[dict(question=t["question"],mode=t["mode"],feedback=t["feedback"]) for t in item["turns"]]))
        out.sort(key=lambda x:x["at"] or "",reverse=True)
    else:
        fail(404,"Unknown report.")
    return jsonify(out)
