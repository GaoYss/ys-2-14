from flask import Blueprint, jsonify, request

from app.data.store import store
from app.services.scheduler import enrich_session, generate_schedule


schedule_bp = Blueprint("schedule", __name__)


@schedule_bp.get("")
def list_schedule():
    return jsonify([enrich_session(item) for item in store.schedule])


@schedule_bp.post("/generate")
def generate():
    payload = request.get_json() or {}
    generated = generate_schedule(
        class_id=payload.get("class_id"),
        days=int(payload.get("days", 8)),
    )
    return jsonify([enrich_session(item) for item in generated]), 201


@schedule_bp.post("/<int:session_id>/cancel")
def cancel_session(session_id):
    payload = request.get_json() or {}
    cancel_reason = payload.get("cancel_reason", "").strip()

    session = next((item for item in store.schedule if item["id"] == session_id), None)
    if not session:
        return jsonify({"error": "课次不存在"}), 404

    if session.get("cancelled"):
        return jsonify({"error": "该课次已取消"}), 400

    if not cancel_reason:
        return jsonify({"error": "请填写取消原因"}), 400

    session["cancelled"] = True
    session["cancel_reason"] = cancel_reason
    return jsonify(enrich_session(session))


@schedule_bp.post("/<int:session_id>/restore")
def restore_session(session_id):
    session = next((item for item in store.schedule if item["id"] == session_id), None)
    if not session:
        return jsonify({"error": "课次不存在"}), 404

    if not session.get("cancelled"):
        return jsonify({"error": "该课次未取消"}), 400

    session["cancelled"] = False
    session["cancel_reason"] = ""
    return jsonify(enrich_session(session))
