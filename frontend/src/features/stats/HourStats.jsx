import { Fragment, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { SectionHeader } from "../../components/SectionHeader";
import { StatCard } from "../../components/StatCard";

export function HourStats({ stats }) {
  const totalPlanned = stats.reduce((sum, item) => sum + item.planned_hours, 0);
  const totalCancelled = stats.reduce((sum, item) => sum + item.cancelled_hours, 0);
  const totalAttended = stats.reduce((sum, item) => sum + item.attended_hours, 0);
  const avgRate = stats.length
    ? Math.round(stats.reduce((sum, item) => sum + item.attendance_rate, 0) / stats.length)
    : 0;
  const [expandedClass, setExpandedClass] = useState(null);

  function toggleExpand(classId) {
    setExpandedClass(expandedClass === classId ? null : classId);
  }

  return (
    <section className="module">
      <div className="metrics-grid">
        <StatCard label="已排课时" value={totalPlanned} helper="扣除已取消课次" />
        <StatCard
          label="已取消课时"
          value={totalCancelled}
          helper="不计入统计"
          styleClass="cancelled"
        />
        <StatCard label="有效出勤课时" value={totalAttended} helper="迟到与请假折算" />
        <StatCard label="平均出勤率" value={`${avgRate}%`} helper="按班级平均" />
      </div>

      <div className="table-panel">
        <SectionHeader eyebrow="Hours" title="班级课时统计" />
        <div className="responsive-table">
          <table>
            <thead>
              <tr>
                <th style={{ width: 36 }}></th>
                <th>班级</th>
                <th>学员数</th>
                <th>已排课时</th>
                <th>取消课时</th>
                <th>应到总课时</th>
                <th>有效出勤课时</th>
                <th>出勤率</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((item) => (
                <Fragment key={item.class_id}>
                  <tr className={item.cancelled_count > 0 ? "has-cancelled" : ""}>
                    <td>
                      {item.cancelled_count > 0 && (
                        <button
                          className="expand-btn"
                          onClick={() => toggleExpand(item.class_id)}
                          type="button"
                          title="展开取消明细"
                        >
                          {expandedClass === item.class_id ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )}
                        </button>
                      )}
                    </td>
                    <td>
                      <strong>{item.class_name}</strong>
                    </td>
                    <td>{item.student_count}</td>
                    <td>{item.planned_hours}</td>
                    <td>
                      {item.cancelled_count > 0 ? (
                        <span className="status-pill absent">
                          {item.cancelled_hours}课时 / {item.cancelled_count}次
                        </span>
                      ) : (
                        <span>-</span>
                      )}
                    </td>
                    <td>{item.expected_total_hours}</td>
                    <td>{item.attended_hours}</td>
                    <td>
                      <span className="status-pill">{item.attendance_rate}%</span>
                    </td>
                  </tr>
                  {expandedClass === item.class_id && item.cancelled_details.length > 0 && (
                    <tr className="cancelled-detail-row">
                      <td colSpan={8}>
                        <div className="cancelled-detail-inner">
                          <div className="detail-header">
                            <strong>取消课次明细</strong>
                            <small className="detail-count">共 {item.cancelled_details.length} 次</small>
                          </div>
                          <table className="inner-table">
                            <thead>
                              <tr>
                                <th>日期</th>
                                <th>课程</th>
                                <th>课时</th>
                                <th>取消原因</th>
                              </tr>
                            </thead>
                            <tbody>
                              {item.cancelled_details.map((detail) => (
                                <tr key={detail.session_id}>
                                  <td>{detail.date}</td>
                                  <td>{detail.course_title}</td>
                                  <td>{detail.duration}课时</td>
                                  <td className="cancel-reason-cell">
                                    <span className="reason-badge">{detail.cancel_reason}</span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
