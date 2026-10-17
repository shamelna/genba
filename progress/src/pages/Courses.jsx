import { useState } from 'react'
import Header from '../components/Header'
import { StatCard, ProgressBar } from '../components/StatCard'
import { useCollection } from '../hooks/useCollection'
import { colors } from '../theme'

export default function Courses() {
  console.log('📚 Courses page loaded')
  const courses = useCollection('courses', [])
  console.log('📊 Courses data received:', courses.length, 'courses')
  const [filter, setFilter] = useState('all')

  // Filter courses
  const filteredCourses = courses.filter(course => {
    if (filter === 'all') return true
    if (filter === 'active') return (course.enrolledCount || 0) > 0
    if (filter === 'inactive') return (course.enrolledCount || 0) === 0
    return true
  })

  // Calculate overall stats
  const totalStudents = courses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0)
  const avgCompletion = courses.length > 0 
    ? Math.round(courses.reduce((sum, c) => sum + (c.avgCompletion || 0), 0) / courses.length)
    : 0
  const totalCourses = courses.length

  return (
    <>
      <Header title="Course Overview">
        <select 
          className="pill-select accent" 
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Courses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </Header>

      <div className="stat-grid">
        <StatCard value={totalCourses.toString()} label="TOTAL COURSES" />
        <StatCard value={totalStudents.toString()} label="TOTAL STUDENTS" />
        <StatCard value={`${avgCompletion}%`} label="AVG. COMPLETION" />
      </div>

      <div className="card">
        <div className="card-label">Courses — Student Enrollment & Progress</div>
        {filteredCourses.length === 0 ? (
          <div className="empty-note">No courses found.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Course Name</th>
                <th>Students Enrolled</th>
                <th>Avg. Completion</th>
                <th>Completion Rate</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.map((course) => (
                <tr key={course.id}>
                  <td className="name">{course.name}</td>
                  <td className="name">{course.enrolledCount || 0}</td>
                  <td className="muted">
                    <ProgressBar percent={course.avgCompletion || 0} color={colors.amber} />
                    {course.avgCompletion || 0}%
                  </td>
                  <td className="muted">
                    {course.completionRate ? `${course.completionRate}%` : '0%'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
