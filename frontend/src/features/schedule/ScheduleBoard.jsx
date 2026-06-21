import { CalendarPlus, XCircle, RotateCcw } from "lucide-react";
import { useState } from "react";
import { SectionHeader } from "../../components/SectionHeader";

export function ScheduleBoard({ classes, courses, schedule, onGenerate, onCancel, onRestore }) {
  const [classId, setClassId] = useState("");
  const [days, setDays] = useState(8);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function submit(event) {
    event.preventDefault();
    await onGenerate({ class_id: classId || undefined, days });
  }

  function openCancelDialog(session) {
    setCancelTarget(session);
    setCancelReason("");
    setErrorMsg("");
  }

  function closeCancelDialog() {
    setCancelTarget(null);
    setCancelReason("");
    setErrorMsg("");
  }

  async function confirmCancel() {
    if (!cancelReason.trim()) {
      setErrorMsg("请填写取消原因");
      return;
    }
    const hasAttendance = cancelTarget.attendance_count > 0;
    const confirmed = hasAttendance
      ? window.confirm(
          `该课次已有 ${cancelTarget.attendance_count} 条考勤记录，取消后将不再计入统计。确定要取消吗？`
        )
      : true;

    if (confirmed) {
      try {
        await onCancel(cancelTarget.id, { cancel_reason: cancelReason.trim() });
        closeCancelDialog();
      } catch (err) {
        setErrorMsg(err.message || "操作失败");
      }
    }
  }

  async function handleRestore(session) {
    if (window.confirm("确定要恢复该课次吗？恢复后将重新计入统计和考勤。")) {
      await onRestore(session.id);
    }
  }

  return (
    <section className="module">
      <form className="toolbar-panel" onSubmit={submit}>
        <label>
          排课班级
          <select value={classId} onChange={(event) => setClassId(event.target.value)}>
            <option value="">全部班级</option>
            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          生成课次数
          <input
            min="1"
            max="30"
            type="number"
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
          />
        </label>
        <button className="primary-action" type="submit">
          <CalendarPlus size={18} />
          自动生成课程表
        </button>
      </form>

      <div className="table-panel">
        <SectionHeader eyebrow="Schedule" title="课程表" />
        <div className="schedule-grid">
          {schedule.map((session) => (
            <article
              className={`schedule-card ${session.cancelled ? "cancelled" : ""}`}
              key={session.id}
            >
              <div className="schedule-card-header">
                <span>{session.date}</span>
                {session.cancelled ? (
                  <span className="status-pill absent cancelled-badge">已取消</span>
                ) : (
                  <button
                    className="icon-btn"
                    onClick={() => openCancelDialog(session)}
                    type="button"
                    title="取消课次"
                  >
                    <XCircle size={16} />
                  </button>
                )}
              </div>
              <h3>{session.course_title}</h3>
              <p>{session.class_name}</p>
              <div>
                <small>{session.time}</small>
                <small>{session.room}</small>
                <small>{session.teacher}</small>
                {session.attendance_count > 0 && !session.cancelled && (
                  <small className="attendance-tag">考勤 {session.attendance_count}</small>
                )}
              </div>
              {session.cancelled && (
                <div className="cancel-reason">
                  <strong>取消原因：</strong>
                  <span>{session.cancel_reason}</span>
                  <button
                    className="restore-btn"
                    onClick={() => handleRestore(session)}
                    type="button"
                  >
                    <RotateCcw size={14} />
                    恢复
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      {cancelTarget && (
        <div className="modal-overlay" onClick={closeCancelDialog}>
          <div className="modal-dialog" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h3>取消课次确认</h3>
            </div>
            <div className="modal-body">
              <div className="session-summary">
                <p><strong>日期：</strong>{cancelTarget.date}</p>
                <p><strong>课程：</strong>{cancelTarget.course_title}</p>
                <p><strong>班级：</strong>{cancelTarget.class_name}</p>
                <p><strong>时间：</strong>{cancelTarget.time}</p>
              </div>
              {cancelTarget.attendance_count > 0 && (
                <div className="warning-box">
                  <XCircle size={18} />
                  <div>
                    <strong>注意：</strong>该课次已有 <strong>{cancelTarget.attendance_count}</strong> 条考勤记录。
                    <br />取消后这些考勤将不再参与统计，且无法继续进行考勤。
                  </div>
                </div>
              )}
              <label>
                取消原因 <span className="required">*</span>
                <textarea
                  rows={3}
                  placeholder="请输入取消原因..."
                  value={cancelReason}
                  onChange={(event) => setCancelReason(event.target.value)}
                />
              </label>
              {errorMsg && <div className="notice error">{errorMsg}</div>}
            </div>
            <div className="modal-footer">
              <button className="secondary-action" onClick={closeCancelDialog} type="button">
                取消
              </button>
              <button className="primary-action danger" onClick={confirmCancel} type="button">
                确认取消课次
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="table-panel">
        <SectionHeader eyebrow="Courses" title="课程库" />
        <div className="course-tags">
          {courses.map((course) => (
            <span key={course.id}>
              {course.title} · {course.duration}课时 · {course.category}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
