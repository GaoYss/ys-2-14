from app.data.store import store
from app.services.scheduler import enrich_session


ATTENDANCE_WEIGHT = {
    "present": 1,
    "late": 0.8,
    "leave": 0.5,
    "absent": 0,
}


def calculate_hour_stats():
    sessions = [enrich_session(item) for item in store.schedule]
    stats = []

    for training_class in store.classes:
        class_sessions = [
            item for item in sessions if item["class_id"] == training_class["id"]
        ]
        active_sessions = [item for item in class_sessions if not item.get("cancelled")]
        cancelled_sessions = [item for item in class_sessions if item.get("cancelled")]

        planned_hours = sum(item["duration"] for item in active_sessions)
        cancelled_hours = sum(item["duration"] for item in cancelled_sessions)
        student_count = len(training_class["students"])

        attendance_records = [
            item
            for item in store.attendance
            if any(
                session["id"] == item["session_id"]
                for session in active_sessions
            )
        ]
        attended_hours = 0
        for record in attendance_records:
            session = next(
                item for item in active_sessions if item["id"] == record["session_id"]
            )
            attended_hours += session["duration"] * ATTENDANCE_WEIGHT.get(
                record["status"], 0
            )

        expected_total = planned_hours * student_count
        attendance_rate = round((attended_hours / expected_total) * 100, 1) if expected_total else 0

        cancelled_details = [
            {
                "session_id": item["id"],
                "date": item["date"],
                "course_title": item["course_title"],
                "duration": item["duration"],
                "cancel_reason": item.get("cancel_reason", ""),
            }
            for item in cancelled_sessions
        ]

        stats.append(
            {
                "class_id": training_class["id"],
                "class_name": training_class["name"],
                "planned_hours": planned_hours,
                "cancelled_hours": cancelled_hours,
                "cancelled_count": len(cancelled_sessions),
                "student_count": student_count,
                "expected_total_hours": expected_total,
                "attended_hours": round(attended_hours, 1),
                "attendance_rate": attendance_rate,
                "cancelled_details": cancelled_details,
            }
        )

    return stats
