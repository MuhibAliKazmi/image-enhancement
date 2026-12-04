import { ENHANCEMENT_METHODS } from '../../data/methods'
import { SectionHeading } from '../ui/SectionHeading'
import styles from './MethodsOverview.module.css'

export function MethodsOverview() {
  return (
    <section
      id="methods"
      className={styles.section}
      aria-labelledby="methods-title"
    >
      <div className="container">
        <SectionHeading
          id="methods-title"
          eyebrow="Methods"
          title="Three takes on a dark image."
          description="Every result comes from pixel arithmetic, histogram mapping, or local equalization — no pretrained models, no external AI services."
        />

        <ul className={styles.grid}>
          {ENHANCEMENT_METHODS.map((method) => (
            <li key={method.id} className={styles.card}>
              <div className={styles.head}>
                <span className={styles.index}>{method.index}</span>
                <span className={styles.badge}>{method.badge}</span>
              </div>
              <h3>{method.name}</h3>
              <p>{method.description}</p>
              <dl className={styles.specs}>
                {method.specs.map((spec) => (
                  <div key={spec.label} className={styles.specRow}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
