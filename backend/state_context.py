"""Request-local working copies; PostgreSQL is the only API state authority.

Direct domain unit tests may explicitly enter isolated_state(). There is no
implicit process dictionary and no fallback when the database is unavailable.
"""
from collections.abc import MutableMapping
from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import dataclass, field
from threading import RLock


@dataclass
class WorkingState:
    owner: str | None = None
    cycles: dict = field(default_factory=dict)
    previews: dict = field(default_factory=dict)
    lock: RLock = field(default_factory=RLock)


CURRENT: ContextVar[WorkingState] = ContextVar("reveal_working_state")


def current() -> WorkingState:
    try:
        value = CURRENT.get()
        if value is None:
            raise LookupError
        return value
    except LookupError:
        raise RuntimeError("A PostgreSQL request transaction is required") from None


class ScopedMapping(MutableMapping):
    def __init__(self, name):
        self.name = name

    def _data(self):
        return getattr(current(), self.name)

    def __getitem__(self, key):
        return self._data()[key]

    def __setitem__(self, key, value):
        self._data()[key] = value

    def __delitem__(self, key):
        del self._data()[key]

    def __iter__(self):
        return iter(self._data())

    def __len__(self):
        return len(self._data())


class ScopedLock:
    def __enter__(self):
        return current().lock.__enter__()

    def __exit__(self, *args):
        return current().lock.__exit__(*args)


@contextmanager
def isolated_state():
    """Explicit domain-test fixture, never installed by the application."""
    token = CURRENT.set(WorkingState())
    try:
        yield
    finally:
        CURRENT.reset(token)
