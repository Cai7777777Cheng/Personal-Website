import { useState } from 'react'
import { ResumePrompt } from '../components/ResumePrompt.tsx'
import type { ProfileRow } from '../data.ts'
import { educationRows, experienceRows } from '../data.ts'

const resumeHref = `${import.meta.env.BASE_URL}Peng-Chengxu-Resume.pdf`
const resumeFilename = 'Personal CV.pdf'

function saveResume() {
  const link = document.createElement('a')
  link.href = resumeHref
  link.download = resumeFilename
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function ProfileTable({
  id,
  label,
  rows,
}: {
  id: string
  label: string
  rows: ProfileRow[]
}) {
  return (
    <section className="profile-block" aria-labelledby={id}>
      <div className="hairline" />
      <div className="profile-grid">
        <p className="kicker" id={id}>
          {label}
        </p>
        <div className="profile-rows">
          {rows.map((row) => (
            <div key={`${row.place}-${row.detail}`}>
              <div className="profile-row">
                {row.href ? (
                  <a className="who" href={row.href} target="_blank" rel="noreferrer">
                    {row.place}
                  </a>
                ) : (
                  <span className="who">{row.place}</span>
                )}
                <span className="role">{row.detail}</span>
                <span className="when">{row.when}</span>
              </div>
              <div className="hairline" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function About() {
  const [promptOpen, setPromptOpen] = useState(false)

  return (
    <main className="profile">
      <button className="resume-label" type="button" onClick={() => setPromptOpen(true)}>
        Download Resume
      </button>
      <ResumePrompt
        open={promptOpen}
        onClose={() => setPromptOpen(false)}
        onSuccess={() => {
          setPromptOpen(false)
          saveResume()
        }}
      />
      <img
        className="about-portrait"
        src={`${import.meta.env.BASE_URL}about-portrait.jpg`}
        alt="PENG CHENGXU"
        width={2458}
        height={1024}
      />
      <ProfileTable id="education-label" label="Education" rows={educationRows} />
      <ProfileTable id="experience-label" label="Experience" rows={experienceRows} />
    </main>
  )
}
