import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { useDb } from '../../lib/DbContext'
import Avatar from '../../components/ui/Avatar'

export default function SelectTrainee() {
  const { session, selectTrainee } = useAuth()
  const { db } = useDb()
  const navigate = useNavigate()

  if (!session || session.role !== 'guardian') return <Navigate to="/login" replace />

  const guardian = db.guardians.find((g) => g.id === session.userId)
  const trainees = db.trainees.filter((t) => guardian.traineeIds.includes(t.id))

  function pick(id) {
    selectTrainee(id)
    navigate('/app')
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app-bg px-6 py-10">
      <div className="w-full max-w-sm">
        <h1 className="text-center text-xl font-extrabold text-text">اختر المتدرب</h1>
        <p className="mt-1 text-center text-sm text-text-soft">مرحباً {guardian.name}، اختر الابن الذي تود متابعته الآن.</p>

        <div className="mt-6 flex flex-col gap-3">
          {trainees.map((t) => {
            const track = db.tracks.find((tr) => tr.id === t.trackId)
            return (
              <button
                key={t.id}
                onClick={() => pick(t.id)}
                className="flex items-center gap-4 rounded-2xl bg-white p-4 text-start shadow-sm hover:ring-2 hover:ring-brand"
              >
                <Avatar name={t.name} color={t.color} size={52} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold text-text">{t.name}</p>
                  <p className="truncate text-sm text-text-soft">{track?.name}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
