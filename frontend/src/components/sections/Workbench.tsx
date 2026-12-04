import { useImageUpload } from '../../hooks/useImageUpload'
import { ImageUploader } from '../workbench/ImageUploader'
import { SectionHeading } from '../ui/SectionHeading'
import { CompareIcon } from '../ui/icons'
import styles from './Workbench.module.css'

function PreviewStage({
  url,
  filename,
}: {
  url: string
  filename: string
}) {
  return (
    <div className={styles.stageFrame}>
      <div className={styles.stageHeader}>
        <span className={styles.stageLabel}>Original</span>
        <span className={styles.stageFilename} title={filename}>
          {filename}
        </span>
      </div>
      <div className={styles.imageWrap}>
        <img src={url} alt={`Original preview: ${filename}`} />
      </div>
      <p className={styles.stageFooter}>
        Full-resolution preview · enhancement controls arrive in the next stage
      </p>
    </div>
  )
}

function EmptyStage() {
  return (
    <div className={styles.emptyStage}>
      <span className={styles.emptyGlyph} aria-hidden="true">
        <CompareIcon width={22} height={22} />
      </span>
      <h3>Nothing to inspect yet</h3>
      <p>
        Upload an image to see a full preview here. Enhanced results and the
        before / after comparison will occupy this space.
      </p>
    </div>
  )
}

export function Workbench() {
  const { image, error, selectFile, clear } = useImageUpload()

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
          title="Start with one image."
          description="Upload a low-light frame and inspect it at full size. The enhancement controls are built on top of this preview."
        />

        <div className={styles.layout}>
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <h3>Source image</h3>
              <span className={styles.stepTag}>Step 01</span>
            </div>
            <ImageUploader
              image={image}
              error={error}
              onSelect={selectFile}
              onClear={clear}
            />
          </div>

          <div className={styles.stage}>
            {image ? (
              <PreviewStage url={image.url} filename={image.file.name} />
            ) : (
              <EmptyStage />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
