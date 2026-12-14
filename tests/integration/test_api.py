from fastapi.testclient import TestClient

from fundtruth.api.main import app

client = TestClient(app)


def test_health_and_schemes_endpoints() -> None:
    r_health = client.get("/api/v1/health")
    assert r_health.status_code == 200
    body = r_health.json()
    assert body["status"] == "ok"
    assert body["schemes_count"] >= 1

    r_schemes = client.get("/api/v1/schemes")
    assert r_schemes.status_code == 200
    schemes = r_schemes.json()
    assert len(schemes) >= 1

    sid = schemes[0]["scheme_id"]
    r_dossier = client.get(f"/api/v1/schemes/{sid}/audit")
    assert r_dossier.status_code == 200
    assert len(r_dossier.json()["top_holdings"]) > 0