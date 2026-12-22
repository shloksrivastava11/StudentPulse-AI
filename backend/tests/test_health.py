from app import create_app


def test_health_without_database():
    client = create_app({"MONGODB_URI": ""}).test_client()
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.get_json() == {"status": "ok", "database": "not_configured"}
