from flask import Blueprint, jsonify, render_template, request
from .database import get_db

main = Blueprint("main", __name__)

@main.get("/")
def home():
    return render_template("index.html")

@main.get("/api/health")
def health():
    try:
        with get_db().cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        return jsonify(status="success", message="Course Notice Board API and PostgreSQL are running")
    except Exception:
        return jsonify(status="error", message="Database connection failed"), 503

@main.get("/api/announcements")
def list_announcements():
    with get_db().cursor() as cursor:
        cursor.execute("""SELECT id, title, content, instructor, created_at, updated_at
                          FROM announcements ORDER BY created_at DESC, id DESC""")
        rows = cursor.fetchall()
    return jsonify(rows)

@main.get("/api/announcements/<int:announcement_id>")
def get_announcement(announcement_id):
    with get_db().cursor() as cursor:
        cursor.execute("SELECT * FROM announcements WHERE id = %s", (announcement_id,))
        row = cursor.fetchone()
    if row is None:
        return jsonify(error="Announcement not found"), 404
    return jsonify(row)

def validate_payload(data):
    if not isinstance(data, dict):
        return None, "Request body must be a JSON object."
    title = str(data.get("title", "")).strip()
    content = str(data.get("content", "")).strip()
    instructor = str(data.get("instructor", "Course Instructor")).strip()
    if not title:
        return None, "Title is required."
    if not content:
        return None, "Announcement content is required."
    if len(title) > 150:
        return None, "Title must be 150 characters or fewer."
    if len(content) > 10000:
        return None, "Content must be 10,000 characters or fewer."
    if not instructor:
        instructor = "Course Instructor"
    if len(instructor) > 100:
        return None, "Instructor name must be 100 characters or fewer."
    return {"title": title, "content": content, "instructor": instructor}, None

@main.post("/api/announcements")
def create_announcement():
    payload, error = validate_payload(request.get_json(silent=True))
    if error:
        return jsonify(error=error), 400
    db = get_db()
    with db.cursor() as cursor:
        cursor.execute(
            """INSERT INTO announcements (title, content, instructor)
               VALUES (%s, %s, %s)
               RETURNING id, title, content, instructor, created_at, updated_at""",
            (payload["title"], payload["content"], payload["instructor"]),
        )
        row = cursor.fetchone()
    db.commit()
    return jsonify(row), 201

@main.put("/api/announcements/<int:announcement_id>")
def update_announcement(announcement_id):
    payload, error = validate_payload(request.get_json(silent=True))
    if error:
        return jsonify(error=error), 400
    db = get_db()
    with db.cursor() as cursor:
        cursor.execute(
            """UPDATE announcements
               SET title = %s, content = %s, instructor = %s,
                   updated_at = CURRENT_TIMESTAMP
               WHERE id = %s
               RETURNING id, title, content, instructor, created_at, updated_at""",
            (payload["title"], payload["content"], payload["instructor"], announcement_id),
        )
        row = cursor.fetchone()
    if row is None:
        db.rollback()
        return jsonify(error="Announcement not found"), 404
    db.commit()
    return jsonify(row)

@main.delete("/api/announcements/<int:announcement_id>")
def delete_announcement(announcement_id):
    db = get_db()
    with db.cursor() as cursor:
        cursor.execute("DELETE FROM announcements WHERE id = %s RETURNING id", (announcement_id,))
        deleted = cursor.fetchone()
    if deleted is None:
        db.rollback()
        return jsonify(error="Announcement not found"), 404
    db.commit()
    return jsonify(message="Announcement deleted successfully")
