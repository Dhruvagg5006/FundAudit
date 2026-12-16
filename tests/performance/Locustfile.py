from locust import HttpUser, between, task


class FundTruthUser(HttpUser):
    wait_time = between(0.5, 1.5)
    scheme_id: int = 1

    def on_start(self) -> None:
        res = self.client.get("/api/v1/schemes")
        if res.status_code == 200 and res.json():
            self.scheme_id = res.json()[0]["scheme_id"]

    @task(3)
    def list_schemes(self) -> None:
        self.client.get("/api/v1/schemes")

    @task(2)
    def scheme_dossier(self) -> None:
        self.client.get(f"/api/v1/schemes/{self.scheme_id}/audit", name="/api/v1/schemes/{id}/audit")

    @task(1)
    def quality_status(self) -> None:
        self.client.get("/api/v1/quality/status")