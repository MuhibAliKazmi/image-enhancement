import { SectionHeading } from '../ui/SectionHeading'
import { CompareIcon, SlidersIcon, UploadIcon } from '../ui/icons'
import styles from './WorkbenchShell.module.css'

const STEPS = [
  {
    title: 'Upload',
    description:
      'Drop in a JPEG, PNG, BMP, or TIFF and preview it before processing begins.',
    Icon: UploadIcon,
  },
  {
    title: 'Enhance',
    description:
      'Pick one of the three classical methods and run it through the Python pipeline.',
    Icon: SlidersIcon,
  },
  {
    title: 'Compare & export',
    description:
      'Study the result against the original, then download the enhanced image.',
    Icon: CompareIcon,
  },
]

export function WorkbenchShell() {
  return (
    <section
      id="workbench"
      className={styles.section}
      aria-labelledby="workbench-title"
    >
      <div className="container">
        <SectionHeading
          id="workbench-title"
          eyebrow="Workbench"
          title="Upload. Enhance. Compare."
          description="One focused workspace for the whole run. The processing controls are being built stage by stage, starting with the upload and preview flow."
        />

        <div className={styles.panel}>
          <ol className={styles.steps}>
            {STEPS.map(({ title, description, Icon }, index) => (
              <li key={title} className={styles.step}>
                <div className={styles.stepHead}>
                  <span className={styles.iconWrap} aria-hidden="true">
                    <Icon />
                  </span>
                  <span className={styles.stepIndex}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className={styles.stepTitle}>{title}</h3>
                <p className={styles.stepText}>{description}</p>
              </li>
            ))}
          </ol>

          <p className={styles.statusBar}>
            <span className={styles.statusDot} aria-hidden="true" />
            Foundation build
            <span className={styles.statusDivider} aria-hidden="true">
              /
            </span>
            Upload and processing arrive in the next feature branches
          </p>
        </div>
      </div>
    </section>
  )
}
