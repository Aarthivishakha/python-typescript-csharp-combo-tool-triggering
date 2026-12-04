# Compliance fixtures (fake data)
`pii_logging.py` prints student PII (email, phone, date of birth, SSN) to logs, and `students.sample.json` holds fake student records, so the FERPA/COPPA scanners (presidio, semgrep-pii) have something to find. All values are invented.
