import { useAuth } from './AuthContext'
import { useDb } from './DbContext'

export function useActiveTrainee() {
  const { session } = useAuth()
  const { db } = useDb()
  const trainee = db.trainees.find((t) => t.id === session?.activeTraineeId) ?? null
  const guardian =
    session?.role === 'trainee'
      ? (db.guardians.find((g) => trainee && g.traineeIds.includes(trainee.id)) ?? null)
      : (db.guardians.find((g) => g.id === session?.userId) ?? null)
  const siblings = session?.role === 'guardian' && guardian ? db.trainees.filter((t) => guardian.traineeIds.includes(t.id)) : []
  const track = trainee ? db.tracks.find((tr) => tr.id === trainee.trackId) : null
  const group = trainee ? db.groups.find((g) => g.id === trainee.groupId) : null
  const staff = group ? db.staff.find((s) => s.id === group.staffId) : null
  return { trainee, guardian, siblings, track, group, staff }
}
