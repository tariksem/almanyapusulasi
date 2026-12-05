"""Generate D1 SQL for a fresh, isolated test database from the validated pilot.
No network call, credentials, production binding, DROP, UPDATE or DELETE.
"""
import argparse
import sqlite3
from pathlib import Path
ROOT = Path(__file__).resolve().parent
TABLES = (
    "programs", "levels", "units", "content_versions", "lessons",
    "learning_blocks", "vocabulary", "grammar_topics", "media_assets",
    "pronunciations", "projects", "assessments", "reviews", "exercises",
    "unit_steps", "quality_checks", "publications", "production_jobs",
    "curriculum_plan", "curriculum_audio_plan",
)
def quote_sql(value):
    if value is None:
        return "NULL"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        return repr(value)
    if isinstance(value, str):
        if "\x00" in value:
            raise ValueError("Null byte in SQL text")
        return "'" + value.replace("'", "''") + "'"
    raise TypeError(type(value))
def export(source, output):
    if output.exists():
        raise FileExistsError(output)
    db = sqlite3.connect(source.resolve().as_uri() + "?mode=ro", uri=True)
    if db.execute("PRAGMA integrity_check").fetchall() != [("ok",)] or db.execute("PRAGMA foreign_key_check").fetchall():
        raise ValueError("Source database integrity failure")
    for table in ("publications", "production_jobs"):
        if db.execute(f"SELECT count(*) FROM {table}").fetchone()[0]:
            raise ValueError("Refusing to export a database containing release/job records")
    if db.execute("SELECT count(*) FROM content_versions WHERE state!='imported'").fetchone()[0]:
        raise ValueError("Refusing to export mutated/approved versions")
    schema = (ROOT / "001_content.sql").read_text()
    lines = ["-- ONLY FOR AN EMPTY ISOLATED TEST DATABASE.", schema]
    count = 0
    max_statement = 0
    for table in TABLES:
        cursor = db.execute(f"SELECT * FROM {table} ORDER BY rowid")
        cols = ",".join('"' + c[0] + '"' for c in cursor.description)
        for row in cursor:
            statement = f'INSERT INTO "{table}" ({cols}) VALUES ({",".join(map(quote_sql,row))});'
            size = len(statement.encode("utf-8"))
            if size > 100_000:
                raise ValueError(f"{table}: SQL statement exceeds D1 limit: {size}")
            max_statement = max(max_statement, size)
            count += 1
            lines.append(statement)
    text = "\n".join(lines) + "\n"
    check = sqlite3.connect(":memory:")
    check.execute("PRAGMA foreign_keys=ON")
    check.executescript(text)
    for table in TABLES:
        expected = db.execute(f"SELECT * FROM {table} ORDER BY rowid").fetchall()
        actual = check.execute(f"SELECT * FROM {table} ORDER BY rowid").fetchall()
        if expected != actual:
            raise ValueError(f"SQL replay mismatch: {table}")
    if check.execute("PRAGMA foreign_key_check").fetchall():
        raise ValueError("SQL replay foreign key failure")
    output.write_text(text, encoding="utf-8")
    print(f"D1 seed SQL local replay PASS: {count} rows; largest INSERT {max_statement} bytes; UTF-8 bytes {len(text.encode('utf-8'))}")
    db.close()
    check.close()
if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--db", type=Path, required=True)
    p.add_argument("--output", type=Path, required=True)
    args = p.parse_args()
    export(args.db,args.output)
