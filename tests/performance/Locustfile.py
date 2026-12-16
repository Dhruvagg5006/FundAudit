from locust import HttpUser, between, task


class FundTruthUser(HttpUser):
    wait_time = between(0.5, 1.5)

    @task(3)
    def list_schemes(self) -> None:
        self.client.get("/api/v1/schemes")

    @task(2)
    def scheme_dossier(self) -> None:
        self.client.get("/api/v1/schemes/1/audit")

    @task(1)
    def quality_status(self) -> None:
        self.client.get("/api/v1/quality/status")