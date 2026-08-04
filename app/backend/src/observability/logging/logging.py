import logging

from .trace_context import get_trace_id

logger = logging.getLogger("app")
_base_log_record_factory = logging.getLogRecordFactory()
_trace_record_factory_installed = False


def _setup_trace_record_factory() -> None:
    global _trace_record_factory_installed
    if _trace_record_factory_installed:
        return

    def trace_record_factory(*args, **kwargs):  # type: ignore[no-untyped-def]
        record = _base_log_record_factory(*args, **kwargs)
        record.trace_id = get_trace_id()
        return record

    logging.setLogRecordFactory(trace_record_factory)
    _trace_record_factory_installed = True


def setup_logging() -> None:
    _setup_trace_record_factory()
    logging.basicConfig(
        level=logging.INFO,
        format=(
            "%(asctime)s [%(levelname)s] %(name)s " "trace_id=%(trace_id)s: %(message)s"
        ),
    )
