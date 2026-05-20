import { Navigate } from 'react-router-dom'
import { getToken } from '../utils/ownerApi'

export default function OwnerRoute({ children }) {
  return getToken() ? children : <Navigate to="/owner/login" replace />
}
