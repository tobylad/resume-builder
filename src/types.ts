export interface WorkExperience {
  id: string
  company: string
  title: string
  location: string
  startDate: string
  endDate: string
  current: boolean
  bullets: string[]
}

export interface Education {
  id: string
  school: string
  degree: string
  field: string
  location: string
  startDate: string
  endDate: string
  gpa: string
}

export interface Project {
  id: string
  name: string
  description: string
  technologies: string
  url: string
}

export interface Resume {
  id: string
  name: string
  updatedAt: string
  personal: {
    fullName: string
    email: string
    phone: string
    location: string
    linkedin: string
    website: string
  }
  summary: string
  skills: string[]
  experience: WorkExperience[]
  education: Education[]
  projects: Project[]
}
