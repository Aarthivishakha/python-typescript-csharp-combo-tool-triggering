"""FIXTURE: log statements that print PII (FERPA/COPPA scanners). Fake data only."""
import logging

log = logging.getLogger("enrollment")


def log_enrollment(student_id, name, email, phone, date_of_birth, ssn):
    log.info("Student %s born %s", email, date_of_birth)
    log.info("Enrolled " + name + " phone " + phone)
    log.error("SSN on file: " + ssn)
    print(f"Record {student_id}: {name}, {email}, {ssn}")
