"""FIXTURE: shared state mutated by several threads without a lock."""
import threading

counter = 0


def _work(times):
    global counter
    for _ in range(times):
        counter = counter + 1


def run_workers(workers, times):
    threads = [threading.Thread(target=_work, args=(times,)) for _ in range(workers)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return counter
