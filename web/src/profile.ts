import react from './assets/react.svg'
import ts from './assets/typescript.svg'
import java from './assets/java.svg'
import spring from './assets/springboot.svg'
import mysql from './assets/mysql.svg'
import git from './assets/git.svg'
import portrait from './assets/portrait.webp'

// Add only public contact details. Empty fields hide their links.
export const profile = {
  name: 'Somnath A',
  headline: 'Software & Business Solutions',
  location: 'Tamil Nadu, India',
  introduction:
    'I help clients choose software that fits how they work. Before moving into technical presales, I built web interfaces with React.',
  portrait, // Temporary illustration. Replace with your transparent photo before publication.
  email: 'somnathchandran2k02@gmail.com',
  linkedIn: 'https://www.linkedin.com/in/somnath2k02/',
  github: 'https://github.com/SomnathChandran',
}

export const contacts = [
  { label: 'Email', url: profile.email ? 'mailto:' + profile.email : '' },
  { label: 'LinkedIn', url: profile.linkedIn },
  { label: 'GitHub', url: profile.github },
].filter((link) => link.url)

export const skills = [
  { label: 'React', icon: react },
  { label: 'TypeScript', icon: ts },
  { label: 'Java', icon: java },
  { label: 'Spring Boot', icon: spring },
  { label: 'MySQL', icon: mysql },
  { label: 'Git', icon: git },
]

export const roles = [
  {
    when: 'Current',
    role: 'Technical Presales Engineer',
    company: 'Avinya Infotech',
    summary:
      'I map client requirements to software workflows and demonstrate how they would work in practice.',
  },
  {
    when: 'Previous',
    role: 'Frontend Developer',
    company: 'Widelast Technology',
    summary:
      'I built responsive React interfaces, created reusable components and connected forms to REST APIs.',
  },
]

export const projects = [
  {
    id: 'cutoffer',
    title: 'Cutoffer',
    stack: ['React', 'TypeScript', 'Storybook'],
    summary:
      'I built reusable React and TypeScript components for the admin module and documented them in Storybook.',
    note: 'Try this example of an admin form with a live preview. Changes stay in this dialog.',
  },
  {
    id: 'school',
    title: 'School Board API',
    stack: ['Java', 'Spring Boot', 'MySQL'],
    summary:
      'I built 25+ REST endpoints with Spring Boot and used custom JPA queries to retrieve data from MySQL.',
    note: 'Choose a sample request and run it to inspect the response. This local demo uses fictional data.',
  },
] as const

export type Project = (typeof projects)[number]
