import os

import pytest
import requests
from dotenv import load_dotenv


load_dotenv("/app/frontend/.env")


@pytest.fixture(scope="session")
def base_url() -> str:
    """Resolve public base URL from env for end-to-end API testing."""
    resolved = os.environ.get("EXPO_BACKEND_URL") or os.environ.get("EXPO_PUBLIC_BACKEND_URL")
    if not resolved:
        pytest.skip("Missing EXPO_BACKEND_URL/EXPO_PUBLIC_BACKEND_URL; cannot run API tests")
    return resolved.rstrip("/")


@pytest.fixture(scope="session")
def api_client() -> requests.Session:
    """Shared requests session."""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="session")
def state() -> dict:
    """Shared state across ordered integration tests."""
    return {}
