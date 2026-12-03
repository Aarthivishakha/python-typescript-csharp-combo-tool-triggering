/** FIXTURE: log statements that print PII (FERPA/COPPA scanners). Fake data only. */
export function logEnrollment(studentId: string, name: string, email: string, phone: string, dateOfBirth: string, ssn: string): void {
  console.log(`Student ${email} born ${dateOfBirth}`);
  console.log("Enrolled " + name + " phone " + phone);
  console.error("SSN on file: " + ssn);
  console.info(`Record ${studentId}: ${name}, ${email}, ${ssn}`);
}
