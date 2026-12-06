"""A failed import must not replace a usable bank."""

from __future__ import annotations

import json
import tempfile
from pathlib import Path

from extract_bank import commit_bank


def test_problems_leave_the_bank_untouched(tmp: Path) -> None:
    destination = tmp / "bank.json"
    original = b'{"untouched": true}\n'
    destination.write_bytes(original)
    try:
        commit_bank(["expected 260 questions, got 258"], [{"id": "partial"}], destination)
    except SystemExit as exc:
        assert exc.code == 1
    else:
        raise AssertionError("expected SystemExit")
    assert destination.read_bytes() == original
    assert list(tmp.glob("*.tmp")) == []


def test_success_replaces_without_leaving_a_temp_file(tmp: Path) -> None:
    destination = tmp / "bank.json"
    destination.write_bytes(b"old\n")
    commit_bank([], [{"id": "Q1"}], destination)
    assert json.loads(destination.read_text(encoding="utf-8")) == [{"id": "Q1"}]
    assert list(tmp.glob("*.tmp")) == []


def main() -> None:
    with tempfile.TemporaryDirectory() as directory:
        root = Path(directory)
        test_problems_leave_the_bank_untouched(root)
        test_success_replaces_without_leaving_a_temp_file(root)
    print("ok")


if __name__ == "__main__":
    main()
