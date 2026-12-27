"""Check a local scene before paying for a shared city run."""
from contextlib import contextmanager
import json
import os
import socket
import subprocess
import tempfile
from time import perf_counter

from oxsession import CACHE, TOOLS, Session, browser_env, lock


def socket_check(session):
    # Probe in the actual socket directory. Never claim or unlink the
    # server's address, including when somebody else is using the scene.
    parent = session.address.parent
    parent.mkdir(parents=True, exist_ok=True)
    try:
        with tempfile.TemporaryDirectory(prefix="", dir=parent) as tmp:
            address = os.path.join(tmp, "s")
            with socket.socket(socket.AF_UNIX) as server, socket.socket(socket.AF_UNIX) as client:
                server.bind(address)
                server.listen(1)
                client.settimeout(2)
                client.connect(address)
                server.accept()[0].close()
    except OSError as exc:
        raise OSError(f"Cannot create or connect to local scene sockets in {parent}: {exc}") from exc


def check(args):
    start = perf_counter()
    session = Session(session=getattr(args, "session", None))
    socket_check(session)
    from oxregister import graph, dependencies
    modules = graph(session.root, Session().cache / "registry")
    dependencies(modules, modules)
    proc = subprocess.run(["node", TOOLS / "oxdoctor.cjs"], cwd=session.root, env=browser_env(),
                          text=True, capture_output=True, timeout=45)
    if proc.returncode:
        raise RuntimeError(proc.stderr.strip()[:1100] or "Could not start Chromium")
    return dict(socket=True, modules=len(modules), **json.loads(proc.stdout),
                preflightMs=round(1000 * (perf_counter() - start)))


@contextmanager
def city_slot(args):
    checks = check(args)
    start = perf_counter()
    with lock(CACHE / "city.lock"):
        yield dict(preflightMs=checks["preflightMs"], waitMs=round(1000 * (perf_counter() - start)))
