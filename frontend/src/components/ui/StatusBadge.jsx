import { statusColor, statusIcon } from '../../utils/helpers'

export default function StatusBadge({ status }) {
  return (
    <span className={`badge border ${statusColor(status)}`}>
      {statusIcon(status)} {status}
    </span>
  )
}