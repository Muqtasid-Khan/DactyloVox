import os, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
os.environ.pop("GROQ_API_KEY", None)
from fastapi.testclient import TestClient
import app as appmod
from backend import llm

c = TestClient(appmod.app)
H = [{"who": "them", "text": "What is your name?"}, {"who": "me", "text": "My name is Ali."}, {"who": "them", "text": "Do you need water?"}]


def test_merge_spelled():
    assert llm.merge_spelled(["My", "name", "A", "L", "I"]) == ["My", "name", "Ali"]
    assert llm.merge_spelled(["I", "Water"]) == ["I", "Water"]          # a lone letter-word is untouched
    assert llm.merge_spelled(["A", "B"]) == ["A", "B"]                  # runs shorter than 3 are not merged


def test_clean_history_limits_and_roles():
    long = [{"who": "me", "text": "x" * 999}] * 40
    out = llm.clean_history(long)
    assert len(out) == llm.MAX_TURNS and len(out[0]["text"]) == llm.MAX_CHARS
    assert llm.clean_history([{"role": "user", "content": "hi"}, {"who": "them", "text": "  "}, "junk"]) == [{"who": "me", "text": "hi"}]


def test_history_and_summary_reach_the_prompt(monkeypatch):
    seen = {}
    monkeypatch.setenv("GROQ_API_KEY", "x")
    def fake(msgs, **k): seen["u"] = msgs[-1]["content"]; return "Yes, please, Ali would like water."
    monkeypatch.setattr(llm, "chat", fake)
    r = c.post("/api/polish", json={"words": ["Yes", "Water"], "history": H, "summary": "User is called Ali."}).json()
    assert r["engine"] == "groq"
    assert "Them: Do you need water?" in seen["u"] and "Me: My name is Ali." in seen["u"] and "User is called Ali." in seen["u"]
    c.post("/api/suggest", json={"heard": "Anything else?", "history": H})
    assert "Latest: Anything else?" in seen["u"] and "Them: What is your name?" in seen["u"]


def test_endpoints_still_work_without_history_or_key():
    assert c.post("/api/polish", json={"words": ["I", "Tired"]}).json()["sentence"] == "I am tired."
    assert c.post("/api/polish", json={"words": ["N", "A", "D", "I", "A"]}).json()["sentence"] == "Nadia."
    assert len(c.post("/api/suggest", json={"heard": "Ok?", "history": H}).json()["replies"]) == 3


def test_memory_endpoint_keeps_previous_summary_without_model():
    r = c.post("/api/memory", json={"turns": H, "summary": "Earlier: greeted."}).json()
    assert r == {"summary": "Earlier: greeted.", "engine": "none"}


def test_memory_endpoint_summarises_with_model(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "x")
    monkeypatch.setattr(llm, "chat", lambda *a, **k: "Ali asked for water.")
    assert c.post("/api/memory", json={"turns": H}).json() == {"summary": "Ali asked for water.", "engine": "groq"}


def test_oversized_history_rejected():
    assert c.post("/api/polish", json={"words": ["Hi"], "history": H * 9}).status_code == 422
