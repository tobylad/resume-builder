import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { Resume } from '../types'

const c = {
  primary: '#1e3a5f',
  text: '#1a1a1a',
  muted: '#555555',
}

const s = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: c.text,
    paddingTop: 45,
    paddingBottom: 45,
    paddingHorizontal: 50,
    lineHeight: 1.4,
  },
  name: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: c.primary, marginBottom: 4 },
  contact: { fontSize: 9, color: c.muted, marginBottom: 2 },
  sectionBar: { borderBottomWidth: 1, borderBottomColor: c.primary, paddingBottom: 2, marginTop: 12, marginBottom: 8 },
  sectionTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: c.primary, letterSpacing: 1 },
  body: { fontSize: 9.5, lineHeight: 1.5 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  jobBlock: { marginBottom: 10 },
  jobTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold' },
  dates: { fontSize: 9, color: c.muted },
  meta: { fontSize: 9, color: c.muted, fontFamily: 'Helvetica-Oblique', marginBottom: 4 },
  bulletRow: { flexDirection: 'row', marginBottom: 2, paddingLeft: 8 },
  bulletDot: { width: 10, fontSize: 9.5 },
  bulletText: { flex: 1, fontSize: 9.5, lineHeight: 1.4 },
  block: { marginBottom: 8 },
  bold: { fontFamily: 'Helvetica-Bold', fontSize: 10 },
  italic: { fontFamily: 'Helvetica-Oblique', fontSize: 9, color: c.muted },
})

function Section({ title }: { title: string }) {
  return (
    <View style={s.sectionBar}>
      <Text style={s.sectionTitle}>{title}</Text>
    </View>
  )
}

export function ResumePDF({ resume }: { resume: Resume }) {
  const { personal, summary, skills, experience, education, projects } = resume
  const contact = [personal.email, personal.phone, personal.location, personal.linkedin, personal.website]
    .filter(Boolean).join('   |   ')

  return (
    <Document title={personal.fullName || 'Resume'}>
      <Page size="A4" style={s.page}>

        {personal.fullName ? <Text style={s.name}>{personal.fullName}</Text> : null}
        {contact ? <Text style={s.contact}>{contact}</Text> : null}

        {summary ? (
          <>
            <Section title="PROFESSIONAL SUMMARY" />
            <Text style={s.body}>{summary}</Text>
          </>
        ) : null}

        {skills.length > 0 ? (
          <>
            <Section title="SKILLS" />
            <Text style={s.body}>{skills.join('   •   ')}</Text>
          </>
        ) : null}

        {experience.length > 0 ? (
          <>
            <Section title="PROFESSIONAL EXPERIENCE" />
            {experience.map(job => (
              <View key={job.id} style={s.jobBlock}>
                <View style={s.rowBetween}>
                  <Text style={s.jobTitle}>{job.title}</Text>
                  <Text style={s.dates}>{job.startDate} – {job.current ? 'Present' : job.endDate}</Text>
                </View>
                <Text style={s.meta}>{[job.company, job.location].filter(Boolean).join('   |   ')}</Text>
                {job.bullets.filter(Boolean).map((b, i) => (
                  <View key={i} style={s.bulletRow}>
                    <Text style={s.bulletDot}>•</Text>
                    <Text style={s.bulletText}>{b}</Text>
                  </View>
                ))}
              </View>
            ))}
          </>
        ) : null}

        {education.length > 0 ? (
          <>
            <Section title="EDUCATION" />
            {education.map(edu => (
              <View key={edu.id} style={s.block}>
                <View style={s.rowBetween}>
                  <Text style={s.bold}>{edu.school}</Text>
                  <Text style={s.dates}>{edu.startDate} – {edu.endDate}</Text>
                </View>
                <Text style={s.meta}>
                  {[
                    edu.degree && edu.field ? `${edu.degree} in ${edu.field}` : edu.degree || edu.field,
                    edu.location,
                    edu.gpa ? `GPA: ${edu.gpa}` : '',
                  ].filter(Boolean).join('   |   ')}
                </Text>
              </View>
            ))}
          </>
        ) : null}

        {projects.length > 0 ? (
          <>
            <Section title="PROJECTS" />
            {projects.map(proj => (
              <View key={proj.id} style={s.block}>
                <View style={s.rowBetween}>
                  <Text style={s.bold}>{proj.name}</Text>
                  {proj.url ? <Text style={s.dates}>{proj.url}</Text> : null}
                </View>
                {proj.technologies ? <Text style={s.italic}>{proj.technologies}</Text> : null}
                {proj.description ? <Text style={s.body}>{proj.description}</Text> : null}
              </View>
            ))}
          </>
        ) : null}

      </Page>
    </Document>
  )
}
